import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Activity, MessageSquare, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useWorkspace } from '@/context/useWorkspace'
import { chatMessageSchema } from '@/lib/validations'

export function ActivityChatPage() {
  const { messages, activeChannel, setActiveChannel, sendMessage, activities } = useWorkspace()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(chatMessageSchema),
    defaultValues: { message: '' },
  })

  const onSubmit = (data) => {
    sendMessage(data.message)
    reset()
  }

  const channelMessages = messages.filter((m) => m.channel === activeChannel)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Real-Time Activity Feed &amp; Team Chat
        </h1>
        <p className="text-sm text-muted-foreground">
          Collaborate across channels and monitor team updates in real time without refreshing.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader className="border-b border-border pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="size-4 text-primary" />
                <CardTitle className="text-base">Workspace Channels</CardTitle>
              </div>
              <div className="flex gap-1.5">
                {['general-ops', 'engineering', 'security-audit'].map((ch) => (
                  <Button
                    key={ch}
                    size="xs"
                    variant={activeChannel === ch ? 'default' : 'outline'}
                    onClick={() => setActiveChannel(ch)}
                  >
                    #{ch}
                  </Button>
                ))}
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col justify-between gap-4 pt-4">
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {channelMessages.map((m) => (
                <div key={m.id} className="rounded-lg border border-border bg-muted/20 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">
                      {m.sender}{' '}
                      <span className="ml-1 rounded bg-muted px-1.5 py-0.2 text-[10px] uppercase text-muted-foreground font-mono">
                        {m.role}
                      </span>
                    </span>
                    <span className="text-[11px] text-muted-foreground">{m.time}</span>
                  </div>
                  <p className="mt-1 text-sm text-foreground/90">{m.text}</p>
                </div>
              ))}
              {channelMessages.length === 0 && (
                <p className="text-xs text-muted-foreground py-8 text-center">
                  No messages in #{activeChannel} yet. Start the conversation!
                </p>
              )}
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-1">
              <div className="flex gap-2">
                <Input
                  placeholder={`Message #${activeChannel}...`}
                  aria-invalid={Boolean(errors.message)}
                  className="h-9 text-sm"
                  {...register('message')}
                />
                <Button type="submit" size="sm" className="gap-1.5">
                  <Send className="size-3.5" />
                  Send
                </Button>
              </div>
              {errors.message && (
                <p className="text-xs text-destructive">{errors.message.message}</p>
              )}
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Activity className="size-4 text-emerald-600" />
              <div>
                <CardTitle className="text-base">Live Activity Stream</CardTitle>
                <CardDescription>Auto-broadcasted workspace actions</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 max-h-96 overflow-y-auto">
              {activities.map((act) => (
                <li key={act.id} className="rounded-lg border border-border/70 p-2.5 text-xs">
                  <p className="leading-snug">
                    <span className="font-semibold text-foreground">{act.actor}</span>{' '}
                    <span className="text-muted-foreground">{act.action}</span>{' '}
                    <span className="font-medium text-foreground">{act.target}</span>
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{act.time}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
