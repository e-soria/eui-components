// Equivale al `usePresence` de @zag-js/react/Ark (MIT, Chakra Systems), sobre nuestro `useMachine`.
import * as presence from "@zag-js/presence"
import { useMachine } from "./machine"
import { normalizeProps } from "./normalize-props"

/** Mantiene montado el contenido mientras dura su animación de salida; `ref` va al nodo animado. */
export function usePresence(props: presence.Props) {
  const service = useMachine(presence.machine, props)
  const api = presence.connect(service, normalizeProps)
  // La máquina se entera de `present` en un microtask: se monta ya en este render para que el contenido
  // exista cuando la máquina que abre (diálogo, menú…) lo busque. Al cerrar, `api.present` lo mantiene.
  return { present: !!props.present || api.present, ref: api.setNode }
}
