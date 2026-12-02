import { act, fireEvent, render, renderHook, screen } from '@testing-library/preact'
import { Settings } from 'lucide-preact'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { Button, buttonVariants } from '../../registry/preact/buttons/Button'
import { PanelButton } from '../../registry/preact/buttons/PanelButton'
import { useIsMobile } from '../../registry/preact/hooks/useIsMobile'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../../registry/preact/navigation/Breadcrumb'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../../registry/preact/navigation/Pagination'
import { TabNav, TabNavItem } from '../../registry/preact/navigation/TabNav'
import { SIDEBAR_COOKIE_MAX_AGE, SIDEBAR_COOKIE_NAME } from '../../registry/preact/sidebar/sidebarCookie'
import { expectNoA11yViolations, renderSSR } from './helpers'

test('Button: type button, data-slot y clic', () => {
  const onClick = vi.fn()
  render(<Button onClick={onClick}>Guardar</Button>)
  const b = screen.getByRole('button', { name: 'Guardar' })
  expect(b.getAttribute('type')).toBe('button')
  expect(b.getAttribute('data-slot')).toBe('button')
  fireEvent.click(b)
  expect(onClick).toHaveBeenCalled()
})

test('Button: el type del usuario prevalece', () => {
  render(<Button type="submit">Enviar</Button>)
  expect(screen.getByRole('button', { name: 'Enviar' }).getAttribute('type')).toBe('submit')
})

test('Button: disabled añade data-disabled', () => {
  render(<Button disabled>No</Button>)
  const b = screen.getByRole('button', { name: 'No' })
  expect(b.hasAttribute('disabled')).toBe(true)
  expect(b.hasAttribute('data-disabled')).toBe(true)
})

test('Button: render de <button> sigue siendo botón', () => {
  render(<Button render={<button type="button" />}>Botón</Button>)
  const b = screen.getByRole('button', { name: 'Botón' })
  expect(b.getAttribute('data-slot')).toBe('button')
})

test('Button: render de enlace es un <a> sin role button', () => {
  render(<Button render={<a href="/x" />} variant="outline">Ir</Button>)
  const a = screen.getByRole('link', { name: 'Ir' })
  expect(a.getAttribute('href')).toBe('/x')
  expect(a.getAttribute('data-slot')).toBe('button')
  expect(a.hasAttribute('type')).toBe(false)
  expect(a.className).toContain('border-border')
})

test('Button primary: SSR sin style', () => {
  expect(renderSSR(<Button>Hola</Button>)).toContain('data-slot="button"')
})

test('Button: axe', () => expectNoA11yViolations(<Button>Hola</Button>))

test('buttonVariants: clases de la variante', () => {
  expect(buttonVariants({ variant: 'ghost', size: 'row' })).toContain('justify-between')
})

test('TabNavItem: aria-current y data-current', async () => {
  render(<TabNav aria-label="Secciones"><TabNavItem href="/a" isCurrent>A</TabNavItem><TabNavItem href="/b">B</TabNavItem></TabNav>)
  const a = screen.getByRole('link', { name: 'A' })
  expect(a.getAttribute('aria-current')).toBe('page')
  expect(a.hasAttribute('data-current')).toBe(true)
  const b = screen.getByRole('link', { name: 'B' })
  expect(b.hasAttribute('aria-current')).toBe(false)
  expect(b.hasAttribute('data-current')).toBe(false)
  await expectNoA11yViolations(<TabNav aria-label="Secciones"><TabNavItem href="/a">A</TabNavItem></TabNav>)
})

const breadcrumb = () => (
  <Breadcrumb>
    <BreadcrumbList>
      <BreadcrumbItem><BreadcrumbLink href="/s">Servidores</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem><BreadcrumbPage>Hetzner</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
)

const pagination = () => (
  <Pagination>
    <PaginationContent>
      <PaginationItem><PaginationPrevious href="/1" /></PaginationItem>
      <PaginationItem><PaginationLink href="/2" isActive>2</PaginationLink></PaginationItem>
      <PaginationItem><PaginationEllipsis /></PaginationItem>
      <PaginationItem><PaginationNext href="/3" /></PaginationItem>
    </PaginationContent>
  </Pagination>
)

const panelButton = () => <PanelButton icon={Settings} title="Ajustes" description="Tema oscuro" tone="destructive" />

// Cada caso: JSX y los data-slot que debe pintar (los mismos que en React).
const CASES: Array<[string, () => any, string[]]> = [
  ['PanelButton', panelButton, ['button']],
  ['TabNav', () => <TabNav aria-label="Secciones"><TabNavItem href="/a">A</TabNavItem></TabNav>, ['tab-nav', 'tab-nav-item']],
  ['Breadcrumb', breadcrumb, ['breadcrumb', 'breadcrumb-list', 'breadcrumb-item', 'breadcrumb-link', 'breadcrumb-separator', 'breadcrumb-page']],
  ['Pagination', pagination, ['pagination', 'pagination-content', 'pagination-item', 'pagination-link', 'pagination-ellipsis']],
]

describe.each(CASES)('%s', (_name, make, slots) => {
  test('SSR sin style y con data-slot', () => {
    const html = renderSSR(make())
    for (const slot of slots) expect(html).toContain(`data-slot="${slot}"`)
  })
  test('axe', () => expectNoA11yViolations(make()))
})

test('PanelButton: título, descripción, data-tone y render de enlace', () => {
  render(<PanelButton title="Perfil" render={<a href="/perfil" />} tone="blue" />)
  const a = screen.getByRole('link', { name: 'Perfil' })
  expect(a.getAttribute('data-tone')).toBe('blue')
  expect(a.className).toContain('[--panel-button-tone:var(--blue-color)]')
})

test('Breadcrumb: aria-label por defecto y aria-current en la página', () => {
  render(breadcrumb())
  expect(screen.getByRole('navigation').getAttribute('aria-label')).toBe('Ruta de navegación')
  expect(screen.getByText('Hetzner').getAttribute('aria-current')).toBe('page')
})

test('Pagination: activa con aria-current y data-active, flechas con aria-label', () => {
  render(pagination())
  const active = screen.getByRole('link', { name: '2' })
  expect(active.getAttribute('aria-current')).toBe('page')
  expect(active.hasAttribute('data-active')).toBe(true)
  expect(screen.getByRole('link', { name: 'Ir a la página anterior' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Ir a la página siguiente' })).toBeTruthy()
})

test('sidebarCookie: nombre y una semana', () => {
  expect(SIDEBAR_COOKIE_NAME).toBe('sidebar_state')
  expect(SIDEBAR_COOKIE_MAX_AGE).toBe(604800)
})

describe('useIsMobile', () => {
  const originalMatchMedia = window.matchMedia
  afterEach(() => {
    window.matchMedia = originalMatchMedia
  })

  const mockMatchMedia = (initial: boolean) => {
    const listeners = new Set<() => void>()
    const state = { matches: initial }
    window.matchMedia = vi.fn((query: string) => ({
      get matches() { return state.matches },
      media: query,
      addEventListener: (_: string, l: () => void) => listeners.add(l),
      removeEventListener: (_: string, l: () => void) => listeners.delete(l),
    })) as any
    return {
      listeners,
      change: (value: boolean) => {
        state.matches = value
        listeners.forEach((l) => l())
      },
    }
  }

  test('devuelve false en escritorio y true en mobile, con la query de md', () => {
    mockMatchMedia(false)
    expect(renderHook(() => useIsMobile()).result.current).toBe(false)
    expect(window.matchMedia).toHaveBeenCalledWith('(max-width: 767px)')
    mockMatchMedia(true)
    expect(renderHook(() => useIsMobile()).result.current).toBe(true)
  })

  test('se actualiza con change y se desuscribe al desmontar', () => {
    const mq = mockMatchMedia(false)
    const { result, unmount } = renderHook(() => useIsMobile())
    expect(result.current).toBe(false)
    act(() => mq.change(true))
    expect(result.current).toBe(true)
    act(() => mq.change(false))
    expect(result.current).toBe(false)
    act(() => unmount())
    expect(mq.listeners.size).toBe(0)
  })
})
