import type { LoginCredentials, LoginResponse, RegisterCredentials, RegisterResponse, ResetPasswordResponse, UpdatePasswordPayload, UpdatePasswordResponse, VerifyOTPResponse } from "@/types/auth"
import { handleResponse } from "@/utils/api"

export class AuthService {
    private baseAuthUrl: string

    constructor() {
        const apiBaseUrl = `${import.meta.env.VITE_BACKEND_API_URL}/api`

        if (!apiBaseUrl) {
            throw new Error('VITE_BACKEND_API_URL environment variable is not set')
        }

        this.baseAuthUrl = `${apiBaseUrl}/auth`
    }

    async loginUser(credentials: LoginCredentials): Promise<LoginResponse> {
        const response = await fetch(`${this.baseAuthUrl}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials)
        })
        return handleResponse(response);
    }

    async registerUser(credentials: RegisterCredentials): Promise<RegisterResponse> {
        const response = await fetch(`${this.baseAuthUrl}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials)
        })
        return handleResponse(response);
    }

    async resetPasswordService(email: string): Promise<ResetPasswordResponse> {
        const response = await fetch(`${this.baseAuthUrl}/reset-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: email
            })
        })
        return handleResponse(response);
    }

    async verifyOtpService(email: string, otp: string): Promise<VerifyOTPResponse> {
        const response = await fetch(`${this.baseAuthUrl}/verify-otp`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: email,
                otp: otp
            })
        })
        return handleResponse(response);
    }

    async updatePasswordService(payload: UpdatePasswordPayload): Promise<UpdatePasswordResponse> {
        const response = await fetch(`${this.baseAuthUrl}/update-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        })
        return handleResponse(response);
    }
}