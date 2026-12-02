'use client'

import { useSyncExternalStore } from 'react'

// Por debajo de `md` (768 px) el sidebar pasa a ser una hoja.
const MOBILE_QUERY = '(max-width: 767px)'

const subscribe = (onChange: () => void): (() => void) => {
  const mediaQuery = window.matchMedia(MOBILE_QUERY)
  mediaQuery.addEventListener('change', onChange)
  return () => mediaQuery.removeEventListener('change', onChange)
}

const isMobileNow = (): boolean => window.matchMedia(MOBILE_QUERY).matches

// En el servidor no hay pantalla: se pinta la versión de escritorio, que por debajo de `md` está oculta.
const isMobileOnServer = (): boolean => false

/** Si la pantalla está por debajo de `md`; se actualiza al cambiar de tamaño. */
export const useIsMobile = (): boolean =>
  useSyncExternalStore(subscribe, isMobileNow, isMobileOnServer)
