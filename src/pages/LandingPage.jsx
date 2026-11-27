import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Bot,
  CheckCircle2,
  Database,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Lock,
  LogIn,
  MessageSquare,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserPlus,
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
import { Input } from '@/components/ui/input'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

const PROJECT_OBJECTIVES = [
  {
    icon: FolderKanban,
    title: 'Centralized Task Platform',
    desc: 'Unified enterprise environment to eliminate fragmented workflows and streamline organizational project management.',
  },
  {
    icon: CheckCircle2,
    title: 'Task Lifecycle Tracking',
    desc: 'Enable team members to create, assign, update, prioritize, and track tasks across every stage of delivery.',
  },
  {
    icon: Bot,
    title: 'AI Summaries & Document QA',
    desc: 'Automate executive briefs from task backlogs and answer complex document questions with grounded AI inference.',
  },
  {
    icon: MessageSquare,
    title: 'Real-Time Communication',
    desc: 'Support real-time communication, instant workspace chat channels, and immediate push notification alerts.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Auth & Role-Based Access',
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

const KEY_FEATURES = [
  {
    id: 'feat-1',
    number: '01',
    icon: FolderKanban,
    title: 'Task Management',
    desc: 'Create, edit, delete, assign and track tasks with priorities, status pipelines, due dates, and tag filtering.',
    badge: 'Core Engine',
  },
  {
    id: 'feat-2',
    number: '02',
    icon: LayoutDashboard,
    title: 'Dashboard & Analytics',
    desc: 'View comprehensive task statistics based on status, priority distributions, and completion velocity.',
    badge: 'Analytics',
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
    badge: 'Generative AI',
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

export function LandingPage() {
  const [aiDemoTab, setAiDemoTab] = useState('summary')
  const [aiQuestion, setAiQuestion] = useState('What privileges do Administrators have compared to Team Members?')
  const [aiAnswer, setAiAnswer] = useState(
    'Based on "PulseWorks-Enterprise-RBAC-Spec.md": Administrators hold elevated privileges including full audit log access, task deletion, user role administration, and security incident resolution. Members have read/write access to assign tasks, upload documents, query the AI Document Assistant, and participate in workspace channels.'
  )

  const handleRunAiQuery = (e) => {
    e.preventDefault()
    if (!aiQuestion.trim()) return
    const q = aiQuestion.toLowerCase()
    if (q.includes('summary') || q.includes('task')) {
      setAiAnswer(
        'AI Task Analysis: 18 Active Tasks indexed across Engineering, Compliance, and DevOps. Current sprint velocity is at 84% on-track. Highest priority item is TSK-104 (JWT Refresh Token Rotation & Session Revocation) due in 48 hours.'
      )
    } else if (q.includes('security') || q.includes('encrypt') || q.includes('auth')) {
      setAiAnswer(
        'Security Architecture Summary: PulseWorks AI enforces AES-256 at rest, TLS 1.3 in transit, salted bcrypt password hashing, HTTP-only secure cookie tokens, and strict Role-Based Access Control middleware.'
      )
    } else {
      setAiAnswer(
        `Grounded AI response for "${aiQuestion}": PulseWorks AI indexes enterprise files and task metadata to provide precise answers with zero manual document searching, reducing administrative lookup overhead by up to 60%.`
      )
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1 space-y-16 pb-20">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-12 md:pt-16 lg:pt-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3.5 py-1 text-xs text-muted-foreground shadow-xs">
              <span className="size-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="font-semibold text-foreground">PulseWorks AI</span>
              <span>|</span>
              <span>Enterprise Task &amp; Workspace Management</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.15]">
              Empower Your Enterprise with{' '}
              <span className="underline decoration-primary decoration-4 underline-offset-4">
                AI-Driven Workspace Intelligence
              </span>
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              PulseWorks AI is a centralized MERN-stack platform that helps organizations manage projects, tasks,
              team collaboration, and business activities through a secure architecture with built-in AI document
              assistance and automated task summarization.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link to="/register">
                <Button size="lg" className="gap-2">
                  <UserPlus className="size-4" />
                  Get Started Free
                  <ArrowRight className="size-4" />
                </Button>
              </Link>

              <Link to="/login">
                <Button variant="outline" size="lg" className="gap-2">
                  <LogIn className="size-4" />
                  Sign In to Workspace
                </Button>
              </Link>

              <Link to="/dashboard">
                <Button variant="secondary" size="lg" className="gap-2">
                  <LayoutDashboard className="size-4" />
                  Open Live Dashboard
                </Button>
              </Link>
            </div>

            {/* Metrics Strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-6 text-left">
              <Card size="sm">
                <CardHeader>
                  <CardDescription>Security Access</CardDescription>
                  <CardTitle className="text-lg">100% RBAC</CardTitle>
                  <CardAction>
                    <ShieldCheck className="size-4 text-emerald-600" />
                  </CardAction>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  Role-Based Access Control
                </CardContent>
              </Card>

              <Card size="sm">
                <CardHeader>
                  <CardDescription>AI Intelligence</CardDescription>
                  <CardTitle className="text-lg">Dual Engine</CardTitle>
                  <CardAction>
                    <Bot className="size-4 text-primary" />
                  </CardAction>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  Task summaries &amp; document Q&amp;A
                </CardContent>
              </Card>

              <Card size="sm">
                <CardHeader>
                  <CardDescription>Event Dispatch</CardDescription>
                  <CardTitle className="text-lg">Real-Time</CardTitle>
                  <CardAction>
                    <Activity className="size-4 text-sky-600" />
                  </CardAction>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  Live team feeds &amp; chat
                </CardContent>
              </Card>

              <Card size="sm">
                <CardHeader>
                  <CardDescription>Security Telemetry</CardDescription>
                  <CardTitle className="text-lg">Audit Logs</CardTitle>
                  <CardAction>
                    <ShieldAlert className="size-4 text-amber-600" />
                  </CardAction>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  Full compliance traceability
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Interactive AI Sandbox Showcase */}
        <section id="ai-sandbox" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="shadow-lg">
            <CardHeader className="border-b border-border pb-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-primary" />
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Section 2 • Core AI Intelligence
                    </div>
                    <CardTitle className="text-base">PulseWorks AI Engine Interactive Sandbox</CardTitle>
                    <CardDescription>
                      Test automated task summarization and grounded document questions
                    </CardDescription>
                  </div>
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
                    AI Document Assistant
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-5 space-y-4">
              {aiDemoTab === 'summary' ? (
                <div className="grid md:grid-cols-2 gap-6 items-center">
                  <div className="space-y-3">
                    <div className="rounded-lg border border-border bg-card p-3.5 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-foreground">TSK-104: JWT Refresh Token Rotation</span>
                        <span className="rounded bg-destructive/10 px-1.5 py-0.5 text-[10px] font-bold text-destructive">
                          Critical
                        </span>
                      </div>
                      <p className="text-muted-foreground">
                        Assignee: Jordan Lee (Senior Backend Engineer) • Due: Nov 28, 2026
                      </p>
                      <p className="text-muted-foreground">
                        Scope: Implement rotating refresh tokens in HTTP-only cookies with MongoDB session blacklisting.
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
                      Executive Brief Output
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
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        value={aiQuestion}
                        onChange={(e) => setAiQuestion(e.target.value)}
                        placeholder="Ask a question about enterprise specifications or security policies..."
                        className="pl-8 text-xs h-9"
                      />
                    </div>
                    <Button type="submit" size="sm" className="gap-1.5">
                      <Bot className="size-3.5" />
                      Ask AI
                    </Button>
                  </form>

                  <div className="rounded-lg border border-border bg-muted/40 p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-muted-foreground text-[11px]">
                      <span>Indexed Document: PulseWorks-Enterprise-RBAC-Spec.md</span>
                      <span className="font-semibold text-emerald-600">Grounded Citation</span>
                    </div>
                    <p className="text-foreground leading-relaxed">{aiAnswer}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Section 1: Project Objectives */}
        <section id="objectives" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="border-b border-border pb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Section 1 • Strategic Foundations
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-foreground mt-1">
              1. Project Objectives
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Engineered to solve organizational fragmentation, manual status overhead, and security governance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PROJECT_OBJECTIVES.map((obj, i) => {
              const Icon = obj.icon
              return (
                <Card key={i} className="hover:border-primary/40 transition-colors">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{obj.title}</CardTitle>
                      <CardAction>
                        <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Icon className="size-4" />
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

        {/* Section 3: Key Features (All 10 Features) */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="border-b border-border pb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Section 3 • Platform Modules
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-foreground mt-1">
              3. Key Enterprise Features
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              A complete suite covering task lifecycles, role-based controls, AI assistants, and enterprise compliance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {KEY_FEATURES.map((feat) => {
              const Icon = feat.icon
              return (
                <Card key={feat.id} className="flex flex-col justify-between hover:border-primary/40 transition-colors">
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

        {/* Full-Stack Architecture */}
        <section id="mern-stack" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="border-b border-border pb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Full-Stack Architecture
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-foreground mt-1">
              Built on the Robust MERN Technology Stack
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Designed for high throughput, sub-millisecond real-time event dissemination, and airtight security.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader>
                <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 font-bold text-emerald-600 text-sm">
                  M
                </div>
                <CardTitle className="text-base mt-2">MongoDB</CardTitle>
                <CardDescription>Document Database</CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground leading-relaxed">
                Stores tasks, immutable audit logs, indexed document vectors, and user profile schemas.
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10 font-bold text-amber-600 text-sm">
                  E
                </div>
                <CardTitle className="text-base mt-2">Express.js</CardTitle>
                <CardDescription>REST API Engine</CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground leading-relaxed">
                Handles RESTful routing, RBAC authorization guards, and security validation middlewares.
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex size-8 items-center justify-center rounded-lg bg-sky-500/10 font-bold text-sky-600 text-sm">
                  R
                </div>
                <CardTitle className="text-base mt-2">React 19</CardTitle>
                <CardDescription>Modern Client UI</CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground leading-relaxed">
                Interactive responsive interface styled with clean Shadcn components and accessible tokens.
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex size-8 items-center justify-center rounded-lg bg-green-500/10 font-bold text-green-600 text-sm">
                  N
                </div>
                <CardTitle className="text-base mt-2">Node.js</CardTitle>
                <CardDescription>Runtime &amp; Sockets</CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground leading-relaxed">
                Coordinates real-time Socket.io events, JWT session verification, and AI processing tasks.
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Bottom CTA Card */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="bg-muted/40 p-6 sm:p-10 text-center space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Ready to secure and elevate your workspace?
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto">
              Join high-security teams managing mission-critical tasks and AI-driven document intelligence.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link to="/register">
                <Button size="default" className="gap-2">
                  <UserPlus className="size-4" />
                  Create Enterprise Account
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="default" className="gap-2">
                  <LogIn className="size-4" />
                  Sign In to Console
                </Button>
              </Link>
            </div>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  )
}
