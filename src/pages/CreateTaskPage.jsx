import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  CheckCircle2,
  FolderKanban,
  Plus,
  Sparkles,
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
import { taskSchema } from '@/lib/validations'

export function CreateTaskPage() {
  const { users, addTask } = useWorkspace()
  const navigate = useNavigate()
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      status: 'Todo',
      priority: 'Medium',
      assigneeId: users[0]?.id || 'unassigned',
      dueDate: '2026-12-05',
      tagsInput: 'Security, MERN',
    },
  })

  useEffect(() => {
    if (users.length > 0) {
      setValue('assigneeId', users[0].id)
    } else {
      setValue('assigneeId', 'unassigned')
    }
  }, [users, setValue])

  const previewTitle = useWatch({ control, name: 'title' })
  const previewDescription = useWatch({ control, name: 'description' })
  const previewStatus = useWatch({ control, name: 'status' })
  const previewPriority = useWatch({ control, name: 'priority' })
  const previewAssigneeId = useWatch({ control, name: 'assigneeId' })
  const previewDueDate = useWatch({ control, name: 'dueDate' })

  const onSubmit = async (data) => {
    setErrorMsg('')
    setSuccessMsg('')
    const tags = (data.tagsInput || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    try {
      const newTask = await addTask({
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        assigneeId: data.assigneeId || 'unassigned',
        dueDate: data.dueDate,
        tags,
      })

      setSuccessMsg(`Task ${newTask.id} created successfully! Redirecting to Task Management...`)
      setTimeout(() => {
        navigate('/tasks')
      }, 600)
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to create task in MongoDB.')
    }
  }

  const selectedAssignee = users.find((u) => u.id === previewAssigneeId)

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Create New Enterprise Task
        </h1>
        <p className="text-sm text-muted-foreground">
          Define deliverables, assign team ownership, and configure priority pipelines.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Task Information</CardTitle>
                <CardDescription>Fill in the details for the organizational deliverable.</CardDescription>
              </div>
              <CardAction>
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Plus className="size-4" />
                </div>
              </CardAction>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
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

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="task-title">Task Title</Label>
                <Input
                  id="task-title"
                  type="text"
                  placeholder="e.g., Implement Distributed Audit Log Telemetry"
                  aria-invalid={Boolean(errors.title)}
                  {...register('title')}
                />
                {errors.title && (
                  <p className="text-xs text-destructive">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="task-desc">Detailed Description</Label>
                <textarea
                  id="task-desc"
                  rows={4}
                  placeholder="Describe scope, architectural requirements, milestones, and blockers..."
                  className="flex w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  {...register('description')}
                />
                {errors.description && (
                  <p className="text-xs text-destructive">{errors.description.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                  <select
                    id="task-assignee"
                    className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    {...register('assigneeId')}
                  >
                    {users.length === 0 ? (
                      <option value="unassigned">Unassigned (Create users in Users tab)</option>
                    ) : (
                      users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.role.toUpperCase()})
                        </option>
                      ))
                    )}
                  </select>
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

              <div className="space-y-1.5">
                <Label htmlFor="task-tags">Tags (Comma-separated)</Label>
                <Input
                  id="task-tags"
                  type="text"
                  placeholder="Security, Audit, MERN"
                  {...register('tagsInput')}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/tasks')}
                >
                  Cancel
                </Button>
                <Button type="submit" className="gap-1.5">
                  <Plus className="size-4" />
                  Save and Publish Task
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <FolderKanban className="size-3.5" />
                <span>Live Card Preview</span>
              </div>
              <CardTitle className="text-base truncate mt-1">
                {previewTitle || 'Untitled Task'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <p className="text-muted-foreground line-clamp-3">
                {previewDescription || 'No description entered yet.'}
              </p>

              <div className="flex flex-wrap gap-1.5">
                <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-semibold text-foreground">
                  {previewStatus}
                </span>
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                    previewPriority === 'Critical'
                      ? 'bg-destructive/15 text-destructive'
                      : previewPriority === 'High'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                  }`}
                >
                  {previewPriority}
                </span>
              </div>

              <div className="border-t border-border pt-2 text-[11px] text-muted-foreground space-y-1">
                <div>Assignee: <strong className="text-foreground">{selectedAssignee?.name}</strong></div>
                <div>Due Date: <strong className="text-foreground">{previewDueDate}</strong></div>
              </div>
            </CardContent>
            <CardFooter className="bg-muted/30 text-[11px] text-muted-foreground flex items-center gap-1">
              <Sparkles className="size-3 text-primary" />
              <span>AI Summarization available upon save</span>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
