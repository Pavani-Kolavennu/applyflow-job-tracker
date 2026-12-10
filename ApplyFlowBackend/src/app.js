import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import { env } from './config/env.js'
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js'
import adminRoutes from './routes/admin.routes.js'
import applicationRoutes from './routes/application.routes.js'
import authRoutes from './routes/auth.routes.js'
import healthRoutes from './routes/health.routes.js'
import ticketRoutes from './routes/ticket.routes.js'

const app = express()

app.use(cors({
  origin: env.CLIENT_ORIGIN,
  credentials: true,
}))
app.use(express.json())
app.use(cookieParser())
app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/tickets', ticketRoutes)
app.use(notFoundHandler)
app.use(errorHandler)

export default app
