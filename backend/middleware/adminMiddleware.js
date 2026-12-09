export const adminOnly = (req, _res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    const error = new Error('Access denied. Administrator privileges required.')
    error.statusCode = 403
    return next(error)
  }
  next()
}
