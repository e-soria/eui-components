'use client'

import { Autocomplete } from '@base-ui/react/autocomplete'
import { SearchIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../utils/cn'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './Dialog'

/**
 * Lista de comandos con buscador: filtra al escribir, flechas para moverse y Enter para elegir.
 * Sobre el `Autocomplete` de base-ui en línea y siempre abierto, así la lista vive dentro del
 * contenedor (una hoja, un diálogo) y no en un popup propio.
 */
export const Command = <Item,>({
  autoHighlight = 'always',
  ...props
}: Omit<Autocomplete.Root.Props<Item>, 'inline' | 'open' | 'items'> & {
  /** Las opciones, en una lista plana. */
  items?: readonly Item[]
}) => <Autocomplete.Root inline open autoHighlight={autoHighlight} {...props} />

/** El campo que filtra la lista, con su lupa. */
export const CommandInput = ({ className, ...props }: Autocomplete.Input.Props) => (
  <div
    data-slot="command-input-wrapper"
    className="flex items-center gap-2 border-b border-border px-3"
  >
    <SearchIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
    <Autocomplete.Input
      data-slot="command-input"
      className={cn(
        'h-12 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm',
        className,
      )}
      {...props}
    />
  </div>
)

/** La lista de opciones, con scroll propio. Como hijo, una función que dibuja cada opción. */
export const CommandList = ({ className, ...props }: Autocomplete.List.Props) => (
  <Autocomplete.List
    data-slot="command-list"
    className={cn('max-h-80 scroll-py-1 overflow-y-auto p-1 empty:p-0', className)}
    {...props}
  />
)

/** Lo que se ve cuando nada coincide con lo escrito. */
export const CommandEmpty = ({ className, ...props }: Autocomplete.Empty.Props) => (
  <Autocomplete.Empty
    data-slot="command-empty"
    className={cn('px-3 py-6 text-center text-sm text-muted-foreground empty:p-0', className)}
    {...props}
  />
)

/** Una opción; `onClick` corre al tocarla y al pulsar Enter con ella resaltada. */
export const CommandItem = ({ className, ...props }: Autocomplete.Item.Props) => (
  <Autocomplete.Item
    data-slot="command-item"
    className={cn(
      "relative flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-left text-base outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-highlight data-highlighted:text-highlight-foreground lg:min-h-9 lg:px-2.5 lg:text-sm [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    {...props}
  />
)

/** Texto secundario a la derecha de una opción: un atajo, una dirección. */
export const CommandShortcut = ({ className, ...props }: ComponentProps<'span'>) => (
  <span
    data-slot="command-shortcut"
    className={cn('ml-auto truncate text-xs text-muted-foreground', className)}
    {...props}
  />
)

type CommandDialogProps = Pick<
  ComponentProps<typeof Dialog>,
  'open' | 'defaultOpen' | 'onOpenChange'
> & {
  /** El nombre del diálogo para el lector de pantalla; no se ve. */
  title: string
  description?: string
  children: ReactNode
}

/** Un `Command` en un diálogo arriba de la pantalla: la paleta que abre Ctrl/⌘+K. */
export const CommandDialog = ({ title, description, children, ...props }: CommandDialogProps) => (
  <Dialog {...props}>
    <DialogContent className="top-[12vh] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl">
      <DialogTitle className="sr-only">{title}</DialogTitle>
      {description ? (
        <DialogDescription className="sr-only">{description}</DialogDescription>
      ) : null}
      {children}
    </DialogContent>
  </Dialog>
)
