import type { ComponentProps } from 'preact'

import { cn } from '../utils/cn'

type PanelProps = Omit<ComponentProps<'section'>, 'title'> & {
  /** Título chico en mayúsculas sobre la tarjeta, opcional. */
  title?: string
  /** `destructive` pinta de rojo el título, el borde y los divisores (zona peligrosa). */
  variant?: 'default' | 'destructive'
}

/** Grupo de filas tocables (`PanelButton`) en una tarjeta con divisores, con un título opcional encima. */
export const Panel = ({
  title,
  variant = 'default',
  className,
  class: classProp,
  children,
  ...props
}: PanelProps) => (
  <section
    data-slot="panel"
    data-variant={variant}
    className={cn('group/panel flex flex-col gap-2', className, classProp)}
    {...props}
  >
    {title ? (
      <h2 className="panel__title px-1 text-[11px] font-bold uppercase tracking-wider text-purple-color group-data-[variant=destructive]/panel:text-destructive">
        {title}
      </h2>
    ) : null}
    <div className="panel__body flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-card group-data-[variant=destructive]/panel:divide-destructive/30 group-data-[variant=destructive]/panel:border-destructive/40">
      {children}
    </div>
  </section>
)
