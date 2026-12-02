import { useEffect, useRef, useState } from 'preact/hooks'

// `onBack` es `null` cuando el elemento ya se cerró: la entrada queda en el historial y el "atrás" la salta.
type HistoryEntry = { id: string; onBack: (() => void) | null }

let historyEntries: HistoryEntry[] = []
let isListening = false
// Cierre que espera a que termine un salto programático.
let pendingBackAfterJump: (() => void) | null = null

const findLastActiveIndex = (entries: ReadonlyArray<HistoryEntry>): number => {
  for (let entryIndex = entries.length - 1; entryIndex >= 0; entryIndex -= 1) {
    if (entries[entryIndex]?.onBack) return entryIndex
  }
  return -1
}

// Cierra lo abierto que quedó arriba; si solo había entradas inactivas, salta hasta el próximo abierto o sale de la página.
const handlePopState = (event: PopStateEvent) => {
  // El cierre espera al `popstate` del salto: si se rechaza y vuelve a registrarse, su `pushState` no lo interrumpe.
  if (pendingBackAfterJump) {
    const pendingBack = pendingBackAfterJump
    pendingBackAfterJump = null
    pendingBack()
    return
  }

  const state: unknown = event.state
  const landedEntryId =
    typeof state === 'object' && state !== null && 'closeOnBackEntry' in state
      ? state.closeOnBackEntry
      : null
  // Una entrada que ya no está registrada (ej. al avanzar con "adelante") no es la raíz: se ignora.
  if (landedEntryId !== null && !historyEntries.some((entry) => entry.id === landedEntryId)) return
  const landedIndex = historyEntries.findIndex((entry) => entry.id === landedEntryId)
  const leftEntries = historyEntries.slice(landedIndex + 1)
  historyEntries = historyEntries.slice(0, landedIndex + 1)

  if (leftEntries.length === 0) return

  const leftOpenEntries = leftEntries.filter((entry) => entry.onBack)
  if (leftOpenEntries.length > 0) {
    leftOpenEntries.forEach((entry) => entry.onBack?.())
    return
  }

  const topActiveIndex = findLastActiveIndex(historyEntries)
  if (topActiveIndex >= 0) {
    const stepsBack = historyEntries.length - topActiveIndex
    const [activeEntry] = historyEntries.splice(topActiveIndex)
    pendingBackAfterJump = activeEntry?.onBack ?? null
    window.history.go(-stepsBack)
    return
  }

  const stepsBack = historyEntries.length + 1
  historyEntries = []
  window.history.go(-stepsBack)
}

// `useId` de Preact se repite entre raíces distintas (islas): un contador global da ids únicos.
// Cada apertura estrena id: la entrada de una apertura anterior sigue en el historial y no debe confundirse con la nueva.
let nextEntryId = 0

const ensurePopStateListener = () => {
  if (isListening) return
  window.addEventListener('popstate', handlePopState)
  isListening = true
}

const deactivateEntry = (entryId: string) => {
  const entry = historyEntries.find((historyEntry) => historyEntry.id === entryId)
  if (entry) entry.onBack = null
}

/** El botón atrás cierra la hoja o el diálogo abierto; cerrar desde la UI nunca toca el historial, así no choca con navegaciones. */
export const useCloseOnBack = (isOpen: boolean, onClose: () => void) => {
  const entryIdRef = useRef('')
  const onCloseRef = useRef(onClose)
  const isRegisteredRef = useRef(false)
  // Si el cierre se rechazó (sigue abierto), el efecto vuelve a registrar la entrada.
  const [handledBackCount, setHandledBackCount] = useState(0)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (isOpen && !isRegisteredRef.current) {
      ensurePopStateListener()
      isRegisteredRef.current = true
      const entryId = `close-on-back-${(nextEntryId += 1)}`
      entryIdRef.current = entryId
      historyEntries.push({
        id: entryId,
        onBack: () => {
          isRegisteredRef.current = false
          onCloseRef.current()
          setHandledBackCount((count) => count + 1)
        },
      })
      // Copia el estado actual para que el router de Next la trate como la misma página.
      window.history.pushState({ ...window.history.state, closeOnBackEntry: entryId }, '')
      return
    }

    if (!isOpen && isRegisteredRef.current) {
      isRegisteredRef.current = false
      deactivateEntry(entryIdRef.current)
    }
  }, [isOpen, handledBackCount])

  // Desmontado abierto (ej. al navegar): la entrada queda inactiva.
  useEffect(
    () => () => {
      if (!isRegisteredRef.current) return
      isRegisteredRef.current = false
      deactivateEntry(entryIdRef.current)
    },
    [],
  )
}
