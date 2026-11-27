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
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

const OBJECTIVES = [
  { icon: FolderKanban, title: 'Centralized Platform', desc: 'Unified workspace for all organizational projects and tasks.' },
  { icon: CheckCircle2, title: 'Task Tracking', desc: 'Assign, update, and track task lifecycles in real time.' },
  { icon: Bot, title: 'AI Assistant', desc: 'Instant task summaries and document question answering.' },
  { icon: MessageSquare, title: 'Team Chat', desc: 'Channel-based discussions and instant notification alerts.' },
  { icon: ShieldCheck, title: 'Role-Based Access', desc: 'Granular permissions separating Admins and Members.' },
  { icon: Activity, title: 'Audit Logs', desc: 'Immutable tracking of security and administrative activities.' },
  { icon: Database, title: 'Secure Storage', desc: 'Encrypted document management and access controls.' },
]

const FEATURES = [
  { icon: FolderKanban, title: 'Task Management', desc: 'Organize tasks with status pipelines, priorities, and deadlines.' },
  { icon: LayoutDashboard, title: 'Analytics Dashboard', desc: 'View live task statistics, status distributions, and team velocity.' },
  { icon: Lock, title: 'User Authentication', desc: 'Secure registration, login, session tokens, and workstation lock.' },
  { icon: Shield, title: 'Role-Based Access', desc: 'Distinct permissions for administrators and team members.' },
  { icon: FileText, title: 'File Management', desc: 'Upload, index, and organize task-related specifications.' },
  { icon: Sparkles, title: 'AI Task Briefs', desc: 'Generate concise executive summaries from task details.' },
  { icon: Bot, title: 'Document Q&A', desc: 'Ask natural-language questions grounded in uploaded files.' },
  { icon: Activity, title: 'Activity Feed', desc: 'Live workspace updates without page refreshes.' },
  { icon: MessageSquare, title: 'Live Chat', desc: 'Instant messaging and notification feeds for teams.' },
  { icon: ShieldAlert, title: 'Audit Trails', desc: 'Traceable logs recording timestamps, actors, and actions.' },
]

export function LandingPage() {
  const [aiQuestion, setAiQuestion] = useState('What privileges do Administrators have?')
  const [aiAnswer, setAiAnswer] = useState(
    'Administrators manage users, delete tasks, access audit logs, and set security policies. Team members manage their assigned tasks, upload documents, and use the AI assistant.'
  )

  const handleRunAi = (e) => {
    e.preventDefault()
    if (!aiQuestion.trim()) return
    const q = aiQuestion.toLowerCase()
    if (q.includes('admin') || q.includes('role') || q.includes('privilege')) {
      setAiAnswer(
        'Administrators hold full access to audit logs, user permissions, and task deletion. Members focus on task execution and collaboration.'
      )
    } else if (q.includes('security') || q.includes('encrypt') || q.includes('auth')) {
      setAiAnswer(
        'PulseWorks AI uses bcrypt password hashing, JWT session tokens, and AES-256 encryption.'
      )
    } else {
      setAiAnswer(
        `AI Answer for "${aiQuestion}": PulseWorks AI indexes your files to answer questions directly from specifications.`
      )
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1 space-y-16 pb-16">
        {/* Hero Section */}
        <section className="pt-12 md:pt-16 px-4 text-center max-w-3xl mx-auto space-y-5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold text-foreground">PulseWorks AI</span>
            <span>•</span>
            <span>Enterprise Workspace</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground leading-tight">
            Secure Enterprise Workspace with AI Intelligence
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Manage projects, track tasks, collaborate in real time, and query documents with integrated Artificial Intelligence.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/register">
              <Button size="default" className="gap-2">
                <UserPlus className="size-4" />
                Get Started
                <ArrowRight className="size-4" />
              </Button>
            </Link>

            <Link to="/login">
              <Button variant="outline" size="default" className="gap-2">
                <LogIn className="size-4" />
                Sign In
              </Button>
            </Link>

            <Link to="/dashboard">
              <Button variant="secondary" size="default" className="gap-2">
                <LayoutDashboard className="size-4" />
                Dashboard
              </Button>
            </Link>
          </div>

          {/* 4 Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 text-left">
            <Card size="sm">
              <CardHeader className="p-3">
                <CardDescription className="text-[11px]">Security</CardDescription>
                <CardTitle className="text-base">100% RBAC</CardTitle>
              </CardHeader>
            </Card>

            <Card size="sm">
              <CardHeader className="p-3">
                <CardDescription className="text-[11px]">Intelligence</CardDescription>
                <CardTitle className="text-base">Task &amp; Doc AI</CardTitle>
              </CardHeader>
            </Card>

            <Card size="sm">
              <CardHeader className="p-3">
                <CardDescription className="text-[11px]">Updates</CardDescription>
                <CardTitle className="text-base">Real-Time</CardTitle>
              </CardHeader>
            </Card>

            <Card size="sm">
              <CardHeader className="p-3">
                <CardDescription className="text-[11px]">Compliance</CardDescription>
                <CardTitle className="text-base">Audit Logs</CardTitle>
              </CardHeader>
            </Card>
          </div>
        </section>

        {/* AI Demo Box */}
        <section id="ai-sandbox" className="max-w-4xl mx-auto px-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-primary" />
                <div>
                  <CardTitle className="text-base">AI Assistant Demo</CardTitle>
                  <CardDescription className="text-xs">Ask a question to see grounded document Q&amp;A</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <form onSubmit={handleRunAi} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    placeholder="Ask about roles, tasks, security..."
                    className="pl-8 text-xs h-9"
                  />
                </div>
                <Button type="submit" size="sm" className="gap-1.5">
                  <Bot className="size-3.5" />
                  Ask
                </Button>
              </form>

              <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs leading-relaxed text-foreground">
                {aiAnswer}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Key Features */}
        <section id="features" className="max-w-6xl mx-auto px-4 space-y-4">
          <div className="border-b border-border pb-3">
            <h2 className="text-xl font-bold tracking-tight text-foreground">Key Features</h2>
            <p className="text-xs text-muted-foreground">Core functionalities of PulseWorks AI</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {FEATURES.map((feat, i) => {
              const Icon = feat.icon
              return (
                <Card key={i} size="sm">
                  <CardHeader className="p-3 pb-1">
                    <div className="flex items-center gap-2">
                      <div className="flex size-7 items-center justify-center rounded bg-primary/10 text-primary">
                        <Icon className="size-3.5" />
                      </div>
                      <CardTitle className="text-sm">{feat.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3 pt-1">
                    <p className="text-xs text-muted-foreground">{feat.desc}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        {/* Objectives */}
        <section id="objectives" className="max-w-6xl mx-auto px-4 space-y-4">
          <div className="border-b border-border pb-3">
            <h2 className="text-xl font-bold tracking-tight text-foreground">Project Objectives</h2>
            <p className="text-xs text-muted-foreground">Core goals implemented in the workspace</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {OBJECTIVES.map((obj, i) => {
              const Icon = obj.icon
              return (
                <Card key={i} size="sm">
                  <CardHeader className="p-3 pb-1">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm">{obj.title}</CardTitle>
                      <CardAction>
                        <Icon className="size-3.5 text-muted-foreground" />
                      </CardAction>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3 pt-1">
                    <p className="text-xs text-muted-foreground">{obj.desc}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="max-w-4xl mx-auto px-4">
          <Card className="bg-muted/30 p-6 text-center space-y-3">
            <h2 className="text-xl font-bold text-foreground">Get Started with PulseWorks AI</h2>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Create an enterprise account or sign in to access your workspace.
            </p>
            <div className="flex justify-center gap-2 pt-1">
              <Link to="/register">
                <Button size="sm">Create Account</Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="sm">Sign In</Button>
              </Link>
            </div>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  )
}
