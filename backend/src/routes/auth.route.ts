import { Router } from "express";
import { login, register, resetPassword, updatePassword, verifyOtp } from "../controllers/auth.controller.ts";

const router = Router()

/**
 * @route POST /api/auth/login
 * @description Login user
 * @access Public
 */
// {
//     "email": "email",
//     "password": "password"
// }
router.post('/login', login);

/**
 * @route POST /api/auth/register
 * @description Register user
 * @access Public
 */
// {
//     "username": "username",
//     "email": "email",
//     "password": "password",
//     "role": "admin | user"
// }
router.post('/register', register);

/**
 * @route POST /api/auth/reset-password
 * @description Request for password reset
 * @access Public
 */
// {
//     "email": "email",
// }
router.post('/reset-password', resetPassword);

/**
 * @route POST /api/auth/verify-otp
 * @description Verify OTP sent to email
 * @access Public
 */
// {
//     "email": "email",
//     "otp": "otp"
// }
router.post('/verify-otp', verifyOtp);

/**
 * @route POST /api/auth/update-password
 * @description Update user password
 * @access Public
 */
// {
//     "reset_token": "reset_token",
//     "new_password": "new_password"
// }
router.post('/update-password', updatePassword);

export default router