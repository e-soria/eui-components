import { useEffect, useState } from 'preact/hooks'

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
export const useIsMobile = (): boolean => {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window === 'undefined' ? isMobileOnServer() : isMobileNow(),
  )
  useEffect(() => {
    const update = () => setIsMobile(isMobileNow())
    // Por si cambió entre el render y el efecto.
    update()
    return subscribe(update)
  }, [])
  return isMobile
}
