import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI || process.env.DATABASE_URL

let cached: typeof mongoose | null = null

export async function connectToDatabase() {
  if (!MONGODB_URI) {
    console.error('[connectToDatabase] MONGODB_URI not defined')
    throw new Error('Please define the MONGODB_URI environment variable')
  }

  if (cached) {
    return cached
  }

  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    })
    cached = mongoose
    console.log('[connectToDatabase] MongoDB connected successfully')
    return cached
  } catch (error) {
    console.error('[connectToDatabase] MongoDB connection error:', error)
    throw error
  }
}

export { mongoose }
