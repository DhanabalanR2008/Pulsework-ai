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
