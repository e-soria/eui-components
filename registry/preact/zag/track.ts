// Portado de @zag-js/react@1.49.0 (MIT, Chakra Systems). Cambios: hooks de preact, sin flushSync, Portal de preact.
import { useEffect, useRef } from "preact/hooks"

export const useTrack = (deps: any[], effect: VoidFunction) => {
  const values = (deps ?? []).map((d) => (typeof d === "function" ? d() : d))
  // Seeded with initial values so changes made while inside a hidden <Activity> aren't missed
  const previous = useRef<any[]>(values)

  useEffect(() => {
    const prev = previous.current
    previous.current = values

    const changed = prev.length !== values.length || values.some((value, index) => !Object.is(value, prev[index]))
    if (changed) return effect()
  }, values)
}
