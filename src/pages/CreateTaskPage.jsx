import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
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

export function CreateTaskPage() {
  const { users, currentUser, addTask } = useWorkspace()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('Todo')
  const [priority, setPriority] = useState('Medium')
  const [assigneeId, setAssigneeId] = useState(currentUser.id)
  const [dueDate, setDueDate] = useState('2026-12-05')
  const [tagsInput, setTagsInput] = useState('Security, MERN')

  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const handleCreateTask = (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')

    if (!title.trim()) {
      setErrorMsg('Task Title is required.')
      return
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    const newTask = addTask({
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      assigneeId,
      dueDate,
      tags,
    })

    setSuccessMsg(`Task ${newTask.id} created successfully! Redirecting to Task Management...`)
    setTimeout(() => {
      navigate('/tasks')
    }, 600)
  }

  const selectedAssignee = users.find((u) => u.id === assigneeId)

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Create New Enterprise Task
        </h1>
        <p className="text-sm text-muted-foreground">
          Define deliverables, assign team ownership, and configure priority pipelines.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Create Task Form */}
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

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="task-title">Task Title</Label>
                <Input
                  id="task-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Implement Distributed Audit Log Telemetry"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="task-desc">Detailed Description</Label>
                <textarea
                  id="task-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe scope, architectural requirements, milestones, and blockers..."
                  className="flex w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="task-status">Status Pipeline</Label>
                  <select
                    id="task-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.role.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="task-due">Target Due Date</Label>
                  <Input
                    id="task-due"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="task-tags">Tags (Comma-separated)</Label>
                <Input
                  id="task-tags"
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Security, Audit, MERN"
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

        {/* Live Preview Card */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <FolderKanban className="size-3.5" />
                <span>Live Card Preview</span>
              </div>
              <CardTitle className="text-base truncate mt-1">
                {title || 'Untitled Task'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <p className="text-muted-foreground line-clamp-3">
                {description || 'No description entered yet.'}
              </p>

              <div className="flex flex-wrap gap-1.5">
                <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-semibold text-foreground">
                  {status}
                </span>
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                    priority === 'Critical'
                      ? 'bg-destructive/15 text-destructive'
                      : priority === 'High'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                  }`}
                >
                  {priority}
                </span>
              </div>

              <div className="border-t border-border pt-2 text-[11px] text-muted-foreground space-y-1">
                <div>Assignee: <strong className="text-foreground">{selectedAssignee?.name}</strong></div>
                <div>Due Date: <strong className="text-foreground">{dueDate}</strong></div>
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
