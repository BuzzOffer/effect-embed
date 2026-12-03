import crypto from 'crypto'
import dotenv from 'dotenv'

dotenv.config()

export const generateOtp = (): string => {
    return crypto.randomInt(0, 1_000_000).toString().padStart(6, '0')
}

export const sha256Hex = (value: string): string => {
    const secret = process.env.OTP_HMAC_SECRET
    if (!secret) {
        throw new Error('OTP_HMAC_SECRET env variable not set.')
    }
    return crypto.createHmac('sha256', secret).update(value).digest('hex')
}

export const safeCompareHex = (hexA: string, hexB: string): boolean => {
    const bufA = Buffer.from(hexA, 'hex')
    const bufB = Buffer.from(hexB, 'hex')

    if (bufA.length === 0 || bufA.length !== bufB.length) return false
    return crypto.timingSafeEqual(bufA, bufB)
}