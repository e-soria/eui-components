import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentChildren, TargetedKeyboardEvent, VNode } from 'preact'
import { useLayoutEffect, useRef } from 'preact/hooks'

import { Button } from '../buttons/Button'
import { cn } from '../utils/cn'

type ActionBarProps = {
  ariaLabel: string
  children: ComponentChildren
  /** `sm` 36 px, `md` 40 px (default) o `lg` 48 px, igual en mobile y escritorio. */
  size?: 'sm' | 'md' | 'lg'
  className?: string
  class?: string
}

// Patrón toolbar de WAI-ARIA (Zag no lo tiene): foco móvil entre `[data-toolbar-item]`, en orden del DOM.
const ITEM = '[data-toolbar-item]'
const itemsOf = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLElement>(ITEM))
// Un deshabilitado nativo no recibe foco; con `focusableWhenDisabled` (aria-disabled) sí, como en base-ui.
const focusableItemsOf = (root: HTMLElement) => itemsOf(root).filter((el) => !(el as HTMLButtonElement).disabled)

const useRovingFocus = () => {
  const rootRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef<HTMLElement | null>(null)

  // Solo un elemento con tabIndex 0: el último enfocado o, si ya no puede, el primero enfocable.
  const sync = () => {
    const root = rootRef.current
    if (!root) return
    const focusable = focusableItemsOf(root)
    const active = activeRef.current && focusable.includes(activeRef.current) ? activeRef.current : focusable[0]
    for (const el of itemsOf(root)) el.tabIndex = el === active ? 0 : -1
  }

  useLayoutEffect(sync)
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    // Acciones que aparecen, desaparecen o cambian `disabled` sin que la barra se vuelva a pintar.
    const observer = new MutationObserver(sync)
    observer.observe(root, { childList: true, subtree: true, attributeFilter: ['disabled'] })
    return () => observer.disconnect()
  }, [])

  const onFocusIn = (event: FocusEvent) => {
    const item = (event.target as HTMLElement).closest<HTMLElement>(ITEM)
    if (!item || !rootRef.current?.contains(item)) return
    activeRef.current = item
    sync()
  }

  const onKeyDown = (event: TargetedKeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const root = rootRef.current
    const current = (event.target as HTMLElement).closest<HTMLElement>(ITEM)
    if (!root || !current) return
    const focusable = focusableItemsOf(root)
    const index = focusable.indexOf(current)
    const last = focusable.length - 1
    // En bucle, como `loop` de base-ui.
    const targetByKey: Partial<Record<string, number>> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index <= 0 ? last : index - 1,
      Home: 0,
      End: last,
    }
    const target = focusable[targetByKey[event.key] ?? -1]
    if (!target) return
    event.preventDefault()
    target.focus()
  }

  return { ref: rootRef, onFocusIn, onKeyDown }
}

/** Barra de acciones flotante al pie; va al final del contenido y se centra a la derecha de `--action-bar-inset-left`. */
export const ActionBar = ({ ariaLabel, children, size = 'md', className, class: classProp }: ActionBarProps) => {
  const roving = useRovingFocus()
  return (
    <div data-slot="action-bar" data-size={size} className="group/action-bar contents">
      {/* Espacio del alto de la barra, así lo último de la página no queda tapado. */}
      <div
        aria-hidden="true"
        className="action-bar-spacer h-20 shrink-0 group-data-[size=lg]/action-bar:h-24 group-data-[size=sm]/action-bar:h-16"
      />
      <div className="action-bar-dock pointer-events-none fixed right-0 bottom-0 left-[var(--action-bar-inset-left,0px)] z-30 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] transition-[left] duration-200 ease-linear">
        {/* Lo que pinta el Toolbar.Root de base-ui. */}
        <div
          ref={roving.ref}
          role="toolbar"
          aria-label={ariaLabel}
          aria-orientation="horizontal"
          data-orientation="horizontal"
          onFocusIn={roving.onFocusIn}
          onKeyDown={roving.onKeyDown}
          className={cn(
            'action-bar pointer-events-auto grid max-w-full auto-cols-fr grid-flow-col gap-1.5 rounded-full bg-card/95 p-1.5 shadow-[0_24px_48px_-12px_rgb(0_0_0/0.9),0_8px_16px_-8px_rgb(0_0_0/0.6)] ring-1 ring-foreground/12 backdrop-blur-xl group-data-[size=sm]/action-bar:auto-cols-auto group-data-[size=sm]/action-bar:gap-1 group-data-[size=sm]/action-bar:p-1',
            className,
            classProp,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

const actionBarActionVariants = cva(
  "h-10 min-w-0 cursor-pointer gap-2 rounded-full px-5 text-sm font-semibold tracking-normal whitespace-nowrap [&_svg:not([class*='size-'])]:size-4 group-data-[size=sm]/action-bar:h-9 group-data-[size=sm]/action-bar:gap-1 group-data-[size=sm]/action-bar:px-3 group-data-[size=sm]/action-bar:text-xs group-data-[size=lg]/action-bar:h-12 group-data-[size=lg]/action-bar:px-6 group-data-[size=lg]/action-bar:text-base group-data-[size=lg]/action-bar:[&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      tone: {
        neutral: 'text-foreground/75 hover:bg-foreground/8 hover:text-foreground',
        primary:
          'bg-gradient-to-br from-brand-soft via-brand to-brand-deep text-brand-foreground shadow-[0_10px_24px_-10px_var(--brand-glow)] hover:from-brand-soft hover:via-brand-soft hover:to-brand hover:text-brand-foreground',
      },
    },
    defaultVariants: {
      tone: 'neutral',
    },
  },
)

type ActionBarActionProps = {
  icon: ComponentChildren
  label: string
  /** Nombre para lectores de pantalla cuando el texto visible es corto. */
  accessibleLabel?: string
  className?: string
  class?: string
} & VariantProps<typeof actionBarActionVariants> &
  (
    | {
        onClick: () => void
        disabled?: boolean
        /** Deshabilitada sigue enfocable: para una acción que se desactiva mientras trabaja y no debe soltar el foco. */
        focusableWhenDisabled?: boolean
        render?: never
      }
    | { render: VNode<any>; onClick?: never; disabled?: never; focusableWhenDisabled?: never }
  )

/** Acción de la barra: botón con `onClick` o enlace con `render` (ej. `<Link href="…" />`). */
export const ActionBarAction = ({
  icon,
  label,
  accessibleLabel,
  className,
  class: classProp,
  tone,
  ...action
}: ActionBarActionProps) => {
  const actionClassName = cn(actionBarActionVariants({ tone }), className, classProp)
  const content = (
    <>
      <span aria-hidden="true" className="flex shrink-0 items-center">
        {icon}
      </span>
      <span className="truncate">{label}</span>
    </>
  )

  if (action.render !== undefined) {
    // Lo que pinta el Toolbar.Link de base-ui.
    return (
      <Button
        variant="ghost"
        render={action.render}
        className={actionClassName}
        aria-label={accessibleLabel}
        data-toolbar-item=""
        data-orientation="horizontal"
      >
        {content}
      </Button>
    )
  }

  // Lo que pinta el Toolbar.Button de base-ui: deshabilitado nativo o, si sigue enfocable, `aria-disabled`.
  const disabled = action.disabled ?? false
  const focusable = disabled && (action.focusableWhenDisabled ?? false)
  return (
    <Button
      variant="ghost"
      className={actionClassName}
      aria-label={accessibleLabel}
      disabled={disabled && !focusable}
      aria-disabled={focusable ? 'true' : undefined}
      data-disabled={disabled ? '' : undefined}
      data-focusable={focusable ? '' : undefined}
      data-toolbar-item=""
      data-orientation="horizontal"
      onClick={() => {
        if (!disabled) action.onClick()
      }}
    >
      {content}
    </Button>
  )
}
