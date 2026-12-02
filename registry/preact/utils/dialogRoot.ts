import { createContext, type ComponentChildren, type ComponentProps, type VNode } from 'preact'
import { useContext, useRef, useState } from 'preact/hooks'

import * as dialog from '@zag-js/dialog'

import {
  useDialogRootCloseOnBack,
  type DialogOpenChangeDetails,
  type DialogRootActions,
} from '../hooks/useDialogRootCloseOnBack'
import { mergeProps, normalizeProps, useMachine, type PropTypes } from '../zag'
import { useSafeLayoutEffect } from '../zag/use-layout-effect'
import { useRender } from './useRender'
import { useStableId } from './useStableId'

// Lo común a Dialog y Sheet (las dos son un `dialog` de Zag): raíz, contexto, trigger y props de las partes.

export type DialogContextValue = {
  api: dialog.Api<PropTypes>
  /** Partes pintadas: el contenido solo apunta con aria-* a las que existen. */
  parts: { title: boolean; description: boolean }
  register: (part: 'title' | 'description') => () => void
  /** El contenido deja aquí su `initialFocus`; la máquina lo lee al abrir. */
  initialFocusRef: { current: InitialFocus | undefined }
}

/**
 * `initialFocus` de base-ui en el contenido: un ref o una función que da el elemento. En Zag es una prop de
 * la máquina (`initialFocusEl`), así que el contenido lo registra en el contexto.
 * `false` (base-ui: no enfocar un campo): el foco va al propio panel, que el modal necesita para atrapar el foco.
 */
export type InitialFocus =
  | boolean
  | { current: HTMLElement | null }
  | (() => HTMLElement | null | undefined)

const resolveInitialFocus = (initialFocus: InitialFocus | undefined, content: () => HTMLElement | null) => {
  if (initialFocus === undefined || initialFocus === true) return null
  if (initialFocus === false) return content()
  if (typeof initialFocus === 'function') return initialFocus() ?? null
  return initialFocus.current
}

export const DialogContext = createContext<DialogContextValue | null>(null)

export const useDialogContext = (part: string): DialogContextValue => {
  const context = useContext(DialogContext)
  if (!context) throw new Error(`${part} va dentro de un Dialog`)
  return context
}

/** Raíz compartida por Dialog y Sheet: máquina de Zag, «atrás cierra» y registro de partes. */
export const useDialogRoot = ({
  open,
  defaultOpen,
  onOpenChange,
  actionsRef,
  ...machineProps
}: DialogProps): DialogContextValue => {
  const apiRef = useRef<dialog.Api<PropTypes> | null>(null)
  const backClosableProps = useDialogRootCloseOnBack({ open, defaultOpen, onOpenChange, actionsRef }, () =>
    apiRef.current?.setOpen(false),
  )
  const initialFocusRef = useRef<InitialFocus | undefined>(undefined)
  const service = useMachine(dialog.machine, {
    id: useStableId(),
    ...machineProps,
    initialFocusEl: () => {
      const byId = (props: unknown) => document.getElementById((props as { id: string }).id)
      const current = apiRef.current
      if (!current) return null
      // Sin `initialFocus`, lo de Zag: el alertdialog enfoca su botón de cierre; si no, el primer enfocable.
      if (initialFocusRef.current === undefined && machineProps.role === 'alertdialog') {
        return byId(current.getCloseTriggerProps())
      }
      return resolveInitialFocus(initialFocusRef.current, () => byId(current.getContentProps()))
    },
    open,
    defaultOpen,
    onOpenChange: ({ open: next }) => backClosableProps.onOpenChange?.(next, {}),
  })
  const api = dialog.connect(service, normalizeProps)
  apiRef.current = api

  const [parts, setParts] = useState({ title: false, description: false })
  const register = (part: 'title' | 'description') => {
    setParts((current) => ({ ...current, [part]: true }))
    return () => setParts((current) => ({ ...current, [part]: false }))
  }
  return { api, parts, register, initialFocusRef }
}

/** El contenido registra su `initialFocus` en cada render. */
export const useInitialFocus = (context: DialogContextValue, initialFocus: InitialFocus | undefined) => {
  context.initialFocusRef.current = initialFocus
}

/** Registra una parte (título o descripción) mientras está montada. */
export const useDialogPart = (context: DialogContextValue, part: 'title' | 'description') => {
  useSafeLayoutEffect(() => context.register(part), [])
}

export type DialogProps = {
  open?: boolean
  defaultOpen?: boolean
  /**
   * Misma firma que base-ui. Zag no da la razón del cambio, así que `details` llega como `{}`.
   */
  onOpenChange?: (open: boolean, details: DialogOpenChangeDetails) => void
  /** base-ui: `actionsRef.current.close()` cierra el diálogo; aquí se mantiene con `{ close }`. */
  actionsRef?: { current: DialogRootActions | null }
  /** Si es modal (atrapa el foco y bloquea el fondo); por defecto sí, como base-ui. */
  modal?: boolean
  role?: 'dialog' | 'alertdialog'
  children?: ComponentChildren
}

export type TriggerProps = ComponentProps<'button'> & {
  /** Como en base-ui: elemento o función que sustituye al `<button>`. */
  render?: VNode<any> | ((props: Record<string, any>, state: Record<string, any>) => VNode<any>)
}

/** Botón que abre el diálogo; Dialog y Sheet cambian solo el `data-slot`. */
export const DialogTriggerPart = ({ render, dataSlot, ...props }: TriggerProps & { dataSlot: string }) => {
  const { api } = useDialogContext(dataSlot)
  return useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps<Record<string, any>>(api.getTriggerProps(), props, {
      'data-slot': dataSlot,
      // Estado de base-ui que pueden leer las clases.
      'data-popup-open': api.open ? '' : undefined,
    }),
  })
}

/**
 * Props de Zag para el fondo y el contenido mientras dura la salida: sin `hidden` (se ocultarían antes de
 * animar) y con los `data-open`/`data-closed` de base-ui.
 */
export const presenceProps = (props: Record<string, any>, isOpen: boolean) => {
  const { hidden: _hidden, ...rest } = props
  return { ...rest, 'data-open': isOpen ? '' : undefined, 'data-closed': isOpen ? undefined : '' }
}

/** aria-labelledby/aria-describedby solo hacia las partes que existen. */
export const contentAriaProps = ({ api, parts }: DialogContextValue) => {
  const {
    'aria-labelledby': labelledby,
    'aria-describedby': describedby,
    ...contentProps
  } = api.getContentProps() as Record<string, any>
  return {
    ...presenceProps(contentProps, api.open),
    'aria-labelledby': parts.title ? (labelledby ?? (api.getTitleProps() as Record<string, any>).id) : undefined,
    'aria-describedby': parts.description
      ? (describedby ?? (api.getDescriptionProps() as Record<string, any>).id)
      : undefined,
  }
}

