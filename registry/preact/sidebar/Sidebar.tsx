import { createContext, type ComponentProps, type VNode } from 'preact'
import { useCallback, useContext, useEffect, useMemo, useState } from 'preact/hooks'

import { cva, type VariantProps } from 'class-variance-authority'
import { PanelLeftIcon } from 'lucide-preact'

import { Button } from '../buttons/Button'
import { useIsMobile } from '../hooks/useIsMobile'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '../overlays/Sheet'
import { Tooltip, TooltipContent, TooltipTrigger } from '../overlays/Tooltip'
import { cn } from '../utils/cn'
import { useRender } from '../utils/useRender'
import { mergeProps } from '../zag'
import { SIDEBAR_COOKIE_MAX_AGE, SIDEBAR_COOKIE_NAME } from './sidebarCookie'

// Los anchos van como clases de propiedad arbitraria y no en `style`: un atributo `style` en el HTML del
// servidor lo bloquea la CSP estricta, y una clase llega igual en el SSR, sin salto al hidratar.
// Abierto 16rem; en mobile 18rem; plegado 3.25rem (el botón de 36 px más 8 px a cada lado).
const SIDEBAR_WIDTHS = '[--sidebar-width:16rem] [--sidebar-width-icon:3.25rem]'
const SIDEBAR_WIDTH_MOBILE = '[--sidebar-width:18rem]'
const SIDEBAR_KEYBOARD_SHORTCUT = 'b'

type RenderProp = VNode<any> | ((props: Record<string, any>, state: Record<string, any>) => VNode<any>)

type SidebarContextValue = {
  state: 'expanded' | 'collapsed'
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}

const SidebarContext = createContext<SidebarContextValue | null>(null)

/** Estado del sidebar más cercano: abierto o plegado, la hoja de mobile y cómo alternarlos. */
export const useSidebar = (): SidebarContextValue => {
  const context = useContext(SidebarContext)
  if (!context) throw new Error('useSidebar must be used within a SidebarProvider.')
  return context
}

type SidebarProviderProps = ComponentProps<'div'> & {
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

/** Raíz del sidebar: guarda si está abierto en una cookie, lo alterna con Ctrl/⌘+B y fija sus anchos. */
export const SidebarProvider = ({
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  className,
  class: classProp,
  children,
  ...props
}: SidebarProviderProps) => {
  const isMobile = useIsMobile()
  const [openMobile, setOpenMobile] = useState(false)
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  const open = openProp ?? uncontrolledOpen

  const setOpen = useCallback(
    (nextOpen: boolean) => {
      if (openProp === undefined) setUncontrolledOpen(nextOpen)
      onOpenChange?.(nextOpen)
      // El layout del servidor la lee para pintar el sidebar como se dejó, sin un salto al cargar.
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${nextOpen}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}; SameSite=Lax`
    },
    [openProp, onOpenChange],
  )

  // La hoja móvil no sobrevive al cambio a escritorio: al volver a móvil parte cerrada.
  useEffect(() => {
    if (!isMobile) setOpenMobile(false)
  }, [isMobile])

  const toggleSidebar = useCallback(() => {
    if (isMobile) setOpenMobile((isOpen) => !isOpen)
    else setOpen(!open)
  }, [isMobile, open, setOpen])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        toggleSidebar()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [toggleSidebar])

  const contextValue = useMemo<SidebarContextValue>(
    () => ({
      state: open ? 'expanded' : 'collapsed',
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [open, setOpen, isMobile, openMobile, toggleSidebar],
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      <div
        data-slot="sidebar-wrapper"
        className={cn(
          SIDEBAR_WIDTHS,
          'group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar',
          className,
          classProp,
        )}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  )
}

type SidebarProps = ComponentProps<'div'> & {
  side?: 'left' | 'right'
  variant?: 'sidebar' | 'floating' | 'inset'
  collapsible?: 'offcanvas' | 'icon' | 'none'
  /** Nombre de la hoja de mobile para el lector de pantalla. */
  mobileTitle?: string
}

/**
 * La columna: fija desde `md` y una hoja por debajo. Plegada (`collapsible="icon"`) deja solo los
 * íconos; solo se anima el ancho y los textos se recortan, así que nada salta ni se parte en dos líneas.
 */
export const Sidebar = ({
  side = 'left',
  variant = 'sidebar',
  collapsible = 'offcanvas',
  mobileTitle = 'Navegación',
  className,
  class: classProp,
  children,
  dir,
  ...props
}: SidebarProps) => {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()

  if (collapsible === 'none') {
    return (
      <div
        data-slot="sidebar"
        className={cn(
          'flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground',
          className,
          classProp,
        )}
        {...props}
      >
        {children}
      </div>
    )
  }

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          dir={dir}
          data-sidebar="sidebar"
          data-slot="sidebar"
          data-mobile="true"
          showCloseButton={false}
          className={cn(SIDEBAR_WIDTH_MOBILE, "w-(--sidebar-width) gap-0 bg-sidebar p-0 text-sidebar-foreground")}
          side={side}
        >
          <SheetHeader className="sr-only">
            <SheetTitle>{mobileTitle}</SheetTitle>
            <SheetDescription>{mobileTitle}</SheetDescription>
          </SheetHeader>
          <div className="flex h-full w-full flex-col">{children}</div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <div
      className="group peer hidden text-sidebar-foreground md:block"
      data-state={state}
      data-collapsible={state === 'collapsed' ? collapsible : ''}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
    >
      {/* Ocupa en el flujo el ancho de la columna, que es `fixed`. */}
      <div
        data-slot="sidebar-gap"
        className={cn(
          'relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear motion-reduce:transition-none',
          'group-data-[collapsible=offcanvas]:w-0',
          'group-data-[side=right]:rotate-180',
          variant === 'floating' || variant === 'inset'
            ? 'group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]'
            : 'group-data-[collapsible=icon]:w-(--sidebar-width-icon)',
        )}
      />
      <div
        data-slot="sidebar-container"
        data-side={side}
        className={cn(
          'fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear motion-reduce:transition-none data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)] data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)] md:flex',
          variant === 'floating' || variant === 'inset'
            ? 'p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]'
            : 'border-border group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l',
          className,
          classProp,
        )}
        {...props}
      >
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className="flex size-full flex-col bg-sidebar group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:shadow-sm group-data-[variant=floating]:ring-1 group-data-[variant=floating]:ring-border"
        >
          {children}
        </div>
      </div>
    </div>
  )
}

type SidebarTriggerProps = ComponentProps<typeof Button> & {
  /** Nombre accesible del botón. */
  label?: string
}

/** Botón que pliega y despliega la columna, o abre la hoja en mobile. */
export const SidebarTrigger = ({
  className,
  class: classProp,
  onClick,
  label = 'Plegar o desplegar la navegación',
  ...props
}: SidebarTriggerProps) => {
  const { toggleSidebar } = useSidebar()

  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      className={cn(className, classProp)}
      onClick={(event: any) => {
        ;(onClick as ((event: any) => void) | undefined)?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      <PanelLeftIcon aria-hidden="true" />
    </Button>
  )
}

/**
 * Todo lo que va a la derecha del sidebar; con `variant="inset"` queda en una tarjeta. Es un `<main>`;
 * si dentro va el `<header>` de la página, con `render={<div />}` y el `<main>` dentro.
 */
export const SidebarInset = ({ className, class: classProp, render, ...props }: ComponentProps<'main'> & { render?: RenderProp }) =>
  useRender({
    defaultTagName: 'main',
    props: mergeProps<Record<string, any>>(
      {
        className: cn(
          'relative flex w-full min-w-0 flex-1 flex-col bg-background md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2',
          className as string, classProp,
        ),
      },
      props,
    ),
    render,
    state: { slot: 'sidebar-inset' },
  })

/** Cabecera de la columna: la marca o el selector de cuenta. */
export const SidebarHeader = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="sidebar-header"
    data-sidebar="header"
    className={cn('flex flex-col gap-2 p-2', className, classProp)}
    {...props}
  />
)

/** Pie de la columna: la cuenta o los ajustes. */
export const SidebarFooter = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="sidebar-footer"
    data-sidebar="footer"
    className={cn('flex flex-col gap-2 p-2', className, classProp)}
    {...props}
  />
)

/** Zona con scroll propio entre la cabecera y el pie. */
export const SidebarContent = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="sidebar-content"
    data-sidebar="content"
    className={cn(
      'flex min-h-0 flex-1 flex-col gap-0 overflow-auto [scrollbar-width:none] group-data-[collapsible=icon]:overflow-hidden [&::-webkit-scrollbar]:hidden',
      className,
      classProp,
    )}
    {...props}
  />
)

/** Grupo de enlaces con su título (`SidebarGroupLabel`). */
export const SidebarGroup = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="sidebar-group"
    data-sidebar="group"
    className={cn('relative flex w-full min-w-0 flex-col p-2', className, classProp)}
    {...props}
  />
)

/** Título de un grupo; se desvanece y cede su alto al plegar, sin que los enlaces salten. */
export const SidebarGroupLabel = ({ className, class: classProp, render, ...props }: ComponentProps<'div'> & { render?: RenderProp }) =>
  useRender({
    defaultTagName: 'div',
    props: mergeProps<Record<string, any>>(
      {
        className: cn(
          'flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium whitespace-nowrap text-sidebar-foreground/70 ring-sidebar-ring outline-hidden transition-[margin,opacity] duration-200 ease-linear group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0 focus-visible:ring-2 motion-reduce:transition-none [&>svg]:size-4 [&>svg]:shrink-0',
          className as string, classProp,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: 'sidebar-group-label',
      sidebar: 'group-label',
    },
  })

/** Contenido de un grupo, bajo su título. */
export const SidebarGroupContent = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="sidebar-group-content"
    data-sidebar="group-content"
    className={cn('w-full text-sm', className, classProp)}
    {...props}
  />
)

/** Lista de enlaces de un grupo. */
export const SidebarMenu = ({ className, class: classProp, ...props }: ComponentProps<'ul'>) => (
  <ul
    data-slot="sidebar-menu"
    data-sidebar="menu"
    className={cn('flex w-full min-w-0 flex-col gap-0.5', className, classProp)}
    {...props}
  />
)

/** Un elemento de la lista: su botón y, si tiene, su badge o su submenú. */
export const SidebarMenuItem = ({ className, class: classProp, ...props }: ComponentProps<'li'>) => (
  <li
    data-slot="sidebar-menu-item"
    data-sidebar="menu-item"
    className={cn('group/menu-item relative', className, classProp)}
    {...props}
  />
)

// 44 px de alto en mobile (área táctil) y 36 px desde `md`; plegado, un cuadrado de 36 px.
export const sidebarMenuButtonVariants = cva(
  'peer/menu-button group/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm text-sidebar-foreground ring-sidebar-ring outline-hidden transition-[width,height,padding] group-has-data-[sidebar=menu-badge]/menu-item:pr-8 group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:p-2.5! hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground data-open:hover:bg-sidebar-accent data-open:hover:text-sidebar-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-child]:truncate',
  {
    variants: {
      variant: {
        default: '',
        outline: 'bg-background ring-1 ring-border hover:ring-sidebar-accent',
      },
      size: {
        default: 'h-11 md:h-9',
        sm: 'h-7 text-xs',
        lg: 'h-12 group-data-[collapsible=icon]:p-0!',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

type SidebarMenuButtonProps = ComponentProps<'button'> & {
  render?: RenderProp
  isActive?: boolean
  /** Texto del tooltip, que solo aparece con la columna plegada. */
  tooltip?: string
} & VariantProps<typeof sidebarMenuButtonVariants>

/** Enlace o botón de la lista; con `render={<Link />}` navega y con `isActive` marca la página actual. */
export const SidebarMenuButton = ({
  render,
  isActive = false,
  variant = 'default',
  size = 'default',
  tooltip,
  className,
  class: classProp,
  ...props
}: SidebarMenuButtonProps) => {
  const { isMobile, state } = useSidebar()
  const menuButton = useRender({
    defaultTagName: 'button',
    props: mergeProps<Record<string, any>>(
      { className: cn(sidebarMenuButtonVariants({ variant, size }), className as string, classProp) },
      props,
    ),
    render: tooltip ? <TooltipTrigger render={render} /> : render,
    state: {
      slot: 'sidebar-menu-button',
      sidebar: 'menu-button',
      size: size ?? undefined,
      active: isActive,
    },
  })

  if (!tooltip) return menuButton

  return (
    <Tooltip disabled={state !== 'collapsed' || isMobile}>
      {menuButton}
      <TooltipContent side="right" align="center" sideOffset={8}>
        {tooltip}
      </TooltipContent>
    </Tooltip>
  )
}

/** Número o etiqueta a la derecha de un elemento; se oculta con la columna plegada. */
export const SidebarMenuBadge = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="sidebar-menu-badge"
    data-sidebar="menu-badge"
    className={cn(
      'pointer-events-none absolute top-1/2 right-1 flex h-5 min-w-5 -translate-y-1/2 items-center justify-center rounded-md px-1 text-xs font-medium text-sidebar-foreground tabular-nums select-none group-data-[collapsible=icon]:hidden peer-hover/menu-button:text-sidebar-accent-foreground peer-data-active/menu-button:text-sidebar-accent-foreground',
      className,
      classProp,
    )}
    {...props}
  />
)

/** Submenú bajo un elemento, con una línea a la izquierda; se oculta con la columna plegada. */
export const SidebarMenuSub = ({ className, class: classProp, ...props }: ComponentProps<'ul'>) => (
  <ul
    data-slot="sidebar-menu-sub"
    data-sidebar="menu-sub"
    className={cn(
      'mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-l border-separator px-2.5 py-0.5 group-data-[collapsible=icon]:hidden',
      className,
      classProp,
    )}
    {...props}
  />
)

/** Un elemento del submenú. */
export const SidebarMenuSubItem = ({ className, class: classProp, ...props }: ComponentProps<'li'>) => (
  <li
    data-slot="sidebar-menu-sub-item"
    data-sidebar="menu-sub-item"
    className={cn('group/menu-sub-item relative', className, classProp)}
    {...props}
  />
)

type SidebarMenuSubButtonProps = ComponentProps<'a'> & {
  render?: RenderProp
  size?: 'sm' | 'md'
  isActive?: boolean
}

/** Enlace de un submenú; con `isActive` marca la página actual. */
export const SidebarMenuSubButton = ({
  render,
  size = 'md',
  isActive = false,
  className,
  class: classProp,
  ...props
}: SidebarMenuSubButtonProps) =>
  useRender({
    defaultTagName: 'a',
    props: mergeProps<Record<string, any>>(
      {
        className: cn(
          'flex h-9 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-2 text-sidebar-foreground ring-sidebar-ring outline-hidden group-data-[collapsible=icon]:hidden hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground data-[size=md]:text-sm data-[size=sm]:text-xs md:h-7 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0',
          className as string, classProp,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: 'sidebar-menu-sub-button',
      sidebar: 'menu-sub-button',
      size,
      active: isActive,
    },
  })
