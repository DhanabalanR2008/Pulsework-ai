import { useEffect, useId, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import { useWorkspace } from '@/context/useWorkspace'

export function TaskAssignedModal() {
  const { assignedTaskPopup, dismissAssignedTaskPopup, currentUser } = useWorkspace()
  const dialogRef = useRef(null)
  const titleId = useId()
  const navigate = useNavigate()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (assignedTaskPopup) {
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [assignedTaskPopup])

  // Fallback light-dismiss for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return

    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect()
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
    }

    let pressedOutside = false
    const onPointerDown = (event) => {
      pressedOutside = isOutside(event)
    }
    const onPointerUp = (event) => {
      if (pressedOutside && isOutside(event)) {
        dialog.close()
      }
    }

    dialog.addEventListener('pointerdown', onPointerDown)
    dialog.addEventListener('pointerup', onPointerUp)
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown)
      dialog.removeEventListener('pointerup', onPointerUp)
    }
  }, [])

  const handleClose = () => {
    const dialog = dialogRef.current
    if (dialog) {
      dialog.returnValue = ''
    }
    dismissAssignedTaskPopup()
  }

  const handleViewDetails = () => {
    const taskId = assignedTaskPopup?.task?.id || assignedTaskPopup?.task?._id
    const dialog = dialogRef.current
    if (dialog?.open) {
      dialog.close()
    }
    dismissAssignedTaskPopup()
    if (taskId) {
      navigate(`/tasks/${taskId}`)
    } else {
      navigate('/tasks')
    }
  }

  const assigneeName =
    assignedTaskPopup?.task?.assignedTo || currentUser?.name || 'Employee'
  const assigneeInitials = assigneeName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  const assignedByLabel =
    assignedTaskPopup?.assignedByRole?.toUpperCase() === 'ADMIN'
      ? 'ADMIN'
      : assignedTaskPopup?.assignedBy || 'ADMIN'

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={titleId}
      onClose={handleClose}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-border/60 bg-white p-5 text-center text-slate-900 shadow-2xl dark:bg-card dark:text-card-foreground"
    >
      <div className="relative mb-5 overflow-hidden rounded-xl bg-gradient-to-br from-indigo-50 via-purple-50 to-sky-50 px-4 py-6 dark:from-indigo-950/60 dark:via-purple-950/50 dark:to-slate-900">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close notification popup"
          className="absolute top-2.5 right-2.5 flex size-7 items-center justify-center rounded-full bg-white/80 text-slate-500 transition-colors hover:bg-white hover:text-slate-900 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <X className="size-3.5" />
        </button>

        <div className="mx-auto mb-2.5 flex size-7 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-600 dark:bg-indigo-400/20 dark:text-indigo-300">
          <Check className="size-3.5 stroke-[2.5]" />
        </div>

        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/95 px-3 py-1.5 shadow-sm dark:border-slate-700 dark:bg-slate-800/95">
          <span className="flex size-5 items-center justify-center rounded-full bg-amber-100 text-[10px] font-bold text-amber-800 dark:bg-amber-900/60 dark:text-amber-200">
            {assigneeInitials}
          </span>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            {assigneeName}
          </span>
          <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-700 dark:bg-sky-900/60 dark:text-sky-300">
            {assignedTaskPopup?.task?.priority || 'Task'}
          </span>
        </div>
      </div>

      <h1
        id={titleId}
        className="text-xl font-bold tracking-tight text-slate-900 dark:text-foreground"
      >
        New task assigned to you
      </h1>

      <p className="mt-1.5 text-sm font-medium text-slate-500 dark:text-muted-foreground">
        by <span className="font-semibold text-slate-700 dark:text-foreground">{assignedByLabel}</span>
      </p>

      {assignedTaskPopup?.task?.title && (
        <p className="mt-2 line-clamp-2 rounded-lg bg-slate-100/80 px-3 py-1.5 text-xs text-slate-600 dark:bg-muted/60 dark:text-muted-foreground">
          {assignedTaskPopup.task.title}
        </p>
      )}

      <div className="mt-5 flex items-center justify-center gap-3">
        <button
          type="button"
          autoFocus
          onClick={handleViewDetails}
          className="text-xs font-semibold text-indigo-600 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded px-2 py-1 dark:text-indigo-400"
        >
          Click to view the details
        </button>
      </div>
    </dialog>
  )
}
