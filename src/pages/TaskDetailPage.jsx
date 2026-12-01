import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Bot, Save, Sparkles, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useWorkspace } from '@/context/useWorkspace'

export function TaskDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { tasks, users, isAdmin, updateTask, deleteTask, summarizeTask } = useWorkspace()

  const task = tasks.find((t) => t.id === id)

  const [title, setTitle] = useState(task?.title || '')
  const [description, setDescription] = useState(task?.description || '')
  const [status, setStatus] = useState(task?.status || 'Todo')
  const [priority, setPriority] = useState(task?.priority || 'Medium')
  const [assigneeId, setAssigneeId] = useState(task?.assigneeId || 'u-1')
  const [dueDate, setDueDate] = useState(task?.dueDate || '2026-12-05')
  const [tagsInput, setTagsInput] = useState((task?.tags || []).join(', '))
  const [savedNotice, setSavedNotice] = useState(false)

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

  const handleSave = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    const tags = tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)

    updateTask(task.id, {
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      assigneeId,
      dueDate,
      tags,
    })
    setSavedNotice(true)
    setTimeout(() => setSavedNotice(false), 2500)
  }

  const handleDelete = () => {
    if (!isAdmin) return
    deleteTask(task.id)
    navigate('/tasks')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/tasks">
            <Button variant="outline" size="sm" className="gap-1.5">
              <ArrowLeft className="size-4" />
              Back
            </Button>
          </Link>
          <div>
            <p className="font-mono text-xs font-semibold text-primary">{task.id}</p>
            <h1 className="text-xl font-bold tracking-tight text-foreground">Task Details & Edit</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => summarizeTask(task.id)} className="gap-1.5">
            <Sparkles className="size-3.5 text-primary" />
            AI Brief
          </Button>
          {isAdmin && (
            <Button variant="destructive" size="sm" onClick={handleDelete} className="gap-1.5">
              <Trash2 className="size-3.5" />
              Delete
            </Button>
          )}
        </div>
      </div>

      {task.aiSummary && (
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

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base">Edit Task Properties</CardTitle>
          <CardDescription>Changes update workspace state and sync with backend APIs.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Title</Label>
              <Input id="edit-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <textarea
                id="edit-description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-status">Status</Label>
                <select
                  id="edit-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none"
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
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-assignee">Assignee</Label>
                <select
                  id="edit-assignee"
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-due">Due Date</Label>
                <Input id="edit-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-tags">Tags (comma separated)</Label>
              <Input id="edit-tags" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} />
            </div>

            <div className="flex items-center justify-between pt-2">
              {savedNotice ? (
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  Task changes saved.
                </span>
              ) : (
                <span />
              )}
              <Button type="submit" className="gap-1.5">
                <Save className="size-4" />
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
