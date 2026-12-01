import { useState } from 'react'
import { CheckCircle2, Database, RefreshCw, Shield, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useWorkspace } from '@/context/useWorkspace'
import { taskApiService } from '@/services/taskApiService'

export function SettingsPage() {
  const { currentUser, dbStatus } = useWorkspace()
  const [health, setHealth] = useState(null)
  const [checking, setChecking] = useState(false)

  const checkBackend = async () => {
    setChecking(true)
    try {
      const res = await taskApiService.checkHealth()
      setHealth(res)
    } catch (err) {
      setHealth({ status: 'offline', error: err.message })
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Workspace Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage profile details, security posture, and backend connectivity.
        </p>
      </div>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <User className="size-4 text-primary" />
            Active Profile
          </CardTitle>
          <CardDescription>Current authenticated workspace session</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
          <div className="rounded-lg border border-border p-3">
            <p className="text-xs text-muted-foreground">Name</p>
            <p className="font-medium text-foreground">{currentUser?.name}</p>
          </div>
          <div className="rounded-lg border border-border p-3">
            <p className="text-xs text-muted-foreground">Email</p>
            <p className="font-medium text-foreground">{currentUser?.email}</p>
          </div>
          <div className="rounded-lg border border-border p-3">
            <p className="text-xs text-muted-foreground">Role</p>
            <p className="font-medium uppercase text-primary">{currentUser?.role}</p>
          </div>
          <div className="rounded-lg border border-border p-3">
            <p className="text-xs text-muted-foreground">Organization</p>
            <p className="font-medium text-foreground">{currentUser?.organization}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Database className="size-4 text-primary" />
              Backend & MongoDB Connectivity
            </CardTitle>
            <CardDescription>Express API + Helmet + CORS + MongoDB Atlas</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={checkBackend} disabled={checking} className="gap-1.5">
            <RefreshCw className={`size-3.5 ${checking ? 'animate-spin' : ''}`} />
            Test Connection
          </Button>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <span className="text-muted-foreground">MongoDB Status</span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <CheckCircle2 className={`size-4 ${dbStatus.connected ? 'text-emerald-500' : 'text-amber-500'}`} />
              {dbStatus.connected ? `Connected (${dbStatus.database})` : 'Local Fallback / Pending Atlas'}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <span className="text-muted-foreground">API Security</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <Shield className="size-4 text-primary" />
              Helmet.js + Restricted CORS
            </span>
          </div>
          {health && (
            <pre className="rounded-lg bg-muted p-3 text-xs overflow-x-auto">
              {JSON.stringify(health, null, 2)}
            </pre>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
