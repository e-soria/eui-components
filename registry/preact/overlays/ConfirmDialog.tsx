import type { ComponentChildren } from 'preact'
import { useState } from 'preact/hooks'

import { AlertTriangle, CircleHelp, Loader2 } from 'lucide-preact'

import { Button } from '../buttons/Button'
import { TextField } from '../inputs/TextField'
import { AppDialog } from './AppDialog'
import { AppDialogFooter } from './AppDialogFooter'

/** Sin distinguir mayúsculas ni espacios en los extremos. */
const normalizeConfirmation = (text: string) => text.trim().toLowerCase()

type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  /** Recibe lo que se escribió en la confirmación, para que el servidor lo vuelva a comprobar. */
  onConfirm: (typedConfirmation: string) => Promise<void> | void
  /** `warning`: tiene consecuencias pero no borra nada; `destructive`: borra o no se puede deshacer. */
  variant?: 'default' | 'warning' | 'destructive'
  /** Contenido entre el encabezado y el pie (ej. lo que se borra o un selector). */
  children?: ComponentChildren
  /** Texto que hay que escribir para habilitar la confirmación (acciones graves). */
  confirmationText?: string
  /** Deshabilita la confirmación por una condición propia (ej. no se eligió a nadie). */
  confirmDisabled?: boolean
}

/** Confirmación sobre `AppDialog`; mientras confirma no se cierra y, si `onConfirm` falla, queda abierta para reintentar. */
export const ConfirmDialog = ({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onConfirm,
  variant = 'default',
  children,
  confirmationText,
  confirmDisabled = false,
}: ConfirmDialogProps) => {
  const [isLoading, setIsLoading] = useState(false)
  const [typedConfirmation, setTypedConfirmation] = useState('')

  // Se limpia al abrir durante el render, para que un cierre del padre no deje texto viejo.
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setTypedConfirmation('')
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setTypedConfirmation('')
    onOpenChange(nextOpen)
  }

  const isConfirmationMatched =
    confirmationText === undefined ||
    normalizeConfirmation(typedConfirmation) === normalizeConfirmation(confirmationText)
  const canConfirm = isConfirmationMatched && !confirmDisabled && !isLoading

  const handleConfirm = async () => {
    if (!canConfirm) return
    setIsLoading(true)
    try {
      await onConfirm(typedConfirmation)
      handleOpenChange(false)
    } catch {
      // Queda abierta para reintentar: el aviso del error lo da quien llama.
    } finally {
      setIsLoading(false)
    }
  }

  const hasBody = children !== undefined || confirmationText !== undefined

  return (
    <AppDialog
      open={open}
      onOpenChange={handleOpenChange}
      icon={variant === 'default' ? CircleHelp : AlertTriangle}
      tone={variant === 'default' ? 'primary' : variant}
      title={title}
      description={description}
      busy={isLoading}
      footer={
        <AppDialogFooter>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => handleOpenChange(false)}
            disabled={isLoading}
            className="h-auto min-h-12 font-semibold whitespace-normal"
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={
              variant === 'destructive'
                ? 'destructive-solid'
                : variant === 'warning'
                  ? 'amber'
                  : 'primary'
            }
            size="lg"
            onClick={handleConfirm}
            disabled={!canConfirm}
            className="h-auto min-h-12 font-semibold whitespace-normal"
          >
            {isLoading ? <Loader2 className="size-4 animate-spin" /> : null}
            {confirmLabel}
          </Button>
        </AppDialogFooter>
      }
    >
      {hasBody ? (
        <>
          {children}
          {confirmationText !== undefined ? (
            <TextField
              label={
                <>
                  Escribe{' '}
                  <span className="font-semibold text-amber-color">{`"${confirmationText}"`}</span>{' '}
                  para confirmar
                </>
              }
              hideRequiredHint
              autoComplete="off"
              autoCorrect="off"
              spellcheck={false}
              value={typedConfirmation}
              onInput={(event) => setTypedConfirmation(event.currentTarget.value)}
              disabled={isLoading}
            />
          ) : null}
        </>
      ) : null}
    </AppDialog>
  )
}
