import { Router } from "express";
import stegoRoutes from './stego.route.ts'
import effectRoutes from './effect.route.ts'
import authRoutes from './auth.route.ts'
import userRoutes from './user.route.ts'
import feedbackRoutes from './feedback.route.ts'
import testRoutes from './test.route.ts'

const router = Router()

router.use('/effects', effectRoutes)
router.use('/stego', stegoRoutes)
router.use('/auth', authRoutes)
router.use('/users', userRoutes)
router.use('/feedback', feedbackRoutes)
router.use('/test-results', testRoutes)

export default router