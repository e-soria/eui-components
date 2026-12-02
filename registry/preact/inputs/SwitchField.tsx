import type { ComponentChildren } from 'preact'

import { cn } from '../utils/cn'
import { Switch } from './Switch'
import { useStableId } from '../utils/useStableId'

type SwitchFieldBaseProps = {
  id?: string
  label: ComponentChildren
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  /** Guardando: sigue enfocable pero no cambia (`readOnly` + `aria-busy`) y se ve atenuado. */
  busy?: boolean
  className?: string

  class?: string
}

type SwitchFieldRowProps = SwitchFieldBaseProps & {
  /** Texto a la izquierda y switch a la derecha. */
  variant?: 'row'
  description?: ComponentChildren
  /** Decorativo: pasarlo con `aria-hidden`. */
  icon?: ComponentChildren
}

type SwitchFieldHeaderProps = SwitchFieldBaseProps & {
  /** Compacto para el encabezado oscuro de una tarjeta: hereda su tipografía y color. */
  variant: 'header'
}

type SwitchFieldProps = SwitchFieldRowProps | SwitchFieldHeaderProps

/** Switch con su etiqueta: toda la etiqueta es clickeable. */
export const SwitchField = (props: SwitchFieldProps) => {
  const { id, label, checked, onCheckedChange, busy = false, className, class: classProp } = props
  const generatedId = useStableId()
  const switchId = id ?? generatedId
  const descriptionId = `${switchId}-description`
  const isHeader = props.variant === 'header'
  const description = isHeader ? undefined : props.description

  return (
    <label
      htmlFor={switchId}
      data-slot="switch-field"
      data-busy={busy || undefined}
      className={cn(
        'switch-field group/switch-field flex cursor-pointer data-busy:cursor-progress',
        isHeader ? 'items-center gap-2' : 'items-start justify-between gap-4',
        className,
        classProp,
      )}
    >
      {isHeader ? (
        label
      ) : (
        <span className="switch-field__text flex items-start gap-3">
          {props.icon}
          <span className="flex flex-col gap-1">
            <span className="text-sm font-medium text-foreground">{label}</span>
            {description ? (
              <span id={descriptionId} className="text-xs text-muted-foreground">
                {description}
              </span>
            ) : null}
          </span>
        </span>
      )}
      {/* Ocupado no pasa `disabled`, así no pierde el foco del teclado. */}
      <Switch
        id={switchId}
        checked={checked}
        onCheckedChange={onCheckedChange}
        readOnly={busy || undefined}
        aria-busy={busy || undefined}
        aria-describedby={description ? descriptionId : undefined}
        className={cn(
          'group-data-busy/switch-field:cursor-progress group-data-busy/switch-field:opacity-60',
          // Riel blanco translúcido: el violeta o el gris no se distinguen sobre fondo oscuro.
          isHeader
            ? 'border-white/40 data-checked:bg-white/45 data-unchecked:bg-black/25 dark:data-unchecked:bg-black/25'
            : 'mt-0.5',
        )}
      />
    </label>
  )
}
