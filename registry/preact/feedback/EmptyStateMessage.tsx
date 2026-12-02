import type { LucideIcon } from 'lucide-preact'
import type { ComponentChildren } from 'preact'

import { cn } from '../utils/cn'

type EmptyStateMessageProps = {
  icon: LucideIcon
  title: string
  /** Siempre texto, en un `<p>`. */
  description?: string
  /** Va bajo el texto tal cual; para botones, `EmptyStateActions`. */
  children?: ComponentChildren
  className?: string
  class?: string
}

/** Estado vacío dentro de una sección, lista u hoja; el título es un `<p>` para no alterar la jerarquía. */
export const EmptyStateMessage = ({
  icon: Icon,
  title,
  description,
  children,
  className,
  class: classProp,
}: EmptyStateMessageProps) => (
  <div
    data-slot="empty-state-message"
    className={cn(
      'flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-border/70 bg-muted/20 px-6 py-10 text-center',
      className,
      classProp,
    )}
  >
    <span
      aria-hidden="true"
      className="grid size-12 place-items-center rounded-full bg-brand/10 text-brand"
    >
      <Icon className="size-5" />
    </span>

    <div className="flex max-w-xs flex-col gap-1">
      <p className="font-heading text-sm font-semibold tracking-tight">{title}</p>
      {description ? (
        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
      ) : null}
    </div>

    {children}
  </div>
)
