import type { ComponentChildren, ComponentProps } from 'preact'

import { cn } from '../utils/cn'
import { FieldFooter } from './FieldFooter'
import { FieldLabel } from './FieldLabel'
import { Input } from './Input'
import { useStableId } from '../utils/useStableId'

type TextFieldProps = Omit<ComponentProps<typeof Input>, 'id' | 'required'> & {
  id?: string
  required?: boolean
  label: ComponentChildren
  error?: string
  hint?: ComponentChildren
  icon?: ComponentChildren
  hideRequiredHint?: boolean
}

/** Campo de texto con label, ícono opcional, pista y error enlazado. */
export const TextField = ({
  label,
  error,
  hint,
  icon,
  id,
  className,
  class: classProp,
  required,
  hideRequiredHint,
  'aria-describedby': describedByProp,
  ...inputProps
}: TextFieldProps) => {
  const generatedId = useStableId()
  const inputId = id ?? generatedId
  const footerId = `${inputId}-footer`
  const describedBy = [describedByProp, error || hint ? footerId : null].filter(Boolean).join(' ')

  return (
    <div data-slot="text-field" className="text-field flex flex-col gap-3">
      <FieldLabel htmlFor={inputId} required={required} hideRequiredHint={hideRequiredHint}>
        {label}
      </FieldLabel>
      <div className="relative">
        {icon ? (
          <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            {icon}
          </div>
        ) : null}
        <Input
          id={inputId}
          required={required}
          aria-invalid={!!error}
          aria-describedby={describedBy || undefined}
          className={cn(icon && 'pl-9', className, classProp)}
          {...inputProps}
        />
      </div>
      <FieldFooter id={footerId} error={error} hint={hint} />
    </div>
  )
}
