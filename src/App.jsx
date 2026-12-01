import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { WorkspaceProvider } from '@/context/WorkspaceContext'
import { LandingPage } from '@/pages/LandingPage'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout'
import { DashboardPage } from '@/pages/DashboardPage'
import { CreateTaskPage } from '@/pages/CreateTaskPage'
import { TasksPage } from '@/pages/TasksPage'
import { AiAssistantPage } from '@/pages/AiAssistantPage'
import { FilesPage } from '@/pages/FilesPage'
import { ActivityChatPage } from '@/pages/ActivityChatPage'
import { AuditLogsPage } from '@/pages/AuditLogsPage'
import { MockApiPage } from '@/pages/MockApiPage'
import { TaskDetailPage } from '@/pages/TaskDetailPage'
import { EmployeesPage } from '@/pages/EmployeesPage'
import Employee from '@/pages/Employee'
import Employees from '@/pages/Employees'
import Employe from '@/pages/Employe'
import { SettingsPage } from '@/pages/SettingsPage'

export function App() {
  return (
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
            <Route path="/ai" element={<AiAssistantPage />} />
            <Route path="/files" element={<FilesPage />} />
            <Route path="/activity" element={<ActivityChatPage />} />
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/employee" element={<Employee />} />
            <Route path="/employees-list" element={<Employees />} />
            <Route path="/employe" element={<Employe />} />
            <Route path="/mock-api" element={<MockApiPage />} />
            <Route path="/audit" element={<AuditLogsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </WorkspaceProvider>
  )
}

export default App
