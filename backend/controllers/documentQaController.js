import mongoose from 'mongoose'
import { aiConfig } from '../config/aiConfig.js'
import { FileRecord } from '../models/File.js'
import { retryAIRequest } from '../utils/retryAIRequest.js'
import { sanitizeAIOutput } from '../utils/sanitizeAIOutput.js'
import { searchTenantChunks } from '../utils/pineconeRag.js'
import { recordAuditLog } from '../utils/auditLogger.js'

const MAX_QUESTION_LENGTH = 2000

export const askDocumentQuestion = async (req, res, next) => {
  try {
    const { question, documentId } = req.body || {}

    if (typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Question is required.',
      })
    }

    if (question.trim().length > MAX_QUESTION_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Question cannot exceed ${MAX_QUESTION_LENGTH} characters.`,
      })
    }

    const tenantId = (req.user?.organization || 'Enterprise Workspace').trim()

    if (documentId) {
      if (!mongoose.Types.ObjectId.isValid(documentId)) {
        return res.status(400).json({ success: false, message: 'Invalid documentId.' })
      }
      const doc = await FileRecord.findById(documentId).lean()
      if (!doc) {
        return res.status(404).json({ success: false, message: 'Document not found.' })
      }
      if (doc.tenantId && doc.tenantId !== tenantId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: document belongs to another tenant.',
        })
      }
    }

    if (!aiConfig.ai) {
      return res.status(503).json({
        success: false,
        message: 'GEMINI_API_KEY is not configured.',
      })
    }

    const matches = await searchTenantChunks({
      question: question.trim(),
      tenantId,
      documentId,
      topK: 5,
    })

    if (!matches.length) {
      return res.status(200).json({
        success: true,
        tenantId,
        answer:
          'No relevant document chunks were found for your tenant. Upload a PDF or text document first and try again.',
        sources: [],
      })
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
${question.trim()}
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

    await recordAuditLog(req, {
      actor: req.user?.fullName || 'Workspace User',
      role: req.user?.role || 'employee',
      action: 'DOCUMENT_QA_QUERY',
      resource: documentId ? `doc:${documentId}` : `tenant:${tenantId}`,
      status: 'Success',
    })

    res.status(200).json({
      success: true,
      tenantId,
      model: aiConfig.model,
      answer,
      sources: matches.map((m) => ({
        documentId: m.documentId,
        filename: m.filename,
        chunkIndex: m.chunkIndex,
        score: Number(m.score.toFixed(4)),
      })),
    })
  } catch (err) {
    next(err)
  }
}
