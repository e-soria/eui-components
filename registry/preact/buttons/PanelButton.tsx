import { cva, type VariantProps } from 'class-variance-authority'
import { ChevronRight, type LucideIcon } from 'lucide-preact'
import type { ComponentProps } from 'preact'

import { cn } from '../utils/cn'
import { Button } from './Button'

// El tono fija `--panel-button-tone` para la ficha del ícono; `destructive` pinta además el título.
const panelButtonVariants = cva('group/panel-button panel-button rounded-none px-3 lg:px-4', {
  variants: {
    tone: {
      neutral: '[--panel-button-tone:var(--muted-foreground)]',
      primary: '[--panel-button-tone:var(--brand)]',
      purple: '[--panel-button-tone:var(--purple-color)]',
      blue: '[--panel-button-tone:var(--blue-color)]',
      teal: '[--panel-button-tone:var(--teal-color)]',
      green: '[--panel-button-tone:var(--green-color)]',
      lime: '[--panel-button-tone:var(--lime-color)]',
      orange: '[--panel-button-tone:var(--orange-color)]',
      amber: '[--panel-button-tone:var(--amber-color)]',
      violet: '[--panel-button-tone:var(--violet-color)]',
      destructive: '[--panel-button-tone:var(--destructive)]',
    },
  },
  defaultVariants: {
    tone: 'neutral',
  },
})

type PanelButtonProps = Omit<
  ComponentProps<typeof Button>,
  'children' | 'variant' | 'size' | 'title'
> &
  VariantProps<typeof panelButtonVariants> & {
    icon?: LucideIcon
    title: string
    /** Siempre texto (ej. el valor actual del ajuste). */
    description?: string
  }

/** Fila tocable de un `Panel`: ícono en ficha, título, descripción opcional y flecha; con `render={<Link />}` es enlace. */
export const PanelButton = ({
  icon: Icon,
  tone = 'neutral',
  title,
  description,
  className,
  class: classProp,
  ...buttonProps
}: PanelButtonProps) => (
  <Button
    variant="ghost"
    size="row"
    data-tone={tone}
    className={cn(panelButtonVariants({ tone }), className, classProp)}
    {...buttonProps}
  >
    <span className="flex min-w-0 flex-1 items-center gap-3">
      {Icon ? (
        <span
          aria-hidden="true"
          className="panel-button__icon grid size-9 shrink-0 place-items-center rounded-lg bg-(--panel-button-tone)/15 text-(--panel-button-tone)"
        >
          <Icon className="size-4" />
        </span>
      ) : null}
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="panel-button__title text-sm font-semibold text-title-color group-data-[tone=destructive]/panel-button:text-destructive">
          {title}
        </span>
        {description ? (
          <span className="panel-button__description text-xs text-muted-foreground lg:text-sm">
            {description}
          </span>
        ) : null}
      </span>
    </span>
    <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
  </Button>
)
