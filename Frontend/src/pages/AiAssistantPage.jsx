import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, FileText, Loader2, Send, Sparkles, Upload } from 'lucide-react'
import { useWorkspace } from '@/context/useWorkspace'
import { aiApiService } from '@/services/aiApiService'
import { fileApiService } from '@/services/fileApiService'
import { documentQaService } from '@/services/documentQaService'
import { aiQuestionSchema } from '@/lib/validations'

export function AiAssistantPage() {
  const { currentUser } = useWorkspace()
  const [mode, setMode] = useState('documents')
  const [messages, setMessages] = useState([])
  const [errorMsg, setErrorMsg] = useState('')
  const [files, setFiles] = useState([])
  const [selectedDocId, setSelectedDocId] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(aiQuestionSchema),
    defaultValues: { question: '' },
  })

  const loadFiles = async () => {
    try {
      const list = await fileApiService.getAll()
      setFiles(Array.isArray(list) ? list : [])
    } catch {
      // ignore initial fetch error
    }
  }

  useEffect(() => {
    loadFiles()
  }, [])

  const handleFileUpload = async (event) => {
    const selected = event.target.files?.[0]
    if (!selected) return
    setErrorMsg('')
    setUploading(true)
    try {
      const uploaded = await fileApiService.upload(
        selected,
        currentUser?.name || 'Workspace User',
        currentUser?.role || 'employee'
      )
      setFiles((prev) => [uploaded, ...prev])
      setSelectedDocId(uploaded._id)
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Document upload failed.')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  const onSubmit = async (data) => {
    setErrorMsg('')
    try {
      if (mode === 'documents') {
        const res = await documentQaService.askQuestion({
          question: data.question,
          documentId: selectedDocId || undefined,
        })
        setMessages((prev) => [
          ...prev,
          {
            id: `msg-${Date.now()}`,
            question: data.question,
            answer: res.answer,
            sources: res.sources || [],
          },
        ])
      } else {
        const res = await aiApiService.askPrompt(data.question)
        setMessages((prev) => [
          ...prev,
          {
            id: `msg-${Date.now()}`,
            question: data.question,
            answer: res.response,
            sources: [],
          },
        ])
      }
      reset()
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || err.message || 'Unable to get a response right now.'
      )
    }
  }

  const firstName = (currentUser?.name || 'there').split(' ')[0]

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-2xl flex-col justify-center py-6 space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMode('documents')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'documents'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Ask Attached Documents (Pinecone RAG)
          </button>
          <button
            type="button"
            onClick={() => setMode('general')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'general'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            General AI Chat
          </button>
        </div>

        {mode === 'documents' && (
          <div className="flex items-center gap-2">
            <select
              value={selectedDocId}
              onChange={(e) => setSelectedDocId(e.target.value)}
              aria-label="Select document scope"
              className="h-8 max-w-44 rounded-lg border border-input bg-background px-2 text-xs outline-none"
            >
              <option value="">All Tenant Documents ({files.length})</option>
              {files.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name}
                </option>
              ))}
            </select>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.md,.csv,.json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-input bg-background px-2.5 text-xs font-medium hover:bg-muted disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Upload className="size-3.5" />
              )}
              <span>{uploading ? 'Indexing...' : 'Upload PDF'}</span>
            </button>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {messages.length === 0 ? (
        <div className="text-center space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            Hello, {firstName}.
          </h1>
          <p className="text-xl sm:text-2xl font-normal tracking-tight text-muted-foreground/70">
            {mode === 'documents'
              ? 'Upload a PDF and ask questions about your documents.'
              : 'How can I help you?'}
          </p>
        </div>
      ) : (
        <div className="max-h-[26rem] overflow-y-auto space-y-4 pr-1">
          {messages.map((item) => (
            <div key={item.id} className="space-y-2.5">
              <div className="flex justify-end">
                <div className="max-w-[80%] rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-indigo-600 dark:to-violet-600 px-4 py-2.5 text-sm text-white shadow-xs">
                  {item.question}
                </div>
              </div>
              <div className="flex justify-start">
                <div className="max-w-[85%] space-y-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground whitespace-pre-wrap shadow-xs">
                  <p>{item.answer}</p>
                  {item.sources?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
                      {item.sources.map((src, idx) => (
                        <span
                          key={`${src.documentId}-${src.chunkIndex}-${idx}`}
                          className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                        >
                          <FileText className="size-2.5" />
                          {src.filename} (chunk {src.chunkIndex})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isSubmitting && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground pl-1">
              <Loader2 className="size-3.5 animate-spin text-emerald-600 dark:text-indigo-500" />
              <span>
                {mode === 'documents'
                  ? 'Searching Pinecone vectors & generating answer...'
                  : 'Thinking...'}
              </span>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-2">
        <div className="flex items-center gap-3 rounded-full border border-emerald-500/40 dark:border-indigo-400/50 bg-card px-3.5 py-2.5 shadow-[0_8px_30px_rgba(16,185,129,0.14)] dark:shadow-[0_8px_30px_rgba(99,102,241,0.16)] transition-shadow focus-within:border-emerald-600 dark:focus-within:border-indigo-500">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 dark:from-indigo-600 dark:to-violet-600 text-white shadow-sm">
            <Sparkles className="size-4" aria-hidden="true" />
          </div>

          <input
            type="text"
            placeholder={
              mode === 'documents'
                ? 'Ask a question about your uploaded PDFs or documents...'
                : 'Ask anything, generate ideas, or create actions ...'
            }
            disabled={isSubmitting}
            aria-label="Ask AI anything"
            aria-invalid={Boolean(errors.question)}
            className="flex-1 min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
            {...register('question')}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            aria-label="Send prompt"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 dark:from-indigo-600 dark:to-violet-600 text-white shadow-sm transition-transform hover:scale-105 active:scale-95 disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
          </button>
        </div>

        {errors.question && (
          <p className="text-center text-xs text-destructive">{errors.question.message}</p>
        )}
      </form>
    </div>
  )
}
