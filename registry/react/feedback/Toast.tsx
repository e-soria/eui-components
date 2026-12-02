'use client'

import { Toast as ToastPrimitive } from '@base-ui/react/toast'
import { cva, type VariantProps } from 'class-variance-authority'
import { CircleAlert, CircleCheck, Info, XIcon } from 'lucide-react'

import { cn } from '../utils/cn'

export type ToastType = 'info' | 'success' | 'error'

export type ToastOptions = {
  title?: string
  description?: string
  type?: ToastType
  /** Milisegundos hasta que se cierra sola; por defecto, 5000. */
  duration?: number
}

const DEFAULT_DURATION = 5000

// Un solo gestor por módulo: `toast()` se llama desde cualquier sitio, también fuera de un componente.
const toastManager = ToastPrimitive.createToastManager()

const showToast = (input: string | ToastOptions): string => {
  const { title, description, type = 'info', duration } = typeof input === 'string' ? { title: input } : input
  return toastManager.add({
    title,
    description,
    type,
    timeout: duration ?? DEFAULT_DURATION,
    // Un error interrumpe al lector de pantalla; el resto espera a que termine.
    priority: type === 'error' ? 'high' : 'low',
  })
}

/** Muestra un aviso breve y devuelve su id; `toast.dismiss(id)` lo cierra antes de tiempo. */
export const toast = Object.assign(showToast, {
  dismiss: (id: string) => toastManager.close(id),
})

const toasterVariants = cva('fixed z-50 flex w-[calc(100%-2rem)] max-w-90 gap-2 outline-none', {
  variants: {
    // Arriba el más nuevo va primero; abajo, el más nuevo queda junto al borde.
    position: {
      'top-left': 'top-4 left-4 flex-col',
      'top-center': 'top-4 left-1/2 -translate-x-1/2 flex-col',
      'top-right': 'top-4 right-4 flex-col',
      'bottom-left': 'bottom-4 left-4 flex-col-reverse',
      'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2 flex-col-reverse',
      'bottom-right': 'bottom-4 right-4 flex-col-reverse',
    },
  },
  defaultVariants: { position: 'bottom-right' },
})

type ToastPosition = NonNullable<VariantProps<typeof toasterVariants>['position']>

/** El tipo fija `--toast-tone`, el color del ícono. */
const toastVariants = cva(
  'relative flex w-full items-start gap-3 rounded-lg border border-border bg-popover p-4 pr-11 text-sm text-popover-foreground shadow-lg outline-none transition-[opacity,translate] duration-200 ease-out focus-visible:ring-3 focus-visible:ring-ring/50 data-ending-style:opacity-0 data-limited:hidden data-starting-style:translate-y-2 data-starting-style:opacity-0 motion-reduce:transition-none',
  {
    variants: {
      type: {
        info: '[--toast-tone:var(--blue-color)]',
        success: '[--toast-tone:var(--green-color)]',
        error: '[--toast-tone:var(--destructive)]',
      },
    },
    defaultVariants: { type: 'info' },
  },
)

const iconByType = { info: Info, success: CircleCheck, error: CircleAlert }

const ToastList = ({ closeLabel }: { closeLabel: string }) => {
  const { toasts } = ToastPrimitive.useToastManager()
  return toasts.map((toastObject) => {
    const type: ToastType = toastObject.type === 'success' ? 'success' : toastObject.type === 'error' ? 'error' : 'info'
    const Icon = iconByType[type]
    return (
      <ToastPrimitive.Root
        key={toastObject.id}
        toast={toastObject}
        data-slot="toast"
        className={toastVariants({ type })}
      >
        <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-(--toast-tone)" />
        <div className="grid gap-1">
          <ToastPrimitive.Title data-slot="toast-title" className="font-medium" />
          <ToastPrimitive.Description data-slot="toast-description" className="text-muted-foreground" />
        </div>
        <ToastPrimitive.Close
          aria-label={closeLabel}
          data-slot="toast-close"
          className="absolute top-3 right-3 inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-highlight hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <XIcon aria-hidden="true" className="size-4" />
        </ToastPrimitive.Close>
      </ToastPrimitive.Root>
    )
  })
}

type ToasterProps = {
  position?: ToastPosition
  /** Cuántos avisos se ven a la vez; los demás esperan su turno. */
  limit?: number
  /** Nombre de la región para el lector de pantalla. */
  label?: string
  closeLabel?: string
  className?: string
}

/** Región de los avisos de `toast()`; va una sola vez en la página. */
export const Toaster = ({
  position = 'bottom-right',
  limit = 3,
  label = 'Notificaciones',
  closeLabel = 'Cerrar',
  className,
}: ToasterProps) => (
  <ToastPrimitive.Provider toastManager={toastManager} limit={limit} timeout={DEFAULT_DURATION}>
    <ToastPrimitive.Portal>
      <ToastPrimitive.Viewport
        aria-label={label}
        data-slot="toaster"
        data-position={position}
        className={cn(toasterVariants({ position }), className)}
      >
        <ToastList closeLabel={closeLabel} />
      </ToastPrimitive.Viewport>
    </ToastPrimitive.Portal>
  </ToastPrimitive.Provider>
)
