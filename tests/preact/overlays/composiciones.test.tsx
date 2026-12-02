import { act, fireEvent, render, screen } from '@testing-library/preact'
import axe from 'axe-core'
import { CircleHelp } from 'lucide-preact'
import { useState } from 'preact/hooks'
import { describe, expect, test, vi } from 'vitest'
import { AppDialog } from '../../../registry/preact/overlays/AppDialog'
import { AppDialogFooter } from '../../../registry/preact/overlays/AppDialogFooter'
import { AppSheet } from '../../../registry/preact/overlays/AppSheet'
import { ConfirmDialog } from '../../../registry/preact/overlays/ConfirmDialog'
import { FeedbackDialog } from '../../../registry/preact/overlays/FeedbackDialog'
import { renderSSR } from '../helpers'

const dialogContent = () => document.querySelector('[data-slot="dialog-content"]') as HTMLElement | null
const sheetContent = () => document.querySelector('[data-slot="sheet-content"]') as HTMLElement | null
const byRole = (name: string) => screen.getByRole('button', { name, hidden: true }) as HTMLButtonElement

async function expectNoViolations() {
  const result = await axe.run(document.body, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  })
  expect(result.violations.map((v) => v.id)).toEqual([])
}

function Controlled({ children }: { children: (open: boolean, setOpen: (open: boolean) => void) => any }) {
  const [open, setOpen] = useState(true)
  return children(open, setOpen)
}

describe('AppDialogFooter', () => {
  test('SSR con data-slot y sus botones', () => {
    const html = renderSSR(
      <AppDialogFooter>
        <button type="button">Ok</button>
      </AppDialogFooter>,
    )
    expect(html).toContain('data-slot="app-dialog-footer"')
    expect(html).toContain('flex-col-reverse')
  })
})

describe('AppDialog', () => {
  const Demo = (props: { busy?: boolean; onOpenChange?: (open: boolean) => void }) => (
    <AppDialog
      trigger={<button type="button">Abrir</button>}
      icon={CircleHelp}
      title="Título"
      description="Descripción"
      footer={<AppDialogFooter><button type="button">Listo</button></AppDialogFooter>}
      {...props}
    >
      <p>Cuerpo</p>
    </AppDialog>
  )

  test('SSR: solo el trigger', () => {
    const html = renderSSR(<Demo />)
    expect(html).toContain('data-slot="dialog-trigger"')
    expect(html).not.toContain('dialog-content')
  })

  test('con trigger abre sin open controlado; título, cuerpo, pie y data-layout', async () => {
    render(<Demo />)
    fireEvent.click(byRole('Abrir'))
    await vi.waitFor(() => expect(dialogContent()).not.toBeNull())
    const c = dialogContent()!
    expect(c.getAttribute('data-layout')).toBe('centered')
    expect(c.className).toContain('app-dialog')
    expect(document.getElementById(c.getAttribute('aria-labelledby')!)?.textContent).toBe('Título')
    expect(c.querySelector('.app-dialog-icon')).not.toBeNull()
    expect(c.textContent).toContain('Cuerpo')
    await expectNoViolations()
  })

  test('busy: Escape no cierra ni avisa', async () => {
    const onOpenChange = vi.fn()
    render(<Demo busy onOpenChange={onOpenChange} />)
    fireEvent.click(byRole('Abrir'))
    await vi.waitFor(() => expect(dialogContent()?.contains(document.activeElement)).toBe(true))
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    await new Promise((r) => setTimeout(r, 30))
    expect(dialogContent()).not.toBeNull()
    expect(onOpenChange).not.toHaveBeenCalledWith(false)
  })

  test('sin busy: Escape cierra', async () => {
    render(<Demo />)
    fireEvent.click(byRole('Abrir'))
    await vi.waitFor(() => expect(dialogContent()?.contains(document.activeElement)).toBe(true))
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    await vi.waitFor(() => expect(dialogContent()).toBeNull())
  })
})

describe('ConfirmDialog', () => {
  test('SSR cerrado sin contenido', () => {
    const html = renderSSR(
      <ConfirmDialog open={false} onOpenChange={() => {}} title="t" description="d" onConfirm={() => {}} />,
    )
    expect(html).not.toContain('dialog-content')
  })

  test('confirmar llama a la acción y cierra', async () => {
    const onConfirm = vi.fn()
    render(
      <Controlled>
        {(open, setOpen) => (
          <ConfirmDialog open={open} onOpenChange={setOpen} title="¿Borrar?" description="No se deshace" onConfirm={onConfirm} />
        )}
      </Controlled>,
    )
    await vi.waitFor(() => expect(dialogContent()).not.toBeNull())
    await expectNoViolations()
    fireEvent.click(byRole('Confirmar'))
    await vi.waitFor(() => expect(onConfirm).toHaveBeenCalledWith(''))
    await vi.waitFor(() => expect(dialogContent()).toBeNull())
  })

  test('cancelar cierra sin llamar', async () => {
    const onConfirm = vi.fn()
    render(
      <Controlled>
        {(open, setOpen) => (
          <ConfirmDialog open={open} onOpenChange={setOpen} title="¿Borrar?" description="d" onConfirm={onConfirm} />
        )}
      </Controlled>,
    )
    await vi.waitFor(() => expect(dialogContent()).not.toBeNull())
    fireEvent.click(byRole('Cancelar'))
    await vi.waitFor(() => expect(dialogContent()).toBeNull())
    expect(onConfirm).not.toHaveBeenCalled()
  })

  test('si onConfirm falla queda abierta', async () => {
    const onConfirm = vi.fn().mockRejectedValue(new Error('x'))
    render(
      <Controlled>
        {(open, setOpen) => (
          <ConfirmDialog open={open} onOpenChange={setOpen} title="t" description="d" onConfirm={onConfirm} />
        )}
      </Controlled>,
    )
    await vi.waitFor(() => expect(dialogContent()).not.toBeNull())
    fireEvent.click(byRole('Confirmar'))
    await vi.waitFor(() => expect(onConfirm).toHaveBeenCalled())
    await vi.waitFor(() => expect(byRole('Confirmar').disabled).toBe(false))
    expect(dialogContent()).not.toBeNull()
  })

  test('texto de confirmación: deshabilitado hasta que coincide (sin mayúsculas ni espacios)', async () => {
    const onConfirm = vi.fn()
    render(
      <Controlled>
        {(open, setOpen) => (
          <ConfirmDialog
            open={open}
            onOpenChange={setOpen}
            variant="destructive"
            title="t"
            description="d"
            confirmationText="BORRAR"
            onConfirm={onConfirm}
          />
        )}
      </Controlled>,
    )
    await vi.waitFor(() => expect(dialogContent()).not.toBeNull())
    expect(byRole('Confirmar').disabled).toBe(true)
    const input = screen.getByRole('textbox', { hidden: true }) as HTMLInputElement
    fireEvent.input(input, { target: { value: 'borr' } })
    expect(byRole('Confirmar').disabled).toBe(true)
    fireEvent.input(input, { target: { value: '  borrar ' } })
    await vi.waitFor(() => expect(byRole('Confirmar').disabled).toBe(false))
    await expectNoViolations()
    fireEvent.click(byRole('Confirmar'))
    await vi.waitFor(() => expect(onConfirm).toHaveBeenCalledWith('  borrar '))
  })
})

describe('FeedbackDialog', () => {
  test('SSR cerrado sin contenido', () => {
    const html = renderSSR(<FeedbackDialog open={false} onOpenChange={() => {}} title="t" description="d" />)
    expect(html).not.toContain('dialog-content')
  })

  test('muestra su variante, enfoca el botón y cierra', async () => {
    render(
      <Controlled>
        {(open, setOpen) => (
          <FeedbackDialog open={open} onOpenChange={setOpen} tone="success" title="Hecho" description="Se guardó">
            Detalle
          </FeedbackDialog>
        )}
      </Controlled>,
    )
    await vi.waitFor(() => expect(dialogContent()).not.toBeNull())
    const c = dialogContent()!
    expect(c.className).toContain('feedback-dialog')
    expect(c.className).toContain('[--app-dialog-tone:var(--green-color)]')
    expect(c.querySelector('[data-slot="feedback-dialog-details"]')?.textContent).toBe('Detalle')
    await vi.waitFor(() => expect(document.activeElement).toBe(byRole('Entendido')))
    await expectNoViolations()
    fireEvent.click(byRole('Entendido'))
    await vi.waitFor(() => expect(dialogContent()).toBeNull())
  })

  test('autoCloseMs: la cuenta atrás cierra al terminar', async () => {
    // jsdom no tiene Web Animations: una animación que termina enseguida.
    const animate = vi.fn((_keyframes: unknown, options: { duration: number }) => ({
      finished: Promise.resolve(options),
      pause: vi.fn(),
      play: vi.fn(),
      cancel: vi.fn(),
    }))
    const original = HTMLElement.prototype.animate
    HTMLElement.prototype.animate = animate as unknown as typeof original
    try {
      const onOpenChange = vi.fn()
      render(<FeedbackDialog open onOpenChange={onOpenChange} title="t" description="d" autoCloseMs={1000} />)
      await vi.waitFor(() => expect(document.querySelector('[data-slot="feedback-dialog-countdown"]')).not.toBeNull())
      await vi.waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
      expect(animate.mock.calls[0][1].duration).toBe(1000)
    } finally {
      HTMLElement.prototype.animate = original
    }
  })
})

describe('AppSheet', () => {
  test('SSR cerrado sin contenido', () => {
    const html = renderSSR(
      <AppSheet open={false} onOpenChange={() => {}} title="Hoja">
        x
      </AppSheet>,
    )
    expect(html).not.toContain('sheet-content')
  })

  test('título, cuerpo y ✕ cierra', async () => {
    render(
      <Controlled>
        {(open, setOpen) => (
          <AppSheet open={open} onOpenChange={setOpen} title="Editar" description="Datos" doneLabel="Listo">
            <p>Cuerpo</p>
          </AppSheet>
        )}
      </Controlled>,
    )
    await vi.waitFor(() => expect(sheetContent()).not.toBeNull())
    const c = sheetContent()!
    expect(c.getAttribute('data-side')).toBe('responsive')
    expect(document.getElementById(c.getAttribute('aria-labelledby')!)?.textContent).toBe('Editar')
    expect(c.querySelector('.app-sheet-body')?.textContent).toBe('Cuerpo')
    // initialFocus={false}: el foco va al panel, no a un campo.
    await vi.waitFor(() => expect(document.activeElement).toBe(c))
    await expectNoViolations()
    fireEvent.click(byRole('Cerrar'))
    await vi.waitFor(() => expect(sheetContent()).toBeNull(), { timeout: 2000 })
  })

  test('onBack muestra Volver y oculta la ✕', async () => {
    const onBack = vi.fn()
    render(
      <AppSheet open onOpenChange={() => {}} title="Hija" onBack={onBack}>
        x
      </AppSheet>,
    )
    await vi.waitFor(() => expect(sheetContent()).not.toBeNull())
    expect(screen.queryByRole('button', { name: 'Cerrar', hidden: true })).toBeNull()
    fireEvent.click(byRole('Volver'))
    expect(onBack).toHaveBeenCalled()
    act(() => {})
  })
})
