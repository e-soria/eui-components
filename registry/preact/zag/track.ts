// Portado de @zag-js/react@1.49.0 (MIT, Chakra Systems). Cambios: hooks de preact, sin flushSync, Portal de preact.
import { useRef } from "preact/hooks"
import { useSafeLayoutEffect } from "./use-layout-effect"

export const useTrack = (deps: any[], effect: VoidFunction) => {
  const values = (deps ?? []).map((d) => (typeof d === "function" ? d() : d))
  // Seeded with initial values so changes made while inside a hidden <Activity> aren't missed
  const previous = useRef<any[]>(values)

  // Efecto de layout, no useEffect: Preact corre useEffect tras el siguiente frame (React, tras un evento,
  // antes de pintar). Las máquinas reaccionan aquí a sus props y sus efectos usan raf: llegar un frame tarde
  // hace que, por ejemplo, un diálogo controlado busque su contenido antes de que exista.
  useSafeLayoutEffect(() => {
    const prev = previous.current
    previous.current = values

    const changed = prev.length !== values.length || values.some((value, index) => !Object.is(value, prev[index]))
    if (changed) return effect()
  }, values)
}
