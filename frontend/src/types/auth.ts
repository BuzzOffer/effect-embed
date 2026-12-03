import type { UserLog } from "./user"

export interface UserInfo {
    id: string,
    username: string,
    email: string,
    role: string
}

export interface LoginCredentials {
    email: string,
    password: string
}

export interface RegisterCredentials {
    username: string,
    email: string,
    password: string,
    role: string
}

export interface LoginResponse {
    success: boolean,
    message: string,
    data: {
        user: UserInfo,
        token: string
    }
}

export interface RegisterResponse {
    success: boolean,
    message: string,
    data: UserLog
}

export interface EmailTokenResponse {
    email: string,
    token: string
}

export interface ResetPasswordResponse {
    success: boolean,
    message: string,
    data: {
        email: string,
    }
}

export interface VerifyOTPResponse {
    success: boolean,
    message: string,
    data: EmailTokenResponse
}

export interface UpdatePasswordPayload {
    reset_token: string,
    new_password: string
}

export interface UpdatePasswordResponse {
    success: boolean,
    message: string,
    data: Partial<UserInfo>
}