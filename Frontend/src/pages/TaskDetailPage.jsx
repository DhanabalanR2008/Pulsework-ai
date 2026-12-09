import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Bot, ExternalLink, Paperclip, Save, Sparkles, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useWorkspace } from '@/context/useWorkspace'
import { taskSchema } from '@/lib/validations'

export function TaskDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    tasks,
    users,
    isAdmin,
    canEditTask,
    canDeleteTask,
    updateTask,
    deleteTask,
    summarizeTask,
  } = useWorkspace()

  const task = tasks.find((t) => t.id === id)
  const [savedNotice, setSavedNotice] = useState(false)
  const [showAiBrief, setShowAiBrief] = useState(false)
  const [briefLoading, setBriefLoading] = useState(false)
  const editable = canEditTask(task)
  const deletable = canDeleteTask(task)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
      status: task?.status || 'Todo',
      priority: task?.priority || 'Medium',
      assigneeId: task?.assigneeId || 'u-1',
      dueDate: task?.dueDate || '2026-12-05',
      tagsInput: (task?.tags || []).join(', '),
    },
  })

  useEffect(() => {
    if (task) {
      reset({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'Todo',
        priority: task.priority || 'Medium',
        assigneeId: task.assigneeId || 'u-1',
        dueDate: task.dueDate || '2026-12-05',
        tagsInput: (task.tags || []).join(', '),
      })
    }
  }, [task, reset])

  if (!task) {
    return (
      <div className="mx-auto max-w-2xl py-12 text-center space-y-4">
        <h1 className="text-xl font-bold text-foreground">Task Not Found</h1>
        <p className="text-sm text-muted-foreground">No task found with ID {id}.</p>
        <Link to="/tasks">
          <Button variant="outline" className="gap-1.5">
            <ArrowLeft className="size-4" />
            Back to Tasks
          </Button>
        </Link>
      </div>
    )
  }

  const onSubmit = async (data) => {
    const tags = (data.tagsInput || '')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)

    await updateTask(task.id, {
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      assigneeId: data.assigneeId,
      dueDate: data.dueDate,
      tags,
    })
    setSavedNotice(true)
    setTimeout(() => setSavedNotice(false), 2500)
  }

  const handleDelete = async () => {
    if (!deletable) return
    await deleteTask(task.id)
    navigate('/tasks')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/tasks">
            <Button variant="outline" size="sm" className="gap-1.5">
              <ArrowLeft className="size-4" />
              Back
            </Button>
          </Link>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Task Details</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="xs"
            disabled={briefLoading}
            onClick={async () => {
              setBriefLoading(true)
              try {
                await summarizeTask(task.id)
                setShowAiBrief(true)
              } finally {
                setBriefLoading(false)
              }
            }}
            className="gap-1"
          >
            <Sparkles className="size-3 text-primary" />
            {briefLoading ? 'Generating...' : 'AI Brief'}
          </Button>
          {deletable && (
            <Button variant="destructive" size="xs" onClick={handleDelete} className="gap-1">
              <Trash2 className="size-3" />
              Delete
            </Button>
          )}
        </div>
      </div>

      {showAiBrief && task.aiSummary && (
        <Card className="border-primary/25 bg-primary/5">
          <CardContent className="p-4 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-primary mb-1">
              <Bot className="size-4" />
              AI Executive Brief
            </div>
            <p className="text-foreground/90 leading-relaxed">{task.aiSummary}</p>
          </CardContent>
        </Card>
      )}

      {task.attachmentUrl && (
        <Card className="border-border">
          <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3 min-w-0">
              {(task.attachmentType || '').startsWith('image/') && (
                <img
                  src={task.attachmentUrl}
                  alt={task.attachmentName || 'Task attachment'}
                  className="size-12 rounded-lg object-cover border border-border shrink-0"
                />
              )}
              <div className="min-w-0">
                <p className="font-semibold text-foreground flex items-center gap-1.5 truncate">
                  <Paperclip className="size-3.5 text-primary shrink-0" />
                  {task.attachmentName || 'Uploaded Attachment'}
                </p>
                {task.attachmentSize && (
                  <p className="text-muted-foreground">{task.attachmentSize}</p>
                )}
              </div>
            </div>
            <a href={task.attachmentUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="xs" className="gap-1">
                <ExternalLink className="size-3" />
                Open File
              </Button>
            </a>
          </CardContent>
        </Card>
      )}

      <Card size="sm" className="border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            {editable ? 'Edit Task Properties' : 'Task Properties (Read-Only)'}
          </CardTitle>
          <CardDescription className="text-xs">
            {editable
              ? 'Update your task status, details, or priority.'
              : 'You can only edit tasks assigned to you or created by you.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
            <fieldset disabled={!editable} className="space-y-3 disabled:opacity-75">
            <div className="space-y-1.5">
              <Label htmlFor="edit-title">Title</Label>
              <Input
                id="edit-title"
                aria-invalid={Boolean(errors.title)}
                {...register('title')}
              />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-description">Description</Label>
              <textarea
                id="edit-description"
                rows={2}
                className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                {...register('description')}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-status">Status</Label>
                <select
                  id="edit-status"
                  className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none"
                  {...register('status')}
                >
                  <option value="Pending">Pending</option>
                  <option value="Todo">Todo</option>
                  <option value="In Progress">In Progress</option>
                  <option value="In Review">In Review</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-priority">Priority</Label>
                <select
                  id="edit-priority"
                  className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none"
                  {...register('priority')}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-assignee">Assignee</Label>
                {isAdmin ? (
                  <select
                    id="edit-assignee"
                    className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none"
                    {...register('assigneeId')}
                  >
                    {users.length === 0 ? (
                      <option value="unassigned">Unassigned</option>
                    ) : (
                      users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))
                    )}
                  </select>
                ) : (
                  <Input
                    id="edit-assignee"
                    type="text"
                    readOnly
                    disabled
                    value={
                      users.find((u) => u.id === task.assigneeId)?.name ||
                      task.assignedTo ||
                      'Self'
                    }
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-due">Due Date</Label>
                <Input
                  id="edit-due"
                  type="date"
                  aria-invalid={Boolean(errors.dueDate)}
                  {...register('dueDate')}
                />
                {errors.dueDate && (
                  <p className="text-xs text-destructive">{errors.dueDate.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-tags">Tags (comma separated)</Label>
              <Input id="edit-tags" {...register('tagsInput')} />
            </div>
            </fieldset>

            <div className="flex items-center justify-between pt-2">
              {savedNotice ? (
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  Task changes saved.
                </span>
              ) : (
                <span />
              )}
              {editable && (
                <Button type="submit" className="gap-1.5">
                  <Save className="size-4" />
                  Save Changes
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
