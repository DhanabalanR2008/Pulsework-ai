import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-border bg-card py-6 px-4 sm:px-6 lg:px-8 text-xs text-muted-foreground mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="flex size-6 items-center justify-center rounded bg-primary text-primary-foreground">
            <ShieldCheck className="size-3.5" />
          </div>
          <span className="font-semibold text-foreground">PulseWorks AI</span>
          <span>— Secure Enterprise Workspace (MERN Architecture)</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link to="/" className="hover:text-foreground hover:underline transition-colors">
            Landing Page
          </Link>
          <span>•</span>
          <Link to="/login" className="hover:text-foreground hover:underline transition-colors">
            Login
          </Link>
          <span>•</span>
          <Link to="/register" className="hover:text-foreground hover:underline transition-colors">
            Register
          </Link>
          <span>•</span>
          <Link to="/dashboard" className="hover:text-foreground hover:underline transition-colors">
            Dashboard
          </Link>
          <span>•</span>
          <Link to="/create-task" className="hover:text-foreground hover:underline transition-colors">
            Create Task
          </Link>
          <span>•</span>
          <Link to="/mock-api" className="hover:text-foreground hover:underline transition-colors">
            Mock API (Axios)
          </Link>
        </div>

        <div>© 2026 PulseWorks AI. SOC2 Type II Certified.</div>
      </div>
    </footer>
  )
}
