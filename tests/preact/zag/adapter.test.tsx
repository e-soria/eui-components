import * as zagSwitch from '@zag-js/switch'
import { createMachine, MachineStatus } from '@zag-js/core'
import { render as preactRender } from 'preact'
import { useLayoutEffect } from 'preact/hooks'
import { act } from '@testing-library/preact'
import { useBindable } from '../../../registry/preact/zag/bindable'
import { fireEvent, render, screen } from '@testing-library/preact'
import { useId, useState } from 'preact/hooks'
import { renderToString } from 'preact-render-to-string'
import { expect, test, vi } from 'vitest'
import { normalizeProps, Portal, useMachine } from '../../../registry/preact/zag'

function Toggle(props: { checked?: boolean; onCheckedChange?: (details: zagSwitch.CheckedChangeDetails) => void; defaultChecked?: boolean }) {
  const service = useMachine(zagSwitch.machine, { id: useId(), ...props })
  const api = zagSwitch.connect(service, normalizeProps)
  return (
    <label {...api.getRootProps()}>
      <input {...api.getHiddenInputProps()} />
      <span {...api.getControlProps()} />
      <span {...api.getLabelProps()}>Avisos</span>
    </label>
  )
}

test('no controlado: cambia al hacer clic', async () => {
  render(<Toggle />)
  const input = screen.getByRole('checkbox') as HTMLInputElement
  expect(input.checked).toBe(false)
  fireEvent.click(input)
  await vi.waitFor(() => expect(input.checked).toBe(true))
})

test('controlado: sigue la prop y avisa del cambio', async () => {
  const onChange = vi.fn()
  function Host() {
    const [checked, setChecked] = useState(false)
    return <Toggle checked={checked} onCheckedChange={(d) => { onChange(d.checked); setChecked(d.checked) }} />
  }
  render(<Host />)
  const input = screen.getByRole('checkbox') as HTMLInputElement
  fireEvent.click(input)
  await vi.waitFor(() => expect(onChange).toHaveBeenCalledWith(true))
  await vi.waitFor(() => expect(input.checked).toBe(true))
})

test('desmontar no deja errores ni avisos', () => {
  const error = vi.spyOn(console, 'error')
  const { unmount } = render(<Toggle />)
  unmount()
  expect(error).not.toHaveBeenCalled()
  error.mockRestore()
})

test('SSR: renderiza sin tocar window', () => {
  expect(() => renderToString(<Toggle defaultChecked />)).not.toThrow()
})

test('Portal: monta en body en el navegador y nada en SSR', () => {
  render(<div id="host"><Portal><p>flotante</p></Portal></div>)
  expect(document.body.lastElementChild?.textContent).toBe('flotante')
  expect(renderToString(<Portal><p>flotante</p></Portal>)).toBe('')
})

test('transiciones en el mismo tick: A y luego B acaban en b, con acciones en orden', async () => {
  const log: string[] = []
  const machine = createMachine<any>({
    initialState: () => 'idle',
    states: {
      idle: { on: { A: { target: 'a' } } },
      a: { entry: ['enterA'], exit: ['exitA'], on: { B: { target: 'b' } } },
      b: { entry: ['enterB'] },
    },
    implementations: {
      actions: {
        enterA: () => log.push('enter a'),
        exitA: () => log.push('exit a'),
        enterB: () => log.push('enter b'),
      },
    },
  })
  let svc: any
  function Host() {
    svc = useMachine(machine, {})
    return <p data-testid="st">{svc.state.get()}</p>
  }
  render(<Host />)
  await vi.waitFor(() => expect(svc.getStatus()).toBe(MachineStatus.Started))
  await act(async () => {
    svc.send({ type: 'A' })
    svc.send({ type: 'B' })
  })
  await vi.waitFor(() => expect(screen.getByTestId('st').textContent).toBe('b'))
  expect(log).toEqual(['enter a', 'exit a', 'enter b'])
})

test('bindable controlado sigue la prop aunque se llame a set', () => {
  const onChange = vi.fn()
  let b: any
  function Host(p: { v: number }) {
    b = useBindable(() => ({ value: p.v, onChange }))
    return null
  }
  const { rerender } = render(<Host v={1} />)
  act(() => b.set(5))
  expect(onChange).toHaveBeenCalledWith(5, 1)
  expect(b.get()).toBe(1)
  expect(b.ref.current).toBe(1)
  rerender(<Host v={7} />)
  expect(b.get()).toBe(7)
  expect(b.ref.current).toBe(7)
})

test('bindable no controlado: get y ref reflejan set al instante', () => {
  const onChange = vi.fn()
  let b: any
  function Host() {
    b = useBindable(() => ({ defaultValue: 0, onChange }))
    return null
  }
  render(<Host />)
  b.set(1)
  expect(b.get()).toBe(1)
  expect(b.ref.current).toBe(1)
  b.set((p: number) => p + 1)
  expect(onChange.mock.calls).toEqual([[1, 0], [2, 1]])
})

test('Portal: el contenido existe antes del microtask de arranque de la máquina', async () => {
  const container = document.createElement('div')
  document.body.appendChild(container)
  let found: Element | null | undefined
  function Host() {
    useLayoutEffect(() => {
      queueMicrotask(() => { found = document.getElementById('pp') })
    }, [])
    return <Portal><p id="pp">x</p></Portal>
  }
  preactRender(<Host />, container)
  await new Promise((r) => setTimeout(r, 0))
  expect(found).not.toBeNull()
  expect(found).toBeTruthy()
  preactRender(null, container)
  container.remove()
})

test('normalizeProps: onChange y onInput juntos se llaman los dos', () => {
  const a = vi.fn()
  const b = vi.fn()
  const out: any = normalizeProps.element({ onChange: a, onInput: b } as any)
  out.onInput('e')
  expect(a).toHaveBeenCalledWith('e')
  expect(b).toHaveBeenCalledWith('e')
})
