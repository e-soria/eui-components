'use client'

import { Dialog as SheetPrimitive } from '@base-ui/react/dialog'
import { cva, type VariantProps } from 'class-variance-authority'
import { XIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

import { Button } from '../buttons/Button'
import { useDialogRootCloseOnBack } from '../hooks/useDialogRootCloseOnBack'
import { cn } from '../utils/cn'

/** Raíz de la hoja: siempre montada y controlada con `open`; el botón atrás la cierra. */
export const Sheet = ({
  open,
  defaultOpen,
  onOpenChange,
  actionsRef,
  ...props
}: SheetPrimitive.Root.Props) => {
  const backClosableProps = useDialogRootCloseOnBack({
    open,
    defaultOpen,
    onOpenChange,
    actionsRef,
  })

  return <SheetPrimitive.Root data-slot="sheet" {...props} {...backClosableProps} />
}

export const SheetTrigger = (props: SheetPrimitive.Trigger.Props) => (
  <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
)

export const SheetClose = (props: SheetPrimitive.Close.Props) => (
  <SheetPrimitive.Close data-slot="sheet-close" {...props} />
)

// `responsive` sube desde abajo en mobile y entra por la derecha desde `lg`.
// `border-border` en la base: los lados solo dicen dónde va el borde, y sin color heredaría el del texto.
const sheetVariants = cva(
  'fixed z-50 flex flex-col gap-4 border-border bg-popover bg-clip-padding text-sm text-popover-foreground shadow-lg transition duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0',
  {
    variants: {
      side: {
        top: 'inset-x-0 top-0 h-auto border-b data-ending-style:-translate-y-10 data-starting-style:-translate-y-10',
        bottom:
          'inset-x-0 bottom-0 h-auto border-t data-ending-style:translate-y-10 data-starting-style:translate-y-10',
        left: 'inset-y-0 left-0 h-full w-3/4 border-r data-ending-style:-translate-x-10 data-starting-style:-translate-x-10 sm:max-w-sm',
        right:
          'inset-y-0 right-0 h-full w-3/4 border-l data-ending-style:translate-x-10 data-starting-style:translate-x-10 sm:max-w-sm',
        responsive:
          'inset-x-0 bottom-0 h-auto max-h-[90dvh] rounded-t-2xl border-t data-ending-style:translate-y-10 data-starting-style:translate-y-10 lg:inset-x-auto lg:inset-y-0 lg:right-0 lg:h-full lg:max-h-none lg:w-full lg:max-w-md lg:rounded-none lg:border-t-0 lg:border-l lg:data-ending-style:translate-x-10 lg:data-ending-style:translate-y-0 lg:data-starting-style:translate-x-10 lg:data-starting-style:translate-y-0',
      },
    },
    defaultVariants: { side: 'right' },
  },
)

type SheetContentProps = SheetPrimitive.Popup.Props &
  VariantProps<typeof sheetVariants> & {
    showCloseButton?: boolean
    closeLabel?: string
  }

/** Panel con fondo oscurecido; `data-side` permite ajustar por lado desde afuera. */
export const SheetContent = ({
  className,
  children,
  side = 'right',
  showCloseButton = true,
  closeLabel = 'Cerrar',
  ...props
}: SheetContentProps) => (
  <SheetPrimitive.Portal data-slot="sheet-portal">
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-backdrop-filter:backdrop-blur-xs"
    />
    <SheetPrimitive.Popup
      data-slot="sheet-content"
      data-side={side}
      className={cn(sheetVariants({ side }), className)}
      {...props}
    >
      {children}
      {showCloseButton ? (
        <SheetPrimitive.Close
          data-slot="sheet-close"
          aria-label={closeLabel}
          render={<Button variant="ghost" size="icon-sm" className="absolute top-3 right-3" />}
        >
          <XIcon aria-hidden="true" />
        </SheetPrimitive.Close>
      ) : null}
    </SheetPrimitive.Popup>
  </SheetPrimitive.Portal>
)

export const SheetHeader = ({ className, ...props }: ComponentProps<'div'>) => (
  <div data-slot="sheet-header" className={cn('flex flex-col gap-0.5 p-4', className)} {...props} />
)

/** Cuerpo con scroll propio entre el encabezado y el pie. */
export const SheetBody = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="sheet-body"
    className={cn('flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4', className)}
    {...props}
  />
)

export const SheetFooter = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="sheet-footer"
    className={cn('mt-auto flex flex-col gap-2 p-4', className)}
    {...props}
  />
)

export const SheetTitle = ({ className, ...props }: SheetPrimitive.Title.Props) => (
  <SheetPrimitive.Title
    data-slot="sheet-title"
    className={cn('font-heading text-base font-medium text-foreground', className)}
    {...props}
  />
)

export const SheetDescription = ({ className, ...props }: SheetPrimitive.Description.Props) => (
  <SheetPrimitive.Description
    data-slot="sheet-description"
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
)
