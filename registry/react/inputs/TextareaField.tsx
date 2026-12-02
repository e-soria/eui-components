'use client'

import { type ComponentProps, type ReactNode, useId } from 'react'

import { FieldFooter } from './FieldFooter'
import { FieldLabel } from './FieldLabel'
import { Textarea } from './Textarea'

type TextareaFieldProps = ComponentProps<typeof Textarea> & {
  label: ReactNode
  error?: string
  hint?: ReactNode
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
  const generatedId = useId()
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
