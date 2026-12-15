import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  console.log('[mongodb] MONGODB_URI not configured')
}

let isConnected = false

export async function connectToDatabase() {
  if (isConnected) {
    return mongoose.connection
  }

  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI not configured')
  }

  try {
    await mongoose.connect(MONGODB_URI)
    isConnected = true
    console.log('[mongodb] Connected to MongoDB')
    return mongoose.connection
  } catch (error) {
    console.error('[mongodb] Connection error:', error)
    throw error
  }
}

export function getMongoConnection() {
  return mongoose.connection
}
