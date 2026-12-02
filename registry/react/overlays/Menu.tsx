'use client'

import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '../utils/cn'

/** Menú desplegable sobre el de base-ui: flechas, inicial de la opción, Escape y foco de vuelta al disparador. */
export const Menu = MenuPrimitive.Root

/** Lo que abre el menú; con `render` puede ser un `Button`, un `IconButton` o cualquier botón propio. */
export const MenuTrigger = ({ className, ...props }: MenuPrimitive.Trigger.Props) => (
  <MenuPrimitive.Trigger
    data-slot="menu-trigger"
    className={cn('cursor-pointer', className)}
    {...props}
  />
)

type MenuContentProps = MenuPrimitive.Popup.Props &
  Pick<MenuPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'>

/** Lista flotante del menú, en un portal para que ningún contenedor la recorte. */
export const MenuContent = ({
  className,
  side = 'bottom',
  sideOffset = 8,
  align = 'end',
  alignOffset = 0,
  ...props
}: MenuContentProps) => (
  <MenuPrimitive.Portal>
    <MenuPrimitive.Positioner
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      className="isolate z-99 outline-none"
    >
      <MenuPrimitive.Popup
        data-slot="menu-content"
        className={cn(
          'menu-content flex max-h-(--available-height) min-w-56 origin-(--transform-origin) flex-col gap-0.5 overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
          className,
        )}
        {...props}
      />
    </MenuPrimitive.Positioner>
  </MenuPrimitive.Portal>
)

// 44 px de alto en mobile (área táctil) y 36 px desde `lg`, como las opciones de `Select`.
export const menuItemVariants = cva(
  "menu-item relative flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-base outline-hidden transition-colors select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-highlight data-highlighted:text-highlight-foreground lg:min-h-9 lg:px-2.5 lg:py-2 lg:text-sm [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: '[&_svg]:text-muted-foreground',
        destructive:
          'text-destructive data-highlighted:bg-destructive/10 data-highlighted:text-destructive',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

type MenuItemProps = MenuPrimitive.Item.Props & VariantProps<typeof menuItemVariants>

/** Opción que hace algo al elegirla (`onClick`) y cierra el menú. */
export const MenuItem = ({ className, variant, ...props }: MenuItemProps) => (
  <MenuPrimitive.Item
    data-slot="menu-item"
    data-variant={variant ?? 'default'}
    className={cn(menuItemVariants({ variant }), className)}
    {...props}
  />
)

type MenuLinkItemProps = MenuPrimitive.LinkItem.Props & VariantProps<typeof menuItemVariants>

/** Opción que navega: un `<a>`, o el `Link` del framework pasado por `render`. */
export const MenuLinkItem = ({ className, variant, ...props }: MenuLinkItemProps) => (
  <MenuPrimitive.LinkItem
    data-slot="menu-link-item"
    data-variant={variant ?? 'default'}
    className={cn(menuItemVariants({ variant }), className)}
    {...props}
  />
)

/** Grupo de opciones con un título opcional (`MenuGroupLabel`). */
export const MenuGroup = ({ className, ...props }: MenuPrimitive.Group.Props) => (
  <MenuPrimitive.Group
    data-slot="menu-group"
    className={cn('menu-group flex flex-col gap-0.5', className)}
    {...props}
  />
)

/** Título de un grupo; no se puede elegir. */
export const MenuGroupLabel = ({ className, ...props }: MenuPrimitive.GroupLabel.Props) => (
  <MenuPrimitive.GroupLabel
    data-slot="menu-group-label"
    className={cn(
      'menu-group-label px-3 py-1.5 text-xs font-semibold text-muted-foreground lg:px-2.5',
      className,
    )}
    {...props}
  />
)

/** Línea que separa dos grupos de opciones. */
export const MenuSeparator = ({ className, ...props }: MenuPrimitive.Separator.Props) => (
  <MenuPrimitive.Separator
    data-slot="menu-separator"
    className={cn('menu-separator pointer-events-none -mx-1 my-1 h-px bg-separator', className)}
    {...props}
  />
)
