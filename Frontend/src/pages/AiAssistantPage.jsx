import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, Loader2, Send, Sparkles } from 'lucide-react'
import { useWorkspace } from '@/context/useWorkspace'
import { aiApiService } from '@/services/aiApiService'
import { aiQuestionSchema } from '@/lib/validations'

export function AiAssistantPage() {
  const { currentUser } = useWorkspace()
  const [messages, setMessages] = useState([])
  const [errorMsg, setErrorMsg] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(aiQuestionSchema),
    defaultValues: { question: '' },
  })

  const onSubmit = async (data) => {
    setErrorMsg('')
    try {
      const res = await aiApiService.askPrompt(data.question)
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          question: data.question,
          answer: res.response,
        },
      ])
      reset()
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || err.message || 'Unable to get a response right now.'
      )
    }
  }

  const firstName = (currentUser?.name || 'there').split(' ')[0]

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-2xl flex-col justify-center py-6 space-y-8">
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
          <p className="text-2xl sm:text-3xl font-normal tracking-tight text-muted-foreground/70">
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
                <div className="max-w-[85%] rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground whitespace-pre-wrap shadow-xs">
                  {item.answer}
                </div>
              </div>
            </div>
          ))}

          {isSubmitting && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground pl-1">
              <Loader2 className="size-3.5 animate-spin text-emerald-600 dark:text-indigo-500" />
              <span>Thinking...</span>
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
            placeholder="Ask anything, generate ideas, or create actions ..."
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
          <p className="px-4 text-xs text-destructive">{errors.question.message}</p>
        )}
      </form>
    </div>
  )
}
