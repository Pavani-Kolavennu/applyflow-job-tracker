import mongoose from 'mongoose'
import { asyncHandler } from '../utils/asyncHandler.js'

function isValidApplicationId(id) {
  return mongoose.isValidObjectId(id)
}

function validateApplicationId(id, response) {
  if (!isValidApplicationId(id)) {
    response.status(400).json({ message: 'Invalid application ID.' })
    return false
  }

  return true
}

export function createApplicationController(Application) {
  return {
    create: asyncHandler(async (request, response) => {
      const application = await Application.create({
        ...request.body,
        user: request.user._id,
      })
      response.status(201).json({ application })
    }),

    list: asyncHandler(async (request, response) => {
      const applications = await Application.find({ user: request.user._id })
        .sort({ createdAt: -1 })
      response.status(200).json({ applications })
    }),

    get: asyncHandler(async (request, response) => {
      if (!validateApplicationId(request.params.id, response)) return

      const application = await Application.findOne({
        _id: request.params.id,
        user: request.user._id,
      })

      if (!application) {
        return response.status(404).json({ message: 'Application not found.' })
      }

      response.status(200).json({ application })
    }),

    update: asyncHandler(async (request, response) => {
      if (!validateApplicationId(request.params.id, response)) return

      const application = await Application.findOneAndUpdate(
        {
          _id: request.params.id,
          user: request.user._id,
        },
        request.body,
        { new: true, runValidators: true },
      )

      if (!application) {
        return response.status(404).json({ message: 'Application not found.' })
      }

      response.status(200).json({ application })
    }),

    remove: asyncHandler(async (request, response) => {
      if (!validateApplicationId(request.params.id, response)) return

      const result = await Application.deleteOne({
        _id: request.params.id,
        user: request.user._id,
      })

      if (result.deletedCount === 0) {
        return response.status(404).json({ message: 'Application not found.' })
      }

      response.status(200).json({ message: 'Application deleted successfully.' })
    }),
  }
}
