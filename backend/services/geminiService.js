import { aiConfig } from '../config/aiConfig.js'
import { retryAIRequest } from '../utils/retryAIRequest.js'
import { sanitizeAIOutput } from '../utils/sanitizeAIOutput.js'

export async function answerDocumentQuestion({ question, matches }) {
  if (!aiConfig.ai) {
    throw new Error('GEMINI_API_KEY is not configured.')
  }

  const contextBlock = matches
    .map(
      (m, idx) =>
        `[Source ${idx + 1} - ${m.filename} (chunk ${m.chunkIndex})]:\n${m.text}`
    )
    .join('\n\n')

  const ragPrompt = `
You are PulseWorks AI Document Assistant.
Answer the user's question ONLY using the provided document excerpts below.
- If the answer is not in the excerpts, say so clearly.
- Keep the answer accurate, concise, and cite the source filename(s).

Document Excerpts:
${contextBlock}

User Question:
${question}
`

  const aiResult = await retryAIRequest(() =>
    aiConfig.ai.models.generateContent({
      model: aiConfig.model,
      contents: ragPrompt,
    })
  )

  const answer = sanitizeAIOutput(aiResult.text || '')
  if (!answer) {
    throw new Error('AI returned an empty answer.')
  }

  return answer
}
