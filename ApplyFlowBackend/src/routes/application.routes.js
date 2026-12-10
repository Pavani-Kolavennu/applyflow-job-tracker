import { Router } from 'express'
import Application from '../models/Application.js'
import { createApplicationController } from '../controllers/application.controller.js'
import { requireAuthentication } from '../middleware/auth.middleware.js'
import { validateBody } from '../middleware/validate.middleware.js'
import {
  createApplicationSchema,
  updateApplicationSchema,
} from '../schemas/application.schemas.js'

export function createApplicationRouter({
  applicationModel = Application,
  authenticate = requireAuthentication,
} = {}) {
  const router = Router()
  const controller = createApplicationController(applicationModel)

  router.use(authenticate)
  router.post('/', validateBody(createApplicationSchema), controller.create)
  router.get('/', controller.list)
  router.get('/:id', controller.get)
  router.patch('/:id', validateBody(updateApplicationSchema), controller.update)
  router.delete('/:id', controller.remove)

  return router
}

export default createApplicationRouter()
