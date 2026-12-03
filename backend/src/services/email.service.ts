import nodemailer from "nodemailer";
import dotenv from 'dotenv';

dotenv.config()

export const sendPasswordResetEmail = async (to: string, otp: string): Promise<void> => {
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: process.env.SMTP_PORT || 587,
        secure: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        }
    })

    await transporter.sendMail({
        from: "EffectEmbed",
        to: to,
        subject: "Password Reset",
        text: `Hello,\n\nYour password reset OTP is ${otp}. It expires in 10 minutes.`,
        html: `
            <p>Hello,</p>
            <p>You have requested to reset your EffectEmbed password. Below is your OTP to reset your password:</p>
            <p><strong>${otp}</strong></p>
            <p>This OTP will expire in <strong>10 minutes</strong>.</p>
            <p>If you did not request this, please ignore this email.</p>
        `
    })
}