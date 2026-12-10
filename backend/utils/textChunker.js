import { PDFParse } from 'pdf-parse'

const TEXT_EXTENSIONS = new Set(['txt', 'md', 'csv', 'json'])

export async function extractTextFromBuffer(buffer, mimeType = '', originalName = '') {
  if (!buffer || !buffer.length) return ''

  const ext = originalName.split('.').pop()?.toLowerCase() || ''
  const isPdf = mimeType === 'application/pdf' || ext === 'pdf'

  if (isPdf) {
    const parser = new PDFParse({ data: buffer })
    try {
      const result = await parser.getText()
      return (result?.text || '').trim()
    } finally {
      await parser.destroy().catch(() => {})
    }
  }

  if (mimeType.startsWith('text/') || TEXT_EXTENSIONS.has(ext)) {
    return buffer.toString('utf8').trim()
  }

  return ''
}

export function chunkText(text, { chunkSize = 800, overlap = 150 } = {}) {
  const normalized = String(text || '').replace(/\r\n/g, '\n').replace(/\s+/g, ' ').trim()
  if (!normalized) return []
  if (normalized.length <= chunkSize) return [normalized]

  const chunks = []
  let start = 0
  const step = Math.max(1, chunkSize - overlap)

  while (start < normalized.length) {
    const end = Math.min(normalized.length, start + chunkSize)
    const slice = normalized.slice(start, end).trim()
    if (slice) chunks.push(slice)
    if (end >= normalized.length) break
    start += step
  }

  return chunks
}
