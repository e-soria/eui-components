import type { ComponentChildren } from 'preact'
import { useLayoutEffect, useRef, useState } from 'preact/hooks'

import { cn } from '../utils/cn'
import { FieldFooter } from './FieldFooter'
import { FieldLabel } from './FieldLabel'
import { useStableId } from '../utils/useStableId'

export type ColorOption = {
  /** Color en hex (`#3b82f6`): es lo que viaja en el formulario. */
  value: string
  /** Lo que dice el lector de pantalla, porque una muestra no tiene texto. */
  label: string
}

type ColorFieldProps = {
  label: string
  /** Nombre del campo en el `FormData`. */
  name?: string
  options: ReadonlyArray<ColorOption>
  /** Controlado; sin él, el campo guarda su propio valor desde `defaultValue`. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Añade una última muestra que abre el selector de color del sistema. */
  allowCustom?: boolean
  customLabel?: string
  customPickerLabel?: string
  required?: boolean
  hideRequiredHint?: boolean
  error?: string
  hint?: ComponentChildren
  className?: string

  class?: string
}

// Color con el que abre el selector mientras no se haya elegido uno propio.
const CUSTOM_FALLBACK = '#808080'

// La muestra propia sin elegir: un selector de color no se dibuja como un círculo gris.
const CUSTOM_SPECTRUM =
  'conic-gradient(from 180deg, #ef4444, #f59e0b, #22c55e, #06b6d4, #3b82f6, #8b5cf6, #ec4899, #ef4444)'

const isSameColor = (firstColor: string, secondColor: string): boolean =>
  firstColor.toLowerCase() === secondColor.toLowerCase()

// Lo elegido se marca con un contorno y nunca con otro color: el color de la muestra es el valor.
// El fondo se pone desde el cliente por CSSOM: un atributo `style` en el HTML lo bloquea la CSP estricta.
const ColorSwatch = ({ color, image }: { color?: string; image?: string }) => {
  const swatchRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const swatch = swatchRef.current
    if (!swatch) return
    swatch.style.backgroundColor = color ?? ''
    swatch.style.backgroundImage = image ?? ''
  }, [color, image])

  return (
    <span
      ref={swatchRef}
      aria-hidden="true"
      className="color-field__swatch block size-11 rounded-full border border-border transition-transform duration-150 peer-checked:outline-2 peer-checked:outline-offset-2 peer-checked:outline-foreground peer-hover:scale-110 peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50"
    />
  )
}

/** Elegir un color entre muestras, con radios nativos y una muestra propia opcional. */
export const ColorField = ({
  label,
  name,
  options,
  value,
  defaultValue = '',
  onValueChange,
  allowCustom = false,
  customLabel = 'Otro color',
  customPickerLabel = 'Elegir otro color',
  required,
  hideRequiredHint,
  error,
  hint,
  className,
  class: classProp,
}: ColorFieldProps) => {
  const labelId = useStableId()
  const footerId = useStableId()
  const generatedName = useStableId()
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)

  const selectedValue = value ?? uncontrolledValue
  const isCustomChosen =
    selectedValue !== '' && !options.some((option) => isSameColor(option.value, selectedValue))

  // Aparte del valor, para que elegir una muestra después no pierda el color propio.
  const [customValue, setCustomValue] = useState(isCustomChosen ? selectedValue : '')
  const customOrFallback = customValue || CUSTOM_FALLBACK

  const selectColor = (nextValue: string): void => {
    if (value === undefined) setUncontrolledValue(nextValue)
    onValueChange?.(nextValue)
  }

  return (
    <div data-slot="color-field" className={cn('color-field flex flex-col gap-3', className, classProp)}>
      <FieldLabel id={labelId} required={required} hideRequiredHint={hideRequiredHint}>
        {label}
      </FieldLabel>

      <div
        role="radiogroup"
        aria-labelledby={labelId}
        aria-describedby={error || hint ? footerId : undefined}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        className="color-field__swatches flex flex-wrap items-center gap-2"
      >
        {options.map((option) => (
          <label key={option.value} className="color-field__option flex cursor-pointer">
            <input
              type="radio"
              name={name ?? generatedName}
              value={option.value}
              checked={isSameColor(option.value, selectedValue)}
              onChange={() => selectColor(option.value)}
              className="peer sr-only"
            />
            <ColorSwatch color={option.value} />
            <span className="sr-only">{option.label}</span>
          </label>
        ))}

        {allowCustom ? (
          // El radio lleva el valor y el input de color, transparente encima, abre el selector: son
          // hermanos y no van dentro de un `<label>`, que activaría el primero y nunca el selector.
          <div className="color-field__custom relative flex">
            <input
              type="radio"
              name={name ?? generatedName}
              aria-label={customLabel}
              value={customOrFallback}
              checked={isCustomChosen}
              onChange={() => selectColor(customOrFallback)}
              className="peer sr-only"
            />
            <ColorSwatch
              {...(isCustomChosen ? { color: selectedValue } : { image: CUSTOM_SPECTRUM })}
            />
            <input
              type="color"
              aria-label={customPickerLabel}
              value={isCustomChosen ? selectedValue : customOrFallback}
              // `input` y no `change`: el color se aplica mientras se mueve el selector, como en React.
              onInput={(event) => {
                setCustomValue(event.currentTarget.value)
                selectColor(event.currentTarget.value)
              }}
              className="absolute inset-0 size-11 cursor-pointer opacity-0"
            />
          </div>
        ) : null}
      </div>

      <FieldFooter id={footerId} error={error} hint={hint} />
    </div>
  )
}
