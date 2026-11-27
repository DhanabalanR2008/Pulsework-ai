import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Clock,
  FolderKanban,
  Plus,
  Shield,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useWorkspace } from '@/context/useWorkspace'

export function DashboardPage() {
  const { analytics, documents, activities, currentUser } = useWorkspace()

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Enterprise Workspace Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            MERN Stack Task Management, AI Document Intelligence &amp; Security Telemetry
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs">
            <Shield className="size-4 text-emerald-600" />
            <span>
              RBAC Session: <strong>{currentUser.role.toUpperCase()}</strong>
            </span>
          </div>
          <Link to="/create-task">
            <Button size="sm" className="gap-1.5">
              <Plus className="size-3.5" />
              Create Task
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader>
            <CardDescription>Total Tasks</CardDescription>
            <CardTitle className="text-2xl">{analytics.total}</CardTitle>
            <CardAction>
              <FolderKanban className="size-4 text-muted-foreground" />
            </CardAction>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {analytics.todo} Todo · {analytics.inReview} In Review
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>In Progress</CardDescription>
            <CardTitle className="text-2xl">{analytics.inProgress}</CardTitle>
            <CardAction>
              <Clock className="size-4 text-sky-600" />
            </CardAction>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">Active sprint deliverables</CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Completed</CardDescription>
            <CardTitle className="text-2xl">
              {analytics.completed}{' '}
              <span className="text-sm font-normal text-muted-foreground">
                ({analytics.completionRate}%)
              </span>
            </CardTitle>
            <CardAction>
              <CheckCircle2 className="size-4 text-emerald-600" />
            </CardAction>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">Verified &amp; closed</CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Critical Priority</CardDescription>
            <CardTitle className="text-2xl">{analytics.critical}</CardTitle>
            <CardAction>
              <AlertTriangle className="size-4 text-destructive" />
            </CardAction>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {analytics.high} High · {documents.length} Indexed Docs
          </CardContent>
        </Card>
      </div>

      {/* Task Distribution & Live Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Status Breakdown */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Task Status &amp; Priority Distribution</CardTitle>
                <CardDescription>Real-time breakdown across organizational projects</CardDescription>
              </div>
              <Link to="/tasks">
                <Button variant="outline" size="xs">
                  View Tasks Table
                </Button>
              </Link>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                By Status
              </h3>
              {[
                { label: 'Completed', count: analytics.completed, color: 'bg-emerald-500' },
                { label: 'In Review', count: analytics.inReview, color: 'bg-violet-500' },
                { label: 'In Progress', count: analytics.inProgress, color: 'bg-sky-500' },
                { label: 'Todo', count: analytics.todo, color: 'bg-zinc-400' },
              ].map((row) => {
                const pct = analytics.total
                  ? Math.round((row.count / analytics.total) * 100)
                  : 0
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-foreground">{row.label}</span>
                      <span className="text-muted-foreground">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="space-y-3 pt-2 border-t border-border">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                By Priority
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Critical', count: analytics.critical, cls: 'border-destructive/30 bg-destructive/10 text-destructive' },
                  { label: 'High', count: analytics.high, cls: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300' },
                  { label: 'Medium', count: analytics.medium, cls: 'border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-300' },
                  { label: 'Low', count: analytics.low, cls: 'border-slate-500/30 bg-slate-500/10 text-slate-600 dark:text-slate-300' },
                ].map((p) => (
                  <div key={p.label} className={`rounded-lg border p-3 ${p.cls}`}>
                    <p className="text-xs opacity-80">{p.label}</p>
                    <p className="mt-1 text-xl font-bold">{p.count}</p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live Activity Feed */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Real-Time Activity Feed</CardTitle>
                <CardDescription>Live workspace updates</CardDescription>
              </div>
              <Link to="/activity">
                <Button variant="ghost" size="xs">
                  Chat &amp; Feed
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {activities.slice(0, 5).map((act) => (
                <li
                  key={act.id}
                  className="flex items-start gap-2.5 text-xs border-b border-border/60 pb-2.5 last:border-0 last:pb-0"
                >
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-emerald-500" />
                  <div className="min-w-0 flex-1">
                    <p className="leading-snug">
                      <span className="font-semibold text-foreground">{act.actor}</span>{' '}
                      <span className="text-muted-foreground">{act.action}</span>{' '}
                      <span className="font-medium text-foreground">{act.target}</span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{act.time}</p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* AI Quick Actions Banner */}
      <Card className="bg-primary/5 border-primary/20 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Need AI Insights on Your Workspace?</h2>
              <p className="text-xs text-muted-foreground">
                Query {documents.length} indexed documents or synthesize executive briefs from active tasks.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/ai">
              <Button size="sm" className="gap-1.5">
                <Bot className="size-4" />
                Launch AI Assistant
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  )
}
