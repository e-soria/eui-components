import { cva, type VariantProps } from 'class-variance-authority'
import { AlertCircle, AlertTriangle, CheckCircle2, Info, type LucideIcon } from 'lucide-preact'

import { cn } from '../utils/cn'

const alertVariants = cva('alert flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm', {
  variants: {
    variant: {
      success: 'border-green-color/20 bg-green-color/10 text-green-color',
      error: 'border-red-color/20 bg-red-color/10 text-red-color',
      warning: 'border-orange-color/20 bg-orange-color/10 text-orange-color',
      info: 'border-blue-color/20 bg-blue-color/10 text-blue-color',
    },
  },
  defaultVariants: {
    variant: 'info',
  },
})

type AlertProps = {
  variant?: NonNullable<VariantProps<typeof alertVariants>['variant']>
  title: string
  /** Siempre texto, en un `<p>`. */
  description?: string
  /** Reemplaza el ícono de la variante. */
  icon?: LucideIcon
  className?: string
  class?: string
}

/** Alerta en línea que comunica un error, un éxito o un aviso. */
export const Alert = ({ variant = 'info', title, description, icon, className, class: classProp }: AlertProps) => {
  const Icon =
    icon ??
    { success: CheckCircle2, error: AlertCircle, warning: AlertTriangle, info: Info }[variant]
  // Un error interrumpe al lector de pantalla, un éxito se anuncia sin interrumpir y el resto se lee en su lugar.
  const role = variant === 'error' ? 'alert' : variant === 'success' ? 'status' : undefined

  return (
    <div data-slot="alert" role={role} className={cn(alertVariants({ variant }), className, classProp)}>
      <span
        aria-hidden="true"
        className="alert__icon-tile grid size-8 shrink-0 place-items-center rounded-lg bg-current/15"
      >
        <Icon className="size-4" />
      </span>
      <div className="alert__body flex min-w-0 flex-col gap-0.5">
        <p className="alert__title text-sm font-bold leading-snug">{title}</p>
        {description ? (
          <p className="alert__description text-xs leading-relaxed text-foreground">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  )
}
