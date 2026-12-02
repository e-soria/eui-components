import { fireEvent, render, screen } from '@testing-library/preact'
import { useState } from 'preact/hooks'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { Tabs, TabsList, TabsPanel, TabsTab } from '../../../registry/preact/navigation/Tabs'
import { expectNoA11yViolations, renderSSR } from '../helpers'

const Demo = (props: Record<string, any>) => (
  <Tabs defaultValue="uno" {...props}>
    <TabsList aria-label="Secciones">
      <TabsTab value="uno">Uno</TabsTab>
      <TabsTab value="dos">Dos</TabsTab>
      <TabsTab value="tres">Tres</TabsTab>
    </TabsList>
    <TabsPanel value="uno">Panel uno</TabsPanel>
    <TabsPanel value="dos">Panel dos</TabsPanel>
    <TabsPanel value="tres">Panel tres</TabsPanel>
  </Tabs>
)

const tab = (name: string) => screen.getByRole('tab', { name })
const selected = () => screen.getAllByRole('tab').find((el) => el.getAttribute('aria-selected') === 'true')
const visiblePanel = () => screen.getByRole('tabpanel')
// Zag pasa a «enfocado» tras el `focus`; las flechas solo se atienden en ese estado.
const focusTab = async (name: string) => {
  tab(name).focus()
  await vi.waitFor(() => expect(screen.getByRole('tablist').hasAttribute('data-focus')).toBe(true))
}

describe('Tabs', () => {
  // jsdom corre todos los `requestAnimationFrame` de un frame seguidos, sin vaciar los microtasks entre ellos como el
  // navegador: Zag mueve el foco en uno y elige la pestaña enfocada en el siguiente, y no vería el foco nuevo.
  beforeEach(() => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(
      (callback) => setTimeout(() => callback(performance.now()), 0) as unknown as number,
    )
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((handle) => clearTimeout(handle))
  })
  afterEach(() => vi.restoreAllMocks())

  test('roles, data-slot, data-selected y panel unido a su pestaña', () => {
    render(<Demo />)
    expect(screen.getByRole('tablist').getAttribute('data-slot')).toBe('tabs-list')
    expect(tab('Uno').getAttribute('data-slot')).toBe('tabs-tab')
    expect(tab('Uno').hasAttribute('data-selected')).toBe(true)
    expect(tab('Dos').hasAttribute('data-selected')).toBe(false)
    expect(visiblePanel().textContent).toBe('Panel uno')
    expect(visiblePanel().getAttribute('aria-labelledby')).toBe(tab('Uno').id)
    expect(visiblePanel().getAttribute('data-slot')).toBe('tabs-panel')
  })

  test('foco móvil: solo la elegida es tabulable', () => {
    render(<Demo />)
    expect(tab('Uno').tabIndex).toBe(0)
    expect(tab('Dos').tabIndex).toBe(-1)
  })

  test('teclado: flechas, Inicio y Fin mueven el foco y eligen', async () => {
    render(<Demo />)
    await focusTab('Uno')
    fireEvent.keyDown(tab('Uno'), { key: 'ArrowRight' })
    await vi.waitFor(() => expect(selected()?.textContent).toBe('Dos'))
    expect(document.activeElement).toBe(tab('Dos'))
    expect(visiblePanel().textContent).toBe('Panel dos')
    fireEvent.keyDown(tab('Dos'), { key: 'End' })
    await vi.waitFor(() => expect(selected()?.textContent).toBe('Tres'))
    fireEvent.keyDown(tab('Tres'), { key: 'Home' })
    await vi.waitFor(() => expect(selected()?.textContent).toBe('Uno'))
    fireEvent.keyDown(tab('Uno'), { key: 'ArrowLeft' })
    await vi.waitFor(() => expect(selected()?.textContent).toBe('Tres'))
  })

  test('vertical: las flechas arriba y abajo', async () => {
    render(<Demo orientation="vertical" />)
    expect(screen.getByRole('tablist').getAttribute('aria-orientation')).toBe('vertical')
    await focusTab('Uno')
    fireEvent.keyDown(tab('Uno'), { key: 'ArrowDown' })
    await vi.waitFor(() => expect(selected()?.textContent).toBe('Dos'))
  })

  test('el clic elige', async () => {
    render(<Demo />)
    fireEvent.click(tab('Tres'))
    await vi.waitFor(() => expect(visiblePanel().textContent).toBe('Panel tres'))
  })

  test('modo controlado: la prop manda y onValueChange avisa', async () => {
    const onValueChange = vi.fn()
    function Controlled() {
      const [value, setValue] = useState('uno')
      return (
        <>
          <button type="button" onClick={() => setValue('tres')}>
            Ir a tres
          </button>
          <Demo defaultValue={undefined} value={value} onValueChange={(next: string) => onValueChange(next)} />
        </>
      )
    }
    render(<Controlled />)
    fireEvent.click(tab('Dos'))
    await vi.waitFor(() => expect(onValueChange).toHaveBeenCalledWith('dos'))
    expect(selected()?.textContent).toBe('Uno')
    fireEvent.click(screen.getByText('Ir a tres'))
    await vi.waitFor(() => expect(selected()?.textContent).toBe('Tres'))
  })

  test('class y className', () => {
    render(
      <Tabs defaultValue="a" class="c1" className="c2">
        <TabsList class="l1">
          <TabsTab value="a" class="t1">
            A
          </TabsTab>
        </TabsList>
        <TabsPanel value="a" className="p1">
          x
        </TabsPanel>
      </Tabs>,
    )
    const root = document.querySelector('[data-slot="tabs"]')!
    expect(root.className).toContain('c1')
    expect(root.className).toContain('c2')
    expect(screen.getByRole('tablist').className).toContain('l1')
    expect(tab('A').className).toContain('t1')
    expect(visiblePanel().className).toContain('p1')
  })

  test('SSR: muestra el panel elegido, oculta el resto y sin style', () => {
    const html = renderSSR(<Demo defaultValue="dos" />)
    const panelTag = (text: string) => new RegExp(`<div[^>]*role="tabpanel"[^>]*>${text}`).exec(html)![0]
    expect(panelTag('Panel dos')).not.toMatch(/\shidden/)
    expect(panelTag('Panel uno')).toMatch(/\shidden/)
    expect(/<button[^>]*aria-selected="true"[^>]*>Dos</.test(html)).toBe(true)
  })

  test('axe', async () => {
    await expectNoA11yViolations(<Demo />)
  })
})
