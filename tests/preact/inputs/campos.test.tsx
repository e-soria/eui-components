import { fireEvent, render, screen } from '@testing-library/preact'
import { describe, expect, test, vi } from 'vitest'
import { ColorField } from '../../../registry/preact/inputs/ColorField'
import { DateRangePicker } from '../../../registry/preact/inputs/DateRangePicker'
import { FieldFooter } from '../../../registry/preact/inputs/FieldFooter'
import { FieldLabel } from '../../../registry/preact/inputs/FieldLabel'
import { Fieldset } from '../../../registry/preact/inputs/Fieldset'
import { Input } from '../../../registry/preact/inputs/Input'
import { PasswordField } from '../../../registry/preact/inputs/PasswordField'
import { Textarea } from '../../../registry/preact/inputs/Textarea'
import { TextareaField } from '../../../registry/preact/inputs/TextareaField'
import { TextField } from '../../../registry/preact/inputs/TextField'
import { expectNoA11yViolations, renderSSR } from '../helpers'

const COLORS = [
  { value: '#3b82f6', label: 'Azul' },
  { value: '#22c55e', label: 'Verde' },
]

// Un caso por componente exportado: el JSX mínimo válido y el data-slot que debe aparecer.
const CASES: Array<[string, () => any, string]> = [
  ['Input', () => <Input aria-label="Buscar" />, 'input'],
  ['Textarea', () => <Textarea aria-label="Notas" />, 'textarea'],
  [
    'FieldLabel',
    () => (
      <div>
        <FieldLabel htmlFor="x" required>Nombre</FieldLabel>
        <input id="x" />
      </div>
    ),
    'field-label',
  ],
  ['FieldFooter (pista)', () => <FieldFooter id="f" hint="Pista" />, 'field-footer'],
  ['FieldFooter (error)', () => <FieldFooter id="f" error="Mal" />, 'field-footer'],
  ['Fieldset', () => <Fieldset legend="Permisos"><input type="checkbox" aria-label="Leer" /></Fieldset>, 'fieldset'],
  ['Fieldset (legend)', () => <Fieldset legend="Permisos">x</Fieldset>, 'fieldset-legend'],
  ['TextField', () => <TextField label="Nombre" hint="Como en el DNI" />, 'text-field'],
  ['TextareaField', () => <TextareaField label="Notas" error="Obligatorio" />, 'textarea-field'],
  ['PasswordField', () => <PasswordField label="Clave" />, 'password-field'],
  ['ColorField', () => <ColorField label="Color" options={COLORS} defaultValue="#3b82f6" allowCustom />, 'color-field'],
  ['DateRangePicker', () => <DateRangePicker value={{ from: '2026-01-01' }} onChange={() => {}} />, 'date-range-picker'],
]

describe.each(CASES)('%s', (_name, make, slot) => {
  test('SSR sin style y con data-slot', () => expect(renderSSR(make())).toContain(`data-slot="${slot}"`))
  test('axe', () => expectNoA11yViolations(make()))
})

// El label lleva el sufijo `(opcional)` dentro, así que forma parte del nombre accesible.
test('TextField: label asociado y onInput', () => {
  const onInput = vi.fn()
  render(<TextField label="Nombre" onInput={onInput} />)
  const input = screen.getByLabelText('Nombre (opcional)')
  fireEvent.input(input, { target: { value: 'Ana' } })
  expect(onInput).toHaveBeenCalled()
})

test('TextField: error enlazado con aria-describedby y aria-invalid', () => {
  render(<TextField label="Email" error="Obligatorio" />)
  const input = screen.getByLabelText('Email (opcional)')
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(document.getElementById(input.getAttribute('aria-describedby')!.split(' ')[0])?.textContent).toContain('Obligatorio')
})

test('TextareaField: error enlazado', () => {
  render(<TextareaField label="Notas" error="Falta" />)
  const textarea = screen.getByLabelText('Notas (opcional)')
  expect(textarea.getAttribute('aria-invalid')).toBe('true')
  expect(document.getElementById(textarea.getAttribute('aria-describedby')!)?.textContent).toContain('Falta')
})

test('PasswordField: el botón muestra y oculta la contraseña', () => {
  render(<PasswordField label="Clave" />)
  const input = screen.getByLabelText('Clave (opcional)') as HTMLInputElement
  expect(input.type).toBe('password')
  const toggle = screen.getByRole('button', { name: 'Mostrar contraseña' })
  expect(toggle.getAttribute('aria-pressed')).toBe('false')
  fireEvent.click(toggle)
  expect(input.type).toBe('text')
  expect(toggle.getAttribute('aria-pressed')).toBe('true')
})

test('Fieldset: fieldset y legend nativos', () => {
  const html = renderSSR(<Fieldset legend="Permisos">x</Fieldset>)
  expect(html).toMatch(/^<fieldset/)
  expect(html).toContain('<legend')
})

test('FieldLabel: sufijos obligatorio y opcional', () => {
  expect(renderSSR(<FieldLabel required>N</FieldLabel>)).toContain('(obligatorio)')
  expect(renderSSR(<FieldLabel>N</FieldLabel>)).toContain('(opcional)')
  expect(renderSSR(<FieldLabel hideRequiredHint>N</FieldLabel>)).not.toContain('(opcional)')
})

test('ColorField: elegir una muestra llama a onValueChange y la marca', () => {
  const onValueChange = vi.fn()
  render(<ColorField label="Color" options={COLORS} defaultValue="#3b82f6" onValueChange={onValueChange} />)
  const verde = screen.getByRole('radio', { name: 'Verde' }) as HTMLInputElement
  fireEvent.click(verde)
  expect(onValueChange).toHaveBeenCalledWith('#22c55e')
  expect(verde.checked).toBe(true)
})

test('ColorField: las muestras se pintan en el cliente con su color', () => {
  const { container } = render(<ColorField label="Color" options={COLORS} />)
  const swatch = container.querySelector('.color-field__swatch') as HTMLElement
  expect(swatch.style.backgroundColor).toBe('rgb(59, 130, 246)')
})

test('ColorField: el selector propio elige un color fuera de la lista', () => {
  const onValueChange = vi.fn()
  render(<ColorField label="Color" options={COLORS} allowCustom onValueChange={onValueChange} />)
  fireEvent.input(screen.getByLabelText('Elegir otro color'), { target: { value: '#ff0000' } })
  expect(onValueChange).toHaveBeenCalledWith('#ff0000')
  expect((screen.getByRole('radio', { name: 'Otro color' }) as HTMLInputElement).checked).toBe(true)
})

test('DateRangePicker: cambiar una punta llama a onChange con el rango', () => {
  const onChange = vi.fn()
  render(<DateRangePicker value={{ from: '2026-01-01' }} onChange={onChange} />)
  fireEvent.input(screen.getByLabelText('Hasta'), { target: { value: '2026-02-01' } })
  expect(onChange).toHaveBeenCalledWith({ from: '2026-01-01', to: '2026-02-01' })
})
