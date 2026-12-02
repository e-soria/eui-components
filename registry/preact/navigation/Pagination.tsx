import { mergeProps } from '@zag-js/core'
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from 'lucide-preact'
import type { ComponentProps } from 'preact'

import { buttonVariants } from '../buttons/Button'
import { cn } from '../utils/cn'
import { useRender, type UseRenderOptions } from '../utils/useRender'

/** Paginación de una lista larga; la de shadcn con la misma API. */
export const Pagination = ({
  'aria-label': ariaLabel = 'Paginación',
  className,
  class: classProp,
  ...props
}: ComponentProps<'nav'>) => (
  <nav
    data-slot="pagination"
    aria-label={ariaLabel}
    className={cn('flex w-full justify-center', className, classProp)}
    {...props}
  />
)

/** La lista de páginas. */
export const PaginationContent = ({ className, class: classProp, ...props }: ComponentProps<'ul'>) => (
  <ul
    data-slot="pagination-content"
    className={cn('flex flex-wrap items-center gap-1', className, classProp)}
    {...props}
  />
)

/** Una página, o una flecha, de la lista. */
export const PaginationItem = (props: ComponentProps<'li'>) => (
  <li data-slot="pagination-item" {...props} />
)

type PaginationLinkProps = ComponentProps<'a'> & { render?: UseRenderOptions['render'] } & {
    /** La página en pantalla: se marca con borde y `aria-current`. */
    isActive?: boolean
    size?: 'icon' | 'sm'
  }

/**
 * El enlace a una página; con `render={<Link />}` usa el enlace del framework. Con `aria-disabled`
 * queda apagado (la flecha de la primera o la última página) y sin `href` no recibe el foco.
 */
export const PaginationLink = ({
  className,
  class: classProp,
  isActive = false,
  size = 'icon',
  render,
  ...props
}: PaginationLinkProps) =>
  useRender({
    defaultTagName: 'a',
    props: mergeProps<Record<string, any>>(
      {
        'aria-current': isActive ? 'page' : undefined,
        className: cn(
          buttonVariants({ variant: isActive ? 'outline' : 'ghost', size }),
          'aria-disabled:pointer-events-none aria-disabled:opacity-50',
          className,
          classProp,
        ),
      },
      props,
    ),
    render,
    state: { slot: 'pagination-link', active: isActive },
  })

/** La flecha a la página anterior; en mobile queda solo el ícono. */
export const PaginationPrevious = ({
  'aria-label': ariaLabel = 'Ir a la página anterior',
  ...props
}: ComponentProps<typeof PaginationLink>) => (
  <PaginationLink aria-label={ariaLabel} size="sm" {...props}>
    <ChevronLeftIcon data-icon="inline-start" />
    <span className="hidden sm:inline">Anterior</span>
  </PaginationLink>
)

/** La flecha a la página siguiente; en mobile queda solo el ícono. */
export const PaginationNext = ({
  'aria-label': ariaLabel = 'Ir a la página siguiente',
  ...props
}: ComponentProps<typeof PaginationLink>) => (
  <PaginationLink aria-label={ariaLabel} size="sm" {...props}>
    <span className="hidden sm:inline">Siguiente</span>
    <ChevronRightIcon data-icon="inline-end" />
  </PaginationLink>
)

/** Los «…» entre páginas que no se muestran. */
export const PaginationEllipsis = ({ className, class: classProp, ...props }: ComponentProps<'span'>) => (
  <span
    data-slot="pagination-ellipsis"
    aria-hidden="true"
    className={cn('flex size-11 items-center justify-center text-muted-foreground', className, classProp)}
    {...props}
  >
    <MoreHorizontalIcon className="size-4" />
  </span>
)
