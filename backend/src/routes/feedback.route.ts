import { Router } from "express";
import { authenticateJWT, requireRole } from "../middleware/auth.middleware.ts";
import { getFeedbackList, getFeedbackById, createFeedback, deleteFeedback } from "../controllers/feedback.controller.ts";

const router = Router()

/**
 * @route GET /api/feedback
 * @description Get all feedback
 * @access Private
 */
router.get('/', authenticateJWT, requireRole('admin'), getFeedbackList);

/**
 * @route GET /api/feedback/:id
 * @description Get feedback by id
 * @access Private
 */
router.get('/:id', authenticateJWT, requireRole('admin'), getFeedbackById);

/**
 * @route POST /api/feedback/create
 * @description Create feedback
 * @access Private
 */
// {
//     "user_id": "user_id",
//     "rating": "rating",
//     "comment": "comment"
// }
router.post('/create', authenticateJWT, createFeedback);

/**
 * @route DELETE /api/feedback/:id
 * @description Delete feedback
 * @access Private
 */
router.delete('/:id', authenticateJWT, requireRole('admin'), deleteFeedback);

export default router;