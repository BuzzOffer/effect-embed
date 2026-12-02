import { FeedbackService } from "@/services/feedbackService"
import type { Feedback } from "@/types/feedback"
import { ref } from "vue"

export function useFeedback() {
    const feedback_list = ref<Feedback[]>([])
    const feedback = ref<Feedback>()

    const loading = ref<boolean>(false)
    const error = ref<string>('')

    const feedbackService = new FeedbackService()

    const handleError = (err: any) => {
        error.value = err instanceof Error ? err.message: 'An unexpected error occured';
        console.error('Feedback API error: ', err)
    }

    const fetchFeedbackList = async (): Promise<void> => {
        try {
            loading.value = true;
            const response = await feedbackService.getFeedbackList()

            feedback_list.value = response.data.feedback

            if (response.data.feedback.length === 0 && response.message) {
                error.value = response.message
            }
        } catch (error) {
            handleError(error)
        } finally {
            loading.value = false;
        }
    }

    const fetchFeedbackById = async (id: string): Promise<void> => {
        try {
            loading.value = true;
            const response = await feedbackService.getFeedbackById(id)

            feedback.value = response.data.feedback

            if (!response.data && response.message) {
                error.value = response.message
            }
        } catch (error) {
            handleError(error)
        } finally {
            loading.value = false;
        }
    }

    const deleteFeedback = async (id: string): Promise<void> => {
        try {
            loading.value = true;
            const response = await feedbackService.deleteFeedback(id)

            if (!response.data && response.message) {
                error.value = response.message
            }
        } catch (error) {
            handleError(error)
        } finally {
            loading.value = false;
        }
    }



    return {
        feedback_list,
        feedback,
        loading,
        error,

        fetchFeedbackList,
        fetchFeedbackById,
        deleteFeedback,
    }
}