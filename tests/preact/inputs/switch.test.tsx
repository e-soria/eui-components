import { act, fireEvent, render, screen } from '@testing-library/preact'
import { useState } from 'preact/hooks'
import { describe, expect, test, vi } from 'vitest'
import { Switch } from '../../../registry/preact/inputs/Switch'
import { SwitchField } from '../../../registry/preact/inputs/SwitchField'
import { expectNoA11yViolations, renderSSR } from '../helpers'

// Lo que hace el navegador con Espacio sobre un <input type="checkbox"> enfocado.
function pressSpace(el: HTMLElement) {
  el.focus()
  fireEvent.keyDown(el, { key: ' ', code: 'Space' })
  fireEvent.keyUp(el, { key: ' ', code: 'Space' })
  fireEvent.click(el)
}

const control = () => document.querySelector('[data-slot="switch"]') as HTMLElement
const thumb = () => document.querySelector('[data-slot="switch-thumb"]') as HTMLElement

describe('Switch', () => {
  test('SSR sin style y con data-slot y data-size', () => {
    const html = renderSSR(<Switch aria-label="Avisos" size="sm" />)
    expect(html).toContain('data-slot="switch"')
    expect(html).toContain('data-slot="switch-thumb"')
    expect(html).toContain('data-size="sm"')
  })

  test('axe, apagado y encendido', async () => {
    await expectNoA11yViolations(<Switch aria-label="Avisos" />)
    await expectNoA11yViolations(<Switch aria-label="Correo" defaultChecked />)
  })

  test('role switch con aria-checked; clic y Espacio alternan', async () => {
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="Avisos" onCheckedChange={onCheckedChange} />)
    const input = screen.getByRole('switch')
    expect(input.getAttribute('aria-checked')).toBe('false')
    for (const el of [control(), thumb()]) {
      expect(el.hasAttribute('data-unchecked')).toBe(true)
      expect(el.hasAttribute('data-checked')).toBe(false)
    }

    fireEvent.click(input)
    await vi.waitFor(() => expect(input.getAttribute('aria-checked')).toBe('true'))
    for (const el of [control(), thumb()]) {
      expect(el.hasAttribute('data-checked')).toBe(true)
      expect(el.hasAttribute('data-unchecked')).toBe(false)
    }
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)

    pressSpace(input)
    await vi.waitFor(() => expect(input.getAttribute('aria-checked')).toBe('false'))
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
  })

  test('controlado: la prop manda', async () => {
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="Avisos" checked={false} onCheckedChange={onCheckedChange} />)
    fireEvent.click(screen.getByRole('switch'))
    await vi.waitFor(() => expect(onCheckedChange).toHaveBeenCalledWith(true))
    await act(async () => {})
    expect(screen.getByRole('switch').getAttribute('aria-checked')).toBe('false')
    expect((screen.getByRole('switch') as HTMLInputElement).checked).toBe(false)
    expect(control().hasAttribute('data-unchecked')).toBe(true)
  })

  test('disabled: no cambia y lleva data-disabled en control y thumb', async () => {
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="Avisos" disabled onCheckedChange={onCheckedChange} />)
    fireEvent.click(screen.getByRole('switch'))
    await act(async () => {})
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(control().hasAttribute('data-disabled')).toBe(true)
    expect(thumb().hasAttribute('data-disabled')).toBe(true)
  })

  test('readOnly: sigue enfocable y no cambia', async () => {
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="Avisos" readOnly onCheckedChange={onCheckedChange} />)
    const input = screen.getByRole('switch') as HTMLInputElement
    expect(input.disabled).toBe(false)
    fireEvent.click(input)
    await act(async () => {})
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(input.getAttribute('aria-checked')).toBe('false')
  })
})

describe('SwitchField', () => {
  test('SSR sin style y con data-slot', () => {
    expect(renderSSR(<SwitchField label="Avisos" checked onCheckedChange={() => {}} />)).toContain(
      'data-slot="switch-field"',
    )
  })

  test('axe en las dos variantes', async () => {
    await expectNoA11yViolations(<SwitchField label="Avisos" description="Por correo" checked onCheckedChange={() => {}} />)
    await expectNoA11yViolations(<SwitchField variant="header" label="Activo" checked={false} onCheckedChange={() => {}} />)
  })

  test('el label nombra al switch y la descripción queda enlazada', () => {
    render(<SwitchField label="Avisos" description="Por correo" checked={false} onCheckedChange={() => {}} />)
    // La descripción va dentro del label, así que también forma parte de su texto.
    const sw = screen.getByLabelText(/^Avisos/)
    expect(screen.getByRole('switch')).toBe(sw)
    expect(document.getElementById(sw.getAttribute('aria-describedby')!)?.textContent).toBe('Por correo')
  })

  test('clic en el texto alterna una vez; busy no cambia', async () => {
    const spy = vi.fn()
    function Host({ busy }: { busy?: boolean }) {
      const [checked, setChecked] = useState(false)
      return (
        <SwitchField label="Avisos" busy={busy} checked={checked} onCheckedChange={(n) => { spy(n); setChecked(n) }} />
      )
    }
    const { unmount } = render(<Host />)
    fireEvent.click(screen.getByText('Avisos'))
    await vi.waitFor(() => expect(spy).toHaveBeenCalledWith(true))
    await act(async () => {})
    expect(spy).toHaveBeenCalledTimes(1)
    act(() => unmount())

    spy.mockClear()
    render(<Host busy />)
    expect(screen.getByRole('switch').getAttribute('aria-busy')).toBe('true')
    fireEvent.click(screen.getByText('Avisos'))
    await act(async () => {})
    expect(spy).not.toHaveBeenCalled()
  })
})
