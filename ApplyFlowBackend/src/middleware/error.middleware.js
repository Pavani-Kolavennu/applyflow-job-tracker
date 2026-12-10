export function notFoundHandler(_request, response) {
  response.status(404).json({ message: 'Route not found.' })
}

export function errorHandler(error, _request, response, _next) {
  if (error.code === 11000) {
    return response.status(409).json({ message: 'A record with that value already exists.' })
  }

  const status = Number.isInteger(error.status) ? error.status : 500
  if (status >= 500) {
    console.error('Internal request error.')
  }

  response.status(status).json({
    message: status >= 500 ? 'An unexpected error occurred.' : error.message,
    ...(error.details ? { details: error.details } : {}),
  })
}
