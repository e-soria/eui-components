import { createContext, h } from 'preact'
import type { ComponentChildren } from 'preact'
import { useContext, useId } from 'preact/hooks'

const IdPrefixContext = createContext('')

/**
 * En una página con varias raíces de Preact (islas de Astro), envolver cada raíz con un prefijo distinto:
 * `<IdPrefix value="filtros-">`. Con una sola raíz no hace falta.
 */
export function IdPrefix({ value, children }: { value: string; children?: ComponentChildren }) {
  return h(IdPrefixContext.Provider, { value }, children)
}

/** `useId` con el prefijo de la raíz: estable entre servidor y cliente y único entre islas con `IdPrefix`. */
export function useStableId(): string {
  return `${useContext(IdPrefixContext)}${useId()}`
}

export { IdPrefixContext }
