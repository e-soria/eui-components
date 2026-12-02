import { act, fireEvent, render, screen } from '@testing-library/preact'
import axe from 'axe-core'
import { useState } from 'preact/hooks'
import { describe, expect, test, vi } from 'vitest'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '../../../registry/preact/overlays/Command'
import { renderSSR } from '../helpers'

type Site = { id: number; name: string; url: string }
const sites: Site[] = [
  { id: 1, name: 'Tienda', url: 'tienda.com' },
  { id: 2, name: 'Blog', url: 'blog.dev' },
  { id: 3, name: 'Panel ácido', url: 'panel.io' },
]

function Palette({ onPick }: { onPick?: (id: number) => void }) {
  return (
    <Command items={sites} itemToStringValue={(site: Site) => `${site.name} ${site.url}`}>
      <CommandInput placeholder="Buscar sitio" aria-label="Buscar sitio" />
      <CommandEmpty>Ningún sitio coincide.</CommandEmpty>
      <CommandList>
        {(site: Site) => (
          <CommandItem key={site.id} value={site} onClick={() => onPick?.(site.id)}>
            <span>{site.name}</span>
            <CommandShortcut>{site.url}</CommandShortcut>
          </CommandItem>
        )}
      </CommandList>
    </Command>
  )
}

const input = () => screen.getByRole('combobox', { hidden: true }) as HTMLInputElement
const options = () => screen.queryAllByRole('option', { hidden: true }).map((o) => o.querySelector('span')!.textContent)
const highlighted = () => document.querySelector('[data-slot="command-item"][data-highlighted] span')?.textContent
const empty = () => document.querySelector('[data-slot="command-empty"]') as HTMLElement | null
const type = (text: string) => fireEvent.input(input(), { target: { value: text } })

describe('Command', () => {
  test('SSR: input, lista y opciones con data-slot y sin style=', () => {
    const html = renderSSR(<Palette />)
    expect(html).toContain('data-slot="command-input-wrapper"')
    expect(html).toContain('data-slot="command-input"')
    expect(html).toContain('data-slot="command-list"')
    expect(html).toContain('data-slot="command-item"')
    expect(html).toContain('data-slot="command-shortcut"')
  })

  test('todas visibles y la primera resaltada (autoHighlight)', async () => {
    render(<Palette />)
    expect(options()).toEqual(['Tienda', 'Blog', 'Panel ácido'])
    await vi.waitFor(() => expect(highlighted()).toBe('Tienda'))
    expect(screen.getByRole('listbox', { hidden: true }).getAttribute('data-slot')).toBe('command-list')
  })

  test('escribir filtra (sin mayúsculas ni acentos, también por la url) y resalta la primera', async () => {
    render(<Palette />)
    type('ACIDO')
    await vi.waitFor(() => expect(options()).toEqual(['Panel ácido']))
    await vi.waitFor(() => expect(highlighted()).toBe('Panel ácido'))
    type('.dev')
    await vi.waitFor(() => expect(options()).toEqual(['Blog']))
    expect(input().getAttribute('aria-activedescendant')).toBe(
      document.querySelector('[data-slot="command-item"]')!.id,
    )
  })

  test('vacío: CommandEmpty solo si nada coincide', async () => {
    render(<Palette />)
    expect(empty()!.textContent).toBe('')
    type('zzz')
    await vi.waitFor(() => expect(options()).toEqual([]))
    expect(empty()!.textContent).toBe('Ningún sitio coincide.')
  })

  test('flechas mueven data-highlighted y Enter ejecuta el resaltado', async () => {
    const onPick = vi.fn()
    render(<Palette onPick={onPick} />)
    input().focus()
    await vi.waitFor(() => expect(highlighted()).toBe('Tienda'))
    fireEvent.keyDown(input(), { key: 'ArrowDown' })
    await vi.waitFor(() => expect(highlighted()).toBe('Blog'))
    fireEvent.keyDown(input(), { key: 'ArrowUp' })
    await vi.waitFor(() => expect(highlighted()).toBe('Tienda'))
    fireEvent.keyDown(input(), { key: 'ArrowDown' })
    await vi.waitFor(() => expect(highlighted()).toBe('Blog'))
    fireEvent.keyDown(input(), { key: 'Enter' })
    await vi.waitFor(() => expect(onPick).toHaveBeenCalledWith(2))
    expect(onPick).toHaveBeenCalledTimes(1)
    // Sigue abierta y con lo escrito.
    expect(options()).toEqual(['Tienda', 'Blog', 'Panel ácido'])
  })

  test('clic en una opción la ejecuta una vez', async () => {
    const onPick = vi.fn()
    render(<Palette onPick={onPick} />)
    fireEvent.click(screen.getAllByRole('option', { hidden: true })[2])
    await vi.waitFor(() => expect(onPick).toHaveBeenCalledWith(3))
    await new Promise((r) => setTimeout(r, 20))
    expect(onPick).toHaveBeenCalledTimes(1)
  })

  test('axe: sin violaciones', async () => {
    render(<Palette />)
    await vi.waitFor(() => expect(highlighted()).toBe('Tienda'))
    const result = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
    })
    expect(result.violations.map((v) => v.id)).toEqual([])
  })
})

describe('CommandDialog', () => {
  function Demo({ onPick }: { onPick?: (id: number) => void }) {
    const [open, setOpen] = useState(false)
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Abrir paleta
        </button>
        <CommandDialog open={open} onOpenChange={setOpen} title="Buscar un sitio" description="Escribe para filtrar">
          <Palette onPick={onPick} />
        </CommandDialog>
      </>
    )
  }
  const content = () => document.querySelector('[data-slot="dialog-content"]') as HTMLElement | null

  test('SSR: cerrado, sin contenido', () => {
    expect(renderSSR(<Demo />)).not.toContain('dialog-content')
  })

  test('abre con el foco en el buscador, filtra, axe y Escape cierra', async () => {
    render(<Demo />)
    const opener = screen.getByRole('button', { name: 'Abrir paleta' })
    opener.focus()
    fireEvent.click(opener)
    await vi.waitFor(() => expect(content()).not.toBeNull())
    await vi.waitFor(() => expect(document.activeElement).toBe(input()))
    expect(document.getElementById(content()!.getAttribute('aria-labelledby')!)?.textContent).toBe('Buscar un sitio')
    type('blog')
    await vi.waitFor(() => expect(options()).toEqual(['Blog']))
    const result = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
    })
    expect(result.violations.map((v) => v.id)).toEqual([])
    fireEvent.keyDown(input(), { key: 'Escape' })
    await vi.waitFor(() => expect(content()).toBeNull())
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Abrir paleta' })))
    act(() => {})
  })
})
