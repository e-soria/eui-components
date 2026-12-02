import type { ComponentProps } from 'preact'
import { useLayoutEffect, useRef } from 'preact/hooks'

import * as zagSwitch from '@zag-js/switch'

import { cn } from '../utils/cn'
import { mergeProps, normalizeProps, useMachine } from '../zag'
import { useStableId } from '../utils/useStableId'

type SwitchProps = Omit<
  ComponentProps<'span'>,
  'onChange' | 'id' | 'aria-invalid' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-busy'
> & {
  id?: string
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  name?: string
  value?: string
  size?: 'sm' | 'default'
  'aria-invalid'?: boolean | 'true' | 'false'
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-busy'?: boolean
}

/** Switch crudo; con label se usa `SwitchField`. */
export const Switch = ({
  className,
  class: classProp,
  size = 'default',
  id,
  checked,
  defaultChecked,
  onCheckedChange,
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
}: SwitchProps) => {
  const invalid = ariaInvalid === true || ariaInvalid === 'true'
  const service = useMachine(zagSwitch.machine, {
    id: useStableId(),
    ids: id ? { hiddenInput: id } : undefined,
    checked,
    defaultChecked,
    onCheckedChange: (d) => onCheckedChange?.(d.checked),
    disabled,
    readOnly,
    required,
    invalid,
    name,
    value,
  })
  const api = zagSwitch.connect(service, normalizeProps)
  // Zag solo resincroniza input.checked cuando cambia su contexto: en controlado, si el padre
  // ignora el cambio, el input nativo quedaría distinto de api.checked.
  const inputRef = useRef<HTMLInputElement>(null)
  useLayoutEffect(() => {
    if (inputRef.current) inputRef.current.checked = api.checked
  })
  // Estado de base-ui que leen las clases del control y del thumb.
  const state = {
    'data-checked': api.checked ? '' : undefined,
    'data-unchecked': api.checked ? undefined : '',
    'data-disabled': disabled ? '' : undefined,
  }

  // base-ui pinta el root como <span>: un <label> aquí quedaría anidado en el de SwitchField.
  const { htmlFor: _htmlFor, ...rootProps } = api.getRootProps() as Record<string, any>
  // Sin style (SSR) ni el aria-labelledby de Zag, que apunta a una parte label que no se pinta.
  const {
    style: _style,
    'aria-labelledby': _labelledby,
    ...inputProps
  } = api.getHiddenInputProps() as Record<string, any>
  // Un input disabled no recibe clics en el navegador; jsdom sí los despacha y Zag no lo comprueba.
  const onClick = (event: MouseEvent) => {
    if (disabled) return event.preventDefault()
    inputProps.onClick?.(event)
  }

  return (
    <span {...rootProps} className="relative inline-flex shrink-0">
      <span
        {...mergeProps<Record<string, any>>(api.getControlProps(), state, props, {
          'data-slot': 'switch',
          'data-size': size,
          'aria-invalid': invalid || undefined,
          className: cn(
            'peer group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:bg-brand data-unchecked:bg-input dark:data-unchecked:bg-input/80 data-disabled:cursor-not-allowed data-disabled:opacity-50',
            // Zag pone el foco en el input: equivalente de focus-visible.
            'data-focus-visible:border-ring data-focus-visible:ring-3 data-focus-visible:ring-ring/50',
            className,
            classProp,
          ),
        })}
      >
        <span
          {...mergeProps<Record<string, any>>(api.getThumbProps(), state)}
          data-slot="switch-thumb"
          className="pointer-events-none block rounded-full bg-background ring-0 transition-transform group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] dark:data-checked:bg-brand-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground"
        />
      </span>
      {/* El input real cubre el control: recibe clic y foco. Zag 1.49 no le pone role="switch". */}
      <input
        ref={inputRef}
        {...({
          ...inputProps,
          role: 'switch',
          'aria-checked': api.checked,
          onClick,
          'aria-label': ariaLabel,
          'aria-labelledby': ariaLabelledby,
          'aria-describedby': ariaDescribedby,
          'aria-busy': ariaBusy,
        } as Record<string, any>)}
        className="absolute -inset-x-3 -inset-y-2 m-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
    </span>
  )
}
