import { mergeProps } from '@zag-js/core'
import { ChevronRightIcon } from 'lucide-preact'
import type { ComponentProps } from 'preact'

import { cn } from '../utils/cn'
import { useRender, type UseRenderOptions } from '../utils/useRender'

/** Ruta de la pantalla actual («Servidores › Hetzner»); el de shadcn con la misma API. */
export const Breadcrumb = ({
  'aria-label': ariaLabel = 'Ruta de navegación',
  className,
  class: classProp,
  ...props
}: ComponentProps<'nav'>) => (
  <nav
    data-slot="breadcrumb"
    aria-label={ariaLabel}
    className={cn('min-w-0', className, classProp)}
    {...props}
  />
)

/** La lista ordenada de pasos. */
export const BreadcrumbList = ({ className, class: classProp, ...props }: ComponentProps<'ol'>) => (
  <ol
    data-slot="breadcrumb-list"
    className={cn(
      'flex min-w-0 flex-wrap items-center gap-1.5 text-sm break-words text-muted-foreground',
      className,
      classProp,
    )}
    {...props}
  />
)

/** Un paso de la ruta. */
export const BreadcrumbItem = ({ className, class: classProp, ...props }: ComponentProps<'li'>) => (
  <li
    data-slot="breadcrumb-item"
    className={cn('inline-flex min-w-0 items-center gap-1.5', className, classProp)}
    {...props}
  />
)

/** Un paso anterior, que lleva a su pantalla; con `render={<Link />}` usa el enlace del framework. */
export const BreadcrumbLink = ({
  className,
  class: classProp,
  render,
  ...props
}: ComponentProps<'a'> & { render?: UseRenderOptions['render'] }) =>
  useRender({
    defaultTagName: 'a',
    props: mergeProps<Record<string, any>>(
      {
        className: cn(
          'cursor-pointer truncate rounded-sm transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
          className,
          classProp,
        ),
      },
      props,
    ),
    render,
    state: { slot: 'breadcrumb-link' },
  })

/** El paso actual: no es enlace y lo anuncia `aria-current`. */
export const BreadcrumbPage = ({ className, class: classProp, ...props }: ComponentProps<'span'>) => (
  <span
    data-slot="breadcrumb-page"
    aria-current="page"
    className={cn('truncate font-medium text-foreground', className, classProp)}
    {...props}
  />
)

/** El separador entre dos pasos; decorativo, el lector de pantalla ya lee la lista. */
export const BreadcrumbSeparator = ({ children, className, class: classProp, ...props }: ComponentProps<'li'>) => (
  <li
    data-slot="breadcrumb-separator"
    role="presentation"
    aria-hidden="true"
    className={cn('[&>svg]:size-3.5', className, classProp)}
    {...props}
  >
    {children ?? <ChevronRightIcon />}
  </li>
)
