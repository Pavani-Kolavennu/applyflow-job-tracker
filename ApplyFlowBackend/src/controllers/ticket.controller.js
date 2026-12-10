import mongoose from 'mongoose'
import { asyncHandler } from '../utils/asyncHandler.js'

function validId(id) {
  return mongoose.isValidObjectId(id)
}

function invalidId(response) {
  response.status(400).json({ message: 'Invalid ticket ID.' })
}

export function createUserTicketController(Ticket) {
  return {
    create: asyncHandler(async (request, response) => {
      const ticket = await Ticket.create({
        ...request.body,
        user: request.user._id,
      })
      response.status(201).json({ ticket })
    }),

    list: asyncHandler(async (request, response) => {
      const tickets = await Ticket.find({ user: request.user._id }).sort({ updatedAt: -1 })
      response.status(200).json({ tickets })
    }),

    get: asyncHandler(async (request, response) => {
      if (!validId(request.params.id)) return invalidId(response)
      const ticket = await Ticket.findOne({
        _id: request.params.id,
        user: request.user._id,
      })
      if (!ticket) return response.status(404).json({ message: 'Support ticket not found.' })
      response.status(200).json({ ticket })
    }),
  }
}

export function createAdminTicketController(Ticket) {
  return {
    list: asyncHandler(async (_request, response) => {
      const tickets = await Ticket.find({})
        .populate('user', 'name email')
        .sort({ updatedAt: -1 })
      response.status(200).json({ tickets })
    }),

    update: asyncHandler(async (request, response) => {
      if (!validId(request.params.id)) return invalidId(response)
      const updates = {}
      if (request.body.status) updates.status = request.body.status
      if (request.body.reply) {
        updates.$push = {
          replies: { message: request.body.reply, authorRole: 'ADMIN' },
        }
      }

      const ticket = await Ticket.findByIdAndUpdate(
        request.params.id,
        updates,
        { new: true, runValidators: true },
      ).populate('user', 'name email')

      if (!ticket) return response.status(404).json({ message: 'Support ticket not found.' })
      response.status(200).json({ ticket })
    }),
  }
}
