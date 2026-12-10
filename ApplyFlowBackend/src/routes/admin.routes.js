import { Router } from 'express'
import Application from '../models/Application.js'
import User from '../models/User.js'
import SupportTicket from '../models/SupportTicket.js'
import { createAdminStatsController } from '../controllers/admin.controller.js'
import { createAdminTicketController } from '../controllers/ticket.controller.js'
import { requireAuthentication, requireRole } from '../middleware/auth.middleware.js'
import { validateBody } from '../middleware/validate.middleware.js'
import { updateTicketSchema } from '../schemas/ticket.schemas.js'

export function createAdminRouter({
  userModel = User,
  applicationModel = Application,
  ticketModel = SupportTicket,
  authenticate = requireAuthentication,
  authorize = requireRole('ADMIN'),
} = {}) {
  const router = Router()
  const stats = createAdminStatsController({ User: userModel, Application: applicationModel })
  const tickets = createAdminTicketController(ticketModel)

  router.get('/access-check', authenticate, authorize, (request, response) => {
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

  router.get('/stats', authenticate, authorize, stats)
  router.get('/tickets', authenticate, authorize, tickets.list)
  router.patch('/tickets/:id', authenticate, authorize, validateBody(updateTicketSchema), tickets.update)
  return router
}

export default createAdminRouter()
