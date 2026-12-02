import type { LucideIcon } from 'lucide-preact'
import type { ComponentChildren } from 'preact'

import { cn } from '../utils/cn'

type PageEmptyStateMessageProps = {
  icon: LucideIcon
  title: string
  /** Siempre texto, en un `<p>`. */
  description?: string
  /** Va bajo el texto tal cual; para botones, `EmptyStateActions`. */
  children?: ComponentChildren
  className?: string
  class?: string
}

/** Estado vacío de una página entera; reemplaza a su contenido, así que el título es el `<h1>`. */
export const PageEmptyStateMessage = ({
  icon: Icon,
  title,
  description,
  children,
  className,
  class: classProp,
}: PageEmptyStateMessageProps) => (
  <div
    data-slot="page-empty-state-message"
    className={cn(
      'relative isolate flex min-h-[420px] flex-col items-center justify-center gap-6 overflow-hidden rounded-3xl border border-border/60 bg-card px-6 py-16 text-center',
      className,
      classProp,
    )}
  >
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_oklch,var(--brand)_18%,transparent)_0%,transparent_70%),radial-gradient(40%_40%_at_50%_100%,color-mix(in_oklch,var(--brand)_12%,transparent)_0%,transparent_70%)]"
    />

    <span
      aria-hidden="true"
      className="grid size-20 place-items-center rounded-2xl border border-purple-color/30 bg-gradient-to-br from-purple-color/20 via-purple-color/10 to-transparent text-purple-color"
    >
      <Icon className="size-9" />
    </span>

    <div className="flex max-w-md flex-col gap-2">
      <h1 className="font-heading text-2xl font-semibold tracking-tight">{title}</h1>
      {description ? (
        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
      ) : null}
    </div>

    {children}
  </div>
)
