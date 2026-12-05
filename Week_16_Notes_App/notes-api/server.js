import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { connectDB } from './config/db.js'
import authRouter from './routes/auth.js'
import notesRouter from './routes/notes.js'
import tagsRouter from './routes/tags.js'
import { logger } from './middleware/logger.js'
import { requestCounter, getStats } from './middleware/requestCounter.js'
import { notFound, errorHandler } from './middleware/errorHandlers.js'

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors(), logger, requestCounter, express.json())

app.get('/stats', getStats)
app.use('/auth', authRouter)
app.use('/notes', notesRouter)
app.use('/tags', tagsRouter)

app.use(notFound, errorHandler)

await connectDB()

app.listen(PORT, () => {
  console.log(`notes-api running on http://localhost:${PORT}`)
})
