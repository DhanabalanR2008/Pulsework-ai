function cleanString(value) {
  return value
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/[<>]/g, '')
    .trim()
}

export function sanitizeValue(value) {
  if (typeof value === 'string') {
    return cleanString(value)
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item))
  }
  if (value && typeof value === 'object') {
    const clean = {}
    for (const [key, val] of Object.entries(value)) {
      // Prevent MongoDB operator injection ($gt, $ne, $where, dotted paths)
      if (key.startsWith('$') || key.includes('.')) {
        continue
      }
      clean[key] = sanitizeValue(val)
    }
    return clean
  }
  return value
}

export function sanitizeInput(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body)
  }
  if (req.query && typeof req.query === 'object') {
    const cleanQuery = sanitizeValue(req.query)
    for (const key of Object.keys(req.query)) {
      delete req.query[key]
    }
    Object.assign(req.query, cleanQuery)
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeValue(req.params)
  }
  next()
}

export function pickAllowedFields(source, allowedFields) {
  const result = {}
  if (!source || typeof source !== 'object') return result
  for (const field of allowedFields) {
    if (source[field] !== undefined) {
      result[field] = source[field]
    }
  }
  return result
}
