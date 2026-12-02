import type { ComponentProps } from 'preact'

import { cn } from '../utils/cn'

type SeparatorProps = Omit<ComponentProps<'div'>, 'className'> & {
  className?: string
  class?: string
  orientation?: 'horizontal' | 'vertical'
}

/** Línea divisoria de 1 px que se desvanece hacia los bordes. */
export const Separator = ({
  className,
  class: classProp,
  orientation = 'horizontal',
  ...props
}: SeparatorProps) => (
  // Lo que pinta el Separator de base-ui: `role="separator"` con su orientación en ARIA y `data-*`.
  <div
    role="separator"
    aria-orientation={orientation}
    data-orientation={orientation}
    data-slot="separator"
    className={cn(
      'h-px w-full shrink-0 bg-gradient-to-r from-transparent via-border to-transparent',
      className,
      classProp,
    )}
    {...props}
  />
)
