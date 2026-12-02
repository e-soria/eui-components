import { act, fireEvent, render, screen } from '@testing-library/preact'
import { useState } from 'preact/hooks'
import { afterEach, describe, expect, test, vi } from 'vitest'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '../../../registry/preact/inputs/Select'
import { SelectField } from '../../../registry/preact/inputs/SelectField'
import { expectNoA11yViolations, renderSSR } from '../helpers'

const fruits = [
  { value: 'apple', label: 'Manzana' },
  { value: 'banana', label: 'Plátano' },
  { value: 'cherry', label: 'Cereza' },
]

type DemoProps = {
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  withItems?: boolean
  name?: string
}

function Demo({ withItems, ...props }: DemoProps) {
  return (
    <Select {...props} items={withItems ? fruits : undefined}>
      <SelectTrigger aria-label="Fruta">
        <SelectValue placeholder="Elige" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Frutas</SelectLabel>
          {fruits.map((f) => (
            <SelectItem key={f.value} value={f.value}>
              {f.label}
            </SelectItem>
          ))}
        </SelectGroup>
        <SelectSeparator />
      </SelectContent>
    </Select>
  )
}

const trigger = () => screen.getByRole('combobox') as HTMLElement
const listbox = () => document.querySelector('[data-slot="select-content"]') as HTMLElement
const option = (label: string) => screen.getByRole('option', { name: label }) as HTMLElement
const highlighted = () => document.querySelector('[data-slot="select-item"][data-highlighted]')?.textContent

async function open() {
  fireEvent.click(trigger())
  await vi.waitFor(() => expect(trigger().getAttribute('aria-expanded')).toBe('true'))
  await vi.waitFor(() => expect(listbox().hidden).toBe(false))
}

const isOpen = () => trigger().getAttribute('aria-expanded') === 'true'

afterEach(() => {
  document.body.innerHTML = ''
})

describe('Select', () => {
  test('SSR: trigger con data-slot, sin style y sin opciones', () => {
    const html = renderSSR(<Demo defaultValue="banana" name="fruta" />)
    expect(html).toContain('data-slot="select-trigger"')
    expect(html).toContain('data-slot="select-value"')
    expect(html).not.toContain('role="option"')
    expect(html).not.toContain('role="listbox"')
    expect(html).not.toContain('data-slot="select-content"')
    // el label elegido ya sale en el servidor
    expect(html).toContain('Plátano')
  })

  test('clic abre: aria-expanded, data-popup-open y listbox en body', async () => {
    render(<Demo />)
    expect(trigger().hasAttribute('data-popup-open')).toBe(false)
    await open()
    expect(trigger().hasAttribute('data-popup-open')).toBe(true)
    expect(screen.getByRole('listbox').parentElement?.parentElement).toBe(document.body)
    expect(listbox().hasAttribute('data-open')).toBe(true)
    expect(listbox().getAttribute('data-side')).toBe('bottom')
    expect(listbox().getAttribute('data-align')).toBe('center')
  })

  test.each([
    ['Enter', { key: 'Enter', code: 'Enter' }],
    ['Espacio', { key: ' ', code: 'Space' }],
    ['flecha abajo', { key: 'ArrowDown', code: 'ArrowDown' }],
  ])('%s abre con el foco en el trigger', async (_name, key) => {
    render(<Demo />)
    trigger().focus()
    fireEvent.keyDown(trigger(), key)
    await vi.waitFor(() => expect(isOpen()).toBe(true))
  })

  test('flechas, Home y End mueven data-highlighted; Enter elige y cierra', async () => {
    const onValueChange = vi.fn()
    render(<Demo onValueChange={onValueChange} />)
    await open()
    const lb = screen.getByRole('listbox')
    fireEvent.keyDown(lb, { key: 'ArrowDown' })
    await vi.waitFor(() => expect(highlighted()).toBe('Manzana'))
    fireEvent.keyDown(lb, { key: 'ArrowDown' })
    await vi.waitFor(() => expect(highlighted()).toBe('Plátano'))
    fireEvent.keyDown(lb, { key: 'End' })
    await vi.waitFor(() => expect(highlighted()).toBe('Cereza'))
    fireEvent.keyDown(lb, { key: 'Home' })
    await vi.waitFor(() => expect(highlighted()).toBe('Manzana'))
    fireEvent.keyDown(lb, { key: 'ArrowDown' })
    await vi.waitFor(() => expect(highlighted()).toBe('Plátano'))
    fireEvent.keyDown(lb, { key: 'Enter' })
    await vi.waitFor(() => expect(onValueChange).toHaveBeenCalledWith('banana'))
    await vi.waitFor(() => expect(isOpen()).toBe(false))
    expect(trigger().textContent).toContain('Plátano')
    expect(trigger().hasAttribute('data-popup-open')).toBe(false)
  })

  test('elegir con teclado devuelve el foco al trigger y notifica onOpenChange', async () => {
    const onOpenChange = vi.fn()
    render(
      <Select onOpenChange={onOpenChange}>
        <SelectTrigger aria-label="Fruta">
          <SelectValue placeholder="Elige" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Manzana</SelectItem>
          <SelectItem value="banana">Plátano</SelectItem>
        </SelectContent>
      </Select>,
    )
    trigger().focus()
    fireEvent.keyDown(trigger(), { key: 'ArrowDown', code: 'ArrowDown' })
    await vi.waitFor(() => expect(isOpen()).toBe(true))
    const lb = screen.getByRole('listbox')
    fireEvent.keyDown(lb, { key: 'ArrowDown' })
    fireEvent.keyDown(lb, { key: 'Enter' })
    await vi.waitFor(() => expect(isOpen()).toBe(false))
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger()))
    expect(onOpenChange.mock.calls.map((c) => c[0])).toEqual([true, false])
  })

  test('Escape cierra sin cambiar el valor', async () => {
    const onValueChange = vi.fn()
    render(<Demo defaultValue="apple" onValueChange={onValueChange} />)
    await open()
    const lb = screen.getByRole('listbox')
    fireEvent.keyDown(lb, { key: 'ArrowDown' })
    fireEvent.keyDown(lb, { key: 'Escape' })
    await vi.waitFor(() => expect(isOpen()).toBe(false))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(trigger().textContent).toContain('Manzana')
  })

  test('clic fuera cierra', async () => {
    render(
      <div>
        <button type="button">fuera</button>
        <Demo />
      </div>,
    )
    await open()
    const outside = screen.getByText('fuera')
    // Zag adjunta el listener de fuera un frame y un setTimeout(0) después de abrir.
    await new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
    fireEvent.pointerDown(outside)
    fireEvent.click(outside)
    await vi.waitFor(() => expect(isOpen()).toBe(false))
  })

  test('clic en una opción elige: data-selected en el ítem', async () => {
    const onValueChange = vi.fn()
    render(<Demo onValueChange={onValueChange} />)
    await open()
    fireEvent.click(option('Cereza'))
    await vi.waitFor(() => expect(onValueChange).toHaveBeenCalledWith('cherry'))
    await open()
    expect(option('Cereza').hasAttribute('data-selected')).toBe(true)
    expect(option('Manzana').hasAttribute('data-selected')).toBe(false)
  })

  test.each([
    ['hijos', false],
    ['items', true],
  ])('búsqueda al teclear con el trigger cerrado (colección de %s)', async (_n, withItems) => {
    const onValueChange = vi.fn()
    render(<Demo withItems={withItems} onValueChange={onValueChange} />)
    trigger().focus()
    fireEvent.keyDown(trigger(), { key: 'c', code: 'KeyC' })
    await vi.waitFor(() => expect(onValueChange).toHaveBeenCalledWith('cherry'))
    expect(isOpen()).toBe(false)
    await vi.waitFor(() => expect(trigger().textContent).toContain('Cereza'))
  })

  test('controlado: onValueChange recibe un string y SelectValue muestra el label', async () => {
    const onValueChange = vi.fn()
    function Host() {
      const [value, setValue] = useState<string | null>('apple')
      return (
        <Demo
          value={value}
          onValueChange={(v) => {
            onValueChange(v)
            setValue(v)
          }}
        />
      )
    }
    render(<Host />)
    expect(trigger().textContent).toContain('Manzana')
    expect(trigger().textContent).not.toContain('apple')
    await open()
    fireEvent.click(option('Plátano'))
    await vi.waitFor(() => expect(onValueChange).toHaveBeenCalledWith('banana'))
    expect(typeof onValueChange.mock.calls[0][0]).toBe('string')
    await vi.waitFor(() => expect(trigger().textContent).toContain('Plátano'))
  })

  test('controlado sin actualizar: no cambia', async () => {
    const onValueChange = vi.fn()
    render(<Demo value="apple" onValueChange={onValueChange} />)
    await open()
    fireEvent.click(option('Cereza'))
    await vi.waitFor(() => expect(onValueChange).toHaveBeenCalledWith('cherry'))
    await act(async () => {})
    expect(trigger().textContent).toContain('Manzana')
  })

  test('placeholder y data-placeholder sin valor; valor fuera de la colección se ve crudo', () => {
    const { unmount } = render(<Demo />)
    expect(trigger().textContent).toContain('Elige')
    expect(trigger().hasAttribute('data-placeholder')).toBe(true)
    act(() => unmount())
    render(<Demo value="kiwi" />)
    expect(trigger().textContent).toContain('kiwi')
    expect(trigger().hasAttribute('data-placeholder')).toBe(false)
  })

  test('items y hijos dan la misma colección', async () => {
    const labels = async (withItems: boolean) => {
      const { unmount } = render(<Demo withItems={withItems} defaultValue="cherry" />)
      const text = trigger().textContent
      await open()
      const opts = screen.getAllByRole('option').map((o) => [o.getAttribute('data-value'), o.textContent])
      act(() => unmount())
      document.body.innerHTML = ''
      return { text, opts }
    }
    expect(await labels(true)).toEqual(await labels(false))
  })

  test('items como Record<value, label>', () => {
    render(
      <Select items={{ a: 'Uno', b: 'Dos' }} defaultValue="b">
        <SelectTrigger aria-label="N">
          <SelectValue />
        </SelectTrigger>
      </Select>,
    )
    expect(trigger().textContent).toContain('Dos')
  })

  test('el select nativo oculto no lleva style y envía el valor', () => {
    const { container } = render(<Demo name="fruta" defaultValue="banana" />)
    const select = container.querySelector('select') as HTMLSelectElement
    expect(select.getAttribute('style')).toBeNull()
    expect(select.classList.contains('sr-only')).toBe(true)
    expect(select.name).toBe('fruta')
    expect(select.value).toBe('banana')
  })

  test('axe, cerrado y abierto', async () => {
    await expectNoA11yViolations(<Demo defaultValue="apple" />)
    document.body.innerHTML = ''
    render(<Demo defaultValue="apple" />)
    await open()
    const axe = (await import('axe-core')).default
    // en body: el listbox vive en el Portal. region es de página, no del componente.
    const result = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
    })
    expect(result.violations.map((v) => v.id)).toEqual([])
  })

  test('desmontar sin errores', async () => {
    const error = vi.spyOn(console, 'error')
    const { unmount } = render(<Demo />)
    await open()
    act(() => unmount())
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })
})

describe('SelectField', () => {
  const options = [
    { value: 'es', label: 'España' },
    { value: 'ar', label: 'Argentina' },
  ]

  test('SSR sin style y con data-slot', () => {
    const html = renderSSR(<SelectField label="País" options={options} value="es" onChange={() => {}} />)
    expect(html).toContain('data-slot="select-field"')
    expect(html).toContain('España')
  })

  test('axe con error', () =>
    expectNoA11yViolations(
      <SelectField label="País" options={options} value={null} onChange={() => {}} error="Obligatorio" />,
    ))

  test('el label apunta al trigger y el error queda enlazado', () => {
    render(<SelectField label="País" options={options} value={null} onChange={() => {}} error="Obligatorio" />)
    const el = screen.getByLabelText(/^País/)
    expect(el).toBe(trigger())
    const describedBy = el.getAttribute('aria-describedby')!
    expect(document.getElementById(describedBy)?.textContent).toBe('Obligatorio')
    expect(el.getAttribute('aria-invalid')).toBe('true')
  })

  test('id propio llega al trigger', () => {
    render(<SelectField id="pais" label="País" options={options} value={null} onChange={() => {}} />)
    expect(trigger().id).toBe('pais')
  })

  test('onChange recibe el valor de la opción', async () => {
    const onChange = vi.fn()
    render(<SelectField label="País" options={options} value={null} onChange={onChange} placeholder="Elige" />)
    expect(trigger().textContent).toContain('Elige')
    await open()
    fireEvent.click(option('Argentina'))
    await vi.waitFor(() => expect(onChange).toHaveBeenCalledWith('ar'))
  })

  test('valueLabel se muestra si el valor no está entre las opciones', () => {
    render(
      <SelectField
        label="País"
        options={options}
        value={'fr' as 'es'}
        valueLabel="Francia"
        onChange={() => {}}
      />,
    )
    expect(trigger().textContent).toContain('Francia')
  })
})
