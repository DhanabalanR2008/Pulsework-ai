import { useRef, useState } from 'react'
import {
  ArrowLeft,
  Bell,
  Briefcase,
  Building2,
  Camera,
  Edit3,
  KeyRound,
  Mail,
  Moon,
  Shield,
  Sliders,
  Sun,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useWorkspace } from '@/context/useWorkspace'
import { authApiService } from '@/services/authApiService'
import { fileApiService } from '@/services/fileApiService'

const TABS = [
  { id: 'profile', label: 'Personal Info', icon: User },
  { id: 'preferences', label: 'Preferences', icon: Sliders },
  { id: 'security', label: 'Security', icon: Shield },
]

export function SettingsPage() {
  const { currentUser, updateProfile } = useWorkspace()
  const [activeTab, setActiveTab] = useState('profile')
  const [isEditingProfile, setIsEditingProfile] = useState(false)

  // Profile form state
  const fileInputRef = useRef(null)
  const [fullName, setFullName] = useState(() => currentUser?.fullName || currentUser?.name || '')
  const [email, setEmail] = useState(() => currentUser?.email || '')
  const [title, setTitle] = useState(() => currentUser?.title || '')
  const [organization, setOrganization] = useState(() => currentUser?.organization || '')
  const [avatarUrl, setAvatarUrl] = useState(() => currentUser?.avatarUrl || '')
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileNotice, setProfileNotice] = useState(null)

  // Preferences state
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('pulseworks_theme') === 'dark'
    } catch {
      return false
    }
  })
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem('pulseworks_prefs')
      return saved
        ? JSON.parse(saved)
        : { taskAlerts: true, dueReminders: true, aiSuggestions: true }
    } catch {
      return { taskAlerts: true, dueReminders: true, aiSuggestions: true }
    }
  })

  // Password state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordNotice, setPasswordNotice] = useState(null)

  const openEditMode = () => {
    setFullName(currentUser?.fullName || currentUser?.name || '')
    setEmail(currentUser?.email || '')
    setTitle(currentUser?.title || '')
    setOrganization(currentUser?.organization || '')
    setAvatarUrl(currentUser?.avatarUrl || '')
    setProfileNotice(null)
    setIsEditingProfile(true)
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setProfileNotice({ type: 'error', text: 'Please select an image file (PNG, JPG, WebP).' })
      return
    }
    setUploadingAvatar(true)
    setProfileNotice(null)
    try {
      const uploaded = await fileApiService.upload(file, currentUser?.name, currentUser?.role)
      if (uploaded?.url) {
        setAvatarUrl(uploaded.url)
      }
    } catch (err) {
      setProfileNotice({
        type: 'error',
        text: err.response?.data?.message || err.message || 'Failed to upload profile image.',
      })
    } finally {
      setUploadingAvatar(false)
      e.target.value = ''
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    setProfileNotice(null)
    try {
      await updateProfile({ fullName, email, title, organization, avatarUrl })
      setProfileNotice({ type: 'success', text: 'Profile updated successfully.' })
      setIsEditingProfile(false)
    } catch (err) {
      setProfileNotice({
        type: 'error',
        text: err.response?.data?.message || err.message || 'Failed to update profile.',
      })
    } finally {
      setSavingProfile(false)
    }
  }

  const toggleTheme = (enableDark) => {
    setDarkMode(enableDark)
    document.documentElement.classList.toggle('dark', enableDark)
    try {
      localStorage.setItem('pulseworks_theme', enableDark ? 'dark' : 'light')
    } catch {
      // ignore storage errors
    }
  }

  const togglePref = (key) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      try {
        localStorage.setItem('pulseworks_prefs', JSON.stringify(next))
      } catch {
        // ignore storage errors
      }
      return next
    })
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setPasswordNotice(null)
    if (newPassword !== confirmPassword) {
      setPasswordNotice({ type: 'error', text: 'New passwords do not match.' })
      return
    }
    setSavingPassword(true)
    try {
      await authApiService.changePassword({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordNotice({ type: 'success', text: 'Password updated successfully.' })
    } catch (err) {
      setPasswordNotice({
        type: 'error',
        text: err.response?.data?.message || err.message || 'Failed to update password.',
      })
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <Card className="border-border overflow-hidden">
        {/* Top Profile Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          {isEditingProfile ? (
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setIsEditingProfile(false)}
                title="Back to profile"
              >
                <ArrowLeft className="size-4" />
              </Button>
              <div>
                <h1 className="text-base font-semibold text-foreground">Edit Personal Info</h1>
                <p className="text-xs text-muted-foreground">Update your account details</p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-4">
                {currentUser?.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser?.name || 'Profile'}
                    className="size-14 rounded-full object-cover border border-border"
                  />
                ) : (
                  <div className="flex size-14 items-center justify-center rounded-full bg-primary/15 text-lg font-bold text-primary">
                    {currentUser?.avatar || 'PW'}
                  </div>
                )}
                <div>
                  <h1 className="text-lg font-bold tracking-tight text-foreground">
                    {currentUser?.name}
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    {currentUser?.title || 'Team Member'} ·{' '}
                    <span className="font-medium uppercase text-primary">{currentUser?.role}</span>
                  </p>
                </div>
              </div>
              {activeTab === 'profile' && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={openEditMode}
                  title="Edit Personal Info"
                >
                  <Edit3 className="size-4" />
                </Button>
              )}
            </>
          )}
        </div>

        {/* Segmented Control Tabs (hidden while editing) */}
        {!isEditingProfile && (
          <div className="px-6 pt-4">
            <div className="grid grid-cols-3 rounded-xl bg-muted/60 p-1">
              {TABS.map((tab) => {
                const Icon = tab.icon
                const active = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-all ${
                      active
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Icon className="size-3.5" />
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        <CardContent className="p-6">
          {profileNotice && !isEditingProfile && activeTab === 'profile' && (
            <div
              className={`mb-4 rounded-xl border px-3 py-2 text-xs ${
                profileNotice.type === 'success'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-destructive/40 bg-destructive/10 text-destructive'
              }`}
            >
              {profileNotice.text}
            </div>
          )}

          {/* Profile View Mode */}
          {activeTab === 'profile' && !isEditingProfile && (
            <div className="divide-y divide-border">
              {[
                { icon: User, label: 'Full Name', value: currentUser?.name || '—' },
                { icon: Mail, label: 'Email', value: currentUser?.email || '—' },
                { icon: Briefcase, label: 'Job Title', value: currentUser?.title || 'Team Member' },
                { icon: Building2, label: 'Organization', value: currentUser?.organization || 'Enterprise Workspace' },
                { icon: Shield, label: 'Access Role', value: (currentUser?.role || 'employee').toUpperCase() },
              ].map((row) => {
                const RowIcon = row.icon
                return (
                  <div key={row.label} className="flex items-center gap-3.5 py-3.5 first:pt-1 last:pb-1">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted/60 text-muted-foreground">
                      <RowIcon className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-muted-foreground">{row.label}</p>
                      <p className="truncate text-sm font-medium text-foreground">{row.value}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Profile Edit Mode */}
          {activeTab === 'profile' && isEditingProfile && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              {profileNotice && (
                <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {profileNotice.text}
                </div>
              )}

              <div className="flex items-center gap-4 pb-1">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={fullName || 'Profile'}
                    className="size-14 rounded-full object-cover border border-border"
                  />
                ) : (
                  <div className="flex size-14 items-center justify-center rounded-full bg-primary/15 text-lg font-bold text-primary">
                    {currentUser?.avatar || 'PW'}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploadingAvatar}
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-full gap-1.5"
                  >
                    <Camera className="size-3.5" />
                    {uploadingAvatar ? 'Uploading...' : 'Change Profile Picture'}
                  </Button>
                  {avatarUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => setAvatarUrl('')}
                      className="text-muted-foreground"
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prof-name" className="text-xs text-muted-foreground">
                  Full Name
                </Label>
                <Input
                  id="prof-name"
                  className="h-10 rounded-xl"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  minLength={2}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prof-email" className="text-xs text-muted-foreground">
                  Email
                </Label>
                <Input
                  id="prof-email"
                  type="email"
                  className="h-10 rounded-xl"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prof-title" className="text-xs text-muted-foreground">
                  Title
                </Label>
                <Input
                  id="prof-title"
                  className="h-10 rounded-xl"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Product Designer"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prof-org" className="text-xs text-muted-foreground">
                  Organization
                </Label>
                <Input
                  id="prof-org"
                  className="h-10 rounded-xl"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="PulseWorks Enterprise"
                />
              </div>

              <Button type="submit" disabled={savingProfile} className="h-10 w-full rounded-xl">
                {savingProfile ? 'Saving...' : 'Save'}
              </Button>
            </form>
          )}

          {/* Preferences Tab */}
          {activeTab === 'preferences' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border p-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-muted/60 text-primary">
                    {darkMode ? <Moon className="size-4" /> : <Sun className="size-4" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Appearance</p>
                    <p className="text-xs text-muted-foreground">
                      {darkMode ? 'Dark Mode active' : 'Light Mode active'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <Button
                    type="button"
                    size="xs"
                    variant={!darkMode ? 'default' : 'outline'}
                    onClick={() => toggleTheme(false)}
                  >
                    Light
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant={darkMode ? 'default' : 'outline'}
                    onClick={() => toggleTheme(true)}
                  >
                    Dark
                  </Button>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Bell className="size-3.5" />
                  Notifications &amp; Workflow
                </p>
                {[
                  {
                    key: 'taskAlerts',
                    title: 'Task Assignment Alerts',
                    desc: 'Notify when a task is assigned to you.',
                  },
                  {
                    key: 'dueReminders',
                    title: 'Due Date Reminders',
                    desc: 'Highlight upcoming task deadlines.',
                  },
                  {
                    key: 'aiSuggestions',
                    title: 'AI Brief Suggestions',
                    desc: 'Enable on-demand executive summaries.',
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 rounded-xl border border-border p-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Button
                      type="button"
                      size="xs"
                      variant={prefs[item.key] ? 'default' : 'outline'}
                      onClick={() => togglePref(item.key)}
                    >
                      {prefs[item.key] ? 'On' : 'Off'}
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <KeyRound className="size-4 text-primary" />
                Change Password
              </div>

              {passwordNotice && (
                <div
                  className={`rounded-xl border px-3 py-2 text-xs ${
                    passwordNotice.type === 'success'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'border-destructive/40 bg-destructive/10 text-destructive'
                  }`}
                >
                  {passwordNotice.text}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="cur-pass" className="text-xs text-muted-foreground">
                  Current Password
                </Label>
                <Input
                  id="cur-pass"
                  type="password"
                  className="h-10 rounded-xl"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new-pass" className="text-xs text-muted-foreground">
                  New Password
                </Label>
                <Input
                  id="new-pass"
                  type="password"
                  className="h-10 rounded-xl"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="conf-pass" className="text-xs text-muted-foreground">
                  Confirm Password
                </Label>
                <Input
                  id="conf-pass"
                  type="password"
                  className="h-10 rounded-xl"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>

              <Button type="submit" disabled={savingPassword} className="h-10 w-full rounded-xl">
                {savingPassword ? 'Updating...' : 'Update Password'}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
