import type { FeedbackListResponse, FeedbackResponse } from "@/types/feedback"
import { getAuthHeaders, handleResponse } from "@/utils/api"

export class FeedbackService {
    private baseFeedbackUrl: string

    constructor() {
        const apiBaseUrl = `${import.meta.env.VITE_BACKEND_API_URL}/api`

        if (!apiBaseUrl) {
            throw new Error('VITE_BACKEND_API_URL environment variable is not set')
        }

        this.baseFeedbackUrl = `${apiBaseUrl}/feedback`
    }

    async getFeedbackList(): Promise<FeedbackListResponse> {
        const response = await fetch(`${this.baseFeedbackUrl}`, {
            headers: getAuthHeaders(),
        })
        return handleResponse(response)
    }

    async getFeedbackById(id: string): Promise<FeedbackResponse> {
        const response = await fetch(`${this.baseFeedbackUrl}/${id}`, {
            headers: getAuthHeaders(),
        })
        return handleResponse(response)
    }

    async deleteFeedback(id: string): Promise<FeedbackResponse> {
        const response = await fetch(`${this.baseFeedbackUrl}/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        })
        return handleResponse(response)
    }
}