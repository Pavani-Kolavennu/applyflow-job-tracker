import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { env } from '../config/env.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const requireAuthentication = asyncHandler(async (request, response, next) => {
  const token = request.cookies?.applyflow_token

  if (!token) {
    return response.status(401).json({ message: 'Authentication required.' })
  }

  let payload
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] })
  } catch {
    return response.status(401).json({ message: 'Authentication required.' })
  }

  const user = await User.findById(payload.sub)
  if (!user) {
    return response.status(401).json({ message: 'Authentication required.' })
  }

  request.user = user
  next()
})

export function requireRole(...allowedRoles) {
  return function checkRole(request, response, next) {
    if (!request.user || !allowedRoles.includes(request.user.role)) {
      return response.status(403).json({ message: 'You do not have permission to access this resource.' })
    }

    next()
  }
}
