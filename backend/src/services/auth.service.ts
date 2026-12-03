import { poolAdmin } from "../config/database.ts";
import * as argon2 from "argon2";
import jwt from "jsonwebtoken";
import { generateOtp, safeCompareHex, sha256Hex } from "../utils/auth.ts";
import { sendPasswordResetEmail } from "./email.service.ts";
import crypto from 'crypto'

const OTP_TTL_MS = 10 * 60 * 1000 //OTP lasts for 10 mins
const RESET_TOKEN_TTL_MS = 5 * 60 * 1000 //Reset token lasts for 5 mins
const RESEND_COOLDOWN_MS = 60 * 1000 //60 seconds cooldown before resending otp
const MAX_OTP_ATTEMPTS = 5

export const loginUser = async (reqBody: any) => {
    try {
        const { email, password } = reqBody
        const { rows: result } = await poolAdmin.query(`SELECT id, username, email, password, role FROM users WHERE email = $1`, [email])

        if (result.length === 0) {
            return {
                success: false,
                message: "Invalid Credentials",
                error: "Invalid Credentials"
            }
        }

        const authUser = result[0];

        const isPasswordValid = await argon2.verify(authUser.password, password);
        if (!isPasswordValid) {
            return {
                success: false,
                message: "Invalid Credentials",
                error: "Invalid Credentials"
            }
        }

        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            return {
                success: false,
                message: "JWT config missing",
                error: "JWT config missing"
            }
        }

        const token = jwt.sign(
            {id: authUser.id, role: authUser.role},
            jwtSecret, 
            { expiresIn: '7d' }
        )

        return {
            success: true,
            message: 'Successfully logged in user',
            data: {
                user: {
                    id: authUser.id,
                    username: authUser.username,
                    email: authUser.email,
                    role: authUser.role
                },
                token,
            }
        }

    } catch (error) {
        return {
            success: false,
            message: "Login service error: " + error,
            error
        }
    }
}

export const registerUser = async (reqBody: any) => {
    try {
        const { username, email, password, role } = reqBody;
        const checkEmailResult = await poolAdmin.query(`SELECT id, username, email, role, created_at FROM users WHERE email = $1`, [email]);
        if (checkEmailResult.rowCount !== 0) {
            return {
                success: false,
                message: "Email is already registered",
                error: "Email is already registered"
            }
        }

        const hash = await argon2.hash(password);

        const registerResult = await poolAdmin.query(`INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, username, email, role, created_at`,
            [username, email, hash, role]
        )

        const registeredUser = registerResult.rows[0]

        if (registerResult.rowCount === 0) {
            return {
                success: false,
                message: "Error registering user",
                error: "Error registering user"
            }
        }

        return {
            success: true,
            message: "User registered successfully",
            data: registeredUser
        }
    } catch (error) {
        return {
            success: false,
            message: "Register user service error",
            error: "Register user service error"
        }
    }
}

export const requestPasswordReset = async (email: string) => {
    try {
        //Check if email exists
        const checkEmailResult = await poolAdmin.query(`SELECT id, username, email, role, reset_otp, created_at FROM users WHERE email = $1`, [email]);
        if (checkEmailResult.rowCount === 0) {
            return {
                success: true,
                message: "Email has been sent.",
                data: {
                    email: email
                }
            }
        }

        const user = checkEmailResult.rows[0]
        const existing = user.reset_otp

        if (existing?.lastSentAt) {
            const elapsedMs = Date.now() - new Date(existing.lastSentAt).getTime()
            if (elapsedMs < RESEND_COOLDOWN_MS) {
                return {
                    success: false,
                    message: "Still under cooldown, try again later.",
                    error: "Still under cooldown, try again later."
                };
            }
        }
        
        const otp = generateOtp()
        const otpHash = sha256Hex(otp)
        const now = Date.now()

        const reset_otp_json = {
            otp_hash: otpHash,
            otp_expires_at: new Date(now + OTP_TTL_MS).toISOString(),
            attempts: 0,
            last_sent: new Date(now).toISOString(),
            token_hash: null,
            token_expires_at: null
        }

        await poolAdmin.query(`UPDATE users SET reset_otp = $1::jsonb WHERE id = $2`, [JSON.stringify(reset_otp_json), user.id])
        try {
            await sendPasswordResetEmail(user.email, otp)
            return {
                success: true,
                message: "Email has been sent.",
                data: {
                    email: user.email
                }
            }
        } catch (err) {
            await poolAdmin.query(`UPDATE users SET reset_otp = NULL WHERE id = $1`, [user.id])
            return {
                success: false,
                message: "Error sending email",
                error: err
            }
        }
    } catch (error) {
        return {
            success: false,
            message: "Error requesting OTP",
            error
        }
    }
}

export const verifyOtpService = async (email: String, otp: string) => {
    if (!email || !/^\d{6}$/.test(otp)) {
        return {
            success: false,
            message: "Invalid email or 6-digit OTP",
            error: "Invalid email or 6-digit OTP"
        }
    }

    const client = await poolAdmin.connect()

    try {
        await client.query('BEGIN')

        //lock the row
        const result = await client.query(`SELECT id, reset_otp FROM users WHERE email = $1 FOR UPDATE`, [email])
        if (result.rows.length === 0) {
            await client.query('ROLLBACK')
            return {
                success: false,
                message: "Invalid or expired OTP",
                error: "Invalid or expired OTP"
            }
        }

        const user = result.rows[0]
        const state = user.reset_otp

        const isExpired = !state?.otp_hash || !state?.otp_expires_at || new Date(state.otp_expires_at).getTime() <= Date.now()

        //check if expired or out of attempts
        if (isExpired || (state.attempts ?? 0) >= MAX_OTP_ATTEMPTS) {
            await client.query('UPDATE users SET reset_otp = NULL WHERE id = $1', [user.id]);
            await client.query('COMMIT')
            return {
                success: false,
                message: "OTP is invalid or expired. Please request a new OTP",
                error: "OTP is invalid or expired. Please request a new OTP"
            }
        }

        const incomingHash = sha256Hex(otp)
        const isMatch = safeCompareHex(incomingHash, state.otp_hash)

        //OTP does not match, increase attempt and check if out of attempts
        if (!isMatch) {
            const nextAttempts = (state.attempts ?? 0) + 1
            const lockedOut = nextAttempts >= MAX_OTP_ATTEMPTS
            if (lockedOut) {
                await client.query('UPDATE users SET reset_otp = NULL WHERE id = $1', [user.id]);
            } else {
                const updatedState = { ...state, attempts: nextAttempts }
                await client.query('UPDATE users SET reset_otp = $1::jsonb WHERE id = $2', [JSON.stringify(updatedState), user.id])
            }
            await client.query('COMMIT')
            return {
                success: false,
                message: lockedOut ? "Too many incorrect attempts. Please request a new OTP" : "Invalid or expired OTP",
                error: "Invalid or expired OTP"
            }
        }

        //replace OTP fields with reset token (single-use)
        const resetToken = crypto.randomBytes(32).toString('hex')
        const verifiedPayload = {
            otp_hash: null,
            otp_expires_at: null,
            attempts: 0,
            last_sent: state.last_sent ?? null,
            token_hash: sha256Hex(resetToken),
            token_expires_at: new Date(Date.now() + RESET_TOKEN_TTL_MS).toISOString(),
        }
        await client.query('UPDATE users SET reset_otp = $1::jsonb WHERE id = $2', [JSON.stringify(verifiedPayload), user.id])
        await client.query('COMMIT')
        return {
            success: true,
            message: "OTP Verified",
            data: {
                email: email,
                token: resetToken
            }
        }
    } catch (error) {
        await client.query('ROLLBACK').catch(() => {})
        return {
            success: false,
            message: "Invalid or expired OTP",
            error: error
        }
    } finally {
        client.release()
    }
}

export const updatePasswordService = async (resetToken: string, newPassword: string) => {
    const tokenHash = sha256Hex(resetToken)
    const checkStatus = await poolAdmin.query(`SELECT id FROM users WHERE reset_otp->>'token_hash' = $1 AND (reset_otp->>'token_expires_at')::timestamptz > NOW()`, [tokenHash])

    if (checkStatus.rows.length === 0) {
        return {
            success: false,
            message: "Reset session is invalid or expired. Please start over.",
            error: "Reset session is invalid or expired. Please start over."
        }
    }

    const newPasswordHash = await argon2.hash(newPassword)
    const client = await poolAdmin.connect()
    try {
        await client.query('BEGIN')
        const result = await client.query(
            `UPDATE users SET password = $1, reset_otp = NULL
            WHERE reset_otp->>'token_hash' = $2 AND (reset_otp->>'token_expires_at')::timestamptz > NOW()
            RETURNING id, email`, [newPasswordHash, tokenHash]
        )
        if (result.rows.length === 0) {
            await client.query('ROLLBACK')
            return {
                success: false,
                message: "Reset session is invalid or expired. Please start over.",
                error: "Reset session is invalid or expired. Please start over."
            }
        }
        const user = result.rows[0]
        await client.query('COMMIT')
        return {
            success: true,
            message: "Password successfully reset",
            data: {
                id: user.id,
                email: user.email
            }
        }
    } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        return {
            success: false,
            message: "Reset session is invalid or expired. Please start over.",
            error: err
        }
    } finally {
        client.release()
    }
}