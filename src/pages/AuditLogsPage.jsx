import { useMemo, useState } from 'react'
import { Download, Lock, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useWorkspace } from '@/context/useWorkspace'

export function AuditLogsPage() {
  const { auditLogs, exportAuditLogs, isAdmin } = useWorkspace()
  const [filter, setFilter] = useState('All')

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => filter === 'All' || log.status === filter)
  }, [auditLogs, filter])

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

      {!isAdmin && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
          <Lock className="size-4 shrink-0" />
          <span>
            Read-only preview: Exporting or managing audit records strictly requires{' '}
            <strong>Administrator</strong> privileges. Switch accounts in the sidebar to test Admin access.
          </span>
        </div>
      )}

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <caption className="sr-only">Security and administrative audit events</caption>
            <thead className="border-b border-border bg-muted/40 uppercase text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3">Event ID</th>
                <th scope="col" className="px-4 py-3">Timestamp</th>
                <th scope="col" className="px-4 py-3">Actor</th>
                <th scope="col" className="px-4 py-3">Role</th>
                <th scope="col" className="px-4 py-3">Action</th>
                <th scope="col" className="px-4 py-3">Resource Target</th>
                <th scope="col" className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-2.5 font-mono text-muted-foreground">{log.id}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap text-muted-foreground">
                    {log.timestamp}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-foreground">{log.actor}</td>
                  <td className="px-4 py-2.5 uppercase font-mono text-[10px] text-muted-foreground">
                    {log.role}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-foreground">{log.action}</td>
                  <td className="px-4 py-2.5 text-foreground/90">{log.resource}</td>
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
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
