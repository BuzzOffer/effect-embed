import type { PoolClient } from "pg";

export const getUsersService = async (dbClient: PoolClient) => {
    try {
        const result = await dbClient.query(`SELECT * FROM users`)
        const userList = result.rows

        const formattedUsers = userList.map((logItem) => ({
            id: logItem.id,
            username: logItem.username,
            email: logItem.email,
            role: logItem.role,
            created_at: logItem.created_at
        }))
        return {
            success: true,
            message: "Get user list service successful",
            data: formattedUsers
        }
    } catch (error) {
        return {
            success: false,
            message: "Get user list service error" + error,
            error
        }
    }
}

export const getUserByIdService = async (dbClient: PoolClient, id: string) => {
    try {
        const result = await dbClient.query(`SELECT * FROM users WHERE id = $1`, [id])
        const userItem = result.rows[0]

        if (result.rowCount == 0) {
            return {
                success: false,
                message: "Error fetching user",
                error: "User does not exist or unauthorized fetch"
            }
        }

        const formattedUser = {
            id: userItem.id,
            username: userItem.username,
            email: userItem.email,
            role: userItem.role,
            created_at: userItem.created_at
        }
        return {
            success: true,
            message: "Get user service successful",
            data: formattedUser
        }
    } catch (error) {
        return {
            success: false,
            message: "Get user service error" + error,
            error
        }
    }
}

export const updateUserService = async (dbClient: PoolClient, id: string, reqBody: any) => {
    try {
        const { username, role } = reqBody
        const result = await dbClient.query(`UPDATE users SET username = $1, role = $2 WHERE id = $3 RETURNING id, username, email, role, created_at`, [username, role, id])
        const userItem = result.rows[0]

        if (result.rowCount == 0) {
            return {
                success: false,
                message: "Error updating user",
                error: "User does not exist"
            }
        }

        return {
            success: true,
            message: "Update user service successful",
            data: userItem
        }
    } catch (error) {
        return {
            success: false,
            message: "Update user service error" + error,
            error
        }
    }
}

export const deleteUserService = async (dbClient: PoolClient, id: string) => {
    try {
        const result = await dbClient.query(`DELETE FROM users WHERE id = $1 RETURNING id, username, email, role, created_at`, [id])
        const userItem = result.rows[0]

        if (result.rowCount == 0) {
            return {
                success: false,
                message: "Error deleting user",
                error: "User does not exist"
            }
        }

        return {
            success: true,
            message: "Delete user service successful",
            data: userItem
        }
    } catch (error) {
        return {
            success: false,
            message: "Delete user service error" + error,
            error
        }
    }
}