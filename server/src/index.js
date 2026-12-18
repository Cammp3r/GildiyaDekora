import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createNotifyRouter } from './routes/notify.js'

const currentDir = dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: resolve(currentDir, '../.env') })

const app = express()

const frontendUrl = String(process.env.FRONTEND_URL ?? '').trim() || 'http://localhost:5173'
const corsOrigins = String(process.env.CORS_ORIGIN ?? frontendUrl)
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean)

const restrictedCors = cors({
  origin(origin, callback) {
    if (!origin || corsOrigins.length === 0 || corsOrigins.includes(origin)) {
      return callback(null, true)
    }

    return callback(new Error('Not allowed by CORS'))
  },
  credentials: true,
})

app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: false }))

app.use(
  '/api/notify',
  restrictedCors,
  createNotifyRouter({
    telegramBotToken: String(process.env.TELEGRAM_BOT_TOKEN ?? '').trim(),
    telegramChatId: String(process.env.TELEGRAM_CHAT_ID ?? '').trim(),
  })
)

// Public, lightweight endpoint for external uptime monitoring; no database calls.
app.get('/ping', (_req, res) => {
  res.set('Cache-Control', 'no-store').status(200).type('text/plain').send('OK')
})

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.get('/', (_req, res) => {
  res.json({ ok: true, service: 'gildiyadekora-server' })
})

app.use((error, _req, res, _next) => {
  console.error(error)
  res.status(500).json({ error: 'Internal server error' })
})

const port = Number(process.env.PORT ?? 3001)
const server = app.listen(port, () => {
  console.log(`Server is running on port ${port}`)
})

async function shutdown(signal) {
  console.log(`Received ${signal}, shutting down...`)
  server.close(() => {
    process.exit(0)
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
