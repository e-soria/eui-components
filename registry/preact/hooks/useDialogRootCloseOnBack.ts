import { useRef, useState } from 'preact/hooks'

import { useCloseOnBack } from './useCloseOnBack'

/** Detalles del cambio de apertura; Zag no da la razón, así que llega vacío. */
export type DialogOpenChangeDetails = { reason?: string }

/** Lo que exponía `actionsRef` en base-ui y aquí se mantiene: cerrar el diálogo. */
export type DialogRootActions = { close: () => void }

type BackClosableRootProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: DialogOpenChangeDetails) => void
  actionsRef?: { current: DialogRootActions | null }
}

/**
 * `useCloseOnBack` para la raíz de un Dialog, controlado o no.
 * A diferencia de base-ui, Zag no tiene `actionsRef`: la raíz pasa `close` y el hook cierra con él.
 * Si llega `actionsRef`, se rellena con `{ close }` para mantener la API pública del Dialog.
 */
export const useDialogRootCloseOnBack = (
  { open, defaultOpen, onOpenChange, actionsRef }: BackClosableRootProps,
  close: () => void,
): BackClosableRootProps => {
  const internalActionsRef = useRef<DialogRootActions | null>(null)
  const resolvedActionsRef = actionsRef ?? internalActionsRef
  resolvedActionsRef.current = { close }
  const [observedOpen, setObservedOpen] = useState(defaultOpen ?? false)

  const handleOpenChange: NonNullable<BackClosableRootProps['onOpenChange']> = (
    nextOpen,
    eventDetails,
  ) => {
    setObservedOpen(nextOpen)
    onOpenChange?.(nextOpen, eventDetails)
  }

  useCloseOnBack(open ?? observedOpen, () => resolvedActionsRef.current?.close())

  return {
    open,
    defaultOpen,
    onOpenChange: handleOpenChange,
    actionsRef: resolvedActionsRef,
  }
}
