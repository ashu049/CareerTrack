
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
require('dotenv').config()

const applicationRoutes = require('./routes/applicationRoutes')
const authRoutes = require('./routes/authRoutes')

const app = express()

// Allow requests from the deployed Vercel frontend
app.use(cors({
  origin: 'https://career-track-psi-eight.vercel.app',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}))

app.use(express.json())

// Log every incoming request
app.use((req, res, next) => {
  console.log('REQUEST:', req.method, req.originalUrl)
  next()
})

// Test route
app.get('/', (req, res) => {
  res.send('CareerTrack Backend is Running!')
})

// Authentication routes
app.use('/api/auth', authRoutes)

// Application routes
app.use('/api/applications', applicationRoutes)

// Handle unknown routes
app.use((req, res) => {
  console.log('ROUTE NOT FOUND:', req.originalUrl)

  res.status(404).json({
    message: 'API route not found',
    path: req.originalUrl
  })
})

// Connect MongoDB
const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)

    console.log('MongoDB Connected Successfully!')

    const PORT = process.env.PORT || 5000

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('MongoDB Connection Failed:', error.message)
    process.exit(1)
  }
}

startServer()
