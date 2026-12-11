import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, CheckCircle2, FileText, Loader2, Paperclip, Send, Sparkles } from 'lucide-react'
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
  const [uploading, setUploading] = useState(false)
  const [docCount, setDocCount] = useState(0)
  const [lastUploadedName, setLastUploadedName] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    fileApiService
      .getAll()
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setDocCount(list.length)
          setLastUploadedName(list[0].name || '')
        }
      })
      .catch(() => {})
  }, [])

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(aiQuestionSchema),
    defaultValues: { question: '' },
  })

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
      setDocCount((prev) => prev + 1)
      setLastUploadedName(uploaded?.name || selected.name)
      setMode('documents')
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
            How can I help you?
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
              <span>{mode === 'documents' ? 'Searching documents...' : 'Thinking...'}</span>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
        <div className="flex items-center gap-2 rounded-full border border-emerald-500/40 dark:border-indigo-400/50 bg-card px-3 py-2 shadow-[0_8px_30px_rgba(16,185,129,0.14)] dark:shadow-[0_8px_30px_rgba(99,102,241,0.16)] transition-shadow focus-within:border-emerald-600 dark:focus-within:border-indigo-500">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 dark:from-indigo-600 dark:to-violet-600 text-white shadow-sm">
            <Sparkles className="size-4" aria-hidden="true" />
          </div>

          <input
            type="text"
            placeholder={
              mode === 'documents'
                ? 'Ask a question about your uploaded PDFs...'
                : 'Ask anything...'
            }
            disabled={isSubmitting}
            aria-label="Ask AI anything"
            aria-invalid={Boolean(errors.question)}
            className="flex-1 min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
            {...register('question')}
          />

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
            title="Upload PDF"
            aria-label="Upload PDF"
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Paperclip className="size-4" />
            )}
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            aria-label="Send prompt"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 dark:from-indigo-600 dark:to-violet-600 text-white shadow-sm transition-transform hover:scale-105 active:scale-95 disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
          </button>
        </div>

        {/* Minimal inline controls */}
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
          <div className="inline-flex rounded-full bg-muted/60 p-0.5">
            <button
              type="button"
              onClick={() => setMode('documents')}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                mode === 'documents'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'hover:text-foreground'
              }`}
            >
              Documents
            </button>
            <button
              type="button"
              onClick={() => setMode('general')}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                mode === 'general'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'hover:text-foreground'
              }`}
            >
              General
            </button>
          </div>

          {mode === 'documents' && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                uploading
                  ? 'bg-muted text-muted-foreground'
                  : docCount > 0 || lastUploadedName
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'bg-muted/60 text-muted-foreground'
              }`}
            >
              {uploading ? (
                <>
                  <Loader2 className="size-3 animate-spin" />
                  <span>Uploading PDF...</span>
                </>
              ) : lastUploadedName ? (
                <>
                  <CheckCircle2 className="size-3" />
                  <span className="max-w-44 truncate">Uploaded: {lastUploadedName}</span>
                </>
              ) : docCount > 0 ? (
                <>
                  <CheckCircle2 className="size-3" />
                  <span>
                    {docCount} {docCount === 1 ? 'document' : 'documents'} uploaded
                  </span>
                </>
              ) : (
                <span>No document uploaded</span>
              )}
            </span>
          )}
        </div>

        {errors.question && (
          <p className="text-center text-xs text-destructive">{errors.question.message}</p>
        )}
      </form>
    </div>
  )
}
