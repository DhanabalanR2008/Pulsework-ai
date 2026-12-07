import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  FolderKanban,
  Loader2,
  Paperclip,
  Plus,
  Sparkles,
  Upload,
  User,
  Wand2,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useWorkspace } from '@/context/useWorkspace'
import { fileApiService } from '@/services/fileApiService'
import { aiApiService } from '@/services/aiApiService'
import { taskSchema } from '@/lib/validations'

export function CreateTaskPage() {
  const { users, currentUser, isAdmin, addTask } = useWorkspace()
  const navigate = useNavigate()
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Optional AI Auto-Fill state
  const [showAiFill, setShowAiFill] = useState(false)
  const [aiNote, setAiNote] = useState('')
  const [aiFilling, setAiFilling] = useState(false)
  const [aiError, setAiError] = useState('')

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      status: 'Todo',
      priority: 'Medium',
      assigneeId: users[0]?.id || 'unassigned',
      dueDate: '2026-12-05',
      tagsInput: 'Security, Operations',
    },
  })

  useEffect(() => {
    if (!isAdmin && currentUser?.id) {
      setValue('assigneeId', currentUser.id)
    } else if (users.length > 0) {
      setValue('assigneeId', users[0].id)
    } else {
      setValue('assigneeId', 'unassigned')
    }
  }, [isAdmin, currentUser, users, setValue])

  const previewTitle = useWatch({ control, name: 'title' })
  const previewDescription = useWatch({ control, name: 'description' })
  const previewStatus = useWatch({ control, name: 'status' })
  const previewPriority = useWatch({ control, name: 'priority' })
  const previewAssigneeId = useWatch({ control, name: 'assigneeId' })
  const previewDueDate = useWatch({ control, name: 'dueDate' })
  const previewTags = useWatch({ control, name: 'tagsInput' })
  const previewAttachment = useWatch({ control, name: 'attachment' })

  const handleAiAutoFill = async () => {
    if (!aiNote.trim()) {
      setAiError('Please enter a short description or paragraph to auto-fill.')
      return
    }
    setAiFilling(true)
    setAiError('')
    try {
      const prompt = `Extract task fields from the text below and return ONLY valid JSON (no markdown, no code fences) with keys:
"title" (short clear task title),
"description" (concise task description),
"status" (one of: "Todo", "In Progress", "In Review", "Completed"),
"priority" (one of: "Low", "Medium", "High", "Critical"),
"dueDate" (YYYY-MM-DD, default "2026-12-10" if unspecified),
"tags" (comma-separated string of 1-3 tags).

Text: ${aiNote.trim()}`

      const res = await aiApiService.askPrompt(prompt)
      const raw = (res.response || '').replace(/```json|```/gi, '').trim()
      const parsed = JSON.parse(raw)

      if (parsed.title) setValue('title', String(parsed.title), { shouldValidate: true })
      if (parsed.description) setValue('description', String(parsed.description), { shouldValidate: true })
      if (['Todo', 'In Progress', 'In Review', 'Completed'].includes(parsed.status)) {
        setValue('status', parsed.status)
      }
      if (['Low', 'Medium', 'High', 'Critical'].includes(parsed.priority)) {
        setValue('priority', parsed.priority)
      }
      if (parsed.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(parsed.dueDate)) {
        setValue('dueDate', parsed.dueDate)
      }
      if (parsed.tags) {
        setValue(
          'tagsInput',
          Array.isArray(parsed.tags) ? parsed.tags.join(', ') : String(parsed.tags)
        )
      }
      setShowAiFill(false)
    } catch (err) {
      setAiError(
        err.response?.data?.message ||
          err.message ||
          'Could not auto-fill from that text. Please try again.'
      )
    } finally {
      setAiFilling(false)
    }
  }

  const onSubmit = async (data) => {
    setErrorMsg('')
    setSuccessMsg('')
    const tags = (data.tagsInput || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    try {
      let attachmentFields = {}
      const selectedFile = data.attachment?.[0]
      if (selectedFile) {
        const uploaded = await fileApiService.upload(
          selectedFile,
          currentUser?.name || 'Workspace User',
          currentUser?.role || 'employee'
        )
        attachmentFields = {
          attachmentUrl: uploaded.url,
          attachmentName: uploaded.name,
          attachmentType: uploaded.mimeType || uploaded.resourceType || '',
          attachmentSize: uploaded.sizeLabel || '',
          attachmentPublicId: uploaded.publicId || '',
        }
      }

      const newTask = await addTask({
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        assigneeId: data.assigneeId || 'unassigned',
        dueDate: data.dueDate,
        tags,
        ...attachmentFields,
      })

      setSuccessMsg(`Task ${newTask.id} created successfully! Redirecting to Task Management...`)
      setTimeout(() => {
        navigate('/tasks')
      }, 600)
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to create task.')
    }
  }

  const selectedAssignee = users.find((u) => u.id === previewAssigneeId)
  const selectedFileName = previewAttachment?.[0]?.name

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Create New Enterprise Task
          </h1>
          <p className="text-sm text-muted-foreground">
            Define deliverables, assign team ownership, and attach project files.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowAiFill((prev) => !prev)}
          className="gap-1.5"
        >
          <Wand2 className="size-3.5 text-primary" />
          {showAiFill ? 'Hide AI Auto-Fill' : 'AI Auto-Fill (Optional)'}
        </Button>
      </div>

      {showAiFill && (
        <Card className="border-primary/25 bg-primary/5">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                <Sparkles className="size-3.5" />
                <span>Describe your task in a paragraph — AI will auto-fill the form</span>
              </div>
              <span className="text-[11px] text-muted-foreground">Optional</span>
            </div>

            {aiError && (
              <p className="text-xs text-destructive">{aiError}</p>
            )}

            <textarea
              rows={3}
              value={aiNote}
              onChange={(e) => setAiNote(e.target.value)}
              placeholder="e.g., Prepare Q4 security compliance review and verify all user access permissions by Dec 12. High priority."
              className="flex w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <div className="flex justify-end">
              <Button
                type="button"
                size="sm"
                onClick={handleAiAutoFill}
                disabled={aiFilling}
                className="gap-1.5"
              >
                {aiFilling ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Sparkles className="size-3.5" />
                )}
                {aiFilling ? 'Auto-Filling...' : 'Auto-Fill Form'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card size="sm" className="md:col-span-2 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Task Information</CardTitle>
                <CardDescription className="text-xs">Fill in the details for the deliverable.</CardDescription>
              </div>
              <CardAction>
                <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Plus className="size-4" />
                </div>
              </CardAction>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            {errorMsg && (
              <div className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-destructive">
                <AlertCircle className="size-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-2.5 text-xs text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="task-title">Task Title</Label>
                <Input
                  id="task-title"
                  type="text"
                  placeholder="e.g., Quarterly Security Access Review"
                  aria-invalid={Boolean(errors.title)}
                  {...register('title')}
                />
                {errors.title && (
                  <p className="text-xs text-destructive">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <Label htmlFor="task-desc">Detailed Description</Label>
                <textarea
                  id="task-desc"
                  rows={2}
                  placeholder="Describe scope, requirements, milestones, and blockers..."
                  className="flex w-full rounded-lg border border-input bg-background p-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  {...register('description')}
                />
                {errors.description && (
                  <p className="text-xs text-destructive">{errors.description.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="task-status">Status Pipeline</Label>
                  <select
                    id="task-status"
                    className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    {...register('status')}
                  >
                    <option value="Todo">Todo</option>
                    <option value="In Progress">In Progress</option>
                    <option value="In Review">In Review</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="task-priority">Priority Level</Label>
                  <select
                    id="task-priority"
                    className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    {...register('priority')}
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="task-assignee">Assignee</Label>
                  {isAdmin ? (
                    <select
                      id="task-assignee"
                      className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      {...register('assigneeId')}
                    >
                      {users.length === 0 ? (
                        <option value="unassigned">Unassigned</option>
                      ) : (
                        users.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name} ({u.role.toUpperCase()})
                          </option>
                        ))
                      )}
                    </select>
                  ) : (
                    <Input
                      id="task-assignee"
                      type="text"
                      readOnly
                      disabled
                      value={`${currentUser?.name || 'Current Employee'} (Self)`}
                    />
                  )}
                  {errors.assigneeId && (
                    <p className="text-xs text-destructive">{errors.assigneeId.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="task-due">Target Due Date</Label>
                  <Input
                    id="task-due"
                    type="date"
                    aria-invalid={Boolean(errors.dueDate)}
                    {...register('dueDate')}
                  />
                  {errors.dueDate && (
                    <p className="text-xs text-destructive">{errors.dueDate.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="task-tags">Tags (Comma-separated)</Label>
                  <Input
                    id="task-tags"
                    type="text"
                    placeholder="Security, Audit, Operations"
                    {...register('tagsInput')}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="task-attachment">
                    Attach File (Optional, max 15 MB)
                  </Label>
                  <div className="relative">
                    <input
                      id="task-attachment"
                      type="file"
                      accept="*/*"
                      aria-invalid={Boolean(errors.attachment)}
                      className="sr-only"
                      {...register('attachment')}
                    />
                    <label
                      htmlFor="task-attachment"
                      className="flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-dashed border-input bg-muted/20 px-3 text-xs transition-colors hover:border-indigo-500/60 hover:bg-muted/40"
                    >
                      <span className="flex items-center gap-2 min-w-0 text-muted-foreground">
                        <Upload className="size-3.5 shrink-0 text-indigo-500" />
                        <span className="truncate text-foreground font-medium">
                          {selectedFileName || 'Choose image, PDF, or doc...'}
                        </span>
                      </span>
                      {selectedFileName ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault()
                            setValue('attachment', undefined)
                          }}
                          aria-label="Remove selected file"
                          className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          <X className="size-3.5" />
                        </button>
                      ) : (
                        <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                          Browse
                        </span>
                      )}
                    </label>
                  </div>
                  {errors.attachment && (
                    <p className="text-xs text-destructive">{errors.attachment.message}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/tasks')}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="gap-1.5">
                  <Plus className="size-4" />
                  {isSubmitting ? 'Saving Task...' : 'Save and Publish Task'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card size="sm" className="overflow-hidden border-border shadow-md">
            <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-rose-500" />
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  <span className="size-1.5 rounded-full bg-indigo-500 animate-pulse" />
                  Live Preview
                </span>
                <FolderKanban className="size-4 text-muted-foreground" />
              </div>
              <CardTitle className="mt-2 text-base font-semibold leading-snug">
                {previewTitle || 'Untitled Task'}
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 text-xs">
              <div className="rounded-lg border border-border/60 bg-muted/30 p-2.5">
                <p className="text-muted-foreground line-clamp-3 leading-relaxed">
                  {previewDescription || 'Start typing a description to preview task scope here...'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                  <span className="size-1.5 rounded-full bg-sky-500" />
                  {previewStatus}
                </span>
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    previewPriority === 'Critical'
                      ? 'bg-red-500/15 text-red-600 dark:text-red-300'
                      : previewPriority === 'High'
                        ? 'bg-orange-500/15 text-orange-600 dark:text-orange-300'
                        : previewPriority === 'Medium'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {previewPriority}
                </span>
              </div>

              {previewTags && (
                <div className="flex flex-wrap gap-1">
                  {previewTags
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean)
                    .slice(0, 4)
                    .map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                      >
                        #{tag}
                      </span>
                    ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 border-t border-border pt-2.5 text-[11px]">
                <div className="rounded-md bg-muted/30 p-2">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <User className="size-3" />
                    Assignee
                  </span>
                  <p className="mt-0.5 truncate font-semibold text-foreground">
                    {isAdmin
                      ? selectedAssignee?.name || 'Unassigned'
                      : currentUser?.name || 'Self'}
                  </p>
                </div>
                <div className="rounded-md bg-muted/30 p-2">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Calendar className="size-3" />
                    Due Date
                  </span>
                  <p className="mt-0.5 font-semibold text-foreground">{previewDueDate || '—'}</p>
                </div>
              </div>

              {selectedFileName && (
                <div className="flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                  <Paperclip className="size-3.5 shrink-0" />
                  <span className="truncate">{selectedFileName}</span>
                </div>
              )}
            </CardContent>

            <CardFooter className="bg-muted/30 py-2.5 text-[11px] text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-indigo-500" />
              <span>AI summary ready after publishing</span>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
