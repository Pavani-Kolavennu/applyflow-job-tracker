import { Router } from 'express'
import {
  getCurrentUser,
  login,
  logout,
  register,
} from '../controllers/auth.controller.js'
import { requireAuthentication } from '../middleware/auth.middleware.js'
import { validateBody } from '../middleware/validate.middleware.js'
import { loginSchema, registrationSchema } from '../schemas/auth.schemas.js'

const router = Router()

router.post('/register', validateBody(registrationSchema), register)
router.post('/login', validateBody(loginSchema), login)
router.post('/logout', logout)
router.get('/me', requireAuthentication, getCurrentUser)

export default router
