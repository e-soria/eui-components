import type { TargetedKeyboardEvent } from 'preact'
import { useRef } from 'preact/hooks'

import { cva, type VariantProps } from 'class-variance-authority'

import { Button } from '../buttons/Button'
import { cn } from '../utils/cn'
import { FieldFooter } from './FieldFooter'
import { FieldLabel } from './FieldLabel'
import { useStableId } from '../utils/useStableId'

/**
 * El tono fija `--segmented-tone`; `primary` y `amber` rellenan la opción elegida, `lime` la tiñe
 * y `neutral` la levanta sobre la superficie con borde y sombra, sin color de marca.
 */
const segmentedControlVariants = cva('segmented-control group/segmented flex flex-col gap-3', {
  variants: {
    tone: {
      primary:
        '[--segmented-tone-foreground:var(--brand-foreground)] [--segmented-tone:var(--brand)]',
      amber:
        '[--segmented-tone-foreground:var(--background)] [--segmented-tone:var(--amber-color)]',
      lime: '[--segmented-tone-foreground:var(--lime-color)] [--segmented-tone:var(--lime-color)]',
      neutral: '[--segmented-tone-foreground:var(--foreground)] [--segmented-tone:var(--card)]',
    },
    // `sm`: opciones del ancho de su texto, para filas con el control a la derecha; en un teléfono
    // llena el ancho con columnas iguales, porque no hay derecha y el texto no cabe con su relleno.
    size: { default: '', sm: 'max-sm:w-full' },
  },
  defaultVariants: { tone: 'primary', size: 'default' },
})

export type SegmentedOption<TValue extends string> = {
  value: TValue
  label: string
}

type SegmentedControlProps<TValue extends string> = {
  /** Sin `label` visible, pasar `ariaLabel`. */
  label?: string
  ariaLabel?: string
  required?: boolean
  hideRequiredHint?: boolean
  options: ReadonlyArray<SegmentedOption<TValue>>
  /** `""` = ninguna elegida (ej. un valor heredado sin elegir). */
  value: TValue | ''
  onChange: (value: TValue) => void
  error?: string
  className?: string

  class?: string
} & VariantProps<typeof segmentedControlVariants>

/** Fila de 2 a 4 opciones excluyentes con el teclado de un grupo de radios nativo. */
export const SegmentedControl = <TValue extends string>({
  label,
  ariaLabel,
  required,
  hideRequiredHint,
  options,
  value,
  onChange,
  error,
  tone = 'primary',
  size = 'default',
  className,
  class: classProp,
}: SegmentedControlProps<TValue>) => {
  const labelId = useStableId()
  const errorId = useStableId()
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([])
  // Un solo tope de tabulación: la opción elegida, o la primera si no hay ninguna.
  const focusableIndex = Math.max(
    options.findIndex((option) => option.value === value),
    0,
  )

  const handleOptionKeyDown = (event: TargetedKeyboardEvent<HTMLButtonElement>, optionIndex: number) => {
    const lastIndex = options.length - 1
    const nextIndex = optionIndex === lastIndex ? 0 : optionIndex + 1
    const previousIndex = optionIndex === 0 ? lastIndex : optionIndex - 1
    const targetIndexByKey: Partial<Record<string, number>> = {
      ArrowRight: nextIndex,
      ArrowDown: nextIndex,
      ArrowLeft: previousIndex,
      ArrowUp: previousIndex,
      Home: 0,
      End: lastIndex,
    }
    const targetIndex = targetIndexByKey[event.key]
    if (targetIndex === undefined) return
    const targetOption = options[targetIndex]
    if (!targetOption) return
    event.preventDefault()
    onChange(targetOption.value)
    optionRefs.current[targetIndex]?.focus()
  }

  return (
    <div
      data-slot="segmented-control"
      data-tone={tone}
      data-size={size}
      className={cn(segmentedControlVariants({ tone, size }), className, classProp)}
    >
      {label ? (
        <FieldLabel id={labelId} required={required} hideRequiredHint={hideRequiredHint}>
          {label}
        </FieldLabel>
      ) : null}
      <div
        role="radiogroup"
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : ariaLabel}
        aria-describedby={error ? errorId : undefined}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        className="segmented-control__options grid h-12 auto-cols-fr grid-flow-col gap-0.5 rounded-lg border border-border bg-background p-0.5 group-data-[size=sm]/segmented:h-9 sm:group-data-[size=sm]/segmented:w-fit sm:group-data-[size=sm]/segmented:max-w-full sm:group-data-[size=sm]/segmented:auto-cols-max sm:group-data-[size=sm]/segmented:overflow-x-auto"
      >
        {options.map((option, optionIndex) => (
          <Button
            key={option.value}
            ref={(element) => {
              optionRefs.current[optionIndex] = element
            }}
            variant="ghost"
            role="radio"
            aria-checked={option.value === value}
            tabIndex={optionIndex === focusableIndex ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleOptionKeyDown(event, optionIndex)}
            className={cn(
              'relative h-full rounded-md px-2 text-sm font-semibold not-aria-checked:text-muted-foreground group-data-[size=sm]/segmented:px-1 group-data-[size=sm]/segmented:text-[0.8125rem] sm:group-data-[size=sm]/segmented:px-3',
              // División de 1px entre opciones; se oculta junto a la elegida, que ya tiene su borde.
              'not-first:before:absolute not-first:before:inset-y-[7px] not-first:before:-left-px not-first:before:w-px not-first:before:bg-input aria-checked:before:hidden [[aria-checked=true]+&]:before:hidden',
              'aria-checked:bg-(--segmented-tone) aria-checked:text-(--segmented-tone-foreground) aria-checked:shadow-sm aria-checked:hover:bg-(--segmented-tone)/90 aria-checked:hover:text-(--segmented-tone-foreground)',
              // El hover repite el tinte para anular el /90 del relleno genérico.
              'group-data-[tone=neutral]/segmented:aria-checked:shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_0_rgb(0_0_0/0.08)] group-data-[tone=neutral]/segmented:aria-checked:hover:bg-(--segmented-tone)',
              'group-data-[tone=lime]/segmented:aria-checked:bg-(--segmented-tone)/16 group-data-[tone=lime]/segmented:aria-checked:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--segmented-tone)_45%,transparent)] group-data-[tone=lime]/segmented:aria-checked:hover:bg-(--segmented-tone)/16',
            )}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <FieldFooter id={errorId} error={error} />
    </div>
  )
}
