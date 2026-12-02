// Portado de @zag-js/react@1.49.0 (MIT, Chakra Systems). Cambios: hooks de preact, sin flushSync, Portal de preact.
import { createPortal, type ComponentChildren, type JSX, type RefObject } from "preact"
import { useState } from "preact/hooks"
import { useSafeLayoutEffect } from "./use-layout-effect"

export interface PortalProps {
  disabled?: boolean | undefined
  container?: RefObject<HTMLElement> | undefined
  getRootNode?: (() => ShadowRoot | Document | Node) | undefined
}

export const Portal = (props: PortalProps & { children?: ComponentChildren }): JSX.Element | null => {
  const { children, container, disabled, getRootNode } = props

  // En SSR no se pinta nada: los popups no salen en el HTML del servidor. Se espera al montaje
  // (los efectos no corren en el servidor), así también vale con window definido e hidrata igual.
  // Efecto de layout: el contenido existe antes del microtask en que arranca la máquina (defaultOpen).
  const [mounted, setMounted] = useState(false)
  useSafeLayoutEffect(() => setMounted(true), [])
  if (disabled) return <>{children}</>
  if (!mounted) return null

  const doc = getRootNode?.().ownerDocument ?? document
  const mountNode = container?.current ?? doc.body

  return <>{createPortal(<>{children}</>, mountNode)}</>
}
