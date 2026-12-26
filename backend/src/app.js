import cors from 'cors'
import express from 'express'
import healthRoutes from './routes/healthRoutes.js'
import authRoutes from './routes/authRoutes.js'
import executionRoutes from './routes/executionRoutes.js'
import aiRoutes from './routes/aiRoutes.js'
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js'

const app = express()

const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
])

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true)
      return
    }
    callback(new Error('Not allowed by CORS'))
  },
}))
app.use(express.json({ limit: '100kb' }))
app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/execution', executionRoutes)
app.use('/api/ai', aiRoutes)
app.use(notFoundHandler)
app.use(errorHandler)

export default app
