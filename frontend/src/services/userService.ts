import type { UserListResponse, UserResponse, UserUpdate } from "@/types/user"
import { getAuthHeaders, handleResponse } from "@/utils/api"

export class UserService {
    private baseUserUrl: string

    constructor() {
        const apiBaseUrl = `${import.meta.env.VITE_BACKEND_API_URL}/api`

        if (!apiBaseUrl) {
            throw new Error('VITE_BACKEND_API_URL environment variable is not set')
        }

        this.baseUserUrl = `${apiBaseUrl}/users`
    }

    async getUserList(): Promise<UserListResponse> {
        const response = await fetch(`${this.baseUserUrl}`, {
            headers: getAuthHeaders(),
        })
        return handleResponse(response)
    }

    async getUserById(id: string): Promise<UserResponse> {
        const response = await fetch(`${this.baseUserUrl}/${id}`, {
            headers: getAuthHeaders(),
        })
        return handleResponse(response)
    }

    async updateUser(id: string, user: UserUpdate): Promise<UserResponse> {
        const response = await fetch(`${this.baseUserUrl}/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(user)
        })
        return handleResponse(response)
    }

    async deleteUser(id: string): Promise<UserResponse> {
        const response = await fetch(`${this.baseUserUrl}/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        })
        return handleResponse(response)
    }
}