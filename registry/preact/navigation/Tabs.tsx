import { createContext, type ComponentProps } from 'preact'
import { useContext } from 'preact/hooks'

import * as tabs from '@zag-js/tabs'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '../utils/cn'
import { useStableId } from '../utils/useStableId'
import { mergeProps, normalizeProps, useMachine, type PropTypes } from '../zag'

type TabsApi = tabs.Api<PropTypes>

// `default`: pastilla sobre fondo atenuado; `line`: fila transparente y la elegida subrayada (el `line` de shadcn).
export const tabsListVariants = cva(
  'group/tabs-list inline-flex w-fit items-center justify-center text-muted-foreground group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col',
  {
    variants: {
      variant: {
        default: 'rounded-lg bg-muted p-[3px]',
        line: 'gap-1 rounded-none bg-transparent p-0',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

const TabsContext = createContext<TabsApi | null>(null)

const useTabs = (part: string) => {
  const api = useContext(TabsContext)
  if (!api) throw new Error(`${part} va dentro de <Tabs>`)
  return api
}

type TabsProps = Omit<ComponentProps<'div'>, 'onChange' | 'value' | 'defaultValue'> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, eventDetails: Record<string, never>) => void
  orientation?: 'horizontal' | 'vertical'
}

/** Pestañas del cliente: cambian un estado local y cada panel ya está en la página; el de shadcn sobre base-ui. */
export const Tabs = ({
  className,
  class: classProp,
  value,
  defaultValue,
  onValueChange,
  orientation = 'horizontal',
  children,
  ...props
}: TabsProps) => {
  const service = useMachine(tabs.machine, {
    id: useStableId(),
    value,
    defaultValue,
    orientation,
    // Como base-ui: la pestaña se elige al recibir el foco.
    activationMode: 'automatic',
    onValueChange: ({ value: next }) => onValueChange?.(next, {}),
  })
  const api = tabs.connect(service, normalizeProps)
  return (
    <TabsContext.Provider value={api}>
      <div
        {...mergeProps<Record<string, any>>(api.getRootProps(), props, {
          'data-slot': 'tabs',
          className: cn('group/tabs flex gap-2 data-[orientation=horizontal]:flex-col', className, classProp),
        })}
      >
        {children}
      </div>
    </TabsContext.Provider>
  )
}

/** Fila (o columna) de pestañas; las flechas, Inicio y Fin mueven el foco y eligen. */
type TabsListProps = ComponentProps<'div'> & VariantProps<typeof tabsListVariants>

export const TabsList = ({ className, class: classProp, variant = 'default', ...props }: TabsListProps) => {
  const api = useTabs('TabsList')
  return (
    <div
      {...mergeProps<Record<string, any>>(api.getListProps(), props, {
        'data-slot': 'tabs-list',
        'data-variant': variant,
        className: cn(
          tabsListVariants({ variant }),
          className,
          classProp,
        ),
      })}
    />
  )
}

type TabsTabProps = Omit<ComponentProps<'button'>, 'value'> & { value: string }

/** Una pestaña; `value` la une con su `TabsPanel`. */
export const TabsTab = ({ className, class: classProp, value, disabled, ...props }: TabsTabProps) => {
  const api = useTabs('TabsTab')
  return (
    <button
      {...mergeProps<Record<string, any>>(api.getTriggerProps({ value, disabled: Boolean(disabled) }), props, {
        'data-slot': 'tabs-tab',
        className: cn(
          "inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 relative aria-selected:bg-background aria-selected:text-foreground aria-selected:shadow-sm group-data-[variant=line]/tabs-list:rounded-none group-data-[variant=line]/tabs-list:aria-selected:bg-transparent group-data-[variant=line]/tabs-list:aria-selected:shadow-none after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-right-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:aria-selected:after:opacity-100 group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          className,
          classProp,
        ),
      })}
    />
  )
}

type TabsPanelProps = Omit<ComponentProps<'div'>, 'value'> & { value: string }

/** Contenido de una pestaña; solo se ve el de la elegida. */
export const TabsPanel = ({ className, class: classProp, value, ...props }: TabsPanelProps) => {
  const api = useTabs('TabsPanel')
  return (
    <div
      {...mergeProps<Record<string, any>>(api.getContentProps({ value }), props, {
        'data-slot': 'tabs-panel',
        className: cn('flex-1 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50', className, classProp),
      })}
    />
  )
}
