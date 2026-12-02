import type { ComponentChildren } from 'preact'

import { FormErrorAlert } from '../feedback/FormErrorAlert'

type FieldFooterProps = {
  /** Para enlazarlo desde el control con `aria-describedby`. */
  id?: string
  error?: string
  hint?: ComponentChildren
}

/** Pie de un campo: el error si existe y, si no, la pista. */
export const FieldFooter = ({ id, error, hint }: FieldFooterProps) => {
  if (error) {
    const errorAlert = <FormErrorAlert message={error} />
    return id ? (
      <div id={id} data-slot="field-footer">
        {errorAlert}
      </div>
    ) : (
      errorAlert
    )
  }
  if (hint) {
    return (
      <p id={id} data-slot="field-footer" className="text-sm text-muted-foreground">
        {hint}
      </p>
    )
  }
  return null
}
