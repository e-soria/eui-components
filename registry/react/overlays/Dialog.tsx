'use client'

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'

import { useDialogRootCloseOnBack } from '../hooks/useDialogRootCloseOnBack'
import { cn } from '../utils/cn'

/** Raíz del diálogo; el botón atrás del dispositivo lo cierra en lugar de navegar. */
export const Dialog = ({
  open,
  defaultOpen,
  onOpenChange,
  actionsRef,
  ...props
}: DialogPrimitive.Root.Props) => {
  const backClosableProps = useDialogRootCloseOnBack({
    open,
    defaultOpen,
    onOpenChange,
    actionsRef,
  })

  return <DialogPrimitive.Root data-slot="dialog" {...props} {...backClosableProps} />
}

export const DialogTrigger = (props: DialogPrimitive.Trigger.Props) => (
  <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
)

/** Tarjeta centrada con fondo oscurecido y sin ✕: se cierra con sus botones, Esc o tocando afuera. */
export const DialogContent = ({ className, children, ...props }: DialogPrimitive.Popup.Props) => {
  // Siempre en `document.body`: si no, base-ui reusa el portal de una hoja abierta y queda detrás.
  const portalContainer = typeof document !== 'undefined' ? document.body : undefined

  return (
    <DialogPrimitive.Portal container={portalContainer}>
      {/* `forceRender`: base-ui no dibuja el fondo de un diálogo anidado y la hoja de atrás quedaría nítida. */}
      <DialogPrimitive.Backdrop
        data-slot="dialog-overlay"
        forceRender
        className="fixed inset-0 isolate z-[60] bg-black/40 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
      />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          'fixed top-1/2 left-1/2 z-[60] grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-6 text-sm text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
          className,
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}

export const DialogTitle = ({ className, ...props }: DialogPrimitive.Title.Props) => (
  <DialogPrimitive.Title
    data-slot="dialog-title"
    className={cn('font-heading text-base leading-none font-medium', className)}
    {...props}
  />
)

export const DialogDescription = ({ className, ...props }: DialogPrimitive.Description.Props) => (
  <DialogPrimitive.Description
    data-slot="dialog-description"
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
)
