import mongoose from 'mongoose'

export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Add it to ApplyFlowBackend/.env.')
  }

  try {
    await mongoose.connect(uri)
    console.log('Connected to MongoDB.')
  } catch {
    throw new Error('MongoDB connection failed. Check MONGODB_URI and database availability.')
  }
}
