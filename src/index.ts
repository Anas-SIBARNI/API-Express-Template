import 'dotenv/config'
import express from 'express'
// import usersRouter from './routes/users'

const app = express()
const PORT = process.env.PORT ?? 3000

app.use(express.json())

// Routes
// app.use('/users', usersRouter)

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok' }))

app.listen(PORT, () => {
  console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`)
})
