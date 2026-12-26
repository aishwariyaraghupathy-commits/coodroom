export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found.` })
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  if (error?.name === 'ValidationError') {
    const message = Object.values(error.errors)[0]?.message || 'Invalid request.'
    return res.status(400).json({ message })
  }

  const status = error.status || 500
  if (status >= 500) console.error(error)
  return res.status(status).json({
    message: status >= 500 ? 'An unexpected server error occurred.' : error.message,
  })
}
