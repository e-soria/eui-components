import { act, fireEvent, render, screen } from '@testing-library/preact'
import axe from 'axe-core'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { renderSSR } from '../helpers'

type ToastModule = typeof import('../../../registry/preact/feedback/Toast')

// El almacén es del módulo: cada prueba importa uno nuevo para no heredar avisos.
let mod: ToastModule
beforeEach(async () => {
  vi.resetModules()
  mod = await import('../../../registry/preact/feedback/Toast')
  // La primera importación (con lucide) tarda bajo carga.
}, 60_000)
afterEach(() => vi.useRealTimers())

const region = () => screen.getByRole('region', { name: 'Notificaciones' })
const flush = () => act(async () => {})

describe('Toast', () => {
  test('SSR: el Toaster no pinta nada y no lleva style', () => {
    const html = renderSSR(<mod.Toaster />)
    expect(html).toBe('')
  })

  test('toast() muestra el mensaje en la región en vivo', async () => {
    render(<mod.Toaster />)
    expect(region().getAttribute('aria-live')).toBe('polite')
    expect(region().getAttribute('data-slot')).toBe('toaster')
    act(() => {
      mod.toast('Guardado')
    })
    await vi.waitFor(() => expect(region().textContent).toContain('Guardado'))
    const item = screen.getByRole('status')
    expect(item.getAttribute('data-slot')).toBe('toast')
    expect(item.getAttribute('data-type')).toBe('info')
  })

  test('título, descripción y tipos: el error es role=alert y assertive', async () => {
    render(<mod.Toaster />)
    act(() => {
      mod.toast({ title: 'Listo', description: 'Se envió', type: 'success' })
      mod.toast({ title: 'Falló', type: 'error' })
    })
    await vi.waitFor(() => expect(screen.getByRole('alert').textContent).toContain('Falló'))
    expect(screen.getByRole('alert').getAttribute('aria-live')).toBe('assertive')
    const success = screen.getByRole('status')
    expect(success.getAttribute('data-type')).toBe('success')
    expect(success.textContent).toContain('Se envió')
    expect(success.getAttribute('aria-labelledby')).toBeTruthy()
  })

  test('se cierra sola al cumplir su duración', async () => {
    vi.useFakeTimers()
    render(<mod.Toaster />)
    act(() => {
      mod.toast({ title: 'Breve', duration: 1000 })
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50)
    })
    expect(region().textContent).toContain('Breve')
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })
    expect(region().textContent).toContain('Breve')
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500)
    })
    expect(region().textContent).not.toContain('Breve')
  })

  // Con reloj falso: los temporizadores de Zag (rAF + `performance.now`) no van parejos en jsdom.
  test('toast.dismiss(id), el botón de cerrar y Escape', async () => {
    vi.useFakeTimers()
    const tick = () => act(async () => {
      await vi.advanceTimersByTimeAsync(400)
    })
    render(<mod.Toaster />)
    let firstId = ''
    act(() => {
      firstId = mod.toast('Uno')
      mod.toast('Dos')
      mod.toast('Tres')
    })
    await tick()
    expect(screen.getAllByRole('status')).toHaveLength(3)

    act(() => mod.toast.dismiss(firstId))
    await tick()
    expect(region().textContent).not.toContain('Uno')

    const two = screen.getAllByRole('status').find((el) => el.textContent?.includes('Dos'))!
    fireEvent.click(two.querySelector('button[aria-label="Cerrar"]')!)
    await tick()
    expect(region().textContent).not.toContain('Dos')

    fireEvent.keyDown(screen.getByRole('status'), { key: 'Escape' })
    await tick()
    expect(region().textContent).not.toContain('Tres')
  })

  test('limit: solo se ven los primeros', async () => {
    render(<mod.Toaster limit={2} />)
    act(() => {
      mod.toast('a')
      mod.toast('b')
      mod.toast('c')
    })
    await flush()
    await vi.waitFor(() => expect(screen.getAllByRole('status')).toHaveLength(2))
  })

  test('posición y class / className', () => {
    render(<mod.Toaster position="top-center" class="c1" className="c2" />)
    expect(region().getAttribute('data-position')).toBe('top-center')
    expect(region().className).toContain('c1')
    expect(region().className).toContain('c2')
    expect(region().className).toContain('top-4')
  })

  // Sin `act`: la pausa llega por un `setState` de un microtask posterior y `act` de Preact lo pierde.
  test('el foco pausa el cierre', async () => {
    vi.useFakeTimers()
    render(<mod.Toaster />)
    mod.toast({ title: 'Pausa', duration: 1000 })
    await vi.advanceTimersByTimeAsync(50)
    // Tabular hasta un aviso: el foco entra en la región.
    screen.getByRole('status').focus()
    await vi.advanceTimersByTimeAsync(50)
    expect(screen.getByRole('status').hasAttribute('data-paused')).toBe(true)
    await vi.advanceTimersByTimeAsync(3000)
    expect(region().textContent).toContain('Pausa')
  })

  test('el mouse encima pausa el cierre', async () => {
    vi.useFakeTimers()
    render(<mod.Toaster />)
    mod.toast({ title: 'Encima', duration: 1000 })
    await vi.advanceTimersByTimeAsync(50)
    fireEvent.mouseEnter(region())
    await vi.advanceTimersByTimeAsync(3000)
    expect(region().textContent).toContain('Encima')
  })

  test('axe con avisos visibles', async () => {
    const { container } = render(<mod.Toaster />)
    act(() => {
      mod.toast({ title: 'Hola', description: 'Texto', type: 'success' })
      mod.toast({ title: 'Error', type: 'error' })
    })
    await vi.waitFor(() => expect(screen.getByRole('alert')).toBeTruthy())
    const result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } })
    expect(result.violations.map((v) => v.id)).toEqual([])
  })
})
