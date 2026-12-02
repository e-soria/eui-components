import type { LucideIcon } from 'lucide-preact'

import { cn } from '../utils/cn'

type HighlightMessageProps = {
  icon?: LucideIcon
  /** Antetítulo chico en mayúsculas (ej. "Lección"). */
  titleHead?: string
  title: string
  /** Siempre texto, en un `<p>`. */
  description?: string
  className?: string
  class?: string
}

/** Dato destacado de una pantalla, en ámbar; no es una alerta, así que no lleva rol. */
export const HighlightMessage = ({
  icon: Icon,
  titleHead,
  title,
  description,
  className,
  class: classProp,
}: HighlightMessageProps) => (
  <div
    data-slot="highlight-message"
    className={cn(
      'highlight-message flex items-center gap-3 rounded-xl border border-amber-color/40 bg-amber-color/10 px-3 py-2.5 text-sm text-amber-color',
      className,
      classProp,
    )}
  >
    {Icon ? (
      <span
        aria-hidden="true"
        className="highlight-message__icon-tile grid size-8 shrink-0 place-items-center rounded-lg bg-current/15"
      >
        <Icon className="size-4" />
      </span>
    ) : null}
    <div className="highlight-message__body flex min-w-0 flex-col gap-0.5">
      {titleHead ? (
        <span className="highlight-message__title-head text-[10px] font-bold uppercase tracking-wider opacity-85">
          {titleHead}
        </span>
      ) : null}
      <span className="highlight-message__title text-sm font-bold leading-snug">{title}</span>
      {description ? (
        <p className="highlight-message__description text-xs leading-relaxed text-foreground">
          {description}
        </p>
      ) : null}
    </div>
  </div>
)
