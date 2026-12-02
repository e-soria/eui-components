import { act, fireEvent, render, screen } from '@testing-library/preact'
import axe from 'axe-core'
import { useState } from 'preact/hooks'
import { describe, expect, test, vi } from 'vitest'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '../../../registry/preact/overlays/Dialog'
import { clickOutside, renderSSR } from '../helpers'

type DemoProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: { reason?: string }) => void
  withTitle?: boolean
}

function Demo({ withTitle = true, ...props }: DemoProps) {
  return (
    <Dialog {...props}>
      <DialogTrigger>Abrir</DialogTrigger>
      <DialogContent>
        {withTitle ? <DialogTitle>Borrar</DialogTitle> : null}
        <DialogDescription>¿Seguro?</DialogDescription>
        <button type="button">Cancelar</button>
        <button type="button">Aceptar</button>
      </DialogContent>
    </Dialog>
  )
}

// Con el modal abierto el resto de la página queda aria-hidden: se busca también entre lo oculto.
const trigger = () => screen.getByRole('button', { name: 'Abrir', hidden: true }) as HTMLElement
const content = () => document.querySelector('[data-slot="dialog-content"]') as HTMLElement | null
const overlay = () => document.querySelector('[data-slot="dialog-overlay"]') as HTMLElement | null

async function open() {
  trigger().focus()
  fireEvent.click(trigger())
  await vi.waitFor(() => expect(content()).not.toBeNull())
  await vi.waitFor(() => expect(content()!.contains(document.activeElement)).toBe(true))
}

async function escape() {
  fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
}

describe('Dialog', () => {
  test('SSR: solo el trigger, sin contenido y sin style=', () => {
    const html = renderSSR(<Demo />)
    expect(html).toContain('data-slot="dialog-trigger"')
    expect(html).not.toContain('dialog-content')
    const openHtml = renderSSR(<Demo defaultOpen />)
    expect(openHtml).not.toContain('dialog-content')
  })

  test('abrir: el contenido va a document.body y el foco entra', async () => {
    render(<Demo />)
    expect(trigger().getAttribute('aria-haspopup')).toBe('dialog')
    await open()
    expect(content()!.parentElement!.parentElement).toBe(document.body)
    expect(document.activeElement?.textContent).toBe('Cancelar')
    expect(content()!.hasAttribute('data-open')).toBe(true)
    expect(overlay()!.hasAttribute('data-open')).toBe(true)
    expect(trigger().hasAttribute('data-popup-open')).toBe(true)
    // Modal: lo de debajo queda fuera del árbol accesible.
    await vi.waitFor(() => expect(trigger().closest('[aria-hidden="true"]')).not.toBeNull())
  })

  test('modal: role, aria-modal, título y descripción enlazados', async () => {
    render(<Demo />)
    await open()
    const c = content()!
    expect(c.getAttribute('role')).toBe('dialog')
    expect(c.getAttribute('aria-modal')).toBe('true')
    expect(document.getElementById(c.getAttribute('aria-labelledby')!)?.textContent).toBe('Borrar')
    expect(document.getElementById(c.getAttribute('aria-describedby')!)?.textContent).toBe('¿Seguro?')
  })

  test('sin título no emite aria-labelledby', async () => {
    render(<Demo withTitle={false} />)
    await open()
    expect(content()!.hasAttribute('aria-labelledby')).toBe(false)
  })

  test('Escape cierra, se desmonta y el foco vuelve al trigger', async () => {
    render(<Demo />)
    await open()
    await escape()
    await vi.waitFor(() => expect(content()).toBeNull())
    expect(overlay()).toBeNull()
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger()))
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
  })

  test('clic fuera cierra (base-ui lo permite) y el foco vuelve al trigger', async () => {
    render(<Demo />)
    await open()
    await clickOutside(overlay, content)
    await vi.waitFor(() => expect(content()).toBeNull())
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger()))
  })

  test('clic fuera con un solo intento: tras esperar a que el listener se adjunte, cierra', async () => {
    render(<Demo />)
    await open()
    // Zag adjunta el listener de fuera un frame y un setTimeout(0) después de abrir.
    await new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
    fireEvent.pointerDown(overlay()!)
    fireEvent.click(overlay()!)
    await vi.waitFor(() => expect(content()).toBeNull())
  })

  test('el foco queda atrapado: Tab desde el último vuelve al primero', async () => {
    render(<Demo />)
    await open()
    const accept = screen.getByRole('button', { name: 'Aceptar' })
    accept.focus()
    fireEvent.keyDown(accept, { key: 'Tab' })
    await vi.waitFor(() => expect(document.activeElement?.textContent).toBe('Cancelar'))
  })

  test('animación de salida: al cerrar queda con data-closed hasta desmontarse', async () => {
    render(<Demo />)
    await open()
    const node = content()!
    const seen: boolean[] = []
    const observer = new MutationObserver(() => seen.push(node.hasAttribute('data-closed')))
    observer.observe(node, { attributes: true })
    await escape()
    await vi.waitFor(() => expect(content()).toBeNull())
    observer.disconnect()
    expect(seen).toContain(true)
  })

  test('controlado: la prop manda y onOpenChange avisa (open, details)', async () => {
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
    await escape()
    await vi.waitFor(() => expect(onOpenChange).toHaveBeenLastCalledWith(false, {}))
    await vi.waitFor(() => expect(content()).toBeNull())
  })

  test('controlado sin actualizar el estado: Escape avisa pero no cierra', async () => {
    const onOpenChange = vi.fn()
    render(<Demo open onOpenChange={onOpenChange} />)
    await vi.waitFor(() => expect(content()).not.toBeNull())
    await vi.waitFor(() => expect(content()!.contains(document.activeElement)).toBe(true))
    await escape()
    await vi.waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false, {}))
    expect(content()).not.toBeNull()
  })

  test('history.back() cierra el abierto', async () => {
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

  test('desmontar abierto no deja nada en body', async () => {
    const { unmount } = render(<Demo />)
    await open()
    act(() => unmount())
    await vi.waitFor(() => expect(content()).toBeNull())
  })
})
