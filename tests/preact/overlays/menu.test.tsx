import { act, fireEvent, render, screen } from '@testing-library/preact'
import axe from 'axe-core'
import { useState } from 'preact/hooks'
import { describe, expect, test, vi } from 'vitest'
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuLinkItem,
  MenuSeparator,
  MenuTrigger,
} from '../../../registry/preact/overlays/Menu'
import { renderSSR } from '../helpers'

type DemoProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: { reason?: string }) => void
  onEdit?: () => void
  onDelete?: () => void
}

function Demo({ onEdit, onDelete, ...props }: DemoProps) {
  return (
    <>
      <Menu {...props}>
        <MenuTrigger>Acciones</MenuTrigger>
        <MenuContent>
          <MenuGroup>
            <MenuGroupLabel>Fila</MenuGroupLabel>
            <MenuItem onClick={onEdit}>Editar</MenuItem>
            <MenuItem disabled onClick={onDelete}>
              Archivar
            </MenuItem>
            <MenuItem>Duplicar</MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuLinkItem href="#perfil">Perfil</MenuLinkItem>
          <MenuItem variant="destructive" onClick={onDelete}>
            Borrar
          </MenuItem>
        </MenuContent>
      </Menu>
      <button type="button">Fuera</button>
    </>
  )
}

const trigger = () => screen.getByRole('button', { name: 'Acciones', hidden: true }) as HTMLElement
const content = () => document.querySelector('[data-slot="menu-content"]') as HTMLElement | null
const item = (name: string) => screen.getByRole('menuitem', { name, hidden: true }) as HTMLElement
const highlighted = () => content()?.querySelector('[data-highlighted]')?.textContent

async function openWithClick() {
  trigger().focus()
  fireEvent.click(trigger())
  await vi.waitFor(() => expect(content()).not.toBeNull())
  await vi.waitFor(() => expect(content()!.contains(document.activeElement)).toBe(true))
}

async function openWithKey(key: string) {
  trigger().focus()
  fireEvent.keyDown(trigger(), { key })
  await vi.waitFor(() => expect(content()).not.toBeNull())
  await vi.waitFor(() => expect(content()!.contains(document.activeElement)).toBe(true))
}

const key = (k: string) => fireEvent.keyDown(document.activeElement ?? document.body, { key: k })

describe('Menu', () => {
  test('SSR: solo el trigger, sin contenido y sin style=', () => {
    const html = renderSSR(<Demo />)
    expect(html).toContain('data-slot="menu-trigger"')
    expect(html).not.toContain('menu-content')
    expect(renderSSR(<Demo defaultOpen />)).not.toContain('menu-content')
  })

  test('clic abre: contenido en body, role=menu, foco dentro y data-*', async () => {
    render(<Demo />)
    expect(trigger().getAttribute('aria-haspopup')).toBe('menu')
    expect(trigger().className).toContain('cursor-pointer')
    await openWithClick()
    const c = content()!
    expect(c.getAttribute('role')).toBe('menu')
    expect(c.parentElement!.parentElement).toBe(document.body)
    expect(c.hasAttribute('data-open')).toBe(true)
    expect(c.getAttribute('data-side')).toBe('bottom')
    expect(c.getAttribute('data-align')).toBe('end')
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
    expect(trigger().hasAttribute('data-popup-open')).toBe(true)
    expect(item('Editar').getAttribute('data-slot')).toBe('menu-item')
    expect(item('Borrar').getAttribute('data-variant')).toBe('destructive')
    expect(c.querySelector('[data-slot="menu-separator"]')?.getAttribute('role')).toBe('separator')
    const group = c.querySelector('[data-slot="menu-group"]')!
    expect(group.getAttribute('role')).toBe('group')
    expect(document.getElementById(group.getAttribute('aria-labelledby')!)?.textContent).toBe('Fila')
  })

  test('Enter, Espacio y flecha abajo abren en el primer ítem; flecha arriba en el último', async () => {
    for (const k of ['Enter', ' ', 'ArrowDown']) {
      const { unmount } = render(<Demo />)
      await openWithKey(k)
      await vi.waitFor(() => expect(highlighted()).toBe('Editar'))
      act(() => unmount())
    }
    render(<Demo />)
    await openWithKey('ArrowUp')
    await vi.waitFor(() => expect(highlighted()).toBe('Borrar'))
  })

  test('flechas saltan el deshabilitado; Home/End; búsqueda al teclear', async () => {
    render(<Demo />)
    await openWithKey('ArrowDown')
    await vi.waitFor(() => expect(highlighted()).toBe('Editar'))
    key('ArrowDown')
    await vi.waitFor(() => expect(highlighted()).toBe('Duplicar'))
    key('End')
    await vi.waitFor(() => expect(highlighted()).toBe('Borrar'))
    key('Home')
    await vi.waitFor(() => expect(highlighted()).toBe('Editar'))
    key('p')
    await vi.waitFor(() => expect(highlighted()).toBe('Perfil'))
    expect(content()!.getAttribute('aria-activedescendant')).toBe(item('Perfil').id)
  })

  test('Enter ejecuta el resaltado, cierra y el foco vuelve al trigger', async () => {
    const onEdit = vi.fn()
    render(<Demo onEdit={onEdit} />)
    await openWithKey('ArrowDown')
    await vi.waitFor(() => expect(highlighted()).toBe('Editar'))
    key('Enter')
    await vi.waitFor(() => expect(onEdit).toHaveBeenCalledTimes(1))
    await vi.waitFor(() => expect(content()).toBeNull())
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger()))
  })

  test('clic en un ítem ejecuta y cierra; el deshabilitado no', async () => {
    const onEdit = vi.fn()
    const onDelete = vi.fn()
    render(<Demo onEdit={onEdit} onDelete={onDelete} />)
    await openWithClick()
    expect(item('Archivar').getAttribute('aria-disabled')).toBe('true')
    expect(item('Archivar').hasAttribute('data-disabled')).toBe(true)
    fireEvent.click(item('Archivar'))
    await new Promise((r) => setTimeout(r, 20))
    expect(onDelete).not.toHaveBeenCalled()
    expect(content()).not.toBeNull()
    fireEvent.click(item('Editar'))
    await vi.waitFor(() => expect(onEdit).toHaveBeenCalledTimes(1))
    await vi.waitFor(() => expect(content()).toBeNull())
  })

  test('Escape cierra, se desmonta y el foco vuelve al trigger', async () => {
    render(<Demo />)
    await openWithClick()
    const node = content()!
    const seen: boolean[] = []
    const observer = new MutationObserver(() => seen.push(node.hasAttribute('data-closed')))
    observer.observe(node, { attributes: true })
    key('Escape')
    await vi.waitFor(() => expect(content()).toBeNull())
    observer.disconnect()
    expect(seen).toContain(true)
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger()))
  })

  test('clic fuera cierra', async () => {
    render(<Demo />)
    await openWithClick()
    const outside = screen.getByRole('button', { name: 'Fuera', hidden: true })
    fireEvent.pointerDown(outside)
    fireEvent.click(outside)
    await vi.waitFor(() => expect(content()).toBeNull())
  })

  test('Tab cierra', async () => {
    render(<Demo />)
    await openWithKey('ArrowDown')
    // jsdom no mueve el foco con Tab: se hace lo que haría el navegador (pasar al siguiente enfocable).
    const tab = key('Tab')
    expect(tab).toBe(true) // Zag no cancela el Tab: el navegador sigue
    act(() => (screen.getByRole('button', { name: 'Fuera', hidden: true }) as HTMLElement).focus())
    await vi.waitFor(() => expect(content()).toBeNull())
  })

  test('MenuLinkItem es un <a href> con role=menuitem', async () => {
    render(<Demo />)
    await openWithClick()
    const link = item('Perfil')
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('#perfil')
    expect(link.getAttribute('data-slot')).toBe('menu-link-item')
  })

  test('controlado: (open, details)', async () => {
    const onOpenChange = vi.fn()
    function Controlled() {
      const [isOpen, setOpen] = useState(false)
      return (
        <Demo
          open={isOpen}
          onOpenChange={(next, details) => {
            onOpenChange(next, details)
            setOpen(next)
          }}
        />
      )
    }
    render(<Controlled />)
    fireEvent.click(trigger())
    await vi.waitFor(() => expect(onOpenChange).toHaveBeenLastCalledWith(true, {}))
    await vi.waitFor(() => expect(content()).not.toBeNull())
    await vi.waitFor(() => expect(content()!.contains(document.activeElement)).toBe(true))
    key('Escape')
    await vi.waitFor(() => expect(onOpenChange).toHaveBeenLastCalledWith(false, {}))
    await vi.waitFor(() => expect(content()).toBeNull())
  })

  test('axe abierto: sin violaciones', async () => {
    render(<Demo />)
    await openWithKey('ArrowDown')
    const result = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
    })
    expect(result.violations.map((v) => v.id)).toEqual([])
  })
})
