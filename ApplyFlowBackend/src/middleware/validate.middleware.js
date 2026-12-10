export function validateBody(schema) {
  return function validateRequestBody(request, _response, next) {
    const result = schema.safeParse(request.body)

    if (!result.success) {
      const error = new Error('Request validation failed.')
      error.status = 400
      error.details = result.error.issues.map(({ path, message }) => ({
        field: path.join('.'),
        message,
      }))
      return next(error)
    }

    request.body = result.data
    next()
  }
}
