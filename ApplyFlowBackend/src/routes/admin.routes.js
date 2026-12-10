import { Router } from 'express'
import { requireAuthentication, requireRole } from '../middleware/auth.middleware.js'

const router = Router()

router.get('/access-check', requireAuthentication, requireRole('ADMIN'), (request, response) => {
  response.status(200).json({
    message: 'Admin access granted.',
    user: {
      id: request.user._id.toString(),
      name: request.user.name,
      email: request.user.email,
      role: request.user.role,
    },
  })
})

export default router
