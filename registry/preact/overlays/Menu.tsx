import { cva, type VariantProps } from 'class-variance-authority'
import { createContext, type ComponentChildren, type ComponentProps, type VNode } from 'preact'
import { useContext, useState } from 'preact/hooks'

import * as menu from '@zag-js/menu'

import { cn } from '../utils/cn'
import { useRender } from '../utils/useRender'
import { mergeProps, normalizeProps, Portal, useMachine, usePresence, type PropTypes } from '../zag'
import { useSafeLayoutEffect } from '../zag/use-layout-effect'
import { useStableId } from '../utils/useStableId'

type Side = 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end'
type Align = 'start' | 'center' | 'end'
type Positioning = { side: Side; align: Align; sideOffset: number; alignOffset: number }

type MenuContextValue = {
  api: menu.Api<PropTypes>
  /** `MenuContent` registra aquí su posición: la máquina la lee al abrir. */
  setPositioning: (positioning: Positioning) => void
}

const MenuContext = createContext<MenuContextValue | null>(null)

const useMenu = (part: string) => {
  const context = useContext(MenuContext)
  if (!context) throw new Error(`${part} va dentro de un Menu`)
  return context
}

const SIDES: Record<string, string> = { 'inline-start': 'left', 'inline-end': 'right' }

type MenuProps = {
  open?: boolean
  defaultOpen?: boolean
  /** Misma firma que base-ui; Zag no da la razón del cambio, así que `details` llega como `{}`. */
  onOpenChange?: (open: boolean, details: { reason?: string }) => void
  /** Si las flechas pasan del último ítem al primero (base-ui: `loop`, sí por defecto). */
  loop?: boolean
  children?: ComponentChildren
}

/** Menú desplegable sobre el de Zag: flechas, inicial de la opción, Escape y foco de vuelta al disparador. */
export const Menu = ({ open, defaultOpen, onOpenChange, loop = true, children }: MenuProps) => {
  const [positioning, setPositioning] = useState<Positioning>({
    side: 'bottom',
    align: 'end',
    sideOffset: 8,
    alignOffset: 0,
  })
  const zagSide = SIDES[positioning.side] ?? positioning.side
  const service = useMachine(menu.machine, {
    id: useStableId(),
    open,
    defaultOpen,
    onOpenChange: ({ open: next }) => onOpenChange?.(next, {}),
    loopFocus: loop,
    positioning: {
      placement: (positioning.align === 'center'
        ? zagSide
        : `${zagSide}-${positioning.align}`) as menu.PositioningOptions['placement'],
      gutter: positioning.sideOffset,
      shift: positioning.alignOffset,
    },
  })
  const api = menu.connect(service, normalizeProps)
  return <MenuContext.Provider value={{ api, setPositioning }}>{children}</MenuContext.Provider>
}

type MenuTriggerProps = ComponentProps<'button'> & {
  /** Como en base-ui: elemento o función que sustituye al `<button>` (un `Button`, un `IconButton`…). */
  render?: VNode<any> | ((props: Record<string, any>, state: Record<string, any>) => VNode<any>)
}

/** Lo que abre el menú; con `render` puede ser un `Button`, un `IconButton` o cualquier botón propio. */
export const MenuTrigger = ({ className, class: classProp, render, ...props }: MenuTriggerProps) => {
  const { api } = useMenu('MenuTrigger')
  // Zag pone el lado y la posición en el trigger; base-ui no, y las clases no los leen.
  const { 'data-side': _side, 'data-placement': _placement, ...triggerProps } = api.getTriggerProps() as Record<
    string,
    any
  >
  return useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps<Record<string, any>>(triggerProps, props, {
      'data-slot': 'menu-trigger',
      // Estado de base-ui que pueden leer las clases.
      'data-popup-open': api.open ? '' : undefined,
      className: cn('cursor-pointer', className, classProp),
    }),
  })
}

type MenuContentProps = ComponentProps<'div'> & {
  side?: Side
  sideOffset?: number
  align?: Align
  alignOffset?: number
}

/** Lista flotante del menú, en un portal para que ningún contenedor la recorte. */
export const MenuContent = ({
  className,
  class: classProp,
  side = 'bottom',
  sideOffset = 8,
  align = 'end',
  alignOffset = 0,
  children,
  ...props
}: MenuContentProps) => {
  const { api, setPositioning } = useMenu('MenuContent')
  useSafeLayoutEffect(() => {
    setPositioning({ side, align, sideOffset, alignOffset })
  }, [side, align, sideOffset, alignOffset])
  const presence = usePresence({ present: api.open })
  if (!presence.present) return null

  const { hidden: _hidden, ...contentProps } = api.getContentProps() as Record<string, any>

  return (
    // El style de posición de Zag solo existe en el cliente: el Portal no pinta nada en el SSR.
    <Portal>
      <div {...(api.getPositionerProps() as Record<string, any>)} className="isolate z-99 outline-none">
        <div
          ref={presence.ref}
          {...mergeProps<Record<string, any>>(contentProps, props, {
            'data-slot': 'menu-content',
            'data-open': api.open ? '' : undefined,
            'data-closed': api.open ? undefined : '',
            'data-align': (contentProps['data-placement'] ?? '').split('-')[1] ?? 'center',
            className: cn(
              'menu-content flex max-h-(--available-height) min-w-56 origin-(--transform-origin) flex-col gap-0.5 overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
              className,
              classProp,
            ),
          })}
        >
          {children}
        </div>
      </div>
    </Portal>
  )
}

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

type ItemOptions = VariantProps<typeof menuItemVariants> & {
  /** Valor del ítem en la máquina; se genera si no llega. */
  value?: string
  disabled?: boolean
  /** Si elegirlo cierra el menú (sí por defecto, como base-ui). */
  closeOnClick?: boolean
  /** Texto para la búsqueda al teclear, si no es el contenido. */
  label?: string
}

/** Props de un ítem: las de Zag más las del consumidor; el `onClick` no corre si está deshabilitado. */
const useItemProps = (
  { value, disabled, closeOnClick, label, variant, className, class: classProp, onClick, ...props }: ItemOptions & Record<string, any>,
  slot: string,
) => {
  const { api } = useMenu(slot)
  const generated = useStableId()
  const itemProps = api.getItemProps({
    value: value ?? generated,
    disabled,
    closeOnSelect: closeOnClick,
    valueText: label,
  }) as Record<string, any>
  return mergeProps<Record<string, any>>(itemProps, props, {
    onClick: disabled ? undefined : onClick,
    'data-slot': slot,
    'data-variant': variant ?? 'default',
    className: cn(menuItemVariants({ variant }), className, classProp),
  })
}

type MenuItemProps = Omit<ComponentProps<'div'>, 'label'> &
  ItemOptions & {
    render?: VNode<any> | ((props: Record<string, any>, state: Record<string, any>) => VNode<any>)
  }

/** Opción que hace algo al elegirla (`onClick`, también con Enter) y cierra el menú. */
export const MenuItem = ({ render, ...props }: MenuItemProps) =>
  useRender({ defaultTagName: 'div', render, props: useItemProps(props, 'menu-item') })

type MenuLinkItemProps = Omit<ComponentProps<'a'>, 'label'> &
  ItemOptions & {
    /** El `Link` del framework, como en base-ui. */
    render?: VNode<any> | ((props: Record<string, any>, state: Record<string, any>) => VNode<any>)
  }

/** Opción que navega: un `<a>` (Enter lo sigue), o el `Link` del framework pasado por `render`. */
export const MenuLinkItem = ({ render, ...props }: MenuLinkItemProps) =>
  useRender({ defaultTagName: 'a', render, props: useItemProps(props, 'menu-link-item') })

type MenuGroupContextValue = { id: string; hasLabel: boolean; registerLabel: () => () => void }

const MenuGroupContext = createContext<MenuGroupContextValue | null>(null)

/** Grupo de opciones con un título opcional (`MenuGroupLabel`). */
export const MenuGroup = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => {
  const { api } = useMenu('MenuGroup')
  const id = useStableId()
  const [hasLabel, setHasLabel] = useState(false)
  const registerLabel = () => {
    setHasLabel(true)
    return () => setHasLabel(false)
  }
  const { 'aria-labelledby': labelledby, ...groupProps } = api.getItemGroupProps({ id }) as Record<string, any>
  return (
    <MenuGroupContext.Provider value={{ id, hasLabel, registerLabel }}>
      <div
        {...mergeProps<Record<string, any>>(groupProps, props, {
          // Zag apunta al título aunque no exista: solo si está pintado.
          'aria-labelledby': hasLabel ? labelledby : undefined,
          'data-slot': 'menu-group',
          className: cn('menu-group flex flex-col gap-0.5', className, classProp),
        })}
      />
    </MenuGroupContext.Provider>
  )
}

/** Título de un grupo; no se puede elegir. */
export const MenuGroupLabel = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => {
  const { api } = useMenu('MenuGroupLabel')
  const group = useContext(MenuGroupContext)
  if (!group) throw new Error('MenuGroupLabel va dentro de un MenuGroup')
  useSafeLayoutEffect(() => group.registerLabel(), [])
  return (
    <div
      {...mergeProps<Record<string, any>>(api.getItemGroupLabelProps({ htmlFor: group.id }), props, {
        'data-slot': 'menu-group-label',
        className: cn(
          'menu-group-label px-3 py-1.5 text-xs font-semibold text-muted-foreground lg:px-2.5',
          className,
          classProp,
        ),
      })}
    />
  )
}

/** Línea que separa dos grupos de opciones. */
export const MenuSeparator = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => {
  const { api } = useMenu('MenuSeparator')
  return (
    <div
      {...mergeProps<Record<string, any>>(api.getSeparatorProps(), props, {
        'data-slot': 'menu-separator',
        className: cn('menu-separator pointer-events-none -mx-1 my-1 h-px bg-separator', className, classProp),
      })}
    />
  )
}
