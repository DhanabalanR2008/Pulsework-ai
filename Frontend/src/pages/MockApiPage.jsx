import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Code2,
  Download,
  Globe,
  Plus,
  RefreshCw,
  Send,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useWorkspace } from '@/context/useWorkspace'
import { mockApiService } from '@/services/mockApiService'
import { mockPostSchema } from '@/lib/validations'

export function MockApiPage() {
  const { addTask, addMultipleTasks } = useWorkspace()

  // Active Tab: 'tasks' | 'users' | 'comments' | 'post' | 'error'
  const [activeTab, setActiveTab] = useState('tasks')
  const [limit, setLimit] = useState(8)

  // Request & Response States
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [responseMeta, setResponseMeta] = useState(null)
  const [apiData, setApiData] = useState([])

  // POST form state (React Hook Form + Zod)
  const [postSuccessData, setPostSuccessData] = useState(null)
  const {
    register: registerPost,
    handleSubmit: handlePostFormSubmit,
    reset: resetPostForm,
    formState: { errors: postErrors },
  } = useForm({
    resolver: zodResolver(mockPostSchema),
    defaultValues: {
      title: '',
      completed: false,
    },
  })

  // Import notification
  const [importedCount, setImportedCount] = useState(0)

  // Fetch function using Axios
  const fetchData = useCallback(async (tab = activeTab, count = limit) => {
    setLoading(true)
    setError(null)
    setPostSuccessData(null)

    try {
      let res
      if (tab === 'tasks') {
        res = await mockApiService.fetchMockTasks(count)
      } else if (tab === 'users') {
        res = await mockApiService.fetchMockUsers()
      } else if (tab === 'comments') {
        res = await mockApiService.fetchMockComments(count)
      } else if (tab === 'error') {
        res = await mockApiService.triggerErrorEndpoint()
      }

      if (res) {
        setApiData(res.data || [])
        setResponseMeta({
          status: res.status,
          statusText: res.statusText || 'OK',
          duration: res.duration,
          endpoint: res.endpoint,
        })
      }
    } catch (err) {
      setApiData([])
      setError({
        message: err.message || 'API request failed',
        status: err.status || 500,
        statusText: err.statusText || 'Error',
        duration: err.duration || 0,
        endpoint: err.endpoint || 'unknown',
      })
      setResponseMeta(null)
    } finally {
      setLoading(false)
    }
  }, [activeTab, limit])

  // Initial load
  useEffect(() => {
    if (activeTab !== 'post') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchData(activeTab, limit)
    }
  }, [activeTab, limit, fetchData])

  // Handle POST submit
  const handlePostSubmit = async (data) => {
    setLoading(true)
    setError(null)
    setPostSuccessData(null)

    try {
      const res = await mockApiService.createMockTask({
        title: data.title,
        completed: data.completed,
        userId: 1,
      })

      setPostSuccessData(res.data)
      setResponseMeta({
        status: res.status,
        statusText: res.statusText || 'Created',
        duration: res.duration,
        endpoint: res.endpoint,
      })
      resetPostForm()
    } catch (err) {
      setError({
        message: err.message || 'Failed to submit POST request',
        status: err.status || 500,
        statusText: err.statusText || 'Error',
        duration: err.duration || 0,
        endpoint: err.endpoint,
      })
    } finally {
      setLoading(false)
    }
  }

  // Import mock task into PulseWorks-AI workspace
  const handleImportTask = (item) => {
    addTask({
      title: item.title,
      description: `Imported via Axios Mock API (/todos #${item.id}). Automatically mapped to organizational task pipeline.`,
      status: item.completed ? 'Completed' : 'Todo',
      priority: item.id % 3 === 0 ? 'High' : item.id % 2 === 0 ? 'Critical' : 'Medium',
      tags: ['MockAPI', 'Axios'],
    })
    setImportedCount((prev) => prev + 1)
  }

  // Import all currently fetched tasks
  const handleImportAll = () => {
    if (!Array.isArray(apiData) || apiData.length === 0) return
    const mapped = apiData.map((item) => ({
      title: item.title,
      description: `Imported via Axios Mock API (/todos #${item.id}).`,
      status: item.completed ? 'Completed' : 'Todo',
      priority: item.id % 3 === 0 ? 'High' : item.id % 2 === 0 ? 'Critical' : 'Medium',
      tags: ['MockAPI', 'Axios'],
    }))
    addMultipleTasks(mapped)
    setImportedCount((prev) => prev + apiData.length)
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Globe className="size-5 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Mock API Integration (Axios)
            </h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Communicating with external Mock REST APIs using Axios HTTP client with dynamic state management.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchData(activeTab, limit)}
            disabled={loading}
            className="gap-1.5"
          >
            <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh API
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => {
              setActiveTab('error')
              fetchData('error')
            }}
            disabled={loading}
            className="gap-1.5"
          >
            <AlertCircle className="size-3.5" />
            Simulate 404 Error
          </Button>
        </div>
      </div>

      {/* Import Notification Banner */}
      {importedCount > 0 && (
        <div className="flex items-center justify-between rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>
              Successfully imported <strong>{importedCount}</strong> mock API item(s) directly into your Workspace Tasks!
            </span>
          </div>
          <Link to="/tasks" className="underline font-semibold flex items-center gap-1">
            View in Tasks <ArrowRight className="size-3" />
          </Link>
        </div>
      )}

      {/* Configuration & Controls Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Axios Endpoint Selector</CardTitle>
              <CardDescription>
                Base URL: <code className="font-mono text-xs text-primary bg-primary/10 px-1 py-0.5 rounded">https://jsonplaceholder.typicode.com</code>
              </CardDescription>
            </div>

            {/* Response Meta Bar (If Available) */}
            {responseMeta && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 font-bold text-emerald-700 dark:text-emerald-300">
                  HTTP {responseMeta.status} {responseMeta.statusText}
                </span>
                <span className="flex items-center gap-1 rounded bg-muted px-2 py-0.5 text-muted-foreground font-mono">
                  <Clock className="size-3" />
                  {responseMeta.duration}ms
                </span>
                <span className="font-mono text-[11px] text-muted-foreground hidden sm:inline">
                  {responseMeta.endpoint}
                </span>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Tab Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <div className="flex flex-wrap gap-1.5">
              <Button
                size="sm"
                variant={activeTab === 'tasks' ? 'default' : 'outline'}
                onClick={() => setActiveTab('tasks')}
                className="gap-1.5"
              >
                <Code2 className="size-3.5" />
                GET /todos
              </Button>
              <Button
                size="sm"
                variant={activeTab === 'users' ? 'default' : 'outline'}
                onClick={() => setActiveTab('users')}
                className="gap-1.5"
              >
                <Users className="size-3.5" />
                GET /users
              </Button>
              <Button
                size="sm"
                variant={activeTab === 'comments' ? 'default' : 'outline'}
                onClick={() => setActiveTab('comments')}
                className="gap-1.5"
              >
                <Globe className="size-3.5" />
                GET /comments
              </Button>
              <Button
                size="sm"
                variant={activeTab === 'post' ? 'default' : 'outline'}
                onClick={() => setActiveTab('post')}
                className="gap-1.5"
              >
                <Send className="size-3.5" />
                POST /todos
              </Button>
              <Button
                size="sm"
                variant={activeTab === 'error' ? 'destructive' : 'ghost'}
                onClick={() => setActiveTab('error')}
                className="gap-1.5 text-destructive"
              >
                <AlertCircle className="size-3.5" />
                404 Test
              </Button>
            </div>

            {/* Limit Selector */}
            {activeTab !== 'users' && activeTab !== 'post' && (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-muted-foreground">Items:</span>
                <select
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                  className="h-8 rounded-lg border border-input bg-background px-2 text-xs outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value={5}>5 items</option>
                  <option value={8}>8 items</option>
                  <option value={12}>12 items</option>
                  <option value={20}>20 items</option>
                </select>
              </div>
            )}
          </div>

          {/* ========================================================================= */}
          {/* LOADING STATE                                                             */}
          {/* ========================================================================= */}
          {loading && (
            <div className="py-12 text-center space-y-3">
              <div className="flex justify-center">
                <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              </div>
              <p className="text-sm font-medium text-foreground">Fetching Mock API Data via Axios...</p>
              <p className="text-xs text-muted-foreground font-mono">
                Connecting to https://jsonplaceholder.typicode.com
              </p>
            </div>
          )}

          {/* ========================================================================= */}
          {/* ERROR STATE                                                               */}
          {/* ========================================================================= */}
          {!loading && error && (
            <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-5 space-y-3">
              <div className="flex items-start gap-3">
                <AlertCircle className="size-5 text-destructive shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-destructive">API Communication Error</h3>
                    <span className="rounded bg-destructive text-destructive-foreground px-1.5 py-0.2 text-[10px] font-bold">
                      HTTP {error.status}
                    </span>
                  </div>
                  <p className="text-xs text-destructive/90">{error.message}</p>
                  <p className="text-[11px] font-mono text-muted-foreground pt-1">
                    Target Endpoint: {error.endpoint} · Duration: {error.duration}ms
                  </p>
                </div>
              </div>
              <div className="flex gap-2 pt-2 border-t border-destructive/20">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setActiveTab('tasks')
                    fetchData('tasks', limit)
                  }}
                  className="text-xs"
                >
                  Return to /todos
                </Button>
                <Button
                  size="sm"
                  onClick={() => fetchData(activeTab, limit)}
                  className="text-xs"
                >
                  Retry Request
                </Button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* POST FORM TAB                                                             */}
          {/* ========================================================================= */}
          {!loading && !error && activeTab === 'post' && (
            <div className="max-w-xl mx-auto space-y-4 py-2">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-foreground">Submit POST Request to Mock REST API</h3>
                <p className="text-xs text-muted-foreground">
                  Payload will be sent via Axios <code>api.post(&apos;/todos&apos;, payload)</code>.
                </p>
              </div>

              {postSuccessData && (
                <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 space-y-1 text-xs text-emerald-800 dark:text-emerald-200">
                  <div className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="size-4" />
                    <span>201 Created: Mock Item Created Successfully!</span>
                  </div>
                  <pre className="mt-2 rounded bg-background p-2 font-mono text-[11px] text-foreground border border-border overflow-x-auto">
                    {JSON.stringify(postSuccessData, null, 2)}
                  </pre>
                </div>
              )}

              <form onSubmit={handlePostFormSubmit(handlePostSubmit)} noValidate className="space-y-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="post-title">Task Title</Label>
                  <Input
                    id="post-title"
                    placeholder="e.g. Conduct Penetration Testing on MERN API"
                    aria-invalid={Boolean(postErrors.title)}
                    {...registerPost('title')}
                  />
                  {postErrors.title && (
                    <p className="text-xs text-destructive">{postErrors.title.message}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    id="post-completed"
                    className="rounded border-input text-primary"
                    {...registerPost('completed')}
                  />
                  <Label htmlFor="post-completed" className="cursor-pointer">
                    Mark as completed deliverable
                  </Label>
                </div>

                <Button type="submit" className="w-full gap-2">
                  <Send className="size-4" />
                  Send POST Request
                </Button>
              </form>
            </div>
          )}

          {/* ========================================================================= */}
          {/* DATA DISPLAY: TASKS (/todos)                                              */}
          {/* ========================================================================= */}
          {!loading && !error && activeTab === 'tasks' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Displaying {apiData.length} mock deliverables from JSONPlaceholder</span>
                <Button variant="outline" size="xs" onClick={handleImportAll} className="gap-1">
                  <Download className="size-3" />
                  Import All to Workspace
                </Button>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {apiData.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-lg border border-border bg-card p-3 text-xs space-y-2 hover:border-primary/40 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] text-muted-foreground">
                          ID: #{item.id} · User #{item.userId}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.2 text-[9px] font-bold ${
                            item.completed
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {item.completed ? 'COMPLETED' : 'PENDING'}
                        </span>
                      </div>
                      <p className="font-medium text-foreground leading-snug">{item.title}</p>
                    </div>

                    <div className="pt-2 border-t border-border flex justify-end">
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => handleImportTask(item)}
                        className="gap-1"
                      >
                        <Plus className="size-3" />
                        Import Task
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* DATA DISPLAY: USERS (/users)                                              */}
          {/* ========================================================================= */}
          {!loading && !error && activeTab === 'users' && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {apiData.map((user) => (
                <Card key={user.id} size="sm">
                  <CardHeader className="p-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-bold truncate">{user.name}</CardTitle>
                      <span className="font-mono text-[10px] text-muted-foreground">#{user.id}</span>
                    </div>
                    <CardDescription className="text-xs truncate">{user.email}</CardDescription>
                  </CardHeader>
                  <CardContent className="p-3 pt-0 text-xs space-y-1 text-muted-foreground">
                    <p>Company: <strong className="text-foreground">{user.company?.name || 'Enterprise'}</strong></p>
                    <p>City: {user.address?.city || 'Unknown'}</p>
                    <p className="font-mono text-[11px] text-primary truncate">{user.website}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* ========================================================================= */}
          {/* DATA DISPLAY: COMMENTS (/comments)                                        */}
          {/* ========================================================================= */}
          {!loading && !error && activeTab === 'comments' && (
            <div className="space-y-2.5">
              {apiData.map((comment) => (
                <div key={comment.id} className="rounded-lg border border-border bg-card p-3 text-xs space-y-1.5">
                  <div className="flex items-center justify-between text-muted-foreground text-[11px]">
                    <span className="font-bold text-foreground truncate">{comment.name}</span>
                    <span className="font-mono">#{comment.id}</span>
                  </div>
                  <p className="text-[11px] text-primary">{comment.email}</p>
                  <p className="text-muted-foreground leading-relaxed text-xs">{comment.body}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default MockApiPage
