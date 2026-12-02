import { createContext, type ComponentChildren } from 'preact'
import { useContext } from 'preact/hooks'

import * as toggleGroup from '@zag-js/toggle-group'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '../utils/cn'
import { mergeProps, normalizeProps, useMachine } from '../zag'
import { useStableId } from '../utils/useStableId'

const ChipGroupContext = createContext<toggleGroup.Api | null>(null)

type ChipGroupProps = {
  ariaLabel: string
  /** `""` = ninguno elegido (ej. un filtro aplicado desde otro lado). */
  value: string
  onValueChange: (value: string) => void
  children: ComponentChildren
  className?: string

  class?: string
}

/** Fila de chips excluyentes para filtrar una lista; tocar el elegido no lo desmarca. */
export const ChipGroup = ({
  ariaLabel,
  value,
  onValueChange,
  children,
  className,
  class: classProp,
}: ChipGroupProps) => {
  // Zag en modo múltiple: da role="group" y aria-pressed, como el ToggleGroup de base-ui
  // (en modo simple Zag pinta radiogroup/radio). La exclusión la hace este callback.
  const service = useMachine(toggleGroup.machine, {
    id: useStableId(),
    multiple: true,
    value: value ? [value] : [],
    onValueChange: ({ value: next }) => {
      const added = next.find((v) => v !== value)
      if (added !== undefined) onValueChange(added)
    },
  })
  const api = toggleGroup.connect(service, normalizeProps)
  // Zag pone `style="outline:none"` en el root (enfocable para el foco móvil); sin style en el SSR → clase.
  const { style: _style, ...rootProps } = api.getRootProps() as Record<string, any>

  return (
    <ChipGroupContext.Provider value={api}>
      <div
        {...mergeProps<Record<string, any>>(rootProps, {
          'data-slot': 'chip-group',
          'aria-label': ariaLabel,
          className: cn('chip-group flex gap-2 overflow-x-auto p-0.5 [scrollbar-width:none]', 'outline-none', className, classProp),
        })}
      >
        {children}
      </div>
    </ChipGroupContext.Provider>
  )
}

// El tono fija `--chip-tone`: el punto lo usa siempre y el chip solo al estar elegido.
const chipVariants = cva(
  'group/chip inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm font-medium whitespace-nowrap text-foreground/80 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50 not-data-pressed:hover:border-foreground/40 not-data-pressed:hover:text-foreground data-pressed:border-(--chip-tone) data-pressed:bg-(--chip-tone)/10 data-pressed:text-(--chip-tone) data-pressed:shadow-sm',
  {
    variants: {
      tone: {
        neutral:
          '[--chip-tone:var(--muted-foreground)] data-pressed:border-foreground/30 data-pressed:bg-muted data-pressed:[--chip-tone:var(--foreground)]',
        primary: '[--chip-tone:var(--brand)]',
        green: '[--chip-tone:var(--green-color)]',
        lime: '[--chip-tone:var(--lime-color)]',
        blue: '[--chip-tone:var(--blue-color)]',
        purple: '[--chip-tone:var(--purple-color)]',
        violet: '[--chip-tone:var(--violet-color)]',
        orange: '[--chip-tone:var(--orange-color)]',
        teal: '[--chip-tone:var(--teal-color)]',
        amber: '[--chip-tone:var(--amber-color)]',
        destructive: '[--chip-tone:var(--destructive)]',
      },
    },
    defaultVariants: {
      tone: 'neutral',
    },
  },
)

type ChipTone = NonNullable<VariantProps<typeof chipVariants>['tone']>

type ChipProps = {
  value: string
  label: string
  count?: number
  tone?: ChipTone
}

/** Opción de un `ChipGroup`: punto de color, etiqueta y cantidad opcional. */
export const Chip = ({ value, label, count, tone }: ChipProps) => {
  const api = useContext(ChipGroupContext)
  if (!api) throw new Error('Chip va dentro de un ChipGroup')
  const { pressed } = api.getItemState({ value })

  return (
    <button
      {...mergeProps<Record<string, any>>(api.getItemProps({ value }), {
        type: 'button',
        'data-slot': 'chip',
        'data-pressed': pressed ? '' : undefined,
        className: cn(chipVariants({ tone })),
      })}
    >
      <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-(--chip-tone)" />
      {label}
      {count !== undefined ? (
        <span className="font-mono text-xs font-semibold tabular-nums text-muted-foreground group-data-pressed/chip:text-current group-data-pressed/chip:opacity-80">
          {count}
        </span>
      ) : null}
    </button>
  )
}
