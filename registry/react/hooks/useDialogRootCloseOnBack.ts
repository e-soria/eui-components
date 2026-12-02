'use client'

import { useRef, useState } from 'react'

import type { Dialog as DialogPrimitive } from '@base-ui/react/dialog'

import { useCloseOnBack } from './useCloseOnBack'

type DialogRootProps = DialogPrimitive.Root.Props

type BackClosableRootProps = Pick<
  DialogRootProps,
  'open' | 'defaultOpen' | 'onOpenChange' | 'actionsRef'
>

/** `useCloseOnBack` para la raíz de un Dialog de base-ui, controlado o no; cierra con `actionsRef.close()`. */
export const useDialogRootCloseOnBack = ({
  open,
  defaultOpen,
  onOpenChange,
  actionsRef,
}: BackClosableRootProps): BackClosableRootProps => {
  const internalActionsRef = useRef<DialogPrimitive.Root.Actions | null>(null)
  const resolvedActionsRef = actionsRef ?? internalActionsRef
  const [observedOpen, setObservedOpen] = useState(defaultOpen ?? false)

  const handleOpenChange: NonNullable<DialogRootProps['onOpenChange']> = (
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
