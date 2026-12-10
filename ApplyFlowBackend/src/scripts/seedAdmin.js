import mongoose from 'mongoose'
import { env } from '../config/env.js'
import { connectDatabase } from '../config/database.js'
import User from '../models/User.js'

async function seedAdmin() {
  if (!env.ADMIN_NAME || !env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    throw new Error('ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be configured to seed an admin.')
  }

  await connectDatabase(env.MONGODB_URI)
  const email = env.ADMIN_EMAIL.trim().toLowerCase()
  const existingUser = await User.findOne({ email })

  if (existingUser) {
    if (existingUser.role !== 'ADMIN') {
      throw new Error('The configured admin email belongs to a non-admin account; no role changes were made.')
    }
    console.log('The configured admin account already exists.')
    return
  }

  await User.create({
    name: env.ADMIN_NAME,
    email,
    password: env.ADMIN_PASSWORD,
    role: 'ADMIN',
  })
  console.log('Admin account created.')
}

seedAdmin()
  .catch((error) => {
    console.error(`Admin seed failed: ${error.message}`)
    process.exitCode = 1
  })
  .finally(async () => {
    await mongoose.disconnect()
  })
