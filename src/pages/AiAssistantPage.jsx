import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Bot, FileText, Search, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useWorkspace } from '@/context/useWorkspace'
import { aiQuestionSchema } from '@/lib/validations'

export function AiAssistantPage() {
  const { documents, selectedDoc, setSelectedDocId, docQaHistory, askDocumentQuestion } =
    useWorkspace()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(aiQuestionSchema),
    defaultValues: { question: '' },
  })

  const onSubmit = (data) => {
    askDocumentQuestion(data.question)
    reset()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          AI Document Intelligence &amp; Summarization
        </h1>
        <p className="text-sm text-muted-foreground">
          Ask natural-language questions grounded in organizational specifications and policies.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="size-4 text-primary" />
              <div>
                <CardTitle className="text-base">Indexed Documents</CardTitle>
                <CardDescription>Select a document to ground questions</CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            <div className="space-y-1.5">
              {documents.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`w-full rounded-lg border p-2.5 text-left text-xs transition-colors ${
                    selectedDoc?.id === doc.id
                      ? 'border-primary bg-primary/5 ring-1 ring-primary'
                      : 'border-border hover:bg-muted/50'
                  }`}
                >
                  <p className="font-semibold text-foreground truncate">{doc.name}</p>
                  <p className="mt-0.5 text-muted-foreground text-[11px]">
                    {doc.type} · {doc.size} · Uploaded by {doc.uploadedBy}
                  </p>
                </button>
              ))}
            </div>

            {selectedDoc && (
              <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs space-y-1">
                <p className="font-semibold text-foreground">Extracted Content Preview</p>
                <p className="text-muted-foreground leading-relaxed line-clamp-6 text-[11px]">
                  {selectedDoc.content}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Grounded AI Document Assistant</CardTitle>
                <CardDescription>
                  Inference target: <strong className="text-foreground">{selectedDoc?.name || 'All Files'}</strong>
                </CardDescription>
              </div>
              <Sparkles className="size-4 text-primary" />
            </div>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col gap-4">
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-1">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Ask a question about roles, encryption, token expiration, audit logs..."
                    aria-invalid={Boolean(errors.question)}
                    className="pl-8 text-sm"
                    {...register('question')}
                  />
                </div>
                <Button type="submit" className="gap-1.5">
                  <Bot className="size-4" />
                  Ask AI
                </Button>
              </div>
              {errors.question && (
                <p className="text-xs text-destructive">{errors.question.message}</p>
              )}
            </form>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {docQaHistory.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-border bg-muted/20 p-3.5 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="font-semibold text-foreground">Q: {item.question}</span>
                    <span className="font-mono text-[10px] bg-muted px-1.5 py-0.5 rounded">
                      {item.docName}
                    </span>
                  </div>
                  <p className="leading-relaxed text-foreground/90 text-xs">
                    <strong className="text-primary font-semibold">PulseWorks AI:</strong> {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
