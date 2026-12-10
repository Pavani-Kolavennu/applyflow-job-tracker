import { Router } from 'express'
import SupportTicket from '../models/SupportTicket.js'
import { createUserTicketController } from '../controllers/ticket.controller.js'
import { requireAuthentication, requireRole } from '../middleware/auth.middleware.js'
import { validateBody } from '../middleware/validate.middleware.js'
import { createTicketSchema } from '../schemas/ticket.schemas.js'

export function createTicketRouter({
  ticketModel = SupportTicket,
  authenticate = requireAuthentication,
  authorize = requireRole('USER'),
} = {}) {
  const router = Router()
  const controller = createUserTicketController(ticketModel)

  router.use(authenticate, authorize)
  router.post('/', validateBody(createTicketSchema), controller.create)
  router.get('/', controller.list)
  router.get('/:id', controller.get)
  return router
}

export default createTicketRouter()
