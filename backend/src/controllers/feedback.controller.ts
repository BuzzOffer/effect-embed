import type { Request, Response } from "express";
import { queryWithRls } from "../utils/db.ts";
import { errorResponse, successResponse } from "../utils/response.ts";
import { getFeedbackListService, getFeedbackByIdService, createFeedbackService, deleteFeedbackService } from "../services/feedback.service.ts";

export const getFeedbackList = async (req: Request, res: Response) => {
    try {
        const result = await queryWithRls(req.user, getFeedbackListService)
        if (!result.success) {
            return errorResponse(res, result.message, 400, result.error)
        }

        return successResponse(res, { feedback: result.data }, result.message)
    } catch (error) {
        return errorResponse(res, "Get feedback controller error" + error, 400, error)
    }
}

export const getFeedbackById = async (req: Request<{id: string}>, res: Response) => {
    try {
        const { id } = req.params

        if (!id) {
            return errorResponse(res, "No Feedback ID provided", 400, "Feedback ID is required")
        }

        const result = await queryWithRls(req.user, getFeedbackByIdService, id)
        if (!result.success) {
            return errorResponse(res, result.message, 400, result.error)
        }

        return successResponse(res, { feedback: result.data }, result.message)
    } catch (error) {
        return errorResponse(res, "Get feedback controller error" + error, 400, error)
    }
}

export const createFeedback = async (req: Request<{id: string}>, res: Response) => {
    try {
        const reqBody = req.body

        const result = await queryWithRls(req.user, createFeedbackService, reqBody)
        if (!result.success) {
            return errorResponse(res, result.message, 400, result.error)
        }

        return successResponse(res, { feedback: result.data }, result.message)
    } catch (error) {
        return errorResponse(res, "Create feedback controller error" + error, 400, error)
    }
}

export const deleteFeedback = async (req: Request<{id: string}>, res: Response) => {
    try {
        const { id } = req.params

        if (!id) {
            return errorResponse(res, "No Feedback ID provided", 400, "Feedback ID is required")
        }

        const result = await queryWithRls(req.user, deleteFeedbackService, id)
        if (!result.success) {
            return errorResponse(res, result.message, 400, result.error)
        }

        return successResponse(res, { feedback: result.data }, result.message)
    } catch (error) {
        return errorResponse(res, "Delete feedback controller error" + error, 400, error)
    }
}