import express from 'express'
import { authenticate } from '../middleware/authMiddleware.js'
import { executeCode } from '../controllers/executionController.js'

const router = express.Router()

router.post('/', authenticate, executeCode)

export default router
