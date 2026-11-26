import { Router } from "express";
import { authenticateJWT, requireRole } from "../middleware/auth.middleware.ts";
import { deleteUser, getUserById, getUsers, updateUser } from "../controllers/user.controller.ts";

const router = Router()

/**
 * @route GET /api/users
 * @description Get all users
 * @access Private
 */
router.get('/', authenticateJWT, requireRole('admin'), getUsers);

/**
 * @route GET /api/users/:id
 * @description Get user by id
 * @access Private
 */
router.get('/:id', authenticateJWT, requireRole('admin'), getUserById);

/**
 * @route PUT /api/users/:id
 * @description Update user
 * @access Private
 */
// {
//     "username": "username",
//     "role": "role"
// }
router.put('/:id', authenticateJWT, requireRole('admin'), updateUser);

/**
 * @route DELETE /api/users/:id
 * @description Delete user
 * @access Private
 */
router.delete('/:id', authenticateJWT, requireRole('admin'), deleteUser);

export default router;