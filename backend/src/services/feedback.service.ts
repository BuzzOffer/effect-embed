import type { PoolClient } from "pg";

export const getFeedbackListService = async (dbClient: PoolClient) => {
    try {
        const result = await dbClient.query(`SELECT feedback.*, users.username as username, users.email as email
            FROM feedback
            INNER JOIN users ON user_id = users.id`)
        const feedbackList = result.rows

        const formattedFeedback = feedbackList.map((logItem) => ({
            id: logItem.id,
            user_id: logItem.user_id,
            username: logItem.username,
            email: logItem.email,
            rating: logItem.rating,
            comment: logItem.comment,
            created_at: logItem.created_at
        }))
        return {
            success: true,
            message: "Get feedback list service successful",
            data: formattedFeedback
        }
    } catch (error) {
        return {
            success: false,
            message: "Get feedback list service error" + error,
            error
        }
    }
}

export const getFeedbackByIdService = async (dbClient: PoolClient, id: string) => {
    try {
        const result = await dbClient.query(`SELECT feedback.*, users.username as username, users.email as email
            FROM feedback
            INNER JOIN users ON user_id = users.id
            WHERE id = $1`, [id])
        const feedbackItem = result.rows[0]

        if (result.rowCount == 0) {
            return {
                success: false,
                message: "Error fetching feedback",
                error: "Feedback does not exist or unauthorized fetch"
            }
        }

        const formattedFeedback = {
            id: feedbackItem.id,
            user_id: feedbackItem.user_id,
            username: feedbackItem.username,
            email: feedbackItem.email,
            rating: feedbackItem.rating,
            comment: feedbackItem.comment,
            created_at: feedbackItem.created_at
        }
        return {
            success: true,
            message: "Get feedback service successful",
            data: formattedFeedback
        }
    } catch (error) {
        return {
            success: false,
            message: "Get feedback service error" + error,
            error
        }
    }
}

export const createFeedbackService = async (dbClient: PoolClient, reqBody: any) => {
    try {
        const { user_id, rating, comment } = reqBody
        const result = await dbClient.query(`INSERT INTO feedback (user_id, rating, comment) VALUES ($1, $2, $3) RETURNING *`,
            [user_id, rating, comment])
        
        const createdFeedback = result.rows[0]
        if (result.rowCount == 0) {
            return {
                success: false,
                message: "Error creating feedback",
                error: "Error creating feedback"
            }
        }

        return {
            success: true,
            message: "Create feedback service successful",
            data: createdFeedback
        }
    } catch (error) {
        return {
            success: false,
            message: "Create feedback service error" + error,
            error
        }
    }
}

// export const updateFeedbackService = async (dbClient: PoolClient, id: string, reqBody: any) => {
//     try {
//         const { rating, comment } = reqBody
//         const result = await dbClient.query(`UPDATE feedback SET rating = $1, comment = $2 WHERE id = $3 RETURNING *`, [rating, comment, id])
//         const feedbackItem = result.rows[0]

//         if (result.rowCount == 0) {
//             return {
//                 success: false,
//                 message: "Error updating feedback",
//                 error: "Feedback does not exist"
//             }
//         }

//         return {
//             success: true,
//             message: "Update feedback service successful",
//             data: feedbackItem
//         }
//     } catch (error) {
//         return {
//             success: false,
//             message: "Update feedback service error" + error,
//             error
//         }
//     }
// }

export const deleteFeedbackService = async (dbClient: PoolClient, id: string) => {
    try {
        const result = await dbClient.query(`DELETE FROM feedback WHERE id = $1 RETURNING *`, [id])
        const feedbackItem = result.rows[0]

        if (result.rowCount == 0) {
            return {
                success: false,
                message: "Error deleting feedback",
                error: "Feedback does not exist"
            }
        }

        return {
            success: true,
            message: "Delete feedback service successful",
            data: feedbackItem
        }
    } catch (error) {
        return {
            success: false,
            message: "Delete feedback service error" + error,
            error
        }
    }
}