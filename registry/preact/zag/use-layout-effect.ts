// Portado de @zag-js/react@1.49.0 (MIT, Chakra Systems). Cambios: hooks de preact, sin flushSync, Portal de preact.
import { useEffect, useLayoutEffect } from "preact/hooks"

export const useSafeLayoutEffect = typeof globalThis.document !== "undefined" ? useLayoutEffect : useEffect
