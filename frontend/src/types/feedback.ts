export interface Feedback {
    id: string;
    user_id: string;
    username: string;
    email: string;
    rating: number;
    comment: string;
    created_at: string;
}

export interface FeedbackListResponse {
    success: boolean;
    message: string;
    data: {
        feedback: Feedback[]
    }
}

export interface FeedbackResponse {
    success: boolean;
    message: string;
    data: {
        feedback: Feedback
    }
}