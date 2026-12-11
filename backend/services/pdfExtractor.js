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
