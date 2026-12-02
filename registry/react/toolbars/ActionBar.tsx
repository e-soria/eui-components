'use client'

import { Toolbar } from '@base-ui/react/toolbar'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactElement, ReactNode } from 'react'

import { Button } from '../buttons/Button'
import { cn } from '../utils/cn'

type ActionBarProps = {
  ariaLabel: string
  children: ReactNode
  /** `sm` 36 px, `md` 40 px (default) o `lg` 48 px, igual en mobile y escritorio. */
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

/** Barra de acciones flotante al pie; va al final del contenido y se centra a la derecha de `--action-bar-inset-left`. */
export const ActionBar = ({ ariaLabel, children, size = 'md', className }: ActionBarProps) => (
  <div data-slot="action-bar" data-size={size} className="group/action-bar contents">
    {/* Espacio del alto de la barra, así lo último de la página no queda tapado. */}
    <div
      aria-hidden="true"
      className="action-bar-spacer h-20 shrink-0 group-data-[size=lg]/action-bar:h-24 group-data-[size=sm]/action-bar:h-16"
    />
    <div className="action-bar-dock pointer-events-none fixed right-0 bottom-0 left-[var(--action-bar-inset-left,0px)] z-30 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] transition-[left] duration-200 ease-linear">
      <Toolbar.Root
        aria-label={ariaLabel}
        className={cn(
          'action-bar pointer-events-auto grid max-w-full auto-cols-fr grid-flow-col gap-1.5 rounded-full bg-card/95 p-1.5 shadow-[0_24px_48px_-12px_rgb(0_0_0/0.9),0_8px_16px_-8px_rgb(0_0_0/0.6)] ring-1 ring-foreground/12 backdrop-blur-xl group-data-[size=sm]/action-bar:auto-cols-auto group-data-[size=sm]/action-bar:gap-1 group-data-[size=sm]/action-bar:p-1',
          className,
        )}
      >
        {children}
      </Toolbar.Root>
    </div>
  </div>
)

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
  icon: ReactNode
  label: string
  /** Nombre para lectores de pantalla cuando el texto visible es corto. */
  accessibleLabel?: string
  className?: string
} & VariantProps<typeof actionBarActionVariants> &
  (
    | {
        onClick: () => void
        disabled?: boolean
        /** Deshabilitada sigue enfocable: para una acción que se desactiva mientras trabaja y no debe soltar el foco. */
        focusableWhenDisabled?: boolean
        render?: never
      }
    | { render: ReactElement; onClick?: never; disabled?: never; focusableWhenDisabled?: never }
  )

/** Acción de la barra: botón con `onClick` o enlace con `render` (ej. `<Link href="…" />`). */
export const ActionBarAction = ({
  icon,
  label,
  accessibleLabel,
  className,
  tone,
  ...action
}: ActionBarActionProps) => {
  const actionClassName = cn(actionBarActionVariants({ tone }), className)
  const content = (
    <>
      <span aria-hidden="true" className="flex shrink-0 items-center">
        {icon}
      </span>
      <span className="truncate">{label}</span>
    </>
  )

  if (action.render !== undefined) {
    return (
      <Toolbar.Link
        aria-label={accessibleLabel}
        render={<Button variant="ghost" render={action.render} className={actionClassName} />}
      >
        {content}
      </Toolbar.Link>
    )
  }

  return (
    <Toolbar.Button
      disabled={action.disabled ?? false}
      focusableWhenDisabled={action.focusableWhenDisabled ?? false}
      onClick={action.onClick}
      aria-label={accessibleLabel}
      render={<Button variant="ghost" className={actionClassName} />}
    >
      {content}
    </Toolbar.Button>
  )
}
