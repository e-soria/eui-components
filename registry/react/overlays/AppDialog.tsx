'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import type { LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

import { cn } from '../utils/cn'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './Dialog'

// El tono fija `--app-dialog-tone`, que pinta el círculo del ícono; `layout` lo leen las piezas por `data-layout`.
const appDialogVariants = cva(
  'app-dialog group/app-dialog flex max-h-[85dvh] flex-col gap-0 overflow-hidden rounded-2xl p-0 shadow-2xl',
  {
    variants: {
      layout: {
        centered: '',
        plain: 'rounded-xl',
      },
      size: {
        sm: 'sm:max-w-md',
        md: 'sm:max-w-lg',
        lg: 'sm:max-w-2xl',
        xl: 'sm:max-w-3xl',
      },
      tone: {
        primary: '[--app-dialog-tone:var(--brand)]',
        warning: '[--app-dialog-tone:var(--amber-color)]',
        destructive: '[--app-dialog-tone:var(--destructive)]',
        success: '[--app-dialog-tone:var(--green-color)]',
      },
    },
    defaultVariants: { layout: 'centered', size: 'sm', tone: 'primary' },
  },
)

export type AppDialogTone = NonNullable<VariantProps<typeof appDialogVariants>['tone']>

type AppDialogProps = {
  /** Controlado, salvo cuando se pasa `trigger`. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Elemento que abre el diálogo (un `Button`). */
  trigger?: ReactElement
  /** Ícono del círculo del encabezado; `plain` no lo pinta. */
  icon?: LucideIcon
  /** Reemplaza al círculo del ícono (ej. un avatar); `plain` no lo pinta. */
  media?: ReactNode
  title: ReactNode
  description?: ReactNode
  /** Detalle bajo el título y la descripción (ej. badges). */
  titleDetail?: ReactNode
  /** Botones: dentro de un `AppDialogFooter` en `centered`, sueltos en `plain`. */
  footer: ReactNode
  /** Mientras guarda: ignora Esc, el fondo y el botón atrás. */
  busy?: boolean
  initialFocus?: ComponentProps<typeof DialogContent>['initialFocus']
  className?: string
  /** Cuerpo alineado a la izquierda, con scroll propio. */
  children?: ReactNode
} & VariantProps<typeof appDialogVariants>

type DialogOpenChangeHandler = NonNullable<ComponentProps<typeof Dialog>['onOpenChange']>

/**
 * Diálogo armado: encabezado, cuerpo con scroll y pie con los botones; se cierra sin ✕.
 * `centered` centra el encabezado con el ícono del tono; `plain` lo alinea a la izquierda sin ícono,
 * separa las tres partes con líneas finas y deja los botones a la derecha.
 */
export const AppDialog = ({
  open,
  onOpenChange,
  trigger,
  icon: Icon,
  media,
  layout = 'centered',
  tone,
  title,
  description,
  titleDetail,
  size,
  footer,
  busy = false,
  initialFocus,
  className,
  children,
}: AppDialogProps) => {
  // Cancela el cierre (no solo lo ignora) para que también valga sin `open` controlado.
  const handleOpenChange: DialogOpenChangeHandler = (nextOpen, eventDetails) => {
    if (!nextOpen && busy) {
      eventDetails.cancel()
      return
    }
    onOpenChange?.(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger ? <DialogTrigger render={trigger} /> : null}
      <DialogContent
        initialFocus={initialFocus}
        data-layout={layout}
        className={cn(appDialogVariants({ layout, size, tone }), className)}
      >
        <div className="app-dialog-header flex shrink-0 flex-col items-center gap-4 px-6 pt-6 pb-4 text-center group-data-[layout=plain]/app-dialog:items-start group-data-[layout=plain]/app-dialog:border-b group-data-[layout=plain]/app-dialog:border-border group-data-[layout=plain]/app-dialog:py-5 group-data-[layout=plain]/app-dialog:text-left">
          {layout === 'plain'
            ? null
            : (media ??
              (Icon ? (
                <span
                  aria-hidden="true"
                  className="app-dialog-icon grid size-12 place-items-center rounded-full bg-(--app-dialog-tone)/12 text-(--app-dialog-tone)"
                >
                  <Icon className="size-6" strokeWidth={2.5} />
                </span>
              ) : null))}
          <div className="app-dialog-texts flex flex-col items-center gap-2 group-data-[layout=plain]/app-dialog:items-start group-data-[layout=plain]/app-dialog:gap-1">
            <DialogTitle className="app-dialog-title font-heading text-lg leading-snug font-bold tracking-tight text-balance">
              {title}
            </DialogTitle>
            {description ? (
              <DialogDescription className="app-dialog-description text-sm leading-relaxed text-pretty text-muted-foreground">
                {description}
              </DialogDescription>
            ) : null}
            {titleDetail ? (
              <div className="app-dialog-title-detail flex justify-center group-data-[layout=plain]/app-dialog:justify-start">
                {titleDetail}
              </div>
            ) : null}
          </div>
        </div>

        {children ? (
          <div className="app-dialog-body flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pb-4 group-data-[layout=plain]/app-dialog:gap-5 group-data-[layout=plain]/app-dialog:py-5">
            {children}
          </div>
        ) : null}

        <div className="app-dialog-footer shrink-0 px-6 pt-2 pb-6 group-data-[layout=plain]/app-dialog:flex group-data-[layout=plain]/app-dialog:flex-wrap group-data-[layout=plain]/app-dialog:justify-end group-data-[layout=plain]/app-dialog:gap-2 group-data-[layout=plain]/app-dialog:border-t group-data-[layout=plain]/app-dialog:border-border group-data-[layout=plain]/app-dialog:py-4">
          {footer}
        </div>
      </DialogContent>
    </Dialog>
  )
}
