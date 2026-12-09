import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Bell,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TaskAssignedModal } from '@/components/TaskAssignedModal'
import { useWorkspace } from '@/context/useWorkspace'

export function WorkspaceLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [sidebarSearch, setSidebarSearch] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('pulseworks_theme') === 'dark'
    } catch {
      return false
    }
  })

  const navigate = useNavigate()

  const {
    isAuthenticated,
    logout,
    isAdmin,
    tasks,
    notifications,
    markAllNotificationsRead,
  } = useWorkspace()

  useEffect(() => {
    const root = document.documentElement
    if (darkMode) {
      root.classList.add('dark')
      try {
        localStorage.setItem('pulseworks_theme', 'dark')
      } catch {
        // ignore
      }
    } else {
      root.classList.remove('dark')
      try {
        localStorage.setItem('pulseworks_theme', 'light')
      } catch {
        // ignore
      }
    }
  }, [darkMode])

  const unreadCount = notifications.filter((n) => !n.read).length

  const navItems = useMemo(
    () => [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/create-task', label: 'Create Task', icon: Plus },
      { to: '/tasks', label: 'Tasks', icon: FolderKanban, badge: tasks.length },
      { to: '/ai', label: 'AI Assistant', icon: Sparkles },
      { to: '/employees', label: 'Employees', icon: Users },
      ...(isAdmin ? [{ to: '/audit', label: 'Audit Logs', icon: ShieldAlert }] : []),
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
    [tasks.length, isAdmin]
  )

  const filteredNavItems = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase()
    if (!q) return navItems
    return navItems.filter((item) => item.label.toLowerCase().includes(q))
  }, [navItems, sidebarSearch])

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row overflow-x-clip">
      {/* Collapsible Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? 'flex' : 'hidden'
        } lg:flex lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto relative flex-col justify-between shrink-0 border-b lg:border-b-0 lg:border-r border-border bg-card text-card-foreground transition-all duration-200 ${
          collapsed ? 'lg:w-16' : 'w-full lg:w-64'
        }`}
      >
        {/* Top Section: Brand + Search + Nav */}
        <div className="flex-1 flex flex-col">
          {/* Brand Header */}
          <div
            className={`flex items-center ${
              collapsed ? 'justify-center px-2' : 'justify-between px-4'
            } py-3.5`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setCollapsed((prev) => !prev)}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/50 text-foreground hover:bg-muted transition-colors"
              >
                <Menu className="size-4" />
              </button>
              {!collapsed && (
                <Link to="/dashboard" className="min-w-0">
                  <p className="truncate text-sm font-bold leading-tight text-foreground">
                    PulseWorks AI
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    Enterprise Workspace
                  </p>
                </Link>
              )}
            </div>

            {!collapsed && (
              <div className="flex items-center gap-1">
                <div className="relative">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setShowNotifications(!showNotifications)}
                    aria-label={`Notifications (${unreadCount} unread)`}
                    title="Notifications"
                    className="relative rounded-xl"
                  >
                    <Bell className="size-4" />
                    {unreadCount > 0 && (
                      <span className="absolute top-0.5 right-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </Button>

                  {showNotifications && (
                    <div className="fixed left-4 top-14 lg:left-64 lg:top-3 lg:ml-2 w-72 sm:w-80 rounded-xl border border-border bg-card p-3 shadow-xl z-50">
                      <div className="flex items-center justify-between border-b border-border pb-2">
                        <p className="text-xs font-semibold text-foreground">Notifications</p>
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          Mark all read
                        </button>
                      </div>
                      <ul className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                        {notifications.map((n) => (
                          <li
                            key={n.id}
                            onClick={() => {
                              if (n.taskId) {
                                setShowNotifications(false)
                                navigate(`/tasks/${n.taskId}`)
                              }
                            }}
                            className={`rounded-lg p-2 text-xs ${
                              n.taskId ? 'cursor-pointer hover:bg-muted/70' : ''
                            } ${
                              n.read ? 'bg-muted/40' : 'bg-indigo-500/10 border border-indigo-500/20'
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
                  variant="ghost"
                  size="icon-sm"
                  className="lg:hidden"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                >
                  <X className="size-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Sidebar Search */}
          <div className="px-3 pb-3">
            {collapsed ? (
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                title="Search navigation"
                aria-label="Search navigation"
                className="mx-auto flex size-10 items-center justify-center rounded-xl bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <Search className="size-4" />
              </button>
            ) : (
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={sidebarSearch}
                  onChange={(e) => setSidebarSearch(e.target.value)}
                  placeholder="Search..."
                  aria-label="Search navigation"
                  className="h-10 w-full rounded-xl bg-muted/60 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <nav aria-label="Workspace navigation" className="flex-1 space-y-1 px-3">
            {filteredNavItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={collapsed ? item.label : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center ${
                      collapsed ? 'justify-center px-0' : 'justify-between px-3'
                    } h-10 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-emerald-600 dark:bg-indigo-600 text-white shadow-sm'
                        : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <Icon className="size-[18px] shrink-0" />
                        {!collapsed && <span>{item.label}</span>}
                      </span>
                      {!collapsed && item.badge !== undefined && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      {!collapsed && item.lock && (
                        <Lock className="size-3.5 opacity-60" />
                      )}
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>
        </div>

        {/* Bottom Section: Logout + Theme Toggle */}
        <div className="border-t border-border p-3 space-y-2">
          <button
            type="button"
            title={collapsed ? 'Logout' : undefined}
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className={`flex w-full items-center ${
              collapsed ? 'justify-center' : 'gap-3 px-3'
            } h-10 rounded-xl text-sm font-medium text-muted-foreground hover:bg-muted/70 hover:text-foreground transition-colors`}
          >
            <LogOut className="size-[18px] shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={darkMode}
            title={collapsed ? (darkMode ? 'Light Mode' : 'Dark Mode') : undefined}
            onClick={() => setDarkMode((prev) => !prev)}
            className={`flex w-full items-center ${
              collapsed ? 'justify-center px-1' : 'justify-between px-3'
            } h-9 rounded-xl bg-muted/60 text-xs font-medium text-foreground hover:bg-muted transition-colors`}
          >
            {!collapsed && (
              <span className="flex items-center gap-2.5 text-muted-foreground">
                {darkMode ? (
                  <Sun className="size-4 shrink-0" />
                ) : (
                  <Moon className="size-4 shrink-0" />
                )}
                <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
              </span>
            )}
            <span
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                darkMode ? 'bg-indigo-600' : 'bg-zinc-300 dark:bg-zinc-600'
              }`}
            >
              <span
                className={`inline-block size-3.5 transform rounded-full bg-white shadow transition-transform ${
                  darkMode ? 'translate-x-4.5' : 'translate-x-1'
                }`}
              />
            </span>
          </button>
        </div>
      </aside>

      {/* Main Workspace View Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Mobile-only compact menu bar */}
        <header className="lg:hidden sticky top-0 z-20 flex items-center justify-between border-b border-border bg-background/95 px-4 py-2.5 backdrop-blur">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Open sidebar"
          >
            <Menu className="size-4" />
          </Button>
          <span className="text-sm font-bold text-foreground">PulseWorks AI</span>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => setShowNotifications(!showNotifications)}
            aria-label={`Notifications (${unreadCount} unread)`}
            className="relative"
          >
            <Bell className="size-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </Button>
        </header>

        {/* Dynamic Nested Route Content */}
        <main className="flex-1 p-4 lg:p-5 min-w-0">
          <Outlet />
        </main>
      </div>
      {/* Task Assigned Real-Time Popup */}
      <TaskAssignedModal />
    </div>
  )
}
