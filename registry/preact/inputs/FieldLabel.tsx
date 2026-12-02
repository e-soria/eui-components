import type { ComponentChildren } from 'preact'

import { cn } from '../utils/cn'

type FieldLabelProps = {
  /** Para nombrar un grupo con `aria-labelledby` cuando no hay un único control. */
  id?: string
  htmlFor?: string
  children: ComponentChildren
  required?: boolean
  hideRequiredHint?: boolean
  requiredHint?: string
  optionalHint?: string
  className?: string
  class?: string
}

/** Label de un campo con el sufijo `(obligatorio)` u `(opcional)`. */
export const FieldLabel = ({
  id,
  htmlFor,
  children,
  required,
  hideRequiredHint,
  requiredHint = '(obligatorio)',
  optionalHint = '(opcional)',
  className,
  class: classProp,
}: FieldLabelProps) => (
  <label
    id={id}
    htmlFor={htmlFor}
    data-slot="field-label"
    className={cn(
      'flex items-center gap-2 text-sm leading-none font-medium select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
      className,
      classProp,
    )}
  >
    {children}
    {hideRequiredHint ? null : (
      <>
        {' '}
        {required ? (
          <span className="text-destructive">{requiredHint}</span>
        ) : (
          <span className="text-muted-foreground">{optionalHint}</span>
        )}
      </>
    )}
  </label>
)
