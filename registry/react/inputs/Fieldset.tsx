'use client'

import { Fieldset as FieldsetPrimitive } from '@base-ui/react/fieldset'
import type { ReactNode } from 'react'

import { cn } from '../utils/cn'

type FieldsetProps = Omit<FieldsetPrimitive.Root.Props, 'children'> & {
  legend: ReactNode
  legendClassName?: string
  children: ReactNode
}

/** Grupo de controles con un título que los nombra a todos (una matriz de checkboxes, un grupo de radios). */
export const Fieldset = ({
  legend,
  legendClassName,
  className,
  children,
  ...props
}: FieldsetProps) => (
  <FieldsetPrimitive.Root
    data-slot="fieldset"
    className={cn('fieldset m-0 flex min-w-0 flex-col gap-3 border-0 p-0', className)}
    {...props}
  >
    <FieldsetPrimitive.Legend
      data-slot="fieldset-legend"
      className={cn(
        'flex items-center gap-2 text-sm leading-none font-medium select-none',
        legendClassName,
      )}
    >
      {legend}
    </FieldsetPrimitive.Legend>
    {children}
  </FieldsetPrimitive.Root>
)
