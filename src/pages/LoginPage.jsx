import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useWorkspace } from '@/context/useWorkspace'

export function LoginPage() {
  const [email, setEmail] = useState('alex.rivera@pulseworks.ai')
  const [password, setPassword] = useState('Password123!')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Forgot password modal
  const [showForgotModal, setShowForgotModal] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotSubmitted, setForgotSubmitted] = useState(false)

  const { login, users } = useWorkspace()
  const navigate = useNavigate()

  const handleLogin = (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both your work email and password.')
      return
    }

    const result = login(email, password)
    if (result.success) {
      setSuccessMsg(`Authenticated as ${result.user.name}. Opening dashboard...`)
      setTimeout(() => {
        navigate('/dashboard')
      }, 500)
    }
  }

  const handleSelectDemo = (user) => {
    setEmail(user.email)
    setPassword(user.password)
    setErrorMsg('')
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-background text-foreground p-4 sm:p-6 lg:p-8">
      {/* Top Brand Bar */}
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShieldCheck className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight tracking-tight">PulseWorks AI</p>
            <p className="text-xs text-muted-foreground">Secure Enterprise Workspace</p>
          </div>
        </Link>

        <Link to="/">
          <Button variant="outline" size="sm" className="gap-1.5">
            <span>Landing Page</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </Link>
      </div>

      {/* Main Login Card */}
      <div className="my-auto max-w-md w-full mx-auto space-y-4 py-8">
        <div className="text-center space-y-1">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground font-medium transition-colors mb-1"
          >
            <ArrowRight className="size-3.5 rotate-180" />
            Back to Landing Page
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Sign in to PulseWorks AI
          </h1>
          <p className="text-xs text-muted-foreground">
            Access your secure enterprise workspace, tasks, and AI assistants.
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Enterprise Login</CardTitle>
                <CardDescription>Enter your work credentials to authenticate.</CardDescription>
              </div>
              <CardAction>
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Lock className="size-4" />
                </div>
              </CardAction>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {errorMsg && (
              <div className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-destructive">
                <AlertCircle className="size-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-2.5 text-xs text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="login-email">Work Email Address</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@pulseworks.ai"
                    className="pl-8 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="login-password">Password</Label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email)
                      setShowForgotModal(true)
                      setForgotSubmitted(false)
                    }}
                    className="text-xs text-primary hover:underline font-medium"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="pl-8 pr-9 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password view"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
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
                  JWT Encrypted
                </span>
              </div>

              <Button type="submit" className="w-full gap-2">
                <LogIn className="size-4" />
                Sign In to Workspace
              </Button>
            </form>

            {/* Quick 1-Click Demo Credentials */}
            <div className="pt-2 border-t border-border space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Quick Test Credentials (RBAC)
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectDemo(users[0])}
                  className={`rounded-lg border p-2 text-left text-xs transition-colors ${
                    email === users[0].email
                      ? 'border-primary bg-primary/5 ring-1 ring-primary'
                      : 'border-border hover:bg-muted/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">Alex Rivera</span>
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
                  onClick={() => handleSelectDemo(users[1])}
                  className={`rounded-lg border p-2 text-left text-xs transition-colors ${
                    email === users[1].email
                      ? 'border-primary bg-primary/5 ring-1 ring-primary'
                      : 'border-border hover:bg-muted/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">Jordan Lee</span>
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

          <CardFooter className="justify-center border-t border-border pt-3">
            <p className="text-xs text-muted-foreground">
              Don&apos;t have an enterprise account?{' '}
              <Link to="/register" className="font-semibold text-primary hover:underline">
                Register new workspace
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>

      {/* Forgot Password Modal Dialog */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <Card className="max-w-md w-full shadow-2xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Lock className="size-4 text-primary" />
                  Reset Enterprise Password
                </CardTitle>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setShowForgotModal(false)}
                  aria-label="Close dialog"
                >
                  <X className="size-4" />
                </Button>
              </div>
              <CardDescription>
                We will dispatch an encrypted reset token to your verified work email address.
              </CardDescription>
            </CardHeader>

            <CardContent>
              {forgotSubmitted ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>
                      Password reset dispatched to <strong>{forgotEmail}</strong>. Please check your inbox.
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setShowForgotModal(false)}
                  >
                    Close
                  </Button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    setForgotSubmitted(true)
                  }}
                  className="space-y-3.5"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="forgot-email">Work Email Address</Label>
                    <Input
                      id="forgot-email"
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="name@company.com"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowForgotModal(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">Send Reset Token</Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Footer */}
      <div className="max-w-7xl mx-auto w-full text-center text-xs text-muted-foreground pt-4">
        PulseWorks AI • MERN Stack Enterprise Workspace • SOC2 Type II Aligned
      </div>
    </div>
  )
}
