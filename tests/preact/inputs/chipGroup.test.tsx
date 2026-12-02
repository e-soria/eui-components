import { act, fireEvent, render, screen } from '@testing-library/preact'
import { useState } from 'preact/hooks'
import { describe, expect, test, vi } from 'vitest'
import { Chip, ChipGroup } from '../../../registry/preact/inputs/ChipGroup'
import { expectNoA11yViolations, renderSSR } from '../helpers'

function Chips({ value, onValueChange }: { value: string; onValueChange: (v: string) => void }) {
  return (
    <ChipGroup ariaLabel="Estado" value={value} onValueChange={onValueChange}>
      <Chip value="todos" label="Todos" count={12} />
      <Chip value="abiertos" label="Abiertos" tone="green" />
      <Chip value="cerrados" label="Cerrados" tone="destructive" />
    </ChipGroup>
  )
}

function Host({ initial = 'todos', spy = vi.fn() }: { initial?: string; spy?: (v: string) => void }) {
  const [value, setValue] = useState(initial)
  return <Chips value={value} onValueChange={(v) => { spy(v); setValue(v) }} />
}

const chip = (name: string) => screen.getByRole('button', { name: new RegExp(name) })

describe('ChipGroup', () => {
  test('SSR sin style y con data-slot', () => {
    const html = renderSSR(<Chips value="todos" onValueChange={() => {}} />)
    expect(html).toContain('data-slot="chip-group"')
    expect(html).toContain('data-slot="chip"')
  })

  test('axe', () => expectNoA11yViolations(<Chips value="abiertos" onValueChange={() => {}} />))

  test('grupo con nombre; aria-pressed y data-pressed', () => {
    render(<Chips value="abiertos" onValueChange={() => {}} />)
    expect(screen.getByRole('group', { name: 'Estado' })).toBeTruthy()
    expect(chip('Abiertos').getAttribute('aria-pressed')).toBe('true')
    expect(chip('Abiertos').hasAttribute('data-pressed')).toBe(true)
    expect(chip('Todos').getAttribute('aria-pressed')).toBe('false')
    expect(chip('Todos').hasAttribute('data-pressed')).toBe(false)
  })

  test('value="" deja todos sin marcar', () => {
    render(<Chips value="" onValueChange={() => {}} />)
    for (const b of screen.getAllByRole('button')) {
      expect(b.getAttribute('aria-pressed')).toBe('false')
      expect(b.hasAttribute('data-pressed')).toBe(false)
    }
  })

  test('el clic selecciona y avisa con un string', async () => {
    const spy = vi.fn()
    render(<Host spy={spy} />)
    fireEvent.click(chip('Cerrados'))
    await vi.waitFor(() => expect(spy).toHaveBeenCalledWith('cerrados'))
    await vi.waitFor(() => expect(chip('Cerrados').getAttribute('aria-pressed')).toBe('true'))
    expect(chip('Todos').getAttribute('aria-pressed')).toBe('false')
  })

  test('clic en el elegido no lo desmarca ni avisa con vacío', async () => {
    const spy = vi.fn()
    render(<Host spy={spy} />)
    fireEvent.click(chip('Todos'))
    await act(async () => {})
    expect(spy).not.toHaveBeenCalled()
    expect(chip('Todos').getAttribute('aria-pressed')).toBe('true')
  })

  test('flechas, Home y End mueven el foco (foco móvil)', async () => {
    render(<Host />)
    const [todos, abiertos, cerrados] = screen.getAllByRole('button')
    act(() => todos.focus())
    fireEvent.focus(todos)
    await vi.waitFor(() => expect(todos.tabIndex).toBe(0))
    expect(abiertos.tabIndex).toBe(-1)

    fireEvent.keyDown(todos, { key: 'ArrowRight' })
    await vi.waitFor(() => expect(document.activeElement).toBe(abiertos))
    fireEvent.keyDown(abiertos, { key: 'End' })
    await vi.waitFor(() => expect(document.activeElement).toBe(cerrados))
    fireEvent.keyDown(cerrados, { key: 'ArrowLeft' })
    await vi.waitFor(() => expect(document.activeElement).toBe(abiertos))
    fireEvent.keyDown(abiertos, { key: 'Home' })
    await vi.waitFor(() => expect(document.activeElement).toBe(todos))
  })
})
