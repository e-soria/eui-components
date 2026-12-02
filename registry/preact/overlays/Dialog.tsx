import type { ComponentProps } from 'preact'

import { cn } from '../utils/cn'
import {
  contentAriaProps,
  DialogContext,
  DialogTriggerPart,
  presenceProps,
  useDialogContext,
  useDialogPart,
  useDialogRoot,
  useInitialFocus,
  type DialogProps,
  type InitialFocus,
  type TriggerProps,
} from '../utils/dialogRoot'
import { mergeProps, Portal, usePresence } from '../zag'

/** Raíz del diálogo; el botón atrás del dispositivo lo cierra en lugar de navegar. */
export const Dialog = ({ children, ...props }: DialogProps) => {
  const value = useDialogRoot(props)
  return <DialogContext.Provider value={value}>{children}</DialogContext.Provider>
}

export const DialogTrigger = (props: TriggerProps) => <DialogTriggerPart dataSlot="dialog-trigger" {...props} />

/** Tarjeta centrada con fondo oscurecido y sin ✕: se cierra con sus botones, Esc o tocando afuera. */
export const DialogContent = ({
  className,
  class: classProp,
  children,
  initialFocus,
  ...props
}: ComponentProps<'div'> & { initialFocus?: InitialFocus }) => {
  const context = useDialogContext('DialogContent')
  useInitialFocus(context, initialFocus)
  const { api } = context
  const presence = usePresence({ present: api.open })
  if (!presence.present) return null

  return (
    // Siempre en `document.body` (el Portal no pinta nada en el SSR): un diálogo sobre una hoja queda encima.
    <Portal>
      {/* El fondo se pinta siempre, también en diálogos anidados (el `forceRender` de base-ui). */}
      <div
        {...presenceProps(api.getBackdropProps() as Record<string, any>, api.open)}
        data-slot="dialog-overlay"
        className="fixed inset-0 isolate z-[60] bg-black/40 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
      />
      <div {...(api.getPositionerProps() as Record<string, any>)}>
        <div
          ref={presence.ref}
          {...mergeProps<Record<string, any>>(contentAriaProps(context), props, {
            'data-slot': 'dialog-content',
            className: cn(
              'fixed top-1/2 left-1/2 z-[60] grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-6 text-sm text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
              className,
              classProp,
            ),
          })}
        >
          {children}
        </div>
      </div>
    </Portal>
  )
}

export const DialogTitle = ({ className, class: classProp, ...props }: ComponentProps<'h2'>) => {
  const context = useDialogContext('DialogTitle')
  useDialogPart(context, 'title')
  return (
    <h2
      {...mergeProps<Record<string, any>>(context.api.getTitleProps(), props, {
        'data-slot': 'dialog-title',
        className: cn('font-heading text-base leading-none font-medium', className, classProp),
      })}
    />
  )
}

export const DialogDescription = ({ className, class: classProp, ...props }: ComponentProps<'p'>) => {
  const context = useDialogContext('DialogDescription')
  useDialogPart(context, 'description')
  return (
    <p
      {...mergeProps<Record<string, any>>(context.api.getDescriptionProps(), props, {
        'data-slot': 'dialog-description',
        className: cn('text-sm text-muted-foreground', className, classProp),
      })}
    />
  )
}
