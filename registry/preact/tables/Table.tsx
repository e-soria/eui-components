import type { ComponentProps } from 'preact'

import { cn } from '../utils/cn'

type TableProps = ComponentProps<'table'> & {
  /** Densidad: `md` (default) para listas, `sm` para tablas con muchas filas o columnas. */
  size?: 'sm' | 'md'
  /** Clases del contenedor con scroll horizontal (ej. borde y redondeado). */
  containerClassName?: string
}

/** Tabla de datos con scroll horizontal propio; se arma con sus piezas (`TableHeader`, `TableRow`, `TableCell`…). */
export const Table = ({ size = 'md', containerClassName, className, class: classProp, ...props }: TableProps) => (
  <div
    data-slot="table-container"
    className={cn('relative w-full overflow-x-auto', containerClassName)}
  >
    <table
      data-slot="table"
      data-size={size}
      className={cn('group/table w-full caption-bottom border-collapse text-sm', className, classProp)}
      {...props}
    />
  </div>
)

/** Encabezado de la tabla (`<thead>`). */
export const TableHeader = ({ className, class: classProp, ...props }: ComponentProps<'thead'>) => (
  <thead
    data-slot="table-header"
    className={cn('[&_tr]:border-b [&_tr]:hover:bg-transparent', className, classProp)}
    {...props}
  />
)

/** Cuerpo de la tabla (`<tbody>`); la última fila no lleva borde. */
export const TableBody = ({ className, class: classProp, ...props }: ComponentProps<'tbody'>) => (
  <tbody
    data-slot="table-body"
    className={cn('[&_tr:last-child]:border-0', className, classProp)}
    {...props}
  />
)

/** Pie de la tabla (`<tfoot>`) para totales. */
export const TableFooter = ({ className, class: classProp, ...props }: ComponentProps<'tfoot'>) => (
  <tfoot
    data-slot="table-footer"
    className={cn(
      'border-t border-border bg-muted/50 font-medium [&>tr]:last:border-b-0',
      className,
      classProp,
    )}
    {...props}
  />
)

/** Fila; con `aria-selected` queda marcada como elegida. */
export const TableRow = ({ className, class: classProp, ...props }: ComponentProps<'tr'>) => (
  <tr
    data-slot="table-row"
    className={cn(
      'border-b border-border transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 aria-selected:bg-muted',
      className,
      classProp,
    )}
    {...props}
  />
)

/** Celda de encabezado (`<th>`): `scope="col"` en el `<thead>` y `scope="row"` si encabeza una fila. */
export const TableHead = ({ className, class: classProp, ...props }: ComponentProps<'th'>) => (
  <th
    data-slot="table-head"
    className={cn(
      'h-10 px-3 text-left align-middle text-xs font-semibold tracking-wide whitespace-nowrap text-foreground uppercase group-data-[size=sm]/table:h-8 group-data-[size=sm]/table:px-2 [&:has([role=checkbox])]:pr-0',
      className,
      classProp,
    )}
    {...props}
  />
)

/** Celda de datos (`<td>`). */
export const TableCell = ({ className, class: classProp, ...props }: ComponentProps<'td'>) => (
  <td
    data-slot="table-cell"
    className={cn(
      'px-3 py-2.5 align-middle group-data-[size=sm]/table:px-2 group-data-[size=sm]/table:py-1.5 [&:has([role=checkbox])]:pr-0',
      className,
      classProp,
    )}
    {...props}
  />
)

/** Título de la tabla para lectores de pantalla y, si se ve, debajo de ella. */
export const TableCaption = ({ className, class: classProp, ...props }: ComponentProps<'caption'>) => (
  <caption
    data-slot="table-caption"
    className={cn('mt-4 text-sm text-muted-foreground', className, classProp)}
    {...props}
  />
)
