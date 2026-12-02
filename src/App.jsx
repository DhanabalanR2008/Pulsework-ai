import { Component } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { WorkspaceProvider } from '@/context/WorkspaceContext'
import { LandingPage } from '@/pages/LandingPage'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout'
import { DashboardPage } from '@/pages/DashboardPage'
import { CreateTaskPage } from '@/pages/CreateTaskPage'
import { TasksPage } from '@/pages/TasksPage'
import { FilesPage } from '@/pages/FilesPage'
import { AuditLogsPage } from '@/pages/AuditLogsPage'
import { TaskDetailPage } from '@/pages/TaskDetailPage'
import { EmployeesPage } from '@/pages/EmployeesPage'
import { UsersPage } from '@/pages/UsersPage'
import Employee from '@/pages/Employee'
import Employees from '@/pages/Employees'
import Employe from '@/pages/Employe'
import { SettingsPage } from '@/pages/SettingsPage'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-background text-foreground">
          <div className="max-w-lg w-full rounded-xl border border-destructive/40 bg-card p-6 space-y-3">
            <h1 className="text-lg font-bold text-destructive">Application Error</h1>
            <p className="text-sm text-muted-foreground">
              {this.state.error.message || 'An unexpected error occurred.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground"
            >
              Reload Page
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export function App() {
  return (
    <ErrorBoundary>
      <WorkspaceProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Authenticated Workspace Routes */}
            <Route element={<WorkspaceLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/create-task" element={<CreateTaskPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/tasks/:id" element={<TaskDetailPage />} />
              <Route path="/files" element={<FilesPage />} />
              <Route path="/employees" element={<EmployeesPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/employee" element={<Employee />} />
              <Route path="/employees-list" element={<Employees />} />
              <Route path="/employe" element={<Employe />} />
              <Route path="/audit" element={<AuditLogsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            {/* Catch-all fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </WorkspaceProvider>
    </ErrorBoundary>
  )
}

export default App
