import type { ComponentChildren, ComponentProps } from 'preact'

import { cn } from '../utils/cn'

type FieldsetProps = Omit<ComponentProps<'fieldset'>, 'children' | 'className'> & {
  className?: string
  class?: string
  legend: ComponentChildren
  legendClassName?: string
  children: ComponentChildren
}

/** Grupo de controles con un título que los nombra a todos (una matriz de checkboxes, un grupo de radios). */
export const Fieldset = ({
  legend,
  legendClassName,
  className,
  class: classProp,
  children,
  ...props
}: FieldsetProps) => (
  <fieldset
    data-slot="fieldset"
    className={cn('fieldset m-0 flex min-w-0 flex-col gap-3 border-0 p-0', className, classProp)}
    {...props}
  >
    <legend
      data-slot="fieldset-legend"
      className={cn(
        'flex items-center gap-2 text-sm leading-none font-medium select-none',
        legendClassName,
      )}
    >
      {legend}
    </legend>
    {children}
  </fieldset>
)
