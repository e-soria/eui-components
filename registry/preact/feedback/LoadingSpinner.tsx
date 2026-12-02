import { Loader2 } from 'lucide-preact'

import { cn } from '../utils/cn'

type LoadingSpinnerProps = {
  /** Reemplaza el `flex-1` por defecto (ej. `py-10` dentro de una hoja). */
  className?: string
  class?: string
  /** Nombre que anuncia el lector de pantalla. */
  label?: string
}

/** Indicador de carga centrado en el espacio disponible. */
export const LoadingSpinner = ({ className, class: classProp, label = 'Cargando' }: LoadingSpinnerProps) => (
  <div
    data-slot="loading-spinner"
    role="status"
    aria-label={label}
    className={cn('loading-spinner flex items-center justify-center', className == null && classProp == null ? 'flex-1' : cn(className, classProp))}
  >
    <Loader2 aria-hidden="true" className="size-6 animate-spin text-muted-foreground" />
  </div>
)
