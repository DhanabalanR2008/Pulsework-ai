import { useEffect, useMemo, useState } from 'react'
import { io } from 'socket.io-client'
import { WorkspaceContext } from './WorkspaceContextInstance'
import { taskApiService } from '../services/taskApiService'
import { authApiService } from '../services/authApiService'
import { userApiService } from '../services/userApiService'
import { aiApiService } from '../services/aiApiService'
import { auditApiService } from '../services/auditApiService'
import api from '../config/api'
import { getAuthToken, setAuthToken } from '../lib/authToken'

const INITIAL_USERS = [
  {
    id: 'u-1',
    name: 'Alex Rivera',
    email: 'alex.rivera@pulseworks.ai',
    password: 'Password123!',
    role: 'admin',
    title: 'Workspace Administrator',
    avatar: 'AR',
    organization: 'PulseWorks Enterprise HQ',
  },
  {
    id: 'u-2',
    name: 'Jordan Lee',
    email: 'jordan.lee@pulseworks.ai',
    password: 'Password123!',
    role: 'member',
    title: 'Senior Backend Engineer',
    avatar: 'JL',
    organization: 'PulseWorks Enterprise HQ',
  },
  {
    id: 'u-3',
    name: 'Priya Nair',
    email: 'priya.nair@pulseworks.ai',
    password: 'Password123!',
    role: 'member',
    title: 'Security Analyst',
    avatar: 'PN',
    organization: 'PulseWorks Enterprise HQ',
  },
  {
    id: 'u-4',
    name: 'Marcus Vance',
    email: 'marcus.vance@pulseworks.ai',
    password: 'Password123!',
    role: 'admin',
    title: 'Compliance Lead',
    avatar: 'MV',
    organization: 'PulseWorks Enterprise HQ',
  },
]

const INITIAL_TASKS = [
  {
    id: 'TSK-104',
    title: 'Implement JWT Refresh Token Rotation & Session Revocation',
    description:
      'Add rotating refresh tokens stored in HTTP-only cookies with MongoDB session blacklisting on logout or suspicious IP change.',
    status: 'In Progress',
    priority: 'Critical',
    assigneeId: 'u-2',
    dueDate: '2026-11-28',
    tags: ['Security', 'Auth', 'MERN'],
    aiSummary:
      'Executive Brief (TSK-104): "Implement JWT Refresh Token Rotation" is currently In Progress (Critical priority) under Jordan Lee. Scope: Add rotating refresh tokens stored in HTTP-only cookies with MongoDB session blacklisting. Assessment: Immediate executive attention required prior to Friday security review.',
  },
  {
    id: 'TSK-105',
    title: 'Configure Role-Based Access Middleware for Audit Endpoints',
    description:
      'Restrict GET /api/audit-logs and DELETE /api/tasks/:id strictly to users with role === "admin" and log unauthorized attempts.',
    status: 'In Review',
    priority: 'High',
    assigneeId: 'u-1',
    dueDate: '2026-11-26',
    tags: ['RBAC', 'Express'],
    aiSummary: null,
  },
  {
    id: 'TSK-106',
    title: 'Integrate Socket.IO Real-Time Activity & Chat Channels',
    description:
      'Set up room-based WebSocket broadcasts for task mutations, document uploads, and team chat with automatic reconnection.',
    status: 'Completed',
    priority: 'High',
    assigneeId: 'u-2',
    dueDate: '2026-11-24',
    tags: ['WebSockets', 'Real-Time'],
    aiSummary: null,
  },
  {
    id: 'TSK-107',
    title: 'Build AI Document Chunking & Q&A Retrieval Pipeline',
    description:
      'Extract text from uploaded PDF/Markdown/TXT files, chunk into semantic paragraphs, and answer user questions with source citations.',
    status: 'Todo',
    priority: 'Medium',
    assigneeId: 'u-3',
    dueDate: '2026-12-02',
    tags: ['AI', 'Documents'],
    aiSummary: null,
  },
  {
    id: 'TSK-108',
    title: 'Q4 SOC2 Type II Evidence & Access Control Review',
    description:
      'Export quarterly audit logs, verify least-privilege role assignments, and archive signed compliance reports in encrypted storage.',
    status: 'Todo',
    priority: 'Critical',
    assigneeId: 'u-4',
    dueDate: '2026-12-05',
    tags: ['Compliance', 'Audit'],
    aiSummary: null,
  },
]

const INITIAL_DOCUMENTS = [
  {
    id: 'doc-1',
    name: 'MERN-Security-RBAC-Spec.md',
    type: 'Markdown',
    size: '14.2 KB',
    uploadedBy: 'Alex Rivera',
    uploadedAt: '2026-11-24 09:15',
    linkedTaskId: 'TSK-105',
    content:
      'PulseWorks AI enforces strict Role-Based Access Control (RBAC) across all MERN API routes. Administrators hold full privileges including task deletion, document removal, user role management, and audit log export. Team Members can create tasks, update task progress, upload project documents, query the AI Document Assistant, and participate in real-time workspace chat. All authentication uses bcrypt-hashed passwords, short-lived JWT access tokens (15 minutes), and HTTP-only rotating refresh tokens. Every failed authorization check (HTTP 403) is written to the immutable AuditLog collection in MongoDB with actor ID, IP address, and timestamp.',
  },
  {
    id: 'doc-2',
    name: 'SOC2-Compliance-Checklist.txt',
    type: 'Text',
    size: '8.6 KB',
    uploadedBy: 'Priya Nair',
    uploadedAt: '2026-11-25 11:30',
    linkedTaskId: 'TSK-108',
    content:
      'Q4 Compliance Requirements: 1. All production databases must enable encryption at rest (AES-256) and TLS 1.3 in transit. 2. Administrative actions such as role changes, document deletions, and bulk exports must be retained in Audit Logs for at least 365 days. 3. Session timeouts are enforced after 30 minutes of inactivity. 4. Incident response SLA for critical security alerts is 15 minutes for triage and 2 hours for containment.',
  },
  {
    id: 'doc-3',
    name: 'AI-Productivity-Rollout.md',
    type: 'Markdown',
    size: '11.4 KB',
    uploadedBy: 'Jordan Lee',
    uploadedAt: '2026-11-25 14:05',
    linkedTaskId: 'TSK-107',
    content:
      'The PulseWorks AI module provides two core capabilities: (1) Automated Task Summarization, which condenses task descriptions, priority, ownership, and blockers into executive-ready briefs, reducing standup prep time by 40%. (2) AI Document Assistant, which indexes uploaded organizational documents so team members can ask natural-language questions and receive grounded answers without manually reading 50-page specifications.',
  },
]

const INITIAL_ACTIVITIES = [
  {
    id: 'act-1',
    actor: 'Jordan Lee',
    action: 'completed task',
    target: 'TSK-106: Integrate Socket.IO Real-Time Activity',
    time: '12m ago',
    type: 'task',
  },
  {
    id: 'act-2',
    actor: 'Priya Nair',
    action: 'uploaded document',
    target: 'SOC2-Compliance-Checklist.txt',
    time: '28m ago',
    type: 'file',
  },
  {
    id: 'act-3',
    actor: 'Alex Rivera',
    action: 'moved to In Review',
    target: 'TSK-105: Configure Role-Based Access Middleware',
    time: '1h ago',
    type: 'task',
  },
  {
    id: 'act-4',
    actor: 'PulseWorks AI',
    action: 'indexed 3 workspace documents',
    target: 'AI Document Assistant Ready',
    time: '2h ago',
    type: 'ai',
  },
]

const INITIAL_MESSAGES = [
  {
    id: 'msg-1',
    channel: 'general-ops',
    sender: 'Alex Rivera',
    role: 'admin',
    text: 'Morning team — please prioritize TSK-104 and TSK-105 ahead of Friday’s security review.',
    time: '09:42',
  },
  {
    id: 'msg-2',
    channel: 'general-ops',
    sender: 'Jordan Lee',
    role: 'member',
    text: 'Socket.IO activity feed is live. Working on refresh token rotation next.',
    time: '10:15',
  },
  {
    id: 'msg-3',
    channel: 'security-audit',
    sender: 'Priya Nair',
    role: 'member',
    text: 'Uploaded the Q4 SOC2 checklist. You can query it directly in the AI Document Assistant.',
    time: '11:32',
  },
]

const INITIAL_AUDIT_LOGS = []

const INITIAL_NOTIFICATIONS = [
  {
    id: 'n-1',
    title: 'Critical Task Due Soon',
    body: 'TSK-104 (JWT Refresh Token Rotation) is due Nov 28.',
    time: '5m ago',
    read: false,
  },
  {
    id: 'n-2',
    title: 'Security Audit Alert',
    body: '1 unauthorized action (AUD-903) was blocked by RBAC middleware.',
    time: '1h ago',
    read: false,
  },
  {
    id: 'n-3',
    title: 'AI Indexing Complete',
    body: '3 enterprise documents are ready for Q&A.',
    time: '2h ago',
    read: true,
  },
]

let idSeq = 1100

function createId(prefix) {
  idSeq += 1
  return `${prefix}-${idSeq}`
}

function getCurrentTimestamp() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
}

function getCurrentClockTime() {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

export function WorkspaceProvider({ children }) {
  const [users, setUsers] = useState([])
  const [currentUser, setCurrentUser] = useState(INITIAL_USERS[0])
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getAuthToken()))

  const [tasks, setTasks] = useState([])
  const [dbStatus, setDbStatus] = useState({ connected: false, host: null, database: null })

  const refreshFromMongoDB = async () => {
    try {
      const health = await taskApiService.checkHealth()
      const connected = health?.mongodb?.state === 'connected'
      setDbStatus({
        connected,
        host: health?.mongodb?.host || null,
        database: health?.mongodb?.database || null,
      })
      if (!connected) {
        setUsers(INITIAL_USERS)
        setTasks(INITIAL_TASKS)
        return
      }

      const token = getAuthToken()
      if (!token) {
        setIsAuthenticated(false)
        return
      }
      let meRole = currentUser?.role
      try {
        const meRes = await authApiService.getMe()
        if (meRes?.user) {
          const me = {
            ...meRes.user,
            id: meRes.user._id || meRes.user.id,
            name: meRes.user.fullName || meRes.user.name || 'User',
          }
          meRole = me.role
          setCurrentUser(me)
          setIsAuthenticated(true)
        }
      } catch {
        setAuthToken(null)
        setIsAuthenticated(false)
        return
      }

      const [remoteTasks, remoteUsers, remoteLogs] = await Promise.all([
        taskApiService.getTasks().catch(() => []),
        userApiService.getAll().catch(() => []),
        meRole === 'admin' ? auditApiService.getAuditLogs().catch(() => []) : Promise.resolve([]),
      ])

      if (Array.isArray(remoteLogs) && meRole === 'admin') {
        setAuditLogs(remoteLogs.map(formatAuditEntry))
      }

      if (Array.isArray(remoteTasks)) {
        setTasks(remoteTasks.map((t) => ({ ...t, id: t._id || t.id })))
      }
      if (Array.isArray(remoteUsers)) {
        const mappedUsers = remoteUsers.map((u) => ({
          ...u,
          id: u._id || u.id,
          name: u.fullName || u.name || 'User',
          avatar: u.avatar || (u.fullName || u.name || 'PW').slice(0, 2).toUpperCase(),
        }))
        setUsers(mappedUsers)
        if (mappedUsers.length > 0) {
          setCurrentUser((prev) =>
            mappedUsers.find((u) => u.email === prev?.email) || mappedUsers[0]
          )
        }
      }
    } catch {
      setUsers(INITIAL_USERS)
      setTasks(INITIAL_TASKS)
    }
  }

  useEffect(() => {
    let active = true
    async function syncWithMongoDB() {
      if (active) {
        await refreshFromMongoDB()
      }
    }
    syncWithMongoDB()
    return () => {
      active = false
    }
  }, [])
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS)
  const [selectedDocId, setSelectedDocId] = useState('doc-1')
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES)
  const [messages, setMessages] = useState(INITIAL_MESSAGES)
  const [activeChannel, setActiveChannel] = useState('general-ops')
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS)
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS)
  const [assignedTaskPopup, setAssignedTaskPopup] = useState(null)

  const dismissAssignedTaskPopup = () => setAssignedTaskPopup(null)

  useEffect(() => {
    const token = getAuthToken()
    if (!isAuthenticated || !token || !currentUser?.id) return

    const baseUrl = (api.defaults.baseURL || 'http://localhost:5000/api').replace(/\/api\/?$/, '')
    const socket = io(baseUrl, {
      auth: { token },
    })

    socket.on('task:created', (task) => {
      if (!task) return
      const normalized = { ...task, id: task._id || task.id }
      setTasks((prev) =>
        prev.some((t) => t.id === normalized.id) ? prev : [normalized, ...prev]
      )
    })

    socket.on('task:assigned', ({ task, assignedBy, assignedByRole } = {}) => {
      if (!task) return
      const normalized = { ...task, id: task._id || task.id }
      setTasks((prev) =>
        prev.some((t) => t.id === normalized.id) ? prev : [normalized, ...prev]
      )
      setAssignedTaskPopup({
        task: normalized,
        assignedBy: assignedBy || 'ADMIN',
        assignedByRole: assignedByRole || 'admin',
      })
      setNotifications((prev) => [
        {
          id: createId('n'),
          title: 'New Task Assigned',
          body: `${normalized.title} — assigned by ${assignedBy || 'ADMIN'}`,
          time: 'Just now',
          read: false,
          taskId: normalized.id,
        },
        ...prev,
      ])
    })

    socket.on('audit:created', (log) => {
      if (!log) return
      const normalized = formatAuditEntry(log)
      setAuditLogs((prev) =>
        prev.some((item) => item.id === normalized.id) ? prev : [normalized, ...prev]
      )
    })

    return () => {
      socket.disconnect()
    }
  }, [isAuthenticated, currentUser?.id])

  const [docQaHistory, setDocQaHistory] = useState([
    {
      id: 'qa-1',
      docName: 'MERN-Security-RBAC-Spec.md',
      question: 'What privileges do Administrators have compared to Team Members?',
      answer:
        'Based on "MERN-Security-RBAC-Spec.md": Administrators hold full privileges including task deletion, document removal, user role management, and audit log export. Team Members can create tasks, update task progress, upload project documents, query the AI Document Assistant, and participate in real-time workspace chat.',
    },
  ])

  const isAdmin = currentUser?.role === 'admin'

  const canEditTask = (task) => {
    if (!task) return false
    if (isAdmin) return true
    return task.assigneeId === currentUser?.id || task.createdById === currentUser?.id
  }

  const canDeleteTask = (task) => {
    if (!task) return false
    if (isAdmin) return true
    return task.createdById === currentUser?.id && task.createdByRole !== 'admin'
  }

  const pushActivity = (actor, action, target, type = 'task') => {
    const entry = {
      id: createId('act'),
      actor,
      action,
      target,
      time: 'Just now',
      type,
    }
    setActivities((prev) => [entry, ...prev].slice(0, 25))
  }

  const formatAuditEntry = (log) => {
    const rawDate = log.createdAt || log.timestamp
    let formattedTime = log.timestamp || getCurrentTimestamp()
    if (rawDate && !Number.isNaN(Date.parse(rawDate))) {
      const d = new Date(rawDate)
      const pad = (n) => String(n).padStart(2, '0')
      formattedTime = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
    }
    return {
      ...log,
      id: log._id || log.id,
      timestamp: formattedTime,
    }
  }

  const getClientDeviceInfo = () => {
    if (typeof navigator === 'undefined') return 'Unknown Device'
    const ua = navigator.userAgent || ''
    const browser = ua.includes('Edg/')
      ? 'Edge'
      : ua.includes('Chrome/')
        ? 'Chrome'
        : ua.includes('Firefox/')
          ? 'Firefox'
          : ua.includes('Safari/')
            ? 'Safari'
            : 'Browser'
    const os = /Windows/i.test(ua)
      ? 'Windows'
      : /Android/i.test(ua)
        ? 'Android'
        : /iPhone|iPad|iPod/i.test(ua)
          ? 'iOS'
          : /Mac OS X|Macintosh/i.test(ua)
            ? 'macOS'
            : /Linux/i.test(ua)
              ? 'Linux'
              : 'Unknown OS'
    return `${browser} • ${os}`
  }

  const getClientLocation = () => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || '—'
    } catch {
      return '—'
    }
  }

  const pushAuditLog = (action, resource, status = 'Success', extra = {}) => {
    const entry = {
      id: createId('AUD'),
      timestamp: getCurrentTimestamp(),
      actor: extra.actor || currentUser?.name || 'Anonymous',
      role: extra.role || currentUser?.role || 'guest',
      action,
      resource,
      ip: '10.24.18.14',
      device: extra.device || getClientDeviceInfo(),
      location: extra.location ?? getClientLocation(),
      status,
    }
    setAuditLogs((prev) => [entry, ...prev])
  }

  // Auth methods — always verify against MongoDB backend
  const login = async (email, password) => {
    try {
      const res = await authApiService.login(email, password)
      if (res?.token) setAuthToken(res.token)
      const saved = res?.user || res
      const mapped = {
        ...saved,
        id: saved._id || saved.id,
        name: saved.fullName || saved.name || email,
        avatar: saved.avatar || (saved.fullName || email).slice(0, 2).toUpperCase(),
      }
      setUsers((prev) =>
        prev.some((u) => u.id === mapped.id || u.email === mapped.email)
          ? prev.map((u) => (u.email === mapped.email ? mapped : u))
          : [mapped, ...prev]
      )
      setCurrentUser(mapped)
      setIsAuthenticated(true)
      pushAuditLog('USER_LOGIN', mapped.email, 'Success', {
        actor: mapped.name,
        role: mapped.role,
      })
      pushActivity(mapped.name, 'signed in as', (mapped.role || 'member').toUpperCase(), 'security')
      await refreshFromMongoDB()
      return { success: true, user: mapped, token: res?.token }
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message ||
          err.message ||
          'Unable to verify credentials with the database.',
      }
    }
  }

  const register = async (data) => {
    try {
      const res = await authApiService.register(data)
      if (res?.token) setAuthToken(res.token)
      const saved = res?.user || res
      const mapped = {
        ...saved,
        id: saved._id || saved.id,
        name: saved.fullName || saved.name || data.fullName,
        avatar: saved.avatar || (saved.fullName || data.fullName).slice(0, 2).toUpperCase(),
      }
      setUsers((prev) => [mapped, ...prev])
      setCurrentUser(mapped)
      setIsAuthenticated(true)
      pushAuditLog('USER_REGISTER', mapped.email, 'Success')
      pushActivity(mapped.name, 'registered workspace account', (mapped.role || 'member').toUpperCase(), 'security')
      await refreshFromMongoDB()
      return { success: true, user: mapped, token: res?.token }
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message ||
          err.message ||
          'Unable to register account in the database.',
      }
    }
  }

  const logout = async () => {
    if (currentUser) {
      await authApiService
        .logout({
          device: getClientDeviceInfo(),
          location: getClientLocation(),
        })
        .catch(() => {})
      pushAuditLog('USER_LOGOUT', currentUser.email, 'Success')
    }
    setAuthToken(null)
    setIsAuthenticated(false)
  }

  const switchUser = (userId) => {
    const user = users.find((u) => u.id === userId)
    if (user) {
      setCurrentUser(user)
      setIsAuthenticated(true)
      pushAuditLog('SESSION_SWITCH', `User: ${user.name} (${user.role})`, 'Success')
    }
  }

  // Task methods
  const addTask = async (taskData) => {
    const payload = {
      title: taskData.title,
      description: taskData.description || '',
      status: taskData.status || 'Todo',
      priority: taskData.priority || 'Medium',
      assigneeId: taskData.assigneeId || currentUser.id,
      assignedTo: users.find((u) => u.id === (taskData.assigneeId || currentUser.id))?.name || currentUser.name,
      createdById: currentUser.id,
      createdByName: currentUser.name,
      createdByRole: currentUser.role,
      dueDate: taskData.dueDate || '2026-12-05',
      tags: taskData.tags || ['Enterprise'],
      aiSummary: null,
      attachmentUrl: taskData.attachmentUrl || null,
      attachmentName: taskData.attachmentName || null,
      attachmentType: taskData.attachmentType || null,
      attachmentSize: taskData.attachmentSize || null,
      attachmentPublicId: taskData.attachmentPublicId || null,
      actor: currentUser.name,
      role: currentUser.role,
    }

    if (dbStatus.connected) {
      const saved = await taskApiService.createTask(payload)
      const created = { ...saved, id: saved._id || saved.id }
      setTasks((prev) => [created, ...prev])
      pushActivity(currentUser.name, 'created task', `${created.id}: ${created.title}`, 'task')
      pushAuditLog('TASK_CREATED', created.id, 'Success')
      return created
    }

    const newId = createId('TSK')
    const newTask = { ...payload, id: newId }
    setTasks((prev) => [newTask, ...prev])
    pushActivity(currentUser.name, 'created task', `${newId}: ${newTask.title}`, 'task')
    pushAuditLog('TASK_CREATED', newId, 'Success')
    return newTask
  }

  const addMultipleTasks = async (tasksList) => {
    const payloadList = tasksList.map((item) => ({
      title: item.title,
      description: item.description || `Imported via Axios Mock API.`,
      status: item.status || 'Todo',
      priority: item.priority || 'Medium',
      assigneeId: currentUser.id,
      assignedTo: currentUser.name,
      dueDate: '2026-12-05',
      tags: item.tags || ['MockAPI', 'Axios'],
      aiSummary: null,
    }))
    if (dbStatus.connected) {
      const savedList = await taskApiService.createManyTasks(payloadList)
      const created = (Array.isArray(savedList) ? savedList : []).map((t) => ({
        ...t,
        id: t._id || t.id,
      }))
      setTasks((prev) => [...created, ...prev])
      pushActivity(currentUser.name, 'synced external tasks', `${created.length} tasks`, 'task')
      pushAuditLog('TASKS_SYNCED', `${created.length} from Mock API`, 'Success')
      return created
    }
    const createdTasks = payloadList.map((item) => ({ ...item, id: createId('TSK') }))
    setTasks((prev) => [...createdTasks, ...prev])
    pushActivity(currentUser.name, 'synced external tasks', `${createdTasks.length} tasks`, 'task')
    pushAuditLog('TASKS_SYNCED', `${createdTasks.length} from Mock API`, 'Success')
    return createdTasks
  }

  const deleteTask = async (taskId) => {
    const task = tasks.find((t) => t.id === taskId)
    if (!canDeleteTask(task)) {
      pushAuditLog('DELETE_TASK_ATTEMPT', taskId, 'Denied')
      return false
    }
    if (dbStatus.connected) {
      await taskApiService.deleteTask(taskId)
    }
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
    pushActivity(currentUser.name, 'deleted task', `${taskId}: ${task?.title || ''}`, 'security')
    pushAuditLog('TASK_DELETED', taskId, 'Success')
    return true
  }

  const updateTask = async (taskId, updates) => {
    if (dbStatus.connected) {
      const updated = await taskApiService.updateTask(taskId, updates)
      const mapped = { ...updated, id: updated._id || updated.id }
      setTasks((prev) => prev.map((t) => (t.id === taskId ? mapped : t)))
      pushActivity(currentUser.name, 'updated task', taskId, 'task')
      pushAuditLog('TASK_UPDATED', taskId, 'Success')
      return mapped
    }
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, ...updates } : t))
    )
    pushActivity(currentUser.name, 'updated task', taskId, 'task')
    pushAuditLog('TASK_UPDATED', taskId, 'Success')
    return null
  }

  const generateTaskAISummary = (task) => {
    const assignee = users.find((u) => u.id === task.assigneeId)?.name || 'Unassigned'
    const urgency =
      task.priority === 'Critical'
        ? 'Immediate executive attention required; high security/compliance impact.'
        : task.priority === 'High'
          ? 'High-impact deliverable scheduled for current sprint.'
          : 'Standard sprint delivery priority.'
    const nextStep =
      task.status === 'Completed'
        ? 'Verify deployment telemetry and archive audit evidence.'
        : task.status === 'In Review'
          ? 'Complete peer security review and merge to main.'
          : task.status === 'In Progress'
            ? `Sync with ${assignee} on target due date (${task.dueDate}).`
            : `Assign capacity and commence implementation.`
    return `Executive Brief (${task.id}): "${task.title}" is ${task.status} (${task.priority} priority) under ${assignee}. Scope: ${task.description} Assessment: ${urgency} Next: ${nextStep}`
  }

  const summarizeTask = async (taskId) => {
    const task = tasks.find((t) => t.id === taskId)
    if (!task) return null

    let summaryText
    try {
      const res = await aiApiService.generateSummary(
        task.description || task.title,
        { title: task.title, status: task.status, priority: task.priority }
      )
      summaryText = res?.response || generateTaskAISummary(task)
    } catch {
      summaryText = generateTaskAISummary(task)
    }

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, aiSummary: summaryText } : t))
    )
    if (dbStatus.connected) {
      taskApiService.updateTask(taskId, { aiSummary: summaryText }).catch(() => {})
    }
    pushActivity('PulseWorks AI', 'generated Gemini summary for', taskId, 'ai')
    return summaryText
  }

  const summarizeAllTasks = async () => {
    await Promise.all(tasks.map((t) => summarizeTask(t.id)))
    pushActivity('PulseWorks AI', 'generated summaries for', `${tasks.length} tasks`, 'ai')
  }

  // Document methods
  const addDocument = (file, content) => {
    const newDoc = {
      id: `doc-${Date.now()}`,
      name: file.name,
      type: file.name.split('.').pop()?.toUpperCase() || 'FILE',
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      uploadedBy: currentUser.name,
      uploadedAt: 'Just now',
      linkedTaskId: tasks[0]?.id || 'TSK-104',
      content: content || `Enterprise document "${file.name}" indexed for Q&A.`,
    }
    setDocuments((prev) => [newDoc, ...prev])
    setSelectedDocId(newDoc.id)
    pushActivity(currentUser.name, 'uploaded document', file.name, 'file')
    pushAuditLog('DOCUMENT_UPLOAD', file.name, 'Success')
    return newDoc
  }

  const deleteDocument = (docId) => {
    if (!isAdmin) {
      pushAuditLog('DELETE_DOCUMENT_ATTEMPT', docId, 'Denied')
      return false
    }
    const doc = documents.find((d) => d.id === docId)
    setDocuments((prev) => {
      const next = prev.filter((d) => d.id !== docId)
      if (selectedDocId === docId && next[0]) setSelectedDocId(next[0].id)
      return next
    })
    pushActivity(currentUser.name, 'removed document', doc?.name || docId, 'security')
    pushAuditLog('DOCUMENT_DELETED', doc?.name || docId, 'Success')
    return true
  }

  const askDocumentQuestion = async (question) => {
    const doc = documents.find((d) => d.id === selectedDocId) || documents[0]
    if (!doc || !question.trim()) return null

    let answerText
    try {
      const res = await aiApiService.askDocument(question.trim(), doc.name, doc.content)
      answerText = res?.response
    } catch {
      answerText = null
    }

    if (!answerText) {
      const q = question.toLowerCase()
      if (q.includes('admin') || q.includes('privilege') || q.includes('role')) {
        answerText = `Based on "${doc.name}": Administrators hold elevated privileges (audit log export, task deletion, policy management). Team members execute tasks, upload files, query the AI Assistant, and chat.`
      } else if (q.includes('security') || q.includes('encrypt') || q.includes('token') || q.includes('auth')) {
        answerText = `Based on "${doc.name}": PulseWorks AI enforces AES-256 encryption at rest, TLS 1.3 in transit, bcrypt hashed passwords, and rotating HTTP-only refresh tokens with 15-min JWT access expiration.`
      } else {
        answerText = `Grounded excerpt from "${doc.name}": ${doc.content.slice(0, 220)}... Document indexing enables grounded factual Q&A without manual specification lookup.`
      }
    }

    const qaEntry = {
      id: `qa-${Date.now()}`,
      docName: doc.name,
      question: question.trim(),
      answer: answerText,
    }
    setDocQaHistory((prev) => [qaEntry, ...prev])
    pushActivity('PulseWorks AI', 'answered document query on', doc.name, 'ai')
    return qaEntry
  }

  // Chat methods
  const sendMessage = (text) => {
    if (!text.trim()) return
    const newMsg = {
      id: createId('msg'),
      channel: activeChannel,
      sender: currentUser.name,
      role: currentUser.role,
      text: text.trim(),
      time: getCurrentClockTime(),
    }
    setMessages((prev) => [...prev, newMsg])
    pushActivity(currentUser.name, `posted in #${activeChannel}`, text.slice(0, 40), 'chat')
  }

  // Simulate WebSocket Live Pulse
  const simulateLiveEvent = () => {
    const events = [
      { actor: 'Jordan Lee', action: 'pushed security patch for', target: 'TSK-104: Refresh Token Rotation', type: 'task' },
      { actor: 'Priya Nair', action: 'flagged compliance check in', target: '#security-audit', type: 'security' },
      { actor: 'PulseWorks AI', action: 'completed semantic indexing on', target: `${documents.length} workspace files`, type: 'ai' },
      { actor: 'Marcus Vance', action: 'verified audit policy for', target: 'Q4 SOC2 Evidence', type: 'audit' },
    ]
    const pick = events[activities.length % events.length]
    pushActivity(pick.actor, pick.action, pick.target, pick.type)
    setNotifications((prev) => [
      {
        id: createId('n'),
        title: 'Live Workspace Pulse',
        body: `${pick.actor} ${pick.action} ${pick.target}`,
        time: 'Just now',
        read: false,
      },
      ...prev,
    ])
  }

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const exportAuditLogs = () => {
    if (!isAdmin) {
      pushAuditLog('EXPORT_AUDIT_LOGS_ATTEMPT', 'AuditLog Collection', 'Denied')
      return false
    }
    const blob = new Blob([JSON.stringify(auditLogs, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pulseworks-audit-logs-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
    pushAuditLog('AUDIT_LOGS_EXPORTED', `${auditLogs.length} records`, 'Success')
    return true
  }

  const analytics = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter((t) => t.status === 'Completed').length
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length
    const inReview = tasks.filter((t) => t.status === 'In Review').length
    const todo = tasks.filter((t) => t.status === 'Todo').length
    const critical = tasks.filter((t) => t.priority === 'Critical').length
    const high = tasks.filter((t) => t.priority === 'High').length
    const medium = tasks.filter((t) => t.priority === 'Medium').length
    const low = tasks.filter((t) => t.priority === 'Low').length
    return {
      total,
      completed,
      inProgress,
      inReview,
      todo,
      critical,
      high,
      medium,
      low,
      completionRate: total ? Math.round((completed / total) * 100) : 0,
    }
  }, [tasks])

  const selectedDoc = useMemo(
    () => documents.find((d) => d.id === selectedDocId) || documents[0],
    [documents, selectedDocId]
  )

  const updateProfile = async (profileData) => {
    const res = await authApiService.updateMe(profileData)
    if (res?.user) {
      const updated = {
        ...res.user,
        id: res.user._id || res.user.id,
        name: res.user.fullName || res.user.name || 'User',
      }
      setCurrentUser(updated)
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? { ...u, ...updated } : u)))
      return updated
    }
    return null
  }

  const value = {
    users,
    currentUser,
    isAdmin,
    canEditTask,
    canDeleteTask,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    switchUser,
    tasks,
    dbStatus,
    refreshFromMongoDB,
    addTask,
    addMultipleTasks,
    updateTask,
    deleteTask,
    summarizeTask,
    summarizeAllTasks,
    documents,
    selectedDoc,
    selectedDocId,
    setSelectedDocId,
    addDocument,
    deleteDocument,
    docQaHistory,
    askDocumentQuestion,
    activities,
    messages,
    activeChannel,
    setActiveChannel,
    sendMessage,
    simulateLiveEvent,
    auditLogs,
    exportAuditLogs,
    notifications,
    markAllNotificationsRead,
    assignedTaskPopup,
    dismissAssignedTaskPopup,
    analytics,
  }

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}
