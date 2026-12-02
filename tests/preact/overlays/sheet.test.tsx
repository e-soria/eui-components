import { fireEvent, render, screen } from '@testing-library/preact'
import axe from 'axe-core'
import { useState } from 'preact/hooks'
import { describe, expect, test, vi } from 'vitest'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '../../../registry/preact/overlays/Dialog'
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../../../registry/preact/overlays/Sheet'
import { renderSSR } from '../helpers'

type DemoProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: { reason?: string }) => void
  side?: 'top' | 'bottom' | 'left' | 'right' | 'responsive'
  showCloseButton?: boolean
  nested?: boolean
}

function Demo({ side, showCloseButton, nested, ...props }: DemoProps) {
  return (
    <Sheet {...props}>
      <SheetTrigger>Filtros</SheetTrigger>
      <SheetContent side={side} showCloseButton={showCloseButton}>
        <SheetHeader>
          <SheetTitle>Filtrar</SheetTitle>
          <SheetDescription>Elige qué ver</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <button type="button">Primero</button>
          {nested ? (
            <Dialog>
              <DialogTrigger>Confirmar</DialogTrigger>
              <DialogContent>
                <DialogTitle>¿Aplicar?</DialogTitle>
                <button type="button">Sí</button>
              </DialogContent>
            </Dialog>
          ) : null}
        </SheetBody>
        <SheetFooter>
          <SheetClose>Listo</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

// Con un modal abierto lo de debajo queda aria-hidden: se busca también entre lo oculto.
const byRole = (name: string) => screen.getByRole('button', { name, hidden: true }) as HTMLElement
const content = () => document.querySelector('[data-slot="sheet-content"]') as HTMLElement | null
const overlay = () => document.querySelector('[data-slot="sheet-overlay"]') as HTMLElement | null
const dialogContent = () => document.querySelector('[data-slot="dialog-content"]') as HTMLElement | null

async function open() {
  byRole('Filtros').focus()
  fireEvent.click(byRole('Filtros'))
  await vi.waitFor(() => expect(content()).not.toBeNull())
  await vi.waitFor(() => expect(content()!.contains(document.activeElement)).toBe(true))
}
const escape = () => fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })

describe('Sheet', () => {
  test('SSR: solo el trigger, sin contenido y sin style=', () => {
    expect(renderSSR(<Demo />)).toContain('data-slot="sheet-trigger"')
    expect(renderSSR(<Demo defaultOpen />)).not.toContain('sheet-content')
  })

  test('abrir: en body, foco dentro, lado y partes', async () => {
    render(<Demo side="bottom" />)
    await open()
    expect(content()!.parentElement!.parentElement).toBe(document.body)
    expect(content()!.getAttribute('data-side')).toBe('bottom')
    expect(content()!.className).toContain('inset-x-0 bottom-0')
    for (const slot of ['sheet-header', 'sheet-body', 'sheet-footer', 'sheet-title', 'sheet-description']) {
      expect(document.querySelector(`[data-slot="${slot}"]`)).not.toBeNull()
    }
    expect(overlay()).not.toBeNull()
  })

  test('modal: role, aria-modal y título enlazado', async () => {
    render(<Demo />)
    await open()
    const c = content()!
    expect(c.getAttribute('role')).toBe('dialog')
    expect(c.getAttribute('aria-modal')).toBe('true')
    expect(document.getElementById(c.getAttribute('aria-labelledby')!)?.textContent).toBe('Filtrar')
    expect(document.getElementById(c.getAttribute('aria-describedby')!)?.textContent).toBe('Elige qué ver')
  })

  test('entrada: data-starting-style al montar y luego se quita', async () => {
    render(<Demo />)
    let startedWith: boolean | null = null
    const observer = new MutationObserver(() => {
      if (startedWith === null && content()) startedWith = content()!.hasAttribute('data-starting-style')
    })
    observer.observe(document.body, { childList: true, subtree: true })
    fireEvent.click(byRole('Filtros'))
    await vi.waitFor(() => expect(content()).not.toBeNull())
    observer.disconnect()
    expect(startedWith).toBe(true)
    await vi.waitFor(() => expect(content()!.hasAttribute('data-starting-style')).toBe(false))
    expect(content()!.hasAttribute('data-open')).toBe(true)
  })

  test('Escape cierra, pasa por data-ending-style, se desmonta y el foco vuelve al trigger', async () => {
    render(<Demo />)
    await open()
    const node = content()!
    const seen: boolean[] = []
    const observer = new MutationObserver(() => seen.push(node.hasAttribute('data-ending-style')))
    observer.observe(node, { attributes: true })
    escape()
    await vi.waitFor(() => expect(content()).toBeNull())
    observer.disconnect()
    expect(seen).toContain(true)
    await vi.waitFor(() => expect(document.activeElement).toBe(byRole('Filtros')))
  })

  test('clic fuera cierra', async () => {
    render(<Demo />)
    await open()
    fireEvent.pointerDown(overlay()!)
    fireEvent.click(overlay()!)
    await vi.waitFor(() => expect(content()).toBeNull())
    await vi.waitFor(() => expect(document.activeElement).toBe(byRole('Filtros')))
  })

  test('el botón Cerrar y SheetClose cierran', async () => {
    render(<Demo />)
    await open()
    const x = byRole('Cerrar')
    expect(x.getAttribute('data-slot')).toBe('sheet-close')
    fireEvent.click(x)
    await vi.waitFor(() => expect(content()).toBeNull())
    await open()
    fireEvent.click(byRole('Listo'))
    await vi.waitFor(() => expect(content()).toBeNull())
  })

  test('sin botón Cerrar con showCloseButton={false}', async () => {
    render(<Demo showCloseButton={false} />)
    await open()
    expect(screen.queryByRole('button', { name: 'Cerrar', hidden: true })).toBeNull()
  })

  test('el foco queda atrapado: Tab desde el último vuelve al primero', async () => {
    render(<Demo />)
    await open()
    const last = byRole('Cerrar')
    last.focus()
    fireEvent.keyDown(last, { key: 'Tab' })
    await vi.waitFor(() => expect(document.activeElement).toBe(byRole('Primero')))
  })

  test('controlado: (open, details) y la prop manda', async () => {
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
    await open()
    expect(onOpenChange).toHaveBeenLastCalledWith(true, {})
    escape()
    await vi.waitFor(() => expect(content()).toBeNull())
    expect(onOpenChange).toHaveBeenLastCalledWith(false, {})
  })

  test('diálogo dentro de la hoja: Escape cierra solo el diálogo y el foco vuelve a la hoja', async () => {
    render(<Demo nested />)
    await open()
    byRole('Confirmar').focus()
    fireEvent.click(byRole('Confirmar'))
    await vi.waitFor(() => expect(dialogContent()?.contains(document.activeElement)).toBe(true))
    // Los dos en body; el diálogo, abierto después, queda encima.
    expect(dialogContent()!.parentElement!.parentElement).toBe(document.body)
    escape()
    await vi.waitFor(() => expect(dialogContent()).toBeNull())
    expect(content()).not.toBeNull()
    await vi.waitFor(() => expect(document.activeElement).toBe(byRole('Confirmar')))
    escape()
    await vi.waitFor(() => expect(content()).toBeNull())
  })

  test('history.back() cierra la hoja abierta', async () => {
    render(<Demo />)
    await open()
    window.history.back()
    await vi.waitFor(() => expect(content()).toBeNull())
  })

  test('axe abierto: sin violaciones', async () => {
    render(<Demo />)
    await open()
    const result = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
    })
    expect(result.violations.map((v) => v.id)).toEqual([])
  })
})
