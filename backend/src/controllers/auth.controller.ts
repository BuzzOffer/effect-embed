import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../utils/response.ts";
import { loginUser, registerUser, requestPasswordReset, updatePasswordService, verifyOtpService } from "../services/auth.service.ts";

export const login = async (req: Request, res: Response) => {
    try {
        const reqBody = req.body;

        const result = await loginUser(reqBody);

        if (!result.success) {
            return errorResponse(res, result.message, 401, result.error);
        }

        return successResponse(res, result.data, result.message);
    } catch (error) {
        return errorResponse(res, "Login controller error", 500, error);
    }
}

export const register = async (req: Request, res: Response) => {
    try {
        const reqBody = req.body;

        const result = await registerUser(reqBody);

        if (!result.success) {
            return errorResponse(res, result.message, 401, result.error);
        }

        return successResponse(res, result.data, result.message);
    } catch (error) {
        return errorResponse(res, "Register controller error", 500, error);
    }
}

export const resetPassword = async (req: Request, res: Response) => {
    try {
        const { email } = req.body;

        const result = await requestPasswordReset(email);

        if (!result.success) {
            return errorResponse(res, result.message, 401, result.error);
        }

        return successResponse(res, result.data, result.message);
    } catch (error) {
        return errorResponse(res, "Request password reset controller error", 500, error);
    }
}

export const verifyOtp = async (req: Request, res: Response) => {
    try {
        const { email, otp } = req.body;

        const result = await verifyOtpService(email, otp);

        if (!result.success) {
            return errorResponse(res, result.message, 401, result.error);
        }

        return successResponse(res, result.data, result.message);
    } catch (error) {
        return errorResponse(res, "Verify OTP controller error", 500, error);
    }
}

export const updatePassword = async (req: Request, res: Response) => {
    try {
        const { reset_token, new_password } = req.body;

        const result = await updatePasswordService(reset_token, new_password);

        if (!result.success) {
            return errorResponse(res, result.message, 401, result.error);
        }

        return successResponse(res, result.data, result.message);
    } catch (error) {
        return errorResponse(res, "Update password controller error", 500, error);
    }
}