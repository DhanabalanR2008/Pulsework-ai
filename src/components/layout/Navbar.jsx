import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogIn, LogOut, Menu, ShieldCheck, UserPlus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useWorkspace } from '@/context/useWorkspace'

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { currentUser, isAuthenticated, logout } = useWorkspace()
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
        >
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm group-hover:scale-105 transition-transform">
            <ShieldCheck className="size-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base tracking-tight leading-none text-foreground">
                PulseWorks
              </span>
              <span className="rounded bg-primary/10 px-1 py-0.5 text-[10px] font-bold text-primary">
                AI
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Secure Enterprise Workspace</p>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
          <Link
            to="/"
            className="px-3 py-1.5 rounded-md text-foreground hover:bg-muted/60 transition-colors"
          >
            Overview
          </Link>
          <a
            href="#objectives"
            className="px-3 py-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          >
            Objectives
          </a>
          <a
            href="#features"
            className="px-3 py-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          >
            Key Features
          </a>
          <a
            href="#ai-sandbox"
            className="px-3 py-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          >
            AI Engine
          </a>
          <Link
            to="/dashboard"
            className="px-3 py-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          >
            Dashboard
          </Link>
          <Link
            to="/create-task"
            className="px-3 py-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          >
            Create Task
          </Link>
        </nav>

        {/* Action Controls */}
        <div className="hidden sm:flex items-center gap-2">
          {isAuthenticated && currentUser ? (
            <div className="flex items-center gap-2">
              <Link
                to="/dashboard"
                className="flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1 text-xs hover:border-primary/50 transition-colors"
              >
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-medium text-foreground">{currentUser.name}</span>
                <span
                  className={`rounded px-1.5 py-0.2 text-[10px] font-bold uppercase ${
                    currentUser.role === 'admin'
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                  }`}
                >
                  {currentUser.role}
                </span>
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
                className="gap-1.5 text-xs text-destructive hover:text-destructive"
              >
                <LogOut className="size-3.5" />
                Sign Out
              </Button>
            </div>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/login')}
                className="gap-1.5"
              >
                <LogIn className="size-3.5" />
                Log In
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={() => navigate('/register')}
                className="gap-1.5"
              >
                <UserPlus className="size-3.5" />
                Register
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <Button
          variant="ghost"
          size="icon-sm"
          className="md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-4 space-y-2">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm text-foreground hover:bg-muted"
          >
            Landing Page
          </Link>
          <Link
            to="/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm text-foreground hover:bg-muted"
          >
            Dashboard
          </Link>
          <Link
            to="/create-task"
            onClick={() => setMobileMenuOpen(false)}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm text-foreground hover:bg-muted"
          >
            Create Task
          </Link>
          <Link
            to="/login"
            onClick={() => setMobileMenuOpen(false)}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-muted"
          >
            Login Page
          </Link>
          <Link
            to="/register"
            onClick={() => setMobileMenuOpen(false)}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-primary hover:bg-muted"
          >
            Registration Page
          </Link>
        </div>
      )}
    </header>
  )
}
