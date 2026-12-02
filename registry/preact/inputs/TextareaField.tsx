import type { ComponentChildren, ComponentProps } from 'preact'

import { FieldFooter } from './FieldFooter'
import { FieldLabel } from './FieldLabel'
import { Textarea } from './Textarea'
import { useStableId } from '../utils/useStableId'

type TextareaFieldProps = Omit<ComponentProps<typeof Textarea>, 'id' | 'required'> & {
  id?: string
  required?: boolean
  label: ComponentChildren
  error?: string
  hint?: ComponentChildren
  hideRequiredHint?: boolean
}

/** Texto largo (notas, observaciones) con label, pista y error enlazado. */
export const TextareaField = ({
  label,
  error,
  hint,
  id,
  required,
  hideRequiredHint,
  'aria-describedby': describedByProp,
  ...textareaProps
}: TextareaFieldProps) => {
  const generatedId = useStableId()
  const textareaId = id ?? generatedId
  const footerId = `${textareaId}-footer`
  const describedBy = [describedByProp, error || hint ? footerId : null].filter(Boolean).join(' ')

  return (
    <div data-slot="textarea-field" className="textarea-field flex flex-col gap-3">
      <FieldLabel htmlFor={textareaId} required={required} hideRequiredHint={hideRequiredHint}>
        {label}
      </FieldLabel>
      <Textarea
        id={textareaId}
        required={required}
        aria-invalid={!!error}
        aria-describedby={describedBy || undefined}
        {...textareaProps}
      />
      <FieldFooter id={footerId} error={error} hint={hint} />
    </div>
  )
}
