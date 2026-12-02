import { act, render } from '@testing-library/preact'
import { useState } from 'preact/hooks'
import { describe, expect, test, vi } from 'vitest'
import { useCloseOnBack } from '../../../registry/preact/hooks/useCloseOnBack'
import { useDialogRootCloseOnBack } from '../../../registry/preact/hooks/useDialogRootCloseOnBack'

// Espera al `popstate` que dispara jsdom al recorrer el historial (es asíncrono).
function nextPopState(): Promise<void> {
  return new Promise((resolve) => window.addEventListener('popstate', () => resolve(), { once: true }))
}
async function back() {
  const popped = nextPopState()
  window.history.back()
  await popped
  // Deja correr los efectos que reaccionan al cierre.
  await act(async () => {})
}

let setters: Record<string, (open: boolean) => void> = {}

function Closable({ name, onClose, initial = true }: { name: string; onClose: () => void; initial?: boolean }) {
  const [open, setOpen] = useState(initial)
  setters[name] = setOpen
  useCloseOnBack(open, () => {
    onClose()
    setOpen(false)
  })
  return <div>{open ? `${name} abierto` : `${name} cerrado`}</div>
}

describe('useCloseOnBack', () => {
  test('abrir hace pushState con la entrada', () => {
    const push = vi.spyOn(window.history, 'pushState')
    const onClose = vi.fn()
    render(<Closable name="a" onClose={onClose} />)
    expect(push).toHaveBeenCalledTimes(1)
    expect(window.history.state).toHaveProperty('closeOnBackEntry')
    push.mockRestore()
  })

  test('atrás llama al cierre', async () => {
    const onClose = vi.fn()
    const { getByText } = render(<Closable name="b" onClose={onClose} />)
    await back()
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(getByText('b cerrado')).toBeTruthy()
  })

  test('cerrar a mano deja la entrada inactiva: el atrás posterior no llama', async () => {
    const onClose = vi.fn()
    render(<Closable name="c" onClose={onClose} />)
    act(() => setters.c!(false))
    await back()
    expect(onClose).not.toHaveBeenCalled()
  })

  test('dos anidados se cierran en orden con dos atrás', async () => {
    const order: string[] = []
    const { getByText } = render(
      <>
        <Closable name="outer" onClose={() => order.push('outer')} />
        <Closable name="inner" initial={false} onClose={() => order.push('inner')} />
      </>,
    )
    act(() => setters.inner!(true))
    await back()
    expect(order).toEqual(['inner'])
    expect(getByText('outer abierto')).toBeTruthy()
    await back()
    expect(order).toEqual(['inner', 'outer'])
    expect(getByText('outer cerrado')).toBeTruthy()
  })

  test('atrás con una entrada inactiva encima salta hasta el abierto y lo cierra', async () => {
    const order: string[] = []
    render(
      <>
        <Closable name="base" onClose={() => order.push('base')} />
        <Closable name="top" initial={false} onClose={() => order.push('top')} />
      </>,
    )
    act(() => setters.top!(true))
    // Se cierra desde la UI: su entrada queda en el historial, inactiva.
    act(() => setters.top!(false))
    const go = vi.spyOn(window.history, 'go')
    await back() // cae sobre la entrada de `base` habiendo dejado solo la inactiva: salto programático
    expect(go).toHaveBeenCalledWith(-1)
    await vi.waitFor(() => expect(order).toEqual(['base']))
    go.mockRestore()
  })

  test('desmontar abierto deja la entrada inactiva', async () => {
    const onClose = vi.fn()
    const { unmount } = render(<Closable name="d" onClose={onClose} />)
    act(() => unmount())
    await back()
    expect(onClose).not.toHaveBeenCalled()
  })
})

describe('useDialogRootCloseOnBack', () => {
  function Root(props: { defaultOpen?: boolean; open?: boolean; onOpenChange?: (o: boolean) => void; actionsRef?: { current: { close: () => void } | null } }) {
    const [open, setOpen] = useState(props.open ?? props.defaultOpen ?? false)
    const root = useDialogRootCloseOnBack(props, () => root.onOpenChange?.(false, {}))
    void setOpen
    return <div>{String(open)}</div>
  }

  test('atrás llama al close de la raíz y avisa con onOpenChange(false)', async () => {
    const onOpenChange = vi.fn()
    render(<Root defaultOpen onOpenChange={onOpenChange} />)
    await back()
    expect(onOpenChange).toHaveBeenCalledWith(false, {})
  })

  test('rellena actionsRef con { close }', () => {
    const close = vi.fn()
    const actionsRef: { current: { close: () => void } | null } = { current: null }
    function WithRef() {
      useDialogRootCloseOnBack({ actionsRef }, close)
      return null
    }
    render(<WithRef />)
    actionsRef.current!.close()
    expect(close).toHaveBeenCalledTimes(1)
  })
})
