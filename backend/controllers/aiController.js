import { aiConfig } from '../config/aiConfig.js'
import { retryAIRequest } from '../utils/retryAIRequest.js'
import { sanitizeAIOutput } from '../utils/sanitizeAIOutput.js'

const MAX_PROMPT_LENGTH = 2000

export const generateResponse = async (req, res, next) => {
  try {
    const { prompt, title, status, priority, mode } = req.body || {}

    if (typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Task description or prompt is required.',
      })
    }

    if (prompt.trim().length > MAX_PROMPT_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Prompt cannot exceed ${MAX_PROMPT_LENGTH} characters.`,
      })
    }

    if (!aiConfig.ai) {
      return res.status(503).json({
        success: false,
        message: 'GEMINI_API_KEY is not configured in pulseworks-backend/.env.',
      })
    }

    const finalPrompt =
      mode === 'chat'
        ? prompt.trim()
        : `
      You are an AI task summarizer for an enterprise workspace.

      Summarize the following task in 2 to 3 clear sentences.
      - Keep only the important points and recommended next step.
      - Use simple and clear English.
      - Do not invent information.
      - Return only the summary.

      ${title ? `Title: ${title}` : ''}
      ${status ? `Status: ${status}` : ''}
      ${priority ? `Priority: ${priority}` : ''}
      Task Description:
      ${prompt.trim()}
    `

    const response = await retryAIRequest(() =>
      aiConfig.ai.models.generateContent({
        model: aiConfig.model,
        contents: finalPrompt,
      })
    )

    const cleanResponse = sanitizeAIOutput(response.text || '')
    if (!cleanResponse) {
      throw new Error('AI returned an empty response.')
    }

    res.status(200).json({
      success: true,
      model: aiConfig.model,
      response: cleanResponse,
    })
  } catch (error) {
    console.error('Gemini Error:', error.message)
    next(error)
  }
}

export const askDocument = async (req, res, next) => {
  try {
    const { question, docName, docContent } = req.body || {}

    if (typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Question is required.',
      })
    }

    if (question.trim().length > MAX_PROMPT_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Question cannot exceed ${MAX_PROMPT_LENGTH} characters.`,
      })
    }

    if (!aiConfig.ai) {
      return res.status(503).json({
        success: false,
        message: 'GEMINI_API_KEY is not configured in pulseworks-backend/.env.',
      })
    }

    const qaPrompt = `
      You are the PulseWorks AI Document Assistant.
      Answer the user's question concisely using ONLY the document context provided below.
      If the answer is not in the document, say so clearly.

      Document Name: ${docName || 'Workspace Document'}
      Document Content:
      ${docContent || 'No document content provided.'}

      Question: ${question.trim()}
    `

    const response = await retryAIRequest(() =>
      aiConfig.ai.models.generateContent({
        model: aiConfig.model,
        contents: qaPrompt,
      })
    )

    const cleanResponse = sanitizeAIOutput(response.text || '')
    if (!cleanResponse) {
      throw new Error('AI returned an empty response.')
    }

    res.status(200).json({
      success: true,
      model: aiConfig.model,
      response: cleanResponse,
    })
  } catch (error) {
    console.error('Gemini Doc QA Error:', error.message)
    next(error)
  }
}
