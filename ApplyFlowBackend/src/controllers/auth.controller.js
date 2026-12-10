import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User, { toSafeUser } from '../models/User.js'
import { authCookieOptions, env } from '../config/env.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { DuplicateUserError, registerUser } from '../services/auth.service.js'

function setAuthenticationCookie(response, userId) {
  const token = jwt.sign({ sub: userId.toString() }, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: env.JWT_EXPIRES_IN,
  })
  const { exp } = jwt.decode(token)

  response.cookie('applyflow_token', token, {
    ...authCookieOptions,
    maxAge: exp * 1000 - Date.now(),
  })
}

export const register = asyncHandler(async (request, response) => {
  try {
    await registerUser(User, request.body)
  } catch (error) {
    if (error instanceof DuplicateUserError) {
      return response.status(409).json({ message: error.message })
    }
    throw error
  }

  response.status(201).json({
    message: 'Registration request processed. You can now try signing in.',
  })
})

export const login = asyncHandler(async (request, response) => {
  const email = request.body.email.trim().toLowerCase()
  const user = await User.findOne({ email }).select('+password')
  const passwordMatches = user
    ? await bcrypt.compare(request.body.password, user.password)
    : false

  if (!passwordMatches) {
    return response.status(401).json({ message: 'Invalid email or password.' })
  }

  setAuthenticationCookie(response, user._id)
  response.status(200).json({ user: toSafeUser(user) })
})

export function logout(_request, response) {
  response.clearCookie('applyflow_token', authCookieOptions)
  response.status(200).json({ message: 'Signed out successfully.' })
}

export const getCurrentUser = asyncHandler(async (request, response) => {
  response.status(200).json({ user: toSafeUser(request.user) })
})
