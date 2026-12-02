import type { ComponentProps } from 'preact'
import { useLayoutEffect, useRef } from 'preact/hooks'

import * as checkbox from '@zag-js/checkbox'
import { CheckIcon } from 'lucide-preact'

import { cn } from '../utils/cn'
import { mergeProps, normalizeProps, useMachine } from '../zag'
import { useStableId } from '../utils/useStableId'

type CheckboxProps = Omit<
  ComponentProps<'span'>,
  'onChange' | 'id' | 'aria-invalid' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-busy'
> & {
  id?: string
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  indeterminate?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  name?: string
  value?: string
  'aria-invalid'?: boolean | 'true' | 'false'
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-busy'?: boolean
}

/**
 * Estado de base-ui que leen las clases, a partir del de Zag.
 * Lo comparten el control y el indicador.
 */
const stateAttrs = (api: checkbox.Api) => ({
  'data-checked': api.checked ? '' : undefined,
  'data-unchecked': !api.checked && !api.indeterminate ? '' : undefined,
  'data-indeterminate': api.indeterminate ? '' : undefined,
  'data-disabled': api.disabled ? '' : undefined,
})

/** Checkbox crudo, para matrices con el label en el encabezado; con label se usa `CheckboxField`. */
export const Checkbox = ({
  className,
  class: classProp,
  id,
  checked,
  defaultChecked,
  onCheckedChange,
  indeterminate,
  disabled,
  readOnly,
  required,
  name,
  value,
  'aria-invalid': ariaInvalid,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  'aria-busy': ariaBusy,
  ...props
}: CheckboxProps) => {
  const invalid = ariaInvalid === true || ariaInvalid === 'true'
  const service = useMachine(checkbox.machine, {
    id: useStableId(),
    ids: id ? { hiddenInput: id } : undefined,
    checked: indeterminate ? 'indeterminate' : checked,
    defaultChecked,
    onCheckedChange: (d) => onCheckedChange?.(d.checked === true),
    disabled,
    readOnly,
    required,
    invalid,
    name,
    value,
  })
  const api = checkbox.connect(service, normalizeProps)
  const state = stateAttrs(api)
  // Zag solo resincroniza el input nativo cuando cambia su contexto: en controlado, si el padre
  // ignora el cambio, checked/indeterminate del input quedarían distintos de los de api.
  const inputRef = useRef<HTMLInputElement>(null)
  useLayoutEffect(() => {
    const input = inputRef.current
    if (!input) return
    input.checked = api.checked
    input.indeterminate = api.indeterminate
  })

  // base-ui pinta el root como <span>: un <label> aquí quedaría anidado en el de CheckboxField.
  const { htmlFor: _htmlFor, ...rootProps } = api.getRootProps() as Record<string, any>
  // El input real cubre el control: recibe el clic y el foco sin style en el SSR.
  // Sin el aria-labelledby de Zag: apunta a la parte label, que aquí no se pinta.
  const {
    style: _style,
    'aria-labelledby': _labelledby,
    ...inputProps
  } = api.getHiddenInputProps() as Record<string, any>
  // Un input disabled no recibe clics en el navegador; jsdom sí los despacha y Zag no lo comprueba.
  const onClick = (event: MouseEvent) => {
    if (api.disabled) return event.preventDefault()
    inputProps.onClick?.(event)
  }

  return (
    <span {...rootProps} className="relative inline-flex shrink-0">
      <span
        {...mergeProps<Record<string, any>>(api.getControlProps(), state, props, {
          'data-slot': 'checkbox',
          'aria-invalid': invalid || undefined,
          className: cn(
            'peer relative flex size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-[5px] border-2 border-muted-foreground/40 bg-card transition-colors outline-none group-has-disabled/field:opacity-50 after:absolute after:-inset-x-3 after:-inset-y-2 hover:border-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-brand dark:bg-input/40 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-brand data-checked:bg-brand data-checked:text-brand-foreground dark:data-checked:bg-brand',
            // Zag pone el foco en el input: su equivalente de focus-visible, disabled y aria-checked.
            'data-focus-visible:border-ring data-focus-visible:ring-3 data-focus-visible:ring-ring/50 data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:data-checked:border-brand',
            className,
            classProp,
          ),
        })}
      >
        {api.checked || api.indeterminate ? (
          <span
            {...state}
            data-slot="checkbox-indicator"
            className="grid place-content-center text-current transition-none [&>svg]:size-3.5 [&>svg]:stroke-[3]"
          >
            <CheckIcon />
          </span>
        ) : null}
      </span>
      <input
        ref={inputRef}
        {...inputProps}
        aria-label={ariaLabel}
        onClick={onClick}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        aria-busy={ariaBusy}
        className="absolute -inset-x-3 -inset-y-2 m-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
    </span>
  )
}
