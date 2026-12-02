import type { ComponentChildren } from 'preact'

import { cn } from '../utils/cn'
import { Checkbox } from './Checkbox'
import { useStableId } from '../utils/useStableId'

type CheckboxFieldProps = {
  id?: string
  label: ComponentChildren
  description?: ComponentChildren
  error?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  /** `row`: en línea, sin fondo. `card`: fila con borde, toda clickeable y resaltada al marcarla. */
  variant?: 'row' | 'card'
  className?: string

  class?: string
  /** Clases del `<label>` clickeable. */
  controlClassName?: string
}

/** Checkbox con label clickeable, descripción opcional y error enlazado. */
export const CheckboxField = ({
  id,
  label,
  description,
  error,
  checked,
  onCheckedChange,
  disabled,
  variant = 'row',
  className,
  class: classProp,
  controlClassName,
}: CheckboxFieldProps) => {
  const generatedId = useStableId()
  const fieldId = id ?? generatedId
  const errorId = `${fieldId}-error`

  return (
    <div
      data-slot="checkbox-field"
      className={cn('checkbox-field flex flex-col gap-1.5', className, classProp)}
    >
      <label
        htmlFor={fieldId}
        data-variant={variant}
        className={cn(
          'checkbox-field__control flex cursor-pointer items-center gap-3 text-sm transition-colors has-data-disabled:cursor-not-allowed has-data-disabled:opacity-60 data-[variant=card]:rounded-lg data-[variant=card]:border data-[variant=card]:bg-card data-[variant=card]:px-3 data-[variant=card]:py-2.5 data-[variant=card]:not-has-data-checked:hover:bg-highlight/40 data-[variant=card]:has-data-checked:border-brand/60 data-[variant=card]:has-data-checked:bg-brand/5',
          controlClassName,
        )}
      >
        <Checkbox
          id={fieldId}
          checked={checked}
          onCheckedChange={(next) => onCheckedChange(next === true)}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
        />
        <span className="checkbox-field__text flex flex-col gap-0.5">
          <span className="font-medium text-foreground/90">{label}</span>
          {description ? (
            <span className="text-sm text-muted-foreground">{description}</span>
          ) : null}
        </span>
      </label>
      {error ? (
        <p id={errorId} className="checkbox-field__error text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
