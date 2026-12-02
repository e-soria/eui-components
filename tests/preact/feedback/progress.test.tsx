import { render, screen } from '@testing-library/preact'
import { describe, expect, test } from 'vitest'
import { Progress, progressVariants } from '../../../registry/preact/feedback/Progress'
import { expectNoA11yViolations, renderSSR } from '../helpers'

const indicator = () => document.querySelector('[data-slot="progress-indicator"]') as HTMLElement

describe('Progress', () => {
  test('role progressbar con aria-valuenow/min/max', () => {
    render(<Progress value={40} aria-label="Subida" />)
    const bar = screen.getByRole('progressbar', { name: 'Subida' })
    expect(bar.getAttribute('aria-valuenow')).toBe('40')
    expect(bar.getAttribute('aria-valuemin')).toBe('0')
    expect(bar.getAttribute('aria-valuemax')).toBe('100')
    expect(bar.getAttribute('data-slot')).toBe('progress')
    expect(bar.getAttribute('data-size')).toBe('md')
  })

  test('tras montar, el ancho del indicador es value% y sigue a la prop', () => {
    const { rerender } = render(<Progress value={40} aria-label="Subida" />)
    expect(indicator().style.width).toBe('40%')
    rerender(<Progress value={75} aria-label="Subida" />)
    expect(indicator().style.width).toBe('75%')
  })

  test('sin valor es indeterminado: sin aria-valuenow ni ancho', () => {
    render(<Progress value={null} aria-label="Cargando" />)
    const bar = screen.getByRole('progressbar')
    expect(bar.hasAttribute('aria-valuenow')).toBe(false)
    expect(bar.hasAttribute('data-indeterminate')).toBe(true)
    expect(indicator().style.width).toBe('')
  })

  test('SSR sin style, con data-slot, data-size y la clase de la pista', () => {
    const html = renderSSR(<Progress value={30} size="sm" className="max-w-xs" aria-label="Subida" />)
    expect(html).toContain('data-slot="progress"')
    expect(html).toContain('data-slot="progress-track"')
    expect(html).toContain('data-slot="progress-indicator"')
    expect(html).toContain('data-size="sm"')
    expect(html).toContain('aria-valuenow="30"')
    expect(html).toContain('max-w-xs')
    expect(progressVariants({ size: 'sm' })).toContain('h-0.5')
  })

  test('SSR: el indicador parte con w-0, no con la barra llena', () => {
    const html = renderSSR(<Progress value={30} aria-label="Subida" />)
    const tag = html.match(/<div[^>]*data-slot="progress-indicator"[^>]*>/)![0]
    expect(tag.match(/class="([^"]*)"/)![1].split(' ')).toContain('w-0')
  })

  test.each([
    [5, 5],
    [5, 3],
  ])('rango vacío o invertido (min %i, max %i): cero por ciento, sin NaN', (min, max) => {
    render(<Progress value={5} min={min} max={max} aria-label="Raro" />)
    const bar = screen.getByRole('progressbar')
    expect(bar.getAttribute('aria-valuetext')).toBe('0%')
    expect(indicator().style.width).toBe('0%')
  })

  test('axe con aria-label', async () => {
    await expectNoA11yViolations(<Progress value={50} aria-label="Subida" />)
  })
})
