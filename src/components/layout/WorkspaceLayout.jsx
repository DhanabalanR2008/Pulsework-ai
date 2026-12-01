import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Activity,
  Bell,
  FileText,
  FolderKanban,
  Globe,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useWorkspace } from '@/context/useWorkspace'

export function WorkspaceLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const navigate = useNavigate()

  const {
    currentUser,
    users,
    switchUser,
    logout,
    isAdmin,
    tasks,
    notifications,
    markAllNotificationsRead,
    simulateLiveEvent,
  } = useWorkspace()

  const unreadCount = notifications.filter((n) => !n.read).length

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/create-task', label: 'Create Task', icon: Plus },
    { to: '/tasks', label: 'Task Management', icon: FolderKanban, badge: tasks.length },
    { to: '/ai', label: 'AI Assistant', icon: Sparkles },
    { to: '/files', label: 'File Management', icon: FileText },
    { to: '/activity', label: 'Activity & Chat', icon: MessageSquare },
    { to: '/employees', label: 'Employees', icon: Users },
    { to: '/mock-api', label: 'Mock API (Axios)', icon: Globe },
    { to: '/audit', label: 'Audit Logs', icon: ShieldAlert, lock: !isAdmin },
    { to: '/settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row">
      {/* Sidebar Navigation */}
      <aside
        className={`${
          mobileMenuOpen ? 'flex' : 'hidden'
        } lg:flex w-full lg:w-64 shrink-0 flex-col border-b lg:border-b-0 lg:border-r border-border bg-card text-card-foreground`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight tracking-tight">PulseWorks AI</p>
              <p className="text-[11px] text-muted-foreground">Secure Enterprise Workspace</p>
            </div>
          </Link>
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X className="size-4" />
          </Button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Workspace navigation" className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5">
                      <Icon className="size-4 shrink-0" />
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                          isActive
                            ? 'bg-primary-foreground/20 text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {item.lock && <Lock className="size-3.5 opacity-60" />}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* User Session Profile & Role Switcher */}
        <div className="border-t border-border p-3 space-y-3">
          <div className="rounded-lg border border-border bg-background p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {currentUser.avatar}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-foreground">{currentUser.name}</p>
                  <p className="truncate text-[10px] text-muted-foreground">{currentUser.title}</p>
                </div>
              </div>
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                  isAdmin
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                }`}
              >
                {currentUser.role}
              </span>
            </div>

            {/* Quick RBAC Switcher */}
            <div className="mt-2.5 space-y-1">
              <label htmlFor="rbac-user-select" className="text-[10px] font-medium text-muted-foreground">
                Switch Role (RBAC Demo)
              </label>
              <select
                id="rbac-user-select"
                value={currentUser.id}
                onChange={(e) => switchUser(e.target.value)}
                className="w-full rounded-md border border-input bg-card px-2 py-1 text-xs outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-2.5 flex gap-1.5">
              <Button
                variant="outline"
                size="xs"
                className="flex-1"
                onClick={() => navigate('/')}
              >
                Public Site
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
                className="text-destructive hover:text-destructive"
                aria-label="Sign out"
              >
                <LogOut className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Workspace View Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Workspace Top Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur lg:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon-sm"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Open sidebar"
            >
              <Menu className="size-4" />
            </Button>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground hidden sm:inline">
              Workspace Console
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={simulateLiveEvent}
              title="Simulate real-time WebSocket event"
              className="gap-1.5 text-xs"
            >
              <Activity className="size-3.5 text-emerald-600 animate-pulse" />
              <span className="hidden sm:inline">Live Pulse</span>
            </Button>

            {/* Notifications Popover */}
            <div className="relative">
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label={`Notifications (${unreadCount} unread)`}
              >
                <Bell className="size-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card p-3 shadow-xl z-30">
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <p className="text-xs font-semibold text-foreground">Notifications</p>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] text-primary hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <ul className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                    {notifications.map((n) => (
                      <li
                        key={n.id}
                        className={`rounded-lg p-2 text-xs ${
                          n.read ? 'bg-muted/40' : 'bg-primary/5 border border-primary/20'
                        }`}
                      >
                        <div className="flex justify-between gap-2 font-medium">
                          <span>{n.title}</span>
                          <span className="text-[10px] text-muted-foreground">{n.time}</span>
                        </div>
                        <p className="mt-0.5 text-muted-foreground text-[11px]">{n.body}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <Button
              size="sm"
              onClick={() => navigate('/create-task')}
              className="gap-1.5"
            >
              <Plus className="size-3.5" />
              New Task
            </Button>
          </div>
        </header>

        {/* Dynamic Nested Route Content */}
        <main className="flex-1 p-4 lg:p-6 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
