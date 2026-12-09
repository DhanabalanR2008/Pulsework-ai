import sanitizeHtml from 'sanitize-html'

export function sanitizeAIOutput(output) {
  if (typeof output !== 'string') {
    return ''
  }

  return sanitizeHtml(output, {
    allowedTags: [],
    allowedAttributes: {},
  }).trim()
}
