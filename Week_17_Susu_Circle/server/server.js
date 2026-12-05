import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import { connectDB } from './config/db.js'
import { errorHandler } from './middleware/errorHandler.js'
import { logger } from './middleware/logger.js'
import { notFound } from './middleware/notFound.js'
import authRouter from './routes/auth.js'
import contributionsRouter from './routes/contributions.js'
import groupsRouter from './routes/groups.js'
import membersRouter from './routes/members.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '.env') })

const ENDPOINTS = [
  'POST /auth/register',
  'POST /auth/login',
  'GET /groups',
  'GET /groups/mine',
  'GET /groups/:id',
  'GET /groups/:id/contributions',
  'POST /groups',
  'PATCH /groups/:id',
  'DELETE /groups/:id',
  'GET /members',
  'GET /members?groupId=<id>',
  'POST /members',
  'PATCH /members/:id',
  'DELETE /members/:id',
  'GET /contributions',
  'GET /contributions?groupId=<id>',
  'POST /contributions',
  'DELETE /contributions/:id',
]

/**
 * Builds and configures the Express application with middleware, routers, and error handlers.
 */
export function createApp() {
  const app = express()

  const allowedOrigins = (process.env.CLIENT_URL ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  app.use(
    cors({
      origin: allowedOrigins.length > 0 ? allowedOrigins : false,
      credentials: true,
    }),
  )
  app.use(express.json())
  app.use(logger)

  app.get('/', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      name: 'susu-circle-api',
      endpoints: ENDPOINTS,
    })
  })

  app.use('/auth', authRouter)
  app.use('/groups', groupsRouter)
  app.use('/members', membersRouter)
  app.use('/contributions', contributionsRouter)

  app.use(notFound)
  app.use(errorHandler)

  return app
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isEntrypoint) {
  const PORT = Number(process.env.PORT) || 4000
  const app = createApp()

  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Susu Circle API listening on port ${PORT}`)
      })
    })
    .catch((err) => {
      console.error('Failed to connect to MongoDB:', err.message)
      process.exit(1)
    })
}
