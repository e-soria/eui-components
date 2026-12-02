import { fireEvent, render, screen } from '@testing-library/preact'
import { useState } from 'preact/hooks'
import { describe, expect, test, vi } from 'vitest'
import { SegmentedControl } from '../../../registry/preact/inputs/SegmentedControl'
import { expectNoA11yViolations, renderSSR } from '../helpers'

const OPTIONS = [
  { value: 'dia', label: 'Día' },
  { value: 'semana', label: 'Semana' },
  { value: 'mes', label: 'Mes' },
] as const

type Periodo = (typeof OPTIONS)[number]['value']

function Host({ spy = vi.fn(), error }: { spy?: (v: Periodo) => void; error?: string }) {
  const [value, setValue] = useState<Periodo | ''>('semana')
  return (
    <SegmentedControl
      label="Periodo"
      options={OPTIONS}
      value={value}
      error={error}
      onChange={(v) => { spy(v); setValue(v) }}
    />
  )
}

describe('SegmentedControl', () => {
  test('SSR sin style y con data-slot', () =>
    expect(renderSSR(<Host />)).toContain('data-slot="segmented-control"'))

  test('axe, con label y con ariaLabel', async () => {
    await expectNoA11yViolations(<Host error="Obligatorio" />)
    await expectNoA11yViolations(
      <SegmentedControl ariaLabel="Vista" options={OPTIONS} value="" onChange={() => {}} />,
    )
  })

  test('radiogroup con nombre y radios con aria-checked; un solo tope de tabulación', () => {
    render(<Host />)
    expect(screen.getByRole('radiogroup', { name: /Periodo/ })).toBeTruthy()
    const radios = screen.getAllByRole('radio')
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false'])
    expect(radios.map((r) => r.tabIndex)).toEqual([-1, 0, -1])
  })

  test('sin valor, el tope es la primera', () => {
    render(<SegmentedControl ariaLabel="Vista" options={OPTIONS} value="" onChange={() => {}} />)
    expect(screen.getAllByRole('radio').map((r) => r.tabIndex)).toEqual([0, -1, -1])
  })

  test('flechas (con vuelta), Home y End cambian el valor y mueven el foco', () => {
    const spy = vi.fn()
    render(<Host spy={spy} />)
    const [dia, semana, mes] = screen.getAllByRole('radio')
    semana.focus()
    const cases: Array<[HTMLElement, string, HTMLElement, Periodo]> = [
      [semana, 'ArrowRight', mes, 'mes'],
      [mes, 'ArrowDown', dia, 'dia'],
      [dia, 'ArrowLeft', mes, 'mes'],
      [mes, 'ArrowUp', semana, 'semana'],
      [semana, 'Home', dia, 'dia'],
      [dia, 'End', mes, 'mes'],
    ]
    for (const [from, key, to, value] of cases) {
      fireEvent.keyDown(from, { key })
      expect(spy).toHaveBeenLastCalledWith(value)
      expect(document.activeElement).toBe(to)
      expect(to.getAttribute('aria-checked')).toBe('true')
    }
  })

  test('el clic elige', () => {
    const spy = vi.fn()
    render(<Host spy={spy} />)
    fireEvent.click(screen.getByRole('radio', { name: 'Mes' }))
    expect(spy).toHaveBeenCalledWith('mes')
  })

  test('error enlazado y aria-invalid', () => {
    render(<Host error="Obligatorio" />)
    const group = screen.getByRole('radiogroup')
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(document.getElementById(group.getAttribute('aria-describedby')!)?.textContent).toContain('Obligatorio')
  })
})
