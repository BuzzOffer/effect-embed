import type { PoolClient } from "pg";

export const getTestResultsService = async (dbClient: PoolClient) => {
    try {
        const result = await dbClient.query(`SELECT test_results.*, effects.name as effect_name
            FROM test_results
            INNER JOIN effects ON effect_id = effects.id`)
        const testResults = result.rows

        const formattedTestResult = testResults.map((test) => ({
            id: test.id,
            effect_id: test.effect_id,
            effect_name: test.effect_name,
            user_id: test.user_id,
            results: test.results,
            created_at: test.created_at
        }))
        return {
            success: true,
            message: "Get test results service successful",
            data: formattedTestResult
        }
    } catch (error) {
        return {
            success: false,
            message: "Get test results service error" + error,
            error
        }
    }
}

export const getTestResultByIdService = async (dbClient: PoolClient, id: string) => {
    try {
        const result = await dbClient.query(`SELECT test_results.*, effects.name as effect_name, users.username as username, users.email as email
            FROM test_results
            INNER JOIN effects on effect_id = effects.id
            INNER JOIN users ON user_id = users.id
            WHERE test_results.id = $1`, [id])
        const testResult = result.rows[0]

        if (result.rowCount == 0) {
            return {
                success: false,
                message: "Error fetching test result",
                error: "Test result does not exist or unauthorized fetch"
            }
        }

        const formattedTestResult = {
            id: testResult.id,
            effect_id: testResult.effect_id,
            effect_name: testResult.effect_name,
            user_id: testResult.user_id,
            username: testResult.username,
            email: testResult.email,
            results: testResult.results,
            created_at: testResult.created_at
        }
        return {
            success: true,
            message: "Get test result service successful",
            data: formattedTestResult
        }
    } catch (error) {
        return {
            success: false,
            message: "Get test result service error" + error,
            error
        }
    }
}

export const createTestResultService = async (dbClient: PoolClient, reqBody: any) => {
    try {
        const { user_id, effect_id, results } = reqBody
        const result = await dbClient.query(`INSERT INTO test_results (user_id, effect_id, results) VALUES ($1, $2, $3) RETURNING *`,
            [user_id, effect_id, results])
        
        const createdTestResult = result.rows[0]
        if (result.rowCount == 0) {
            return {
                success: false,
                message: "Error creating test result",
                error: "Error creating test result"
            }
        }

        return {
            success: true,
            message: "Create test result service successful",
            data: createdTestResult
        }
    } catch (error) {
        return {
            success: false,
            message: "Create test result service error" + error,
            error
        }
    }
}

// export const updateTestResultService = async (dbClient: PoolClient, id: string, reqBody: any) => {
//     try {
//         const { rating, comment } = reqBody
//         const result = await dbClient.query(`UPDATE test_results SET rating = $1, comment = $2 WHERE id = $3 RETURNING *`, [rating, comment, id])
//         const test_resultsItem = result.rows[0]

//         if (result.rowCount == 0) {
//             return {
//                 success: false,
//                 message: "Error updating test_results",
//                 error: "TestResult does not exist"
//             }
//         }

//         return {
//             success: true,
//             message: "Update test_results service successful",
//             data: test_resultsItem
//         }
//     } catch (error) {
//         return {
//             success: false,
//             message: "Update test_results service error" + error,
//             error
//         }
//     }
// }

export const deleteTestResultService = async (dbClient: PoolClient, id: string) => {
    try {
        const result = await dbClient.query(`DELETE FROM test_results WHERE id = $1 RETURNING *`, [id])
        const testResult = result.rows[0]

        if (result.rowCount == 0) {
            return {
                success: false,
                message: "Error deleting test result",
                error: "Test result does not exist"
            }
        }

        return {
            success: true,
            message: "Delete test result service successful",
            data: testResult
        }
    } catch (error) {
        return {
            success: false,
            message: "Delete test result service error" + error,
            error
        }
    }
}