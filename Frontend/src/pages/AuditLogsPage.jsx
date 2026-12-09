import { useMemo, useState } from 'react'
import { Download, FolderKanban, Lock, LogIn, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useWorkspace } from '@/context/useWorkspace'

const AUTH_ACTIONS = new Set([
  'USER_LOGIN',
  'USER_LOGOUT',
  'USER_REGISTER',
  'USER_LOGIN_MFA',
  'SESSION_SWITCH',
])

const TASK_ACTIONS = new Set([
  'TASK_CREATED',
  'TASK_UPDATED',
  'TASK_DELETED',
  'DELETE_TASK_ATTEMPT',
  'TASKS_SYNCED',
])

function formatAuthEventLabel(action) {
  switch (action) {
    case 'USER_LOGIN':
    case 'USER_LOGIN_MFA':
      return 'Logged In'
    case 'USER_LOGOUT':
      return 'Logged Out'
    case 'USER_REGISTER':
      return 'Registered'
    case 'SESSION_SWITCH':
      return 'Session Switch'
    default:
      return action
  }
}

function formatTaskEventLabel(action) {
  switch (action) {
    case 'TASK_CREATED':
      return 'Created'
    case 'TASK_UPDATED':
      return 'Updated'
    case 'TASK_DELETED':
      return 'Deleted'
    case 'DELETE_TASK_ATTEMPT':
      return 'Delete Attempt'
    case 'TASKS_SYNCED':
      return 'Synced'
    default:
      return action
  }
}

export function AuditLogsPage() {
  const { auditLogs, exportAuditLogs, isAdmin } = useWorkspace()
  const [activeTab, setActiveTab] = useState('auth')
  const [filter, setFilter] = useState('All')

  const authLogs = useMemo(() => {
    return auditLogs.filter(
      (log) => AUTH_ACTIONS.has(log.action) && (filter === 'All' || log.status === filter)
    )
  }, [auditLogs, filter])

  const taskLogs = useMemo(() => {
    return auditLogs.filter(
      (log) => TASK_ACTIONS.has(log.action) && (filter === 'All' || log.status === filter)
    )
  }, [auditLogs, filter])

  const visibleLogs = activeTab === 'auth' ? authLogs : taskLogs

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="size-5 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Security &amp; Administrative Audit Logs
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Immutable record of authentication, RBAC enforcement, and administrative actions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs outline-none"
            aria-label="Filter audit logs"
          >
            <option value="All">All Events</option>
            <option value="Success">Success</option>
            <option value="Denied">Denied</option>
          </select>
          <Button
            variant="outline"
            size="sm"
            onClick={exportAuditLogs}
            className="gap-1.5"
            title={isAdmin ? 'Export audit records' : 'Admin only'}
          >
            <Download className="size-3.5" />
            Export JSON
          </Button>
        </div>
      </div>

      {/* Horizontal Bar Tabs */}
      <div
        role="tablist"
        aria-label="Audit log categories"
        className="flex items-center gap-2 overflow-x-auto border-b border-border"
      >
        <button
          type="button"
          role="tab"
          id="tab-auth"
          aria-selected={activeTab === 'auth'}
          onClick={() => setActiveTab('auth')}
          className={`relative flex shrink-0 items-center gap-2 px-4 py-2.5 text-xs font-semibold transition-colors ${
            activeTab === 'auth'
              ? 'text-primary after:absolute after:inset-x-0 after:bottom-0 after:border-b-2 after:border-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <LogIn className="size-3.5" />
          <span>Login / Logout Logs</span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            {authLogs.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          id="tab-tasks"
          aria-selected={activeTab === 'tasks'}
          onClick={() => setActiveTab('tasks')}
          className={`relative flex shrink-0 items-center gap-2 px-4 py-2.5 text-xs font-semibold transition-colors ${
            activeTab === 'tasks'
              ? 'text-primary after:absolute after:inset-x-0 after:bottom-0 after:border-b-2 after:border-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <FolderKanban className="size-3.5" />
          <span>Task Logs</span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            {taskLogs.length}
          </span>
        </button>
      </div>

      {!isAdmin && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
          <Lock className="size-4 shrink-0" />
          <span>
            Read-only preview: Exporting or managing audit records strictly requires{' '}
            <strong>Administrator</strong> privileges. Switch accounts in the sidebar to test Admin access.
          </span>
        </div>
      )}

      <div
        role="tabpanel"
        aria-labelledby={activeTab === 'auth' ? 'tab-auth' : 'tab-tasks'}
      >
        <Card>
          <CardContent
            tabIndex={0}
            role="region"
            aria-label={activeTab === 'auth' ? 'Login and logout audit logs' : 'Task audit logs'}
            className="p-0 overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
          >
            {activeTab === 'auth' ? (
              <table className="w-full text-left text-xs">
                <caption className="sr-only">User login and logout audit logs</caption>
                <thead className="border-b border-border bg-muted/40 uppercase text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3">Event ID</th>
                    <th scope="col" className="px-4 py-3">User</th>
                    <th scope="col" className="px-4 py-3">Role</th>
                    <th scope="col" className="px-4 py-3">Event</th>
                    <th scope="col" className="px-4 py-3">Timestamp</th>
                    <th scope="col" className="px-4 py-3">Location (Optional)</th>
                    <th scope="col" className="px-4 py-3">Device</th>
                    <th scope="col" className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {visibleLogs.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                        No login or logout events recorded yet.
                      </td>
                    </tr>
                  ) : (
                    visibleLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-2.5 font-mono text-muted-foreground">{log.id}</td>
                        <td className="px-4 py-2.5 font-medium text-foreground">{log.actor}</td>
                        <td className="px-4 py-2.5 uppercase font-mono text-[10px] text-muted-foreground">
                          {log.role}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              log.action === 'USER_LOGOUT'
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                            }`}
                          >
                            {formatAuthEventLabel(log.action)}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 whitespace-nowrap text-muted-foreground">
                          {log.timestamp}
                        </td>
                        <td className="px-4 py-2.5 text-muted-foreground">
                          {log.location || '—'}
                        </td>
                        <td className="px-4 py-2.5 text-foreground/90">
                          {log.device || 'Unknown Device'}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              log.status === 'Success'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-destructive/15 text-destructive'
                            }`}
                          >
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-xs">
                <caption className="sr-only">Task creation, update, and deletion audit logs</caption>
                <thead className="border-b border-border bg-muted/40 uppercase text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3">Event ID</th>
                    <th scope="col" className="px-4 py-3">Actor</th>
                    <th scope="col" className="px-4 py-3">Role</th>
                    <th scope="col" className="px-4 py-3">Action</th>
                    <th scope="col" className="px-4 py-3">Task Target</th>
                    <th scope="col" className="px-4 py-3">Timestamp</th>
                    <th scope="col" className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {visibleLogs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                        No task events recorded yet.
                      </td>
                    </tr>
                  ) : (
                    visibleLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-2.5 font-mono text-muted-foreground">{log.id}</td>
                        <td className="px-4 py-2.5 font-medium text-foreground">{log.actor}</td>
                        <td className="px-4 py-2.5 uppercase font-mono text-[10px] text-muted-foreground">
                          {log.role}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              log.action === 'TASK_DELETED' || log.action === 'DELETE_TASK_ATTEMPT'
                                ? 'bg-destructive/15 text-destructive'
                                : log.action === 'TASK_UPDATED'
                                  ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                                  : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            }`}
                          >
                            {formatTaskEventLabel(log.action)}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-foreground/90">{log.resource}</td>
                        <td className="px-4 py-2.5 whitespace-nowrap text-muted-foreground">
                          {log.timestamp}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              log.status === 'Success'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-destructive/15 text-destructive'
                            }`}
                          >
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
