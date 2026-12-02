import type { ComponentChildren } from 'preact'

import { cn } from '../utils/cn'
import { FieldFooter } from './FieldFooter'
import { FieldLabel } from './FieldLabel'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './Select'
import { useStableId } from '../utils/useStableId'

type SelectFieldOption<TValue extends string> = {
  value: TValue
  label: string
}

type SelectFieldProps<TValue extends string> = {
  label: ComponentChildren
  options: ReadonlyArray<SelectFieldOption<TValue>>
  /** `""` o `null` = ninguno (se ve `placeholder`). */
  value: TValue | '' | null
  onChange: (value: TValue) => void
  placeholder?: string
  /** Texto del valor actual cuando ya no está entre las opciones, para seguir mostrándolo con su error. */
  valueLabel?: string
  required?: boolean
  hideRequiredHint?: boolean
  hint?: ComponentChildren
  error?: string
  id?: string
  className?: string

  class?: string
  triggerClassName?: string
}

/** Desplegable con label, pista y error enlazado. */
export const SelectField = <TValue extends string>({
  label,
  options,
  value,
  onChange,
  placeholder,
  valueLabel,
  required,
  hideRequiredHint,
  hint,
  error,
  id,
  className,
  class: classProp,
  triggerClassName,
}: SelectFieldProps<TValue>) => {
  const generatedId = useStableId()
  const triggerId = id ?? generatedId
  const footerId = `${triggerId}-footer`
  const selectedLabel = options.find((option) => option.value === value)?.label ?? valueLabel

  return (
    <div data-slot="select-field" className={cn('select-field flex flex-col gap-3', className, classProp)}>
      <FieldLabel htmlFor={triggerId} required={required} hideRequiredHint={hideRequiredHint}>
        {label}
      </FieldLabel>
      {/* `items`: la colección no depende de recorrer los hijos. */}
      <Select
        items={options}
        value={value || null}
        onValueChange={(nextValue) => {
          const nextOption = options.find((option) => option.value === nextValue)
          if (nextOption) onChange(nextOption.value)
        }}
      >
        <SelectTrigger
          id={triggerId}
          aria-invalid={!!error}
          aria-describedby={error || hint ? footerId : undefined}
          className={cn('w-full', triggerClassName)}
        >
          <SelectValue placeholder={placeholder}>
            {() => (value ? selectedLabel : placeholder)}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldFooter id={footerId} error={error} hint={hint} />
    </div>
  )
}
