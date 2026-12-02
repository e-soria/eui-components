import { act, fireEvent, render, screen } from '@testing-library/preact'
import axe from 'axe-core'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
  sidebarMenuButtonVariants,
  useSidebar,
} from '../../../registry/preact/sidebar/Sidebar'
import { renderSSR } from '../helpers'

// jsdom no trae matchMedia: se simula la anchura (móvil o escritorio) y se puede cambiar en caliente.
let mobile = false
const listeners = new Set<() => void>()
function setMobile(value: boolean) {
  mobile = value
  listeners.forEach((listener) => listener())
}
beforeEach(() => {
  mobile = false
  listeners.clear()
  window.matchMedia = ((query: string) => ({
    get matches() {
      return mobile
    },
    media: query,
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  })) as unknown as typeof window.matchMedia
  document.cookie = 'sidebar_state=; max-age=0; path=/'
})
afterEach(() => vi.useRealTimers())

type DemoProps = {
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  collapsible?: 'offcanvas' | 'icon' | 'none'
}

function Demo({ collapsible = 'icon', ...provider }: DemoProps) {
  return (
    <SidebarProvider {...provider}>
      <Sidebar collapsible={collapsible}>
        <SidebarHeader>Marca</SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Principal</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive tooltip="Inicio" render={<a href="/" />}>
                    <span>Inicio</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>3</SidebarMenuBadge>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>Ajustes</SidebarMenuButton>
                  <SidebarMenuSub>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="/perfil" isActive>
                        Perfil
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>Cuenta</SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
      </SidebarInset>
    </SidebarProvider>
  )
}

const sidebar = () => document.querySelector('[data-slot="sidebar"]') as HTMLElement
const trigger = () =>
  screen.getByRole('button', { name: 'Plegar o desplegar la navegación', hidden: true }) as HTMLElement
const tip = () => document.querySelector('[data-slot="tooltip-content"]') as HTMLElement | null
const sheet = () => document.querySelector('[data-slot="sheet-content"]') as HTMLElement | null

// Zag abre el tooltip con el foco solo si es de teclado (focus-visible).
async function keyboardFocus(el: HTMLElement) {
  await act(async () => {})
  fireEvent.keyDown(document.body, { key: 'Tab' })
  act(() => el.focus())
}

describe('Sidebar', () => {
  test('SSR: sin style=, con data-slot y los anchos como clases', () => {
    const html = renderSSR(<Demo />)
    for (const slot of [
      'sidebar-wrapper',
      'sidebar',
      'sidebar-gap',
      'sidebar-container',
      'sidebar-inner',
      'sidebar-header',
      'sidebar-footer',
      'sidebar-content',
      'sidebar-group',
      'sidebar-group-label',
      'sidebar-group-content',
      'sidebar-menu',
      'sidebar-menu-item',
      'sidebar-menu-button',
      'sidebar-menu-badge',
      'sidebar-menu-sub',
      'sidebar-menu-sub-item',
      'sidebar-menu-sub-button',
      'sidebar-inset',
      'sidebar-trigger',
    ]) {
      expect(html).toContain(`data-slot="${slot}"`)
    }
    expect(html).toContain('[--sidebar-width:16rem]')
    expect(html).toContain('[--sidebar-width-icon:3.25rem]')
    expect(html).toContain('<main')
  })

  test('el trigger pliega y despliega: data-state, data-collapsible y cookie', () => {
    render(<Demo />)
    expect(sidebar().getAttribute('data-state')).toBe('expanded')
    expect(sidebar().getAttribute('data-collapsible')).toBe('')
    fireEvent.click(trigger())
    expect(sidebar().getAttribute('data-state')).toBe('collapsed')
    expect(sidebar().getAttribute('data-collapsible')).toBe('icon')
    expect(document.cookie).toContain('sidebar_state=false')
    fireEvent.click(trigger())
    expect(sidebar().getAttribute('data-state')).toBe('expanded')
    expect(document.cookie).toContain('sidebar_state=true')
  })

  test('defaultOpen={false} empieza plegado', () => {
    render(<Demo defaultOpen={false} />)
    expect(sidebar().getAttribute('data-state')).toBe('collapsed')
  })

  test('controlado: onOpenChange avisa y la prop manda', () => {
    const onOpenChange = vi.fn()
    render(<Demo open onOpenChange={onOpenChange} />)
    fireEvent.click(trigger())
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(sidebar().getAttribute('data-state')).toBe('expanded')
  })

  test('Ctrl+B y Cmd+B alternan; B sola no', () => {
    render(<Demo />)
    fireEvent.keyDown(window, { key: 'b' })
    expect(sidebar().getAttribute('data-state')).toBe('expanded')
    fireEvent.keyDown(window, { key: 'b', ctrlKey: true })
    expect(sidebar().getAttribute('data-state')).toBe('collapsed')
    fireEvent.keyDown(window, { key: 'b', metaKey: true })
    expect(sidebar().getAttribute('data-state')).toBe('expanded')
  })

  test('collapsible="none": columna simple sin estado', () => {
    render(<Demo collapsible="none" />)
    expect(sidebar().hasAttribute('data-state')).toBe(false)
    expect(sidebar().className).toContain('w-(--sidebar-width)')
  })

  test('SidebarMenuButton: isActive → data-active, data-size y el elemento de render', () => {
    render(<Demo />)
    const link = screen.getByRole('link', { name: 'Inicio' })
    expect(link.getAttribute('data-slot')).toBe('sidebar-menu-button')
    expect(link.hasAttribute('data-active')).toBe(true)
    expect(link.getAttribute('data-size')).toBe('default')
    expect(link.getAttribute('data-sidebar')).toBe('menu-button')
    const settings = screen.getByRole('button', { name: 'Ajustes' })
    expect(settings.tagName).toBe('BUTTON')
    expect(settings.hasAttribute('data-active')).toBe(false)
    expect(settings.className).toBe(sidebarMenuButtonVariants({}))
    const sub = screen.getByRole('link', { name: 'Perfil' })
    expect(sub.hasAttribute('data-active')).toBe(true)
    expect(sub.getAttribute('data-size')).toBe('md')
  })

  test('tooltip: solo con la columna plegada', async () => {
    render(<Demo />)
    const link = screen.getByRole('link', { name: 'Inicio' })
    await keyboardFocus(link)
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50))
    })
    expect(tip()).toBeNull()
    act(() => link.blur())
    fireEvent.click(trigger())
    await keyboardFocus(screen.getByRole('link', { name: 'Inicio' }))
    await vi.waitFor(() => expect(tip()?.textContent).toBe('Inicio'))
    expect(tip()!.getAttribute('data-side')).toBe('right')
  })

  test('solo onOpenChange (sin open): el sidebar alterna y avisa', () => {
    const onOpenChange = vi.fn()
    render(<Demo onOpenChange={onOpenChange} />)
    fireEvent.click(trigger())
    expect(sidebar().getAttribute('data-state')).toBe('collapsed')
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    fireEvent.click(trigger())
    expect(sidebar().getAttribute('data-state')).toBe('expanded')
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
  })

  test('controlado: solo avisa, el estado lo manda open', () => {
    const onOpenChange = vi.fn()
    render(<Demo open onOpenChange={onOpenChange} />)
    fireEvent.click(trigger())
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(sidebar().getAttribute('data-state')).toBe('expanded')
  })

  test('la hoja móvil se cierra al pasar a escritorio y no reaparece al volver a móvil', async () => {
    mobile = true
    render(<Demo />)
    fireEvent.click(trigger())
    await vi.waitFor(() => expect(sheet()).not.toBeNull())
    act(() => setMobile(false))
    act(() => setMobile(true))
    await vi.waitFor(() => expect(sheet()).toBeNull())
  })

  test('móvil: hoja que abre con el trigger, con nombre, y cierra con Escape devolviendo el foco', async () => {
    mobile = true
    render(<Demo />)
    expect(sheet()).toBeNull()
    trigger().focus()
    fireEvent.click(trigger())
    await vi.waitFor(() => expect(sheet()).not.toBeNull())
    const content = sheet()!
    expect(content.getAttribute('data-sidebar')).toBe('sidebar')
    expect(content.getAttribute('data-mobile')).toBe('true')
    expect(content.className).toContain('[--sidebar-width:18rem]')
    expect(screen.getByRole('dialog', { name: 'Navegación' })).toBe(content)
    expect(content.querySelector('[data-slot="sheet-close"]')).toBeNull()
    await vi.waitFor(() => expect(content.contains(document.activeElement)).toBe(true))
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    await vi.waitFor(() => expect(sheet()).toBeNull())
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger()))
  })

  test('cambia a hoja en caliente al cruzar el punto de corte', () => {
    render(<Demo />)
    expect(document.querySelector('[data-slot="sidebar-container"]')).not.toBeNull()
    act(() => setMobile(true))
    expect(document.querySelector('[data-slot="sidebar-container"]')).toBeNull()
  })

  test('useSidebar fuera del provider lanza', () => {
    const Probe = () => {
      useSidebar()
      return null
    }
    expect(() => render(<Probe />)).toThrow('useSidebar must be used within a SidebarProvider.')
  })

  test('SidebarInset con render cambia la etiqueta', () => {
    render(
      <SidebarProvider>
        <SidebarInset render={<div />}>x</SidebarInset>
      </SidebarProvider>,
    )
    expect(document.querySelector('[data-slot="sidebar-inset"]')!.tagName).toBe('DIV')
  })

  test('axe: sin violaciones, desplegado y en móvil abierto', async () => {
    const { container, unmount } = render(<Demo />)
    let result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } })
    expect(result.violations.map((v) => v.id)).toEqual([])
    unmount()
    mobile = true
    render(<Demo />)
    fireEvent.click(trigger())
    await vi.waitFor(() => expect(sheet()).not.toBeNull())
    result = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
    })
    expect(result.violations.map((v) => v.id)).toEqual([])
  })
})
