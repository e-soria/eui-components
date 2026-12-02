import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { cn } from '../utils/cn'

export const tabNavItemVariants = cva(
  'inline-flex min-h-11 shrink-0 cursor-pointer items-center border-b-2 px-4 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
  {
    variants: {
      isCurrent: {
        true: 'border-brand text-foreground',
        false: 'border-transparent text-muted-foreground hover:text-foreground',
      },
    },
    defaultVariants: { isCurrent: false },
  },
)

/** Barra de pestañas hechas de enlaces: cada pestaña es una página o una URL. */
export const TabNav = ({
  className,
  ...props
}: ComponentProps<'nav'> & { 'aria-label': string }) => (
  <nav
    data-slot="tab-nav"
    // La línea de abajo es una sombra interior: queda bajo el subrayado de la pestaña sin desbordar,
    // y un desborde de un píxel le sacaba al contenedor una barra de desplazamiento vertical.
    className={cn(
      'flex overflow-x-auto overflow-y-hidden [scrollbar-width:none] shadow-[inset_0_-1px_0_var(--border)]',
      className,
    )}
    {...props}
  />
)

type TabNavItemProps = useRender.ComponentProps<'a'> &
  ComponentProps<'a'> &
  Pick<VariantProps<typeof tabNavItemVariants>, 'isCurrent'>

/** Una pestaña; con `render={<Link />}` usa el enlace del framework e `isCurrent` marca la abierta. */
export const TabNavItem = ({ className, isCurrent = false, render, ...props }: TabNavItemProps) =>
  useRender({
    defaultTagName: 'a',
    props: mergeProps<'a'>(
      {
        'aria-current': isCurrent ? 'page' : undefined,
        className: cn(tabNavItemVariants({ isCurrent }), className),
      },
      props,
    ),
    render,
    // base-ui pinta cada clave del estado como `data-*` (`data-slot`, `data-current`)
    state: { slot: 'tab-nav-item', current: isCurrent },
  })
