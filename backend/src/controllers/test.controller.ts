import type { Request, Response } from "express";
import { queryWithRls } from "../utils/db.ts";
import { errorResponse, successResponse } from "../utils/response.ts";
import { getTestResultsService, getTestResultByIdService, createTestResultService, deleteTestResultService } from "../services/test.service.ts";

export const getTestResults = async (req: Request, res: Response) => {
    try {
        const result = await queryWithRls(req.user, getTestResultsService)
        if (!result.success) {
            return errorResponse(res, result.message, 400, result.error)
        }

        return successResponse(res, { test_results: result.data }, result.message)
    } catch (error) {
        return errorResponse(res, "Get test results controller error" + error, 400, error)
    }
}

export const getTestResultById = async (req: Request<{id: string}>, res: Response) => {
    try {
        const { id } = req.params

        if (!id) {
            return errorResponse(res, "No test result ID provided", 400, "Test result ID is required")
        }

        const result = await queryWithRls(req.user, getTestResultByIdService, id)
        if (!result.success) {
            return errorResponse(res, result.message, 400, result.error)
        }

        return successResponse(res, { test_result: result.data }, result.message)
    } catch (error) {
        return errorResponse(res, "Get test result controller error" + error, 400, error)
    }
}

export const createTestResult = async (req: Request<{id: string}>, res: Response) => {
    try {
        const reqBody = req.body

        const result = await queryWithRls(req.user, createTestResultService, reqBody)
        if (!result.success) {
            return errorResponse(res, result.message, 400, result.error)
        }

        return successResponse(res, { test_result: result.data }, result.message)
    } catch (error) {
        return errorResponse(res, "Create test_result controller error" + error, 400, error)
    }
}

export const deleteTestResult = async (req: Request<{id: string}>, res: Response) => {
    try {
        const { id } = req.params

        if (!id) {
            return errorResponse(res, "No test result ID provided", 400, "Test result ID is required")
        }

        const result = await queryWithRls(req.user, deleteTestResultService, id)
        if (!result.success) {
            return errorResponse(res, result.message, 400, result.error)
        }

        return successResponse(res, { test_result: result.data }, result.message)
    } catch (error) {
        return errorResponse(res, "Delete test result controller error" + error, 400, error)
    }
}