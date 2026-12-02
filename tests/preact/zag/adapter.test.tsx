import * as zagSwitch from '@zag-js/switch'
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
})

test('SSR: renderiza sin tocar window', () => {
  expect(() => renderToString(<Toggle defaultChecked />)).not.toThrow()
})

test('Portal: monta en body en el navegador y nada en SSR', () => {
  render(<div id="host"><Portal><p>flotante</p></Portal></div>)
  expect(document.body.lastElementChild?.textContent).toBe('flotante')
  expect(renderToString(<Portal><p>flotante</p></Portal>)).toBe('')
})
