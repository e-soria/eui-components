// Portado de @zag-js/react@1.49.0 (MIT, Chakra Systems). Cambios: hooks de preact, sin flushSync, Portal de preact.
import { useRef } from "preact/hooks"
import { useConst } from "./stable"

export function useRefs<T>(refs: T) {
  const ref = useRef(refs)

  return useConst(() => ({
    get<K extends keyof T>(key: K): T[K] {
      return ref.current[key]
    },
    set<K extends keyof T>(key: K, value: T[K]) {
      ref.current[key] = value
    },
  }))
}
