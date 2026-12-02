import { AlertCircle } from 'lucide-preact'

type FormErrorAlertProps = {
  message: string | null
}

/** Error de un campo o de un formulario entero; sin mensaje no pinta nada. */
export const FormErrorAlert = ({ message }: FormErrorAlertProps) => {
  if (!message) return null
  return (
    // `role="alert"`: el error aparece por lo que la persona acaba de hacer y se anuncia al momento.
    <div
      role="alert"
      data-slot="form-error-alert"
      className="form-error-alert flex items-center gap-2 rounded-[6px] border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
    >
      <AlertCircle className="size-4 shrink-0" aria-hidden />
      <p>{message}</p>
    </div>
  )
}
