export interface UserLog {
    id: string,
    username: string,
    email: string,
    role: string,
    created_at: string,
}

export interface UserListResponse {
    success: boolean;
    message: string;
    data: {
        users: UserLog[]
    }
}

export interface UserResponse {
    success: boolean;
    message: string;
    data: {
        user: UserLog
    }
}

export interface UserUpdate {
    username: string,
    role: string
}