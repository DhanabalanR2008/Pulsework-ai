import { useState } from 'react'
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MessageSquare,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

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
]

// 1. Project Objectives
const PROJECT_OBJECTIVES = [
  {
    icon: FolderKanban,
    title: 'Centralized Task Platform',
    desc: 'Provide a centralized enterprise platform for managing organizational tasks across all departments.',
  },
  {
    icon: CheckCircle2,
    title: 'Task Lifecycle Tracking',
    desc: 'Enable team members to create, assign, update, and track tasks throughout their full delivery lifecycle.',
  },
  {
    icon: Bot,
    title: 'AI Task Summary & Document QA',
    desc: 'Provide AI-powered task summarization and interactive document assistance with grounded insights.',
  },
  {
    icon: MessageSquare,
    title: 'Real-Time Communication',
    desc: 'Support real-time communication, instant workspace chat channels, and immediate push notifications.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Authentication & RBAC',
    desc: 'Implement secure authentication, session management, and strict role-based access for Admins and Members.',
  },
  {
    icon: Activity,
    title: 'Analytics & Audit Logs',
    desc: 'Monitor team activities and system health through visual analytics and immutable security audit logs.',
  },
  {
    icon: Database,
    title: 'Secure Organizational Storage',
    desc: 'Ensure secure storage, role-governed document management, and encrypted access to organizational data.',
  },
]

// 3. Key Features
const KEY_FEATURES = [
  {
    id: 'feat-1',
    number: '01',
    icon: FolderKanban,
    title: 'Task Management',
    desc: 'Create, edit, delete, assign and track tasks with priorities, status pipelines, due dates, and tag filtering.',
    badge: 'Core Module',
  },
  {
    id: 'feat-2',
    number: '02',
    icon: LayoutDashboard,
    title: 'Dashboard & Analytics',
    desc: 'View comprehensive task statistics based on status, priority distributions, and completion velocity.',
    badge: 'Executive',
  },
  {
    id: 'feat-3',
    number: '03',
    icon: Lock,
    title: 'User Authentication',
    desc: 'Secure registration, credential authentication, session tokens, and instant workstation locking.',
    badge: 'Security',
  },
  {
    id: 'feat-4',
    number: '04',
    icon: Shield,
    title: 'Role-Based Access (RBAC)',
    desc: 'Separate permissions for administrators (full governance & audit) and members (task & document collaboration).',
    badge: 'Governance',
  },
  {
    id: 'feat-5',
    number: '05',
    icon: FileText,
    title: 'File Management',
    desc: 'Upload and manage task-related documents, specifications, and project assets securely.',
    badge: 'Repository',
  },
  {
    id: 'feat-6',
    number: '06',
    icon: Sparkles,
    title: 'AI Task Summary',
    desc: 'Automatically generate executive summaries, blocker notes, and recommended action steps from task information.',
    badge: 'AI Engine',
  },
  {
    id: 'feat-7',
    number: '07',
    icon: Bot,
    title: 'AI Document Assistant',
    desc: 'Upload enterprise documents and ask natural-language questions to receive grounded answers with citations.',
    badge: 'GenAI',
  },
  {
    id: 'feat-8',
    number: '08',
    icon: Activity,
    title: 'Real-Time Activity Feed',
    desc: 'Monitor team activities, task assignments, and document changes in real time without refreshing the page.',
    badge: 'Live Events',
  },
  {
    id: 'feat-9',
    number: '09',
    icon: MessageSquare,
    title: 'Notifications & Chat',
    desc: 'Communicate with workspace members in real time through dedicated channels and immediate notification alerts.',
    badge: 'Collaboration',
  },
  {
    id: 'feat-10',
    number: '10',
    icon: ShieldAlert,
    title: 'Audit Logs',
    desc: 'Track important security and administrative activities with timestamps, user IP addresses, and enforcement status.',
    badge: 'Compliance',
  },
]

export function App() {
  // Page switcher: 'login' (1st page) | 'landing' (2nd page)
  const [currentPage, setCurrentPage] = useState('login')
  const [authMode, setAuthMode] = useState('login') // 'login' | 'register'

  // Users state
  const [users, setUsers] = useState(INITIAL_USERS)
  const [currentUser, setCurrentUser] = useState(INITIAL_USERS[0])
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Login form inputs
  const [email, setEmail] = useState('alex.rivera@pulseworks.ai')
  const [password, setPassword] = useState('Password123!')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)

  // Registration form inputs
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regOrg, setRegOrg] = useState('')
  const [regRole, setRegRole] = useState('member')
  const [regPassword, setRegPassword] = useState('')

  // Feedback notifications
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Interactive AI demo state on Landing Page
  const [aiDemoTab, setAiDemoTab] = useState('summary')
  const [aiQuestion, setAiQuestion] = useState('What privileges do Administrators have compared to Team Members?')
  const [aiAnswer, setAiAnswer] = useState(
    'Based on "PulseWorks-Security-Spec.md": Administrators hold full organizational governance including task deletion, document removal, user role assignment, and audit log exports. Team Members can create and track tasks, upload documents, query the AI Document Assistant, and collaborate in workspace channels.'
  )

  const isAdmin = currentUser?.role === 'admin'

  // Switch demo account
  const handleSelectDemoUser = (user) => {
    setEmail(user.email)
    setPassword(user.password)
    setCurrentUser(user)
    setErrorMessage('')
  }

  // Handle Login submission
  const handleLoginSubmit = (e) => {
    e.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please enter your work email and password.')
      return
    }

    const matched = users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim())
    if (matched) {
      setCurrentUser(matched)
      setIsAuthenticated(true)
      setSuccessMessage(`Welcome back, ${matched.name}! Redirecting to PulseWorks AI Landing Page...`)
      setTimeout(() => {
        setCurrentPage('landing')
        setSuccessMessage('')
      }, 700)
    } else {
      const newUser = {
        id: `u-${Date.now()}`,
        name: email.split('@')[0].replace('.', ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        email: email.trim(),
        role: email.includes('admin') ? 'admin' : 'member',
        title: email.includes('admin') ? 'Workspace Administrator' : 'Team Member',
        avatar: email.slice(0, 2).toUpperCase(),
        organization: 'Enterprise Workspace',
      }
      setUsers((prev) => [...prev, newUser])
      setCurrentUser(newUser)
      setIsAuthenticated(true)
      setSuccessMessage(`Signed in as ${newUser.name}. Redirecting to Landing Page...`)
      setTimeout(() => {
        setCurrentPage('landing')
        setSuccessMessage('')
      }, 700)
    }
  }

  // Handle Registration submission
  const handleRegisterSubmit = (e) => {
    e.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (!regName.trim() || !regEmail.trim()) {
      setErrorMessage('Full Name and Work Email are required.')
      return
    }
    if (regPassword.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.')
      return
    }

    const initials = regName
      .trim()
      .split(/\s+/)
      .map((n) => n[0]?.toUpperCase())
      .join('')
      .slice(0, 2)

    const newUser = {
      id: `u-${Date.now()}`,
      name: regName.trim(),
      email: regEmail.trim(),
      role: regRole,
      title: regRole === 'admin' ? 'Workspace Administrator' : 'Team Member',
      avatar: initials || 'PW',
      organization: regOrg.trim() || 'Enterprise Workspace',
    }

    setUsers((prev) => [...prev, newUser])
    setCurrentUser(newUser)
    setIsAuthenticated(true)
    setSuccessMessage(`Workspace created for ${newUser.name}! Entering PulseWorks AI...`)
    setTimeout(() => {
      setCurrentPage('landing')
      setSuccessMessage('')
    }, 700)
  }

  // Handle AI Query in Landing Demo
  const handleRunAiQuery = (e) => {
    e.preventDefault()
    if (!aiQuestion.trim()) return
    const q = aiQuestion.toLowerCase()
    if (q.includes('summary') || q.includes('task')) {
      setAiAnswer(
        'AI Task Analysis: 18 Active Tasks indexed across Engineering and Compliance. Current sprint velocity is at 84% on-track. Highest priority item is TSK-104 (JWT Refresh Token Rotation & Session Revocation) due in 48 hours.'
      )
    } else if (q.includes('audit') || q.includes('security') || q.includes('rbac')) {
      setAiAnswer(
        'Security Architecture Summary: PulseWorks AI enforces AES-256 encryption at rest, TLS 1.3 in transit, salted bcrypt password hashing, HTTP-only secure cookie tokens, and strict Role-Based Access Control middleware for all API endpoints.'
      )
    } else {
      setAiAnswer(
        `Based on indexed organizational files: PulseWorks AI synthesizes answers directly from uploaded specifications and task metadata, eliminating manual document review and reducing team lookup overhead by 60%.`
      )
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      {/* ========================================================================= */}
      {/* 1ST PAGE: LOGIN PAGE                                                      */}
      {/* ========================================================================= */}
      {currentPage === 'login' && (
        <div className="min-h-screen flex flex-col justify-between p-4 sm:p-6 lg:p-8">
          {/* Header Bar */}
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight tracking-tight">PulseWorks AI</p>
                <p className="text-xs text-muted-foreground">Secure Enterprise Workspace</p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage('landing')}
              className="gap-1.5"
            >
              <span>Explore Landing Page</span>
              <ArrowRight className="size-3.5" />
            </Button>
          </div>

          {/* Main Login / Register Card */}
          <div className="my-auto max-w-md w-full mx-auto space-y-4 py-8">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">
                      {authMode === 'login' ? 'Sign In to Workspace' : 'Register Enterprise Account'}
                    </CardTitle>
                    <CardDescription>
                      {authMode === 'login'
                        ? 'Enter your credentials to access tasks and AI assistants.'
                        : 'Create your organization account with Role-Based Access Control.'}
                    </CardDescription>
                  </div>
                  <CardAction>
                    <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Lock className="size-4" />
                    </div>
                  </CardAction>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Error & Success Alerts */}
                {errorMessage && (
                  <div className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-destructive">
                    <AlertCircle className="size-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}
                {successMessage && (
                  <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-2.5 text-xs text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>{successMessage}</span>
                  </div>
                )}

                {/* Form: Login Mode */}
                {authMode === 'login' ? (
                  <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                    <div className="space-y-1">
                      <label htmlFor="login-email" className="text-xs font-medium">
                        Work Email Address
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          id="login-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@pulseworks.ai"
                          className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label htmlFor="login-password" className="text-xs font-medium">
                          Password
                        </label>
                        <span className="text-[11px] text-muted-foreground">Demo: Password123!</span>
                      </div>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••••••"
                          className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-9 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          aria-label="Toggle password view"
                        >
                          {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-0.5">
                      <label className="flex items-center gap-2 cursor-pointer select-none text-muted-foreground">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded border-input text-primary focus:ring-ring"
                        />
                        Remember this workstation
                      </label>
                      <span className="text-[10px] uppercase font-semibold text-muted-foreground">
                        JWT Secured
                      </span>
                    </div>

                    <Button type="submit" className="w-full gap-2">
                      <LogIn className="size-4" />
                      Sign In to Workspace
                    </Button>
                  </form>
                ) : (
                  /* Form: Register Mode */
                  <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                    <div className="space-y-1">
                      <label htmlFor="reg-name" className="text-xs font-medium">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          id="reg-name"
                          type="text"
                          required
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="e.g. Marcus Vance"
                          className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="reg-org" className="text-xs font-medium">
                        Organization / Workspace
                      </label>
                      <div className="relative">
                        <Building2 className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          id="reg-org"
                          type="text"
                          required
                          value={regOrg}
                          onChange={(e) => setRegOrg(e.target.value)}
                          placeholder="e.g. Acme Enterprise"
                          className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="reg-email" className="text-xs font-medium">
                        Work Email
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          id="reg-email"
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="marcus.vance@company.com"
                          className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="reg-role" className="text-xs font-medium">
                        Workspace Role (RBAC)
                      </label>
                      <select
                        id="reg-role"
                        value={regRole}
                        onChange={(e) => setRegRole(e.target.value)}
                        className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <option value="member">Team Member (Task Execution &amp; AI Document QA)</option>
                        <option value="admin">Administrator (Audit Logs, Task Governance &amp; Security)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="reg-password" className="text-xs font-medium">
                        Password (Min. 8 characters)
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          id="reg-password"
                          type="password"
                          required
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="••••••••••••"
                          className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </div>
                    </div>

                    <Button type="submit" className="w-full gap-2">
                      <Check className="size-4" />
                      Complete Registration
                    </Button>
                  </form>
                )}

                {/* Toggle Login / Register */}
                <div className="pt-2 text-center text-xs text-muted-foreground border-t border-border">
                  {authMode === 'login' ? (
                    <>
                      Need an enterprise account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('register')
                          setErrorMessage('')
                        }}
                        className="font-semibold text-primary hover:underline"
                      >
                        Register new account
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('login')
                          setErrorMessage('')
                        }}
                        className="font-semibold text-primary hover:underline"
                      >
                        Sign in here
                      </button>
                    </>
                  )}
                </div>

                {/* Quick 1-Click Demo Credentials */}
                <div className="pt-2 border-t border-border space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Quick Demo Credentials (RBAC)
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectDemoUser(INITIAL_USERS[0])}
                      className={`rounded-lg border p-2 text-left text-xs transition-colors ${
                        email === INITIAL_USERS[0].email
                          ? 'border-primary bg-primary/5 ring-1 ring-primary'
                          : 'border-border hover:bg-muted/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">Alex Rivera</span>
                        <span className="rounded bg-emerald-500/15 px-1 py-0.2 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                          ADMIN
                        </span>
                      </div>
                      <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                        alex.rivera@pulseworks.ai
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectDemoUser(INITIAL_USERS[1])}
                      className={`rounded-lg border p-2 text-left text-xs transition-colors ${
                        email === INITIAL_USERS[1].email
                          ? 'border-primary bg-primary/5 ring-1 ring-primary'
                          : 'border-border hover:bg-muted/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">Jordan Lee</span>
                        <span className="rounded bg-blue-500/15 px-1 py-0.2 text-[9px] font-bold text-blue-700 dark:text-blue-300">
                          MEMBER
                        </span>
                      </div>
                      <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                        jordan.lee@pulseworks.ai
                      </p>
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Direct Landing Page Button */}
            <Button
              variant="outline"
              className="w-full justify-between"
              onClick={() => setCurrentPage('landing')}
            >
              <span>View Landing Page &amp; Features Overview</span>
              <ArrowRight className="size-4" />
            </Button>
          </div>

          {/* Footer Bar */}
          <div className="max-w-7xl mx-auto w-full text-center text-xs text-muted-foreground pt-4">
            PulseWorks AI • MERN Stack Enterprise Workspace • SOC2 Type II Aligned
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2ND PAGE: LANDING PAGE                                                    */}
      {/* ========================================================================= */}
      {currentPage === 'landing' && (
        <div className="flex flex-col min-h-screen">
          {/* Top Header */}
          <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur px-4 lg:px-8 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight tracking-tight">PulseWorks AI</p>
                <p className="text-xs text-muted-foreground">Secure Enterprise Workspace</p>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <a href="#objectives" className="rounded-md px-3 py-1.5 hover:text-foreground hover:bg-muted/50">
                Objectives
              </a>
              <a href="#features" className="rounded-md px-3 py-1.5 hover:text-foreground hover:bg-muted/50">
                Key Features
              </a>
              <a href="#ai-demo" className="rounded-md px-3 py-1.5 hover:text-foreground hover:bg-muted/50">
                AI Engine
              </a>
              <a href="#mern-stack" className="rounded-md px-3 py-1.5 hover:text-foreground hover:bg-muted/50">
                MERN Architecture
              </a>
            </div>

            {/* User Session & Back to Login */}
            <div className="flex items-center gap-2.5">
              {isAuthenticated ? (
                <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1 text-xs">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  <span className="font-medium">{currentUser.name}</span>
                  <span
                    className={`rounded px-1.5 py-0.2 text-[10px] font-bold uppercase ${
                      isAdmin
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                    }`}
                  >
                    {currentUser.role}
                  </span>
                </div>
              ) : null}

              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage('login')}
                className="gap-1.5"
              >
                <LogOut className="size-3.5" />
                <span>{isAuthenticated ? 'Sign Out / Switch' : 'Login Page'}</span>
              </Button>
            </div>
          </header>

          {/* Main Landing Page Content */}
          <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-16">
            {/* Hero Section */}
            <section className="text-center space-y-6 pt-4 max-w-4xl mx-auto">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3.5 py-1 text-xs text-muted-foreground">
                <span className="size-2 rounded-full bg-emerald-500" />
                <span className="font-semibold text-foreground">PulseWorks AI</span>
                <span>•</span>
                <span>MERN Stack Enterprise Task &amp; Workspace Management</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground leading-tight">
                Secure Enterprise Workspace Powered by Artificial Intelligence
              </h1>

              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                PulseWorks AI is a centralized platform that helps organizations manage projects, tasks, team
                collaboration, and business activities through a secure architecture. Integrates Artificial Intelligence
                to automatically summarize tasks and extract grounded answers from uploaded documents.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button size="default" onClick={() => setCurrentPage('login')} className="gap-2">
                  <LogIn className="size-4" />
                  Access Workspace (Login)
                </Button>
                <a href="#objectives">
                  <Button variant="outline" size="default">
                    View Project Objectives
                  </Button>
                </a>
                <a href="#features">
                  <Button variant="secondary" size="default">
                    10 Key Features
                  </Button>
                </a>
              </div>

              {/* KPI Strip */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-6 text-left">
                <Card>
                  <CardHeader>
                    <CardDescription>Authentication</CardDescription>
                    <CardTitle className="text-xl">RBAC</CardTitle>
                    <CardAction>
                      <ShieldCheck className="size-4 text-emerald-600" />
                    </CardAction>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    Admin vs Member privilege separation
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardDescription>AI Capabilities</CardDescription>
                    <CardTitle className="text-xl">Dual Engine</CardTitle>
                    <CardAction>
                      <Bot className="size-4 text-primary" />
                    </CardAction>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    Task summaries &amp; document Q&amp;A
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardDescription>Event Dispatch</CardDescription>
                    <CardTitle className="text-xl">Real-Time</CardTitle>
                    <CardAction>
                      <Activity className="size-4 text-sky-600" />
                    </CardAction>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    Live team feeds &amp; instant chat
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardDescription>Security Audit</CardDescription>
                    <CardTitle className="text-xl">Immutable</CardTitle>
                    <CardAction>
                      <ShieldAlert className="size-4 text-amber-600" />
                    </CardAction>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    Full logging for compliance &amp; SOC2
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* SECTION 1: PROJECT OBJECTIVES */}
            <section id="objectives" className="space-y-6 pt-6">
              <div className="border-b border-border pb-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <span>Objective Checklist</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight mt-1">1. Project Objectives</h2>
                <p className="text-xs text-muted-foreground mt-1">
                  Core mission goals engineered into the PulseWorks AI enterprise architecture.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {PROJECT_OBJECTIVES.map((obj, i) => {
                  const Icon = obj.icon
                  return (
                    <Card key={i}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base">{obj.title}</CardTitle>
                          <CardAction>
                            <div className="flex size-7 items-center justify-center rounded-lg bg-muted text-foreground">
                              <Icon className="size-3.5" />
                            </div>
                          </CardAction>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xs text-muted-foreground leading-relaxed">{obj.desc}</p>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </section>

            {/* SECTION 3: KEY FEATURES */}
            <section id="features" className="space-y-6 pt-6">
              <div className="border-b border-border pb-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <span>Enterprise Capabilities</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight mt-1">3. Key Features</h2>
                <p className="text-xs text-muted-foreground mt-1">
                  10 comprehensive features supporting task management, AI intelligence, and administrative oversight.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {KEY_FEATURES.map((feat) => {
                  const Icon = feat.icon
                  return (
                    <Card key={feat.id} className="flex flex-col justify-between">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs text-muted-foreground font-semibold">
                            {feat.number}
                          </span>
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                            {feat.badge}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 pt-2">
                          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Icon className="size-4" />
                          </div>
                          <CardTitle className="text-base">{feat.title}</CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xs text-muted-foreground leading-relaxed">{feat.desc}</p>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </section>

            {/* INTERACTIVE AI DEMO ENGINE */}
            <section id="ai-demo" className="space-y-6 pt-6">
              <div className="border-b border-border pb-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <span>Features 06 &amp; 07 Spotlight</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight mt-1">
                  AI Task Summary &amp; AI Document Assistant
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  Test the integrated generative intelligence directly within the landing environment.
                </p>
              </div>

              <Card>
                <CardHeader className="border-b border-border pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="size-4 text-primary" />
                      <CardTitle className="text-sm font-semibold">PulseWorks AI Engine Interactive Sandbox</CardTitle>
                    </div>
                    <div className="flex gap-1.5">
                      <Button
                        size="xs"
                        variant={aiDemoTab === 'summary' ? 'default' : 'outline'}
                        onClick={() => setAiDemoTab('summary')}
                      >
                        AI Task Summary
                      </Button>
                      <Button
                        size="xs"
                        variant={aiDemoTab === 'document' ? 'default' : 'outline'}
                        onClick={() => setAiDemoTab('document')}
                      >
                        AI Document Q&amp;A
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-4 space-y-4">
                  {aiDemoTab === 'summary' ? (
                    <div className="grid md:grid-cols-2 gap-6 items-center">
                      <div className="space-y-3">
                        <div className="rounded-lg border border-border bg-card p-3 space-y-1.5 text-xs">
                          <p className="font-semibold text-foreground">Task: TSK-104 (Critical Priority)</p>
                          <p className="text-muted-foreground">
                            Title: Implement JWT Refresh Token Rotation &amp; Session Revocation
                          </p>
                          <p className="text-muted-foreground">
                            Assignee: Jordan Lee (Senior Backend Engineer) • Due: Nov 28, 2026
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          PulseWorks AI analyzes descriptions, deadlines, and ownership to compile executive summaries,
                          eliminating 40% of manual standup overhead for administrators and team leads.
                        </p>
                      </div>

                      <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-2 text-xs">
                        <div className="flex items-center gap-1.5 font-semibold text-primary">
                          <Bot className="size-4" />
                          Generated Executive Brief
                        </div>
                        <p className="text-foreground/90 leading-relaxed font-mono text-[11px]">
                          Executive Brief (TSK-104): &ldquo;Implement JWT Refresh Token Rotation&rdquo; is currently In
                          Progress (Critical priority) under Jordan Lee. Scope: Add rotating refresh tokens stored in
                          HTTP-only cookies with MongoDB session blacklisting. Assessment: Immediate executive attention
                          required prior to Friday security review.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <form onSubmit={handleRunAiQuery} className="flex gap-2">
                        <label htmlFor="landing-ai-input" className="sr-only">
                          Query document
                        </label>
                        <input
                          id="landing-ai-input"
                          type="text"
                          value={aiQuestion}
                          onChange={(e) => setAiQuestion(e.target.value)}
                          placeholder="Ask a question about enterprise specifications or security policies..."
                          className="h-9 flex-1 rounded-lg border border-input bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                        <Button type="submit" size="sm">
                          <Search className="size-3.5" />
                          Ask AI
                        </Button>
                      </form>

                      <div className="rounded-lg border border-border bg-muted/30 p-3.5 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between text-muted-foreground text-[11px]">
                          <span>Indexed Document: PulseWorks-Security-Spec.md</span>
                          <span className="font-semibold text-emerald-600">Grounded Citation</span>
                        </div>
                        <p className="text-foreground leading-relaxed">{aiAnswer}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>

            {/* MERN STACK ARCHITECTURE */}
            <section id="mern-stack" className="space-y-6 pt-6">
              <div className="border-b border-border pb-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <span>Full-Stack Foundation</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight mt-1">MERN Stack Architecture</h2>
                <p className="text-xs text-muted-foreground mt-1">
                  Engineered with MongoDB, Express, React, and Node.js for high performance and rock-solid reliability.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardHeader>
                    <div className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/10 font-bold text-emerald-600 text-xs">
                      M
                    </div>
                    <CardTitle className="text-base mt-2">MongoDB</CardTitle>
                    <CardDescription>Document Database</CardDescription>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    Stores tasks, immutable audit logs, indexed document vectors, and user profile schemas.
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex size-7 items-center justify-center rounded-lg bg-amber-500/10 font-bold text-amber-600 text-xs">
                      E
                    </div>
                    <CardTitle className="text-base mt-2">Express.js</CardTitle>
                    <CardDescription>Backend Web Framework</CardDescription>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    Handles RESTful routing, RBAC authorization guards, and security validation middlewares.
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex size-7 items-center justify-center rounded-lg bg-sky-500/10 font-bold text-sky-600 text-xs">
                      R
                    </div>
                    <CardTitle className="text-base mt-2">React 19</CardTitle>
                    <CardDescription>Modern Frontend UI</CardDescription>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    Interactive responsive interface styled with clean Shadcn components and accessible tokens.
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex size-7 items-center justify-center rounded-lg bg-green-500/10 font-bold text-green-600 text-xs">
                      N
                    </div>
                    <CardTitle className="text-base mt-2">Node.js</CardTitle>
                    <CardDescription>Server Runtime</CardDescription>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    Coordinates real-time Socket.io events, JWT session verification, and AI processing tasks.
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* Bottom Call to Action */}
            <section className="rounded-xl border border-border bg-card p-8 text-center space-y-4">
              <h2 className="text-xl font-bold tracking-tight">Ready to access your enterprise workspace?</h2>
              <p className="text-xs text-muted-foreground max-w-lg mx-auto">
                Sign in with your organization account or demo credentials to begin managing tasks and leveraging AI tools.
              </p>
              <Button size="default" onClick={() => setCurrentPage('login')} className="gap-2">
                <LogIn className="size-4" />
                Go to Login Page
              </Button>
            </section>
          </main>

          {/* Footer */}
          <footer className="border-t border-border bg-card py-6 px-4 sm:px-6 lg:px-8 text-xs text-muted-foreground mt-12">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="flex size-6 items-center justify-center rounded bg-primary text-primary-foreground">
                  <ShieldCheck className="size-3.5" />
                </div>
                <span className="font-semibold text-foreground">PulseWorks AI</span>
                <span>— Secure Enterprise Workspace</span>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setCurrentPage('login')}
                  className="hover:text-foreground hover:underline"
                >
                  Sign In (1st Page)
                </button>
                <span>•</span>
                <a href="#objectives" className="hover:text-foreground hover:underline">
                  Objectives
                </a>
                <span>•</span>
                <a href="#features" className="hover:text-foreground hover:underline">
                  Key Features
                </a>
              </div>
              <div>© 2026 PulseWorks AI. MERN Architecture.</div>
            </div>
          </footer>
        </div>
      )}
    </div>
  )
}

export default App
