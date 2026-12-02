import { act, fireEvent, render, screen } from '@testing-library/preact'
import { useState } from 'preact/hooks'
import { describe, expect, test, vi } from 'vitest'
import { Checkbox } from '../../../registry/preact/inputs/Checkbox'
import { CheckboxField } from '../../../registry/preact/inputs/CheckboxField'
import { expectNoA11yViolations, renderSSR } from '../helpers'

// Lo que hace el navegador con Espacio sobre un <input type="checkbox"> enfocado.
function pressSpace(el: HTMLElement) {
  el.focus()
  fireEvent.keyDown(el, { key: ' ', code: 'Space' })
  fireEvent.keyUp(el, { key: ' ', code: 'Space' })
  fireEvent.click(el)
}

const control = () => document.querySelector('[data-slot="checkbox"]') as HTMLElement

describe('Checkbox', () => {
  test('SSR sin style y con data-slot', () => {
    const html = renderSSR(<Checkbox aria-label="Leer" defaultChecked />)
    expect(html).toContain('data-slot="checkbox"')
    expect(html).toContain('data-slot="checkbox-indicator"')
  })

  test('axe, desmarcado y marcado', async () => {
    await expectNoA11yViolations(<Checkbox aria-label="Leer" />)
    await expectNoA11yViolations(<Checkbox aria-label="Escribir" defaultChecked aria-invalid />)
  })

  test('clic y Espacio alternan; data-checked/data-unchecked en el control', async () => {
    const onCheckedChange = vi.fn()
    render(<Checkbox aria-label="Leer" onCheckedChange={onCheckedChange} />)
    const input = screen.getByRole('checkbox') as HTMLInputElement
    expect(control().hasAttribute('data-unchecked')).toBe(true)
    expect(control().hasAttribute('data-checked')).toBe(false)
    expect(document.querySelector('[data-slot="checkbox-indicator"]')).toBeNull()

    fireEvent.click(input)
    await vi.waitFor(() => expect(control().hasAttribute('data-checked')).toBe(true))
    expect(control().hasAttribute('data-unchecked')).toBe(false)
    expect(input.checked).toBe(true)
    expect(document.querySelector('[data-slot="checkbox-indicator"]')).not.toBeNull()
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)

    pressSpace(input)
    await vi.waitFor(() => expect(control().hasAttribute('data-unchecked')).toBe(true))
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
    expect(typeof onCheckedChange.mock.calls[0][0]).toBe('boolean')
  })

  test('controlado: la prop manda', async () => {
    const onCheckedChange = vi.fn()
    function Host() {
      const [checked, setChecked] = useState(false)
      return (
        <Checkbox
          aria-label="Leer"
          checked={checked}
          onCheckedChange={(next) => {
            onCheckedChange(next)
            setChecked(next)
          }}
        />
      )
    }
    render(<Host />)
    const input = screen.getByRole('checkbox') as HTMLInputElement
    fireEvent.click(input)
    await vi.waitFor(() => expect(onCheckedChange).toHaveBeenCalledWith(true))
    await vi.waitFor(() => expect(control().hasAttribute('data-checked')).toBe(true))
    expect(input.checked).toBe(true)
  })

  test('controlado sin actualizar: no cambia', async () => {
    const onCheckedChange = vi.fn()
    render(<Checkbox aria-label="Leer" checked={false} onCheckedChange={onCheckedChange} />)
    fireEvent.click(screen.getByRole('checkbox'))
    await vi.waitFor(() => expect(onCheckedChange).toHaveBeenCalledWith(true))
    await act(async () => {})
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(false)
    expect(control().hasAttribute('data-unchecked')).toBe(true)
  })

  test('disabled: no cambia y lleva data-disabled', async () => {
    const onCheckedChange = vi.fn()
    render(<Checkbox aria-label="Leer" disabled onCheckedChange={onCheckedChange} />)
    const input = screen.getByRole('checkbox') as HTMLInputElement
    expect(input.disabled).toBe(true)
    expect(control().hasAttribute('data-disabled')).toBe(true)
    fireEvent.click(input)
    await act(async () => {})
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(control().hasAttribute('data-unchecked')).toBe(true)
  })

  test('indeterminate: data-indeterminate en el control', () => {
    render(<Checkbox aria-label="Todos" indeterminate />)
    expect(control().hasAttribute('data-indeterminate')).toBe(true)
  })

  test('indeterminate: el input nativo sigue a la prop', () => {
    const { rerender } = render(<Checkbox aria-label="Todos" checked={false} indeterminate />)
    const input = screen.getByRole('checkbox') as HTMLInputElement
    expect(input.indeterminate).toBe(true)
    rerender(<Checkbox aria-label="Todos" checked={false} indeterminate={false} />)
    expect(input.indeterminate).toBe(false)
    expect(input.checked).toBe(false)
  })

  test('id y aria-* van al input; aria-invalid también al control', () => {
    render(<Checkbox id="cb" aria-label="Leer" aria-invalid aria-describedby="e" />)
    const input = screen.getByRole('checkbox')
    expect(input.id).toBe('cb')
    expect(input.getAttribute('aria-describedby')).toBe('e')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(control().getAttribute('aria-invalid')).toBe('true')
  })

  test('desmontar sin errores', () => {
    const error = vi.spyOn(console, 'error')
    const { unmount } = render(<Checkbox aria-label="Leer" />)
    act(() => unmount())
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })
})

describe('CheckboxField', () => {
  test('SSR sin style y con data-slot', () => {
    expect(renderSSR(<CheckboxField label="Acepto" checked onCheckedChange={() => {}} />)).toContain(
      'data-slot="checkbox-field"',
    )
  })

  test('axe con error', () =>
    expectNoA11yViolations(<CheckboxField label="Acepto" error="Obligatorio" checked={false} onCheckedChange={() => {}} />))

  test('el label nombra al input y el error queda enlazado', () => {
    render(<CheckboxField label="Acepto" error="Obligatorio" checked={false} onCheckedChange={() => {}} />)
    const input = screen.getByLabelText('Acepto')
    expect(input.getAttribute('role') ?? (input as HTMLInputElement).type).toBe('checkbox')
    expect(screen.getByRole('checkbox')).toBe(input)
    const describedBy = input.getAttribute('aria-describedby')!
    expect(document.getElementById(describedBy)?.textContent).toBe('Obligatorio')
    expect(input.getAttribute('aria-invalid')).toBe('true')
  })

  test('clic en el texto del label alterna una sola vez', async () => {
    const onCheckedChange = vi.fn()
    function Host() {
      const [checked, setChecked] = useState(false)
      return (
        <CheckboxField
          label="Acepto"
          checked={checked}
          onCheckedChange={(next) => {
            onCheckedChange(next)
            setChecked(next)
          }}
        />
      )
    }
    render(<Host />)
    fireEvent.click(screen.getByText('Acepto'))
    await vi.waitFor(() => expect(onCheckedChange).toHaveBeenCalledWith(true))
    await act(async () => {})
    expect(onCheckedChange).toHaveBeenCalledTimes(1)
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(true)
  })
})
