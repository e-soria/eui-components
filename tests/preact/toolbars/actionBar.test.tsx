import { fireEvent, render, screen } from '@testing-library/preact'
import { describe, expect, test, vi } from 'vitest'
import { ActionBar, ActionBarAction } from '../../../registry/preact/toolbars/ActionBar'
import { expectNoA11yViolations, renderSSR } from '../helpers'

const Demo = ({ onSave = () => {}, busy = false }: { onSave?: () => void; busy?: boolean }) => (
  <ActionBar ariaLabel="Acciones">
    <ActionBarAction icon={<svg />} label="Volver" render={<a href="/lista" />} />
    <ActionBarAction icon={<svg />} label="Guardar" tone="primary" onClick={onSave} disabled={busy} focusableWhenDisabled />
    <ActionBarAction icon={<svg />} label="Borrar" onClick={() => {}} disabled />
    <ActionBarAction icon={<svg />} label="Compartir" accessibleLabel="Compartir enlace" onClick={() => {}} />
  </ActionBar>
)

const toolbar = () => screen.getByRole('toolbar', { name: 'Acciones' })
const items = () => Array.from(toolbar().querySelectorAll<HTMLElement>('[data-toolbar-item]'))
const byName = (name: string) => items().find((el) => el.textContent?.includes(name) || el.getAttribute('aria-label') === name)!
const key = (k: string) => fireEvent.keyDown(document.activeElement!, { key: k })

describe('ActionBar', () => {
  test('Alt+Flecha, Ctrl+Home y similares no se interceptan', () => {
    render(<Demo />)
    byName('Guardar').focus()
    for (const init of [
      { key: 'ArrowLeft', altKey: true },
      { key: 'Home', ctrlKey: true },
      { key: 'End', metaKey: true },
      { key: 'ArrowRight', shiftKey: true },
    ]) {
      expect(fireEvent.keyDown(document.activeElement!, init)).toBe(true)
      expect(document.activeElement).toBe(byName('Guardar'))
    }
  })

  test('MutationObserver: un elemento que se deshabilita tras montar cede el tabulable', async () => {
    render(
      <ActionBar ariaLabel="Acciones">
        <ActionBarAction icon={<svg />} label="Uno" onClick={() => {}} />
        <ActionBarAction icon={<svg />} label="Dos" onClick={() => {}} />
      </ActionBar>,
    )
    expect(byName('Uno').tabIndex).toBe(0)
    byName('Uno').setAttribute('disabled', '')
    await vi.waitFor(() => expect(byName('Dos').tabIndex).toBe(0))
    expect(byName('Uno').tabIndex).toBe(-1)
  })

  test('MutationObserver: un elemento añadido tras montar se alcanza con flechas', async () => {
    render(
      <ActionBar ariaLabel="Acciones">
        <ActionBarAction icon={<svg />} label="Uno" onClick={() => {}} />
      </ActionBar>,
    )
    const extra = document.createElement('button')
    extra.textContent = 'Extra'
    extra.setAttribute('data-toolbar-item', '')
    toolbar().appendChild(extra)
    await vi.waitFor(() => expect(extra.tabIndex).toBe(-1))
    byName('Uno').focus()
    key('ArrowRight')
    expect(document.activeElement).toBe(extra)
  })

  test('role toolbar con aria-orientation y aria-label', () => {
    render(<Demo />)
    expect(toolbar().getAttribute('aria-orientation')).toBe('horizontal')
    expect(document.querySelector('[data-slot="action-bar"]')!.getAttribute('data-size')).toBe('md')
  })

  test('Tab entra en un solo elemento: tabIndex 0 en el primero y -1 en el resto', () => {
    render(<Demo />)
    const tabbable = items().filter((el) => el.tabIndex === 0)
    expect(tabbable).toEqual([byName('Volver')])
    expect(byName('Guardar').tabIndex).toBe(-1)
    expect(byName('Compartir').tabIndex).toBe(-1)
  })

  test('las flechas recorren y dan la vuelta; el deshabilitado nativo se salta', () => {
    render(<Demo />)
    byName('Volver').focus()
    key('ArrowRight')
    expect(document.activeElement).toBe(byName('Guardar'))
    key('ArrowRight')
    // «Borrar» está deshabilitado sin focusableWhenDisabled: no recibe foco, como en base-ui.
    expect(document.activeElement).toBe(byName('Compartir'))
    key('ArrowRight')
    expect(document.activeElement).toBe(byName('Volver'))
    key('ArrowLeft')
    expect(document.activeElement).toBe(byName('Compartir'))
    // El que tiene el foco pasa a ser el único tabulable.
    expect(items().filter((el) => el.tabIndex === 0)).toEqual([byName('Compartir')])
  })

  test('Home y End van al primero y al último', () => {
    render(<Demo />)
    byName('Guardar').focus()
    key('End')
    expect(document.activeElement).toBe(byName('Compartir'))
    key('Home')
    expect(document.activeElement).toBe(byName('Volver'))
  })

  test('focusableWhenDisabled: aria-disabled, enfocable y sin onClick', () => {
    const onSave = vi.fn()
    render(<Demo onSave={onSave} busy />)
    const save = byName('Guardar')
    expect(save.getAttribute('aria-disabled')).toBe('true')
    expect(save.hasAttribute('disabled')).toBe(false)
    expect(save.hasAttribute('data-disabled')).toBe(true)
    byName('Volver').focus()
    key('ArrowRight')
    expect(document.activeElement).toBe(save)
    fireEvent.click(save)
    expect(onSave).not.toHaveBeenCalled()
  })

  test('disabled sin focusableWhenDisabled es disabled nativo', () => {
    render(<Demo />)
    const remove = byName('Borrar')
    expect((remove as HTMLButtonElement).disabled).toBe(true)
    expect(remove.hasAttribute('data-disabled')).toBe(true)
  })

  test('enlace y botón', () => {
    const onSave = vi.fn()
    render(<Demo onSave={onSave} />)
    const back = byName('Volver')
    expect(back.tagName).toBe('A')
    expect(back.getAttribute('href')).toBe('/lista')
    const save = byName('Guardar')
    expect(save.tagName).toBe('BUTTON')
    expect(save.getAttribute('type')).toBe('button')
    fireEvent.click(save)
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Compartir enlace' })).toBe(byName('Compartir enlace'))
  })

  test('SSR sin style, con data-slot y la barra', () => {
    const html = renderSSR(<Demo />)
    expect(html).toContain('data-slot="action-bar"')
    expect(html).toContain('role="toolbar"')
    expect(html).toContain('aria-label="Acciones"')
    expect(html).toContain('aria-orientation="horizontal"')
  })

  test('axe', async () => {
    await expectNoA11yViolations(<Demo />)
    await expectNoA11yViolations(<Demo busy />)
  })
})
