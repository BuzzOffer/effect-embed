import { Router } from "express";
import { authenticateJWT, requireRole } from "../middleware/auth.middleware.ts";
import { getTestResults, getTestResultById, createTestResult, deleteTestResult } from "../controllers/test.controller.ts";

const router = Router()

/**
 * @route GET /api/test-results
 * @description Get all test results
 * @access Private
 */
router.get('/', authenticateJWT, requireRole('admin'), getTestResults);

/**
 * @route GET /api/test-results/:id
 * @description Get test result by id
 * @access Private
 */
router.get('/:id', authenticateJWT, requireRole('admin'), getTestResultById);

/**
 * @route POST /api/test-results/create
 * @description Create test result
 * @access Private
 */
// {
//     "user_id": "user_id",
//     "effect_id": "effect_id",
//     "results": "results"
// }
router.post('/create', authenticateJWT, requireRole('admin'), createTestResult);

/**
 * @route DELETE /api/test-results/:id
 * @description Delete test result
 * @access Private
 */
router.delete('/:id', authenticateJWT, requireRole('admin'), deleteTestResult);

export default router;