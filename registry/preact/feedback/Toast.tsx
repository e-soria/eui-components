import { CircleAlert, CircleCheck, Info, XIcon } from 'lucide-preact'
import { useEffect, useState } from 'preact/hooks'

import * as zagToast from '@zag-js/toast'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '../utils/cn'
import { useStableId } from '../utils/useStableId'
import { mergeProps, normalizeProps, useMachine } from '../zag'

export type ToastType = 'info' | 'success' | 'error'

export type ToastOptions = {
  title?: string
  description?: string
  type?: ToastType
  /** Milisegundos hasta que se cierra sola; por defecto, 5000. */
  duration?: number
}

const DEFAULT_DURATION = 5000

// Un solo almacén por módulo: `toast()` se llama desde cualquier sitio, también fuera de un componente.
const store = zagToast.createStore({
  placement: 'bottom-end',
  max: 3,
  duration: DEFAULT_DURATION,
  removeDelay: 200,
  gap: 8,
})

const showToast = (input: string | ToastOptions): string => {
  const { title, description, type = 'info', duration } = typeof input === 'string' ? { title: input } : input
  return store.create({ title, description, type, ...(duration === undefined ? {} : { duration }) })
}

/** Muestra un aviso breve y devuelve su id; `toast.dismiss(id)` lo cierra antes de tiempo. */
export const toast = Object.assign(showToast, {
  dismiss: (id: string) => store.dismiss(id),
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

const placementByPosition: Record<ToastPosition, zagToast.Placement> = {
  'top-left': 'top-start',
  'top-center': 'top',
  'top-right': 'top-end',
  'bottom-left': 'bottom-start',
  'bottom-center': 'bottom',
  'bottom-right': 'bottom-end',
}

/** El tipo fija `--toast-tone`, el color del ícono. */
const toastVariants = cva(
  'relative flex w-full items-start gap-3 rounded-lg border border-border bg-popover p-4 pr-11 text-sm text-popover-foreground shadow-lg outline-none transition-[opacity,translate] duration-200 ease-out focus-visible:ring-3 focus-visible:ring-ring/50 not-data-mounted:translate-y-2 not-data-mounted:opacity-0 data-[state=closed]:opacity-0 motion-reduce:transition-none',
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

type ToastItemProps = {
  toastProps: zagToast.Props
  parent: zagToast.GroupService
  index: number
  closeLabel: string
}

const ToastItem = ({ toastProps, parent, index, closeLabel }: ToastItemProps) => {
  const service = useMachine(zagToast.machine, { ...toastProps, parent, index })
  const api = zagToast.connect(service, normalizeProps)
  const type: ToastType = api.type === 'success' ? 'success' : api.type === 'error' ? 'error' : 'info'
  const Icon = iconByType[type]
  // Sin el `style` de Zag (posición absoluta apilada): la región es una columna y la animación usa clases.
  const { style: _style, ...rootProps } = api.getRootProps() as Record<string, any>
  return (
    <div
      {...mergeProps<Record<string, any>>(rootProps, {
        // Un error interrumpe al lector de pantalla; el resto espera a que termine.
        role: type === 'error' ? 'alert' : 'status',
        'aria-live': type === 'error' ? 'assertive' : 'polite',
        'data-slot': 'toast',
        className: toastVariants({ type }),
      })}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-(--toast-tone)" />
      <div className="grid gap-1">
        {api.title ? (
          <div {...api.getTitleProps()} data-slot="toast-title" className="font-medium">
            {api.title}
          </div>
        ) : null}
        {api.description ? (
          <div {...api.getDescriptionProps()} data-slot="toast-description" className="text-muted-foreground">
            {api.description}
          </div>
        ) : null}
      </div>
      <button
        {...mergeProps<Record<string, any>>(api.getCloseTriggerProps(), {
          'aria-label': closeLabel,
          'data-slot': 'toast-close',
          className:
            'absolute top-3 right-3 inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-highlight hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
        })}
      >
        <XIcon aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}

type ToasterProps = {
  position?: ToastPosition
  /** Cuántos avisos se ven a la vez; los demás esperan su turno. */
  limit?: number
  /** Nombre de la región para el lector de pantalla. */
  label?: string
  closeLabel?: string
  className?: string
  class?: string
}

/** Región de los avisos de `toast()`; va una sola vez en la página. */
export const Toaster = ({
  position = 'bottom-right',
  limit = 3,
  label = 'Notificaciones',
  closeLabel = 'Cerrar',
  className,
  class: classProp,
}: ToasterProps) => {
  store.attrs.placement = placementByPosition[position]
  store.attrs.max = limit
  const service = useMachine(zagToast.group.machine, { id: useStableId(), store })
  const api = zagToast.group.connect(service, normalizeProps)
  // En el servidor no pinta nada: los avisos solo existen en el cliente.
  const [isMounted, setIsMounted] = useState(false)
  useEffect(() => setIsMounted(true), [])
  if (!isMounted) return null

  const { style: _style, onFocus, onBlur, ...groupProps } = api.getGroupProps({ label }) as Record<string, any>
  return (
    <div
      {...mergeProps<Record<string, any>>(groupProps, {
        // Zag le suma al nombre la posición y el atajo (Alt+T); se deja solo el nombre.
        'aria-label': label,
        // Zag espera el `onFocus` de React, que burbujea: en Preact son `focusin` y `focusout`.
        onfocusin: onFocus,
        onfocusout: onBlur,
        'data-slot': 'toaster',
        'data-position': position,
        className: cn(toasterVariants({ position }), className, classProp),
      })}
    >
      {api.getToasts().map((toastProps, index) => (
        <ToastItem
          key={toastProps.id}
          toastProps={toastProps}
          parent={service}
          index={index}
          closeLabel={closeLabel}
        />
      ))}
    </div>
  )
}
