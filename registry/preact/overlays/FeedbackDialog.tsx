import type { ComponentChildren } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'

import { AlertTriangle, CheckCircle2, Info, type LucideIcon, XCircle } from 'lucide-preact'

import { Button } from '../buttons/Button'
import { AppDialog, type AppDialogTone } from './AppDialog'
import { AppDialogFooter } from './AppDialogFooter'

export type FeedbackTone = 'success' | 'warning' | 'destructive' | 'info'

/** Color del círculo por tono: `info` usa el de marca. */
const DIALOG_TONE: Record<FeedbackTone, AppDialogTone> = {
  success: 'success',
  warning: 'warning',
  destructive: 'destructive',
  info: 'primary',
}

const DEFAULT_ICON: Record<FeedbackTone, LucideIcon> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  destructive: XCircle,
  info: Info,
}

type FeedbackDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** `success` salió bien, `warning` quedó a medias, `destructive` falló, `info` solo informa. */
  tone?: FeedbackTone
  title: string
  description: string
  /** Detalle bajo el encabezado (ej. qué revisar). */
  children?: ComponentChildren
  closeLabel?: string
  /** Reemplaza al ícono del tono. */
  icon?: LucideIcon
  /** Si se pasa, se cierra solo tras estos milisegundos; el botón sigue cerrándolo antes. */
  autoCloseMs?: number
}

/**
 * Cuenta atrás del cierre automático sobre la barra: la animación marca el tiempo, así que pausarla
 * pausa el cierre. Se pausa con el puntero encima del diálogo o con la pestaña oculta.
 */
const useAutoClose = (
  bar: HTMLElement | null,
  durationMs: number | undefined,
  close: () => void,
) => {
  // Lo que hace `useEffectEvent` en React: el efecto llama siempre al `close` más reciente.
  const closeRef = useRef(close)
  closeRef.current = close
  const closeOnTimeout = () => closeRef.current()

  useEffect(() => {
    if (bar === null || durationMs === undefined) return

    // Web Animations y no CSS: la regla global de movimiento reducido acortaría una animación CSS a 0.
    const countdown = bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], {
      duration: durationMs,
      easing: 'linear',
      fill: 'forwards',
    })
    // `cancel()` al desmontar rechaza `finished`: no es un cierre.
    countdown.finished.then(closeOnTimeout, () => {})

    const surface = bar.closest('[data-slot="dialog-content"]')
    const pause = () => countdown.pause()
    const resume = () => {
      if (!document.hidden) countdown.play()
    }
    const followTab = () => (document.hidden ? pause() : resume())

    surface?.addEventListener('pointerenter', pause)
    surface?.addEventListener('pointerleave', resume)
    document.addEventListener('visibilitychange', followTab)

    return () => {
      countdown.cancel()
      surface?.removeEventListener('pointerenter', pause)
      surface?.removeEventListener('pointerleave', resume)
      document.removeEventListener('visibilitychange', followTab)
    }
  }, [bar, durationMs])
}

/** Resultado de algo que ya terminó, sobre `AppDialog`, con un solo botón que lo cierra. */
export const FeedbackDialog = ({
  open,
  onOpenChange,
  tone = 'info',
  title,
  description,
  children,
  closeLabel = 'Entendido',
  icon,
  autoCloseMs,
}: FeedbackDialogProps) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  // En estado y no en ref: el portal monta la barra después del primer render abierto.
  const [countdownBar, setCountdownBar] = useState<HTMLSpanElement | null>(null)

  useAutoClose(open ? countdownBar : null, autoCloseMs, () => onOpenChange(false))

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      icon={icon ?? DEFAULT_ICON[tone]}
      tone={DIALOG_TONE[tone]}
      title={title}
      description={description}
      initialFocus={closeButtonRef}
      className="feedback-dialog"
      footer={
        <div className="feedback-dialog-footer flex flex-col gap-3">
          <AppDialogFooter>
            <Button
              ref={closeButtonRef}
              type="button"
              size="lg"
              onClick={() => onOpenChange(false)}
              className="h-auto min-h-12 font-semibold whitespace-normal"
            >
              {closeLabel}
            </Button>
          </AppDialogFooter>

          {autoCloseMs !== undefined ? (
            <span
              aria-hidden="true"
              data-slot="feedback-dialog-countdown"
              className="feedback-dialog-countdown h-1 overflow-hidden rounded-full bg-muted"
            >
              <span
                ref={setCountdownBar}
                className="block size-full origin-left rounded-full bg-(--app-dialog-tone) motion-reduce:invisible"
              />
            </span>
          ) : null}
        </div>
      }
    >
      {children ? (
        <div data-slot="feedback-dialog-details" className="feedback-dialog-details text-sm">
          {children}
        </div>
      ) : null}
    </AppDialog>
  )
}
