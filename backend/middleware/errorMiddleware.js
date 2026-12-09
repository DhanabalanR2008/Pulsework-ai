export const requestLogger = (req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`)
  next()
}

export const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

export const errorHandler = (err, _req, res, _next) => {
  if (err.message?.startsWith('CORS policy blocked')) {
    return res.status(403).json({ success: false, message: err.message })
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message)
    return res.status(400).json({
      success: false,
      message: messages.join(', '),
    })
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${err.value}`,
    })
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'record'
    return res.status(409).json({
      success: false,
      message: `Duplicate ${field}: already exists.`,
    })
  }

  const statusCode = err.statusCode || err.status || (res.statusCode >= 400 ? res.statusCode : 500)
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
  })
}
