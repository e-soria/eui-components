// Portado de @zag-js/react@1.49.0 (MIT, Chakra Systems). Cambios: hooks de preact, sin flushSync, Portal de preact.
import { createNormalizer } from "@zag-js/types"
import { callAll } from "@zag-js/utils"
import type { CSSProperties, HTMLAttributes, JSX } from "preact"

// Distributivo: las props de <input> en Preact son una unión discriminada por `type`.
type WithoutRef<T> = T extends unknown ? Omit<T, "ref"> : never

type ElementsWithoutRef = {
  [K in keyof JSX.IntrinsicElements]: WithoutRef<JSX.IntrinsicElements[K]>
}

export type PropTypes = ElementsWithoutRef & {
  element: WithoutRef<HTMLAttributes<HTMLElement>>
  style: CSSProperties
}

// Zag genera props con nombres de React; Preact usa los eventos nativos.
const KEY_MAP: Record<string, string> = { onDoubleClick: "onDblClick" }
const isTextual = (props: Record<string, any>) => props.type !== "checkbox" && props.type !== "radio"

export const normalizeProps = createNormalizer<PropTypes>((props: Record<string, any>) => {
  const result: Record<string, any> = {}
  for (const key in props) {
    if (key === "onChange" && isTextual(props)) result.onInput = callAll(result.onInput, props[key])
    else if (key === "onInput") result.onInput = callAll(props[key], result.onInput)
    else result[KEY_MAP[key] ?? key] = props[key]
  }
  return result
})
