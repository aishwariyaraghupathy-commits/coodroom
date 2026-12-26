import express from 'express'
import { authenticate } from '../middleware/authMiddleware.js'
import { explainError } from '../controllers/aiController.js'

const router = express.Router()

router.post('/explain', authenticate, explainError)

export default router
