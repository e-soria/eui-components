'use client'

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '../utils/cn'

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

/** Pestañas del cliente: cambian un estado local y cada panel ya está en la página; el de shadcn sobre base-ui. */
export const Tabs = ({ className, orientation = 'horizontal', ...props }: TabsPrimitive.Root.Props) => (
  <TabsPrimitive.Root
    data-slot="tabs"
    orientation={orientation}
    className={cn('group/tabs flex gap-2 data-[orientation=horizontal]:flex-col', className)}
    {...props}
  />
)

/** Fila (o columna) de pestañas; las flechas, Inicio y Fin mueven el foco y eligen. */
export const TabsList = ({
  className,
  variant = 'default',
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) => (
  <TabsPrimitive.List
    data-slot="tabs-list"
    data-variant={variant}
    className={cn(
      tabsListVariants({ variant }),
      className,
    )}
    {...props}
  />
)

/** Una pestaña; `value` la une con su `TabsPanel`. */
export const TabsTab = ({ className, ...props }: TabsPrimitive.Tab.Props) => (
  <TabsPrimitive.Tab
    data-slot="tabs-tab"
    className={cn(
      "inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 relative aria-selected:bg-background aria-selected:text-foreground aria-selected:shadow-sm group-data-[variant=line]/tabs-list:rounded-none group-data-[variant=line]/tabs-list:aria-selected:bg-transparent group-data-[variant=line]/tabs-list:aria-selected:shadow-none after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-right-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:aria-selected:after:opacity-100 group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    {...props}
  />
)

/** Contenido de una pestaña; solo se ve el de la elegida. */
export const TabsPanel = ({ className, ...props }: TabsPrimitive.Panel.Props) => (
  <TabsPrimitive.Panel
    data-slot="tabs-panel"
    className={cn('flex-1 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50', className)}
    {...props}
  />
)
