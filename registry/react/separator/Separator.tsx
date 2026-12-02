'use client'

import { Separator as SeparatorPrimitive } from '@base-ui/react/separator'

import { cn } from '../utils/cn'

/** Línea divisoria de 1 px que se desvanece hacia los bordes. */
export const Separator = ({
  className,
  orientation = 'horizontal',
  ...props
}: SeparatorPrimitive.Props) => (
  <SeparatorPrimitive
    data-slot="separator"
    orientation={orientation}
    className={cn(
      'h-px w-full shrink-0 bg-gradient-to-r from-transparent via-border to-transparent',
      className,
    )}
    {...props}
  />
)
