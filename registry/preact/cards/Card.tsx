import type { ComponentProps } from 'preact'

import { cn } from '../utils/cn'

/** Tarjeta: superficie con borde que agrupa un bloque de contenido. */
export const Card = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="card"
    className={cn(
      'card flex flex-col gap-6 rounded-xl border border-border bg-card p-6 text-card-foreground',
      className,
      classProp,
    )}
    {...props}
  />
)

/** Encabezado de la tarjeta: título y descripción. */
export const CardHeader = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="card-header"
    className={cn('card__header flex flex-col gap-2', className, classProp)}
    {...props}
  />
)

type CardTitleProps = ComponentProps<'h2'> & {
  /** Nivel del heading según dónde vaya la tarjeta en la página. */
  level?: 2 | 3 | 4
}

/** Título de la tarjeta, en el heading del nivel que le toca. */
export const CardTitle = ({ level = 2, className, class: classProp, ...props }: CardTitleProps) => {
  const HeadingTag = `h${level}` as const

  return (
    <HeadingTag
      data-slot="card-title"
      className={cn(
        'card__title font-heading text-lg font-semibold leading-snug text-title-color',
        className,
        classProp,
      )}
      {...props}
    />
  )
}

/** Texto bajo el título de la tarjeta. */
export const CardDescription = ({ className, class: classProp, ...props }: ComponentProps<'p'>) => (
  <p
    data-slot="card-description"
    className={cn('card__description text-sm leading-relaxed text-muted-foreground', className, classProp)}
    {...props}
  />
)
