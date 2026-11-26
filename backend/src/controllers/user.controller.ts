import type { Request, Response } from "express";
import { queryWithRls } from "../utils/db.ts";
import { errorResponse, successResponse } from "../utils/response.ts";
import { deleteUserService, getUserByIdService, getUsersService, updateUserService } from "../services/user.service.ts";

export const getUsers = async (req: Request, res: Response) => {
    try {
        const result = await queryWithRls(req.user, getUsersService)
        if (!result.success) {
            return errorResponse(res, result.message, 400, result.error)
        }

        return successResponse(res, { users: result.data }, result.message)
    } catch (error) {
        return errorResponse(res, "Get users controller error" + error, 400, error)
    }
}

export const getUserById = async (req: Request<{id: string}>, res: Response) => {
    try {
        const { id } = req.params

        if (!id) {
            return errorResponse(res, "No User ID provided", 400, "User ID is required")
        }

        const result = await queryWithRls(req.user, getUserByIdService, id)
        if (!result.success) {
            return errorResponse(res, result.message, 400, result.error)
        }

        return successResponse(res, { user: result.data }, result.message)
    } catch (error) {
        return errorResponse(res, "Get user controller error" + error, 400, error)
    }
}

export const updateUser = async (req: Request<{id: string}>, res: Response) => {
    try {
        const { id } = req.params
        const reqBody = req.body
        if (!id) {
            return errorResponse(res, "No User ID provided", 400, "User ID is required")
        }

        const result = await queryWithRls(req.user, updateUserService, id, reqBody)
        if (!result.success) {
            return errorResponse(res, result.message, 400, result.error)
        }

        return successResponse(res, { user: result.data }, result.message)
    } catch (error) {
        return errorResponse(res, "Update user controller error" + error, 400, error)
    }
}

export const deleteUser = async (req: Request<{id: string}>, res: Response) => {
    try {
        const { id } = req.params

        if (!id) {
            return errorResponse(res, "No User ID provided", 400, "User ID is required")
        }

        const result = await queryWithRls(req.user, deleteUserService, id)
        if (!result.success) {
            return errorResponse(res, result.message, 400, result.error)
        }

        return successResponse(res, { user: result.data }, result.message)
    } catch (error) {
        return errorResponse(res, "Delete user controller error" + error, 400, error)
    }
}