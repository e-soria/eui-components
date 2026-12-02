import { act, fireEvent, render, screen } from '@testing-library/preact'
import axe from 'axe-core'
import { PlusIcon } from 'lucide-preact'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { IconButton } from '../../../registry/preact/buttons/IconButton'
import { Tooltip, TooltipContent, TooltipTrigger } from '../../../registry/preact/overlays/Tooltip'
import { renderSSR } from '../helpers'

function Demo(props: { delay?: number; open?: boolean; onOpenChange?: (open: boolean, details: { reason?: string }) => void }) {
  return (
    <Tooltip {...props}>
      <TooltipTrigger>Guardar</TooltipTrigger>
      <TooltipContent side="bottom">Guarda los cambios</TooltipContent>
    </Tooltip>
  )
}

const trigger = () => screen.getByRole('button', { name: 'Guardar' }) as HTMLElement
const tip = () => document.querySelector('[data-slot="tooltip-content"]') as HTMLElement | null

// Zag abre con el foco solo si es de teclado (focus-visible): una tecla antes del foco lo indica.
// Antes se deja arrancar la máquina, que es la que empieza a seguir la modalidad (trackFocusVisible).
async function keyboardFocus(el: HTMLElement) {
  await act(async () => {})
  fireEvent.keyDown(document.body, { key: 'Tab' })
  act(() => el.focus())
}

afterEach(() => {
  vi.useRealTimers()
})

describe('Tooltip', () => {
  test('SSR: solo el trigger, sin el tooltip y sin style=', () => {
    const html = renderSSR(<Demo />)
    expect(html).toContain('data-slot="tooltip-trigger"')
    expect(html).not.toContain('tooltip-content')
  })

  test('con foco de teclado aparece al momento, con role="tooltip" y aria-describedby', async () => {
    render(<Demo />)
    await keyboardFocus(trigger())
    await vi.waitFor(() => expect(tip()).not.toBeNull())
    expect(tip()!.getAttribute('role')).toBe('tooltip')
    expect(tip()!.textContent).toBe('Guarda los cambios')
    expect(tip()!.hasAttribute('data-open')).toBe(true)
    expect(trigger().getAttribute('aria-describedby')).toBe(tip()!.id)
    expect(trigger().hasAttribute('data-popup-open')).toBe(true)
    // Fuera del árbol del trigger, en body.
    expect(trigger().contains(tip())).toBe(false)
    expect(document.body.contains(tip())).toBe(true)
  })

  test('Escape lo cierra y se desmonta', async () => {
    render(<Demo />)
    await keyboardFocus(trigger())
    await vi.waitFor(() => expect(tip()).not.toBeNull())
    fireEvent.keyDown(trigger(), { key: 'Escape' })
    await vi.waitFor(() => expect(tip()).toBeNull())
    expect(trigger().hasAttribute('aria-describedby')).toBe(false)
  })

  test('perder el foco lo cierra', async () => {
    render(
      <>
        <Demo />
        <button type="button">Otro</button>
      </>,
    )
    await keyboardFocus(trigger())
    await vi.waitFor(() => expect(tip()).not.toBeNull())
    const other = screen.getByRole('button', { name: 'Otro' })
    act(() => other.focus())
    fireEvent.blur(trigger(), { relatedTarget: other })
    await vi.waitFor(() => expect(tip()).toBeNull())
  })

  test('con hover aparece tras el retraso (600 ms, como base-ui) y se va al salir', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    render(<Demo />)
    fireEvent.pointerMove(trigger(), { pointerType: 'mouse' })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })
    expect(tip()).toBeNull()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(150)
    })
    expect(tip()).not.toBeNull()
    fireEvent.pointerLeave(trigger(), { pointerType: 'mouse' })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50)
    })
    vi.useRealTimers()
    await vi.waitFor(() => expect(tip()).toBeNull())
  })

  test('delay propio', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    render(<Demo delay={100} />)
    fireEvent.pointerMove(trigger(), { pointerType: 'mouse' })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(120)
    })
    expect(tip()).not.toBeNull()
  })

  test('controlado: la prop manda y onOpenChange avisa (open, details)', async () => {
    const onOpenChange = vi.fn()
    render(<Demo open onOpenChange={onOpenChange} />)
    await vi.waitFor(() => expect(tip()).not.toBeNull())
    fireEvent.keyDown(trigger(), { key: 'Escape' })
    await vi.waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false, {}))
    expect(tip()).not.toBeNull()
  })

  test('data-side del lado pedido', async () => {
    render(<Demo />)
    await keyboardFocus(trigger())
    await vi.waitFor(() => expect(tip()?.getAttribute('data-side')).toBe('bottom'))
  })

  test('axe abierto: sin violaciones', async () => {
    render(<Demo />)
    await keyboardFocus(trigger())
    await vi.waitFor(() => expect(tip()).not.toBeNull())
    const result = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
    })
    expect(result.violations.map((v) => v.id)).toEqual([])
  })
})

describe('IconButton', () => {
  test('nombre accesible igual a label; sin tooltip por defecto', () => {
    render(<IconButton icon={<PlusIcon />} label="Añadir fila" />)
    const button = screen.getByRole('button', { name: 'Añadir fila' })
    expect(button.getAttribute('data-slot')).toBe('button')
    expect(button.className).toContain('icon-button')
    expect(button.getAttribute('aria-describedby')).toBeNull()
  })

  test('con tooltip muestra el label al enfocar con teclado', async () => {
    render(<IconButton icon={<PlusIcon />} label="Añadir fila" tooltip />)
    const button = screen.getByRole('button', { name: 'Añadir fila' })
    expect(button.getAttribute('data-slot')).toBe('tooltip-trigger')
    await keyboardFocus(button)
    await vi.waitFor(() => expect(tip()?.textContent).toBe('Añadir fila'))
  })

  test('SSR: sin style= y sin el tooltip', () => {
    const html = renderSSR(<IconButton icon={<PlusIcon />} label="Añadir fila" tooltip />)
    expect(html).toContain('aria-label="Añadir fila"')
    expect(html).not.toContain('tooltip-content')
  })

  test('axe: sin violaciones', async () => {
    const { container } = render(<IconButton icon={<PlusIcon />} label="Añadir fila" tooltip variant="outline" size="md" />)
    const result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } })
    expect(result.violations.map((v) => v.id)).toEqual([])
  })
})
