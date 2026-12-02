import type { ComponentChildren, ComponentProps } from 'preact'
import { useState } from 'preact/hooks'

import { Eye, EyeOff } from 'lucide-preact'

import { Button } from '../buttons/Button'
import { cn } from '../utils/cn'
import { FieldFooter } from './FieldFooter'
import { FieldLabel } from './FieldLabel'
import { Input } from './Input'
import { useStableId } from '../utils/useStableId'

type PasswordFieldProps = Omit<ComponentProps<typeof Input>, 'type' | 'id' | 'required'> & {
  id?: string
  required?: boolean
  label: ComponentChildren
  error?: string
  hint?: ComponentChildren
  icon?: ComponentChildren
  hideRequiredHint?: boolean
  toggleLabel?: string
}

/** Campo de contraseña con botón para mostrarla (nombre fijo + `aria-pressed`). */
export const PasswordField = ({
  label,
  error,
  hint,
  icon,
  id,
  className,
  class: classProp,
  required,
  hideRequiredHint,
  toggleLabel = 'Mostrar contraseña',
  'aria-describedby': describedByProp,
  ...inputProps
}: PasswordFieldProps) => {
  const [isVisible, setIsVisible] = useState(false)
  const generatedId = useStableId()
  const inputId = id ?? generatedId
  const footerId = `${inputId}-footer`
  const describedBy = [describedByProp, error || hint ? footerId : null].filter(Boolean).join(' ')

  return (
    <div data-slot="password-field" className="password-field flex flex-col gap-3">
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
          type={isVisible ? 'text' : 'password'}
          required={required}
          aria-invalid={!!error}
          aria-describedby={describedBy || undefined}
          className={cn('pr-11', icon && 'pl-9', className, classProp)}
          {...inputProps}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={toggleLabel}
          aria-pressed={isVisible}
          onClick={() => setIsVisible((previous) => !previous)}
          className="absolute inset-y-0 right-1.5 my-auto text-muted-foreground hover:text-foreground [&_svg:not([class*='size-'])]:size-4"
        >
          {isVisible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </Button>
      </div>
      <FieldFooter id={footerId} error={error} hint={hint} />
    </div>
  )
}
