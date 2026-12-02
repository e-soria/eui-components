import { act, fireEvent, render, screen } from '@testing-library/preact'
import { useState } from 'preact/hooks'
import { describe, expect, test, vi } from 'vitest'
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '../../../registry/preact/accordion/Collapsible'
import { expectNoA11yViolations, renderSSR } from '../helpers'

// Lo que hace el navegador con Enter o Espacio sobre un <button> enfocado: un clic.
function press(el: HTMLElement, key: 'Enter' | ' ') {
  el.focus()
  fireEvent.keyDown(el, { key })
  fireEvent.keyUp(el, { key })
  fireEvent.click(el)
}

const Demo = (props: Record<string, any>) => (
  <Collapsible {...props}>
    <CollapsibleTrigger>Más</CollapsibleTrigger>
    <CollapsiblePanel>
      <div>Contenido</div>
    </CollapsiblePanel>
  </Collapsible>
)

const root = () => document.querySelector('[data-slot="collapsible"]') as HTMLElement
const trigger = () => screen.getByRole('button', { name: 'Más' })
const panel = () => document.querySelector('[data-slot="collapsible-panel"]') as HTMLElement
const expectOpen = (open: boolean) => {
  for (const el of [root(), trigger(), panel()]) {
    expect(el.hasAttribute('data-open')).toBe(open)
    expect(el.hasAttribute('data-closed')).toBe(!open)
  }
  expect(trigger().getAttribute('aria-expanded')).toBe(String(open))
}

describe('Collapsible', () => {
  test('el trigger es <button aria-expanded aria-controls> y Enter/Espacio alternan', async () => {
    render(<Demo />)
    const button = trigger()
    expect(button.tagName).toBe('BUTTON')
    expect(button.getAttribute('type')).toBe('button')
    expect(button.getAttribute('aria-controls')).toBe(panel().id)
    expectOpen(false)
    expect(panel().hidden).toBe(true)

    press(button, 'Enter')
    await vi.waitFor(() => expectOpen(true))
    expect(panel().hidden).toBe(false)

    press(button, ' ')
    await vi.waitFor(() => expectOpen(false))
    await vi.waitFor(() => expect(panel().hidden).toBe(true))
  })

  test('la salida espera a la transición antes de ocultar el panel', async () => {
    render(<Demo defaultOpen />)
    let finish!: () => void
    const finished = new Promise<void>((resolve) => (finish = resolve))
    // jsdom no tiene transiciones: se simula una en curso, como la de `grid-template-rows`.
    ;(Element.prototype as any).getAnimations = vi.fn(() => [{ finished }])
    try {
      fireEvent.click(trigger())
      await vi.waitFor(() => expect(panel().hasAttribute('data-ending-style')).toBe(true))
      await new Promise((r) => setTimeout(r, 50))
      expect(panel().hidden).toBe(false)
      await act(async () => finish())
      await vi.waitFor(() => expect(panel().hidden).toBe(true))
      expect(panel().hasAttribute('data-ending-style')).toBe(false)
    } finally {
      delete (Element.prototype as any).getAnimations
    }
  })

  test('la entrada parte de data-starting-style', async () => {
    render(<Demo />)
    // El atributo dura dos frames: se registra cada cambio para no depender del intervalo de waitFor.
    const seen: { starting: boolean; hidden: boolean }[] = []
    const observer = new MutationObserver(() =>
      seen.push({ starting: panel().hasAttribute('data-starting-style'), hidden: Boolean(panel().hidden) }),
    )
    observer.observe(panel(), { attributes: true })
    fireEvent.click(trigger())
    await vi.waitFor(() => expect(seen.some((s) => s.starting && !s.hidden)).toBe(true))
    observer.disconnect()
    await vi.waitFor(() => expect(panel().hasAttribute('data-starting-style')).toBe(false))
    expectOpen(true)
  })

  test('modo controlado: la prop manda y onOpenChange avisa', async () => {
    const onOpenChange = vi.fn()
    function Controlled() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Abrir fuera
          </button>
          <Demo open={open} onOpenChange={(next: boolean) => onOpenChange(next)} />
        </>
      )
    }
    render(<Controlled />)
    fireEvent.click(trigger())
    await vi.waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(true))
    // El padre no cambió `open`: sigue cerrado.
    expectOpen(false)
    fireEvent.click(screen.getByText('Abrir fuera'))
    await vi.waitFor(() => expectOpen(true))
  })

  test('disabled no alterna', async () => {
    render(<Demo disabled />)
    fireEvent.click(trigger())
    await new Promise((r) => setTimeout(r, 20))
    expectOpen(false)
    expect(trigger().hasAttribute('data-disabled')).toBe(true)
  })

  test('render del trigger', () => {
    render(
      <Collapsible>
        <CollapsibleTrigger render={<button type="button" className="extra" />}>Más</CollapsibleTrigger>
        <CollapsiblePanel>x</CollapsiblePanel>
      </Collapsible>,
    )
    expect(trigger().className).toContain('extra')
    expect(trigger().getAttribute('data-slot')).toBe('collapsible-trigger')
  })

  test('SSR abierto: contenido visible, sin hidden y sin style', () => {
    const html = renderSSR(<Demo defaultOpen />)
    expect(html).toContain('data-slot="collapsible"')
    expect(html).toContain('data-slot="collapsible-trigger"')
    expect(html).toContain('Contenido')
    expect(html).toContain('data-open')
    expect(html).toContain('aria-expanded="true"')
    const panelTag = /<div[^>]*data-slot="collapsible-panel"[^>]*>/.exec(html)![0]
    expect(panelTag).not.toMatch(/\shidden/)
  })

  test('SSR cerrado: panel oculto y sin style', () => {
    const html = renderSSR(<Demo />)
    const panelTag = /<div[^>]*data-slot="collapsible-panel"[^>]*>/.exec(html)![0]
    expect(panelTag).toMatch(/\shidden/)
  })

  test('axe, cerrado y abierto', async () => {
    await expectNoA11yViolations(<Demo />)
    await expectNoA11yViolations(<Demo defaultOpen />)
  })
})
