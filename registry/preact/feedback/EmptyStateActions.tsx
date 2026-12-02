import type { ComponentProps } from 'preact'

import { cn } from '../utils/cn'

/** Acciones de un estado vacío: apiladas a lo ancho en mobile y en fila centrada desde `sm`. */
export const EmptyStateActions = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="empty-state-actions"
    className={cn(
      'flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center',
      className,
      classProp,
    )}
    {...props}
  />
)
