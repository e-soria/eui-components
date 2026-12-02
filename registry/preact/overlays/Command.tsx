import { createContext, type ComponentChildren, type ComponentProps, type VNode } from 'preact'
import { useContext, useMemo, useState } from 'preact/hooks'

import * as combobox from '@zag-js/combobox'
import { SearchIcon } from 'lucide-preact'

import { cn } from '../utils/cn'
import { mergeProps, normalizeProps, useMachine, type PropTypes } from '../zag'
import { useSafeLayoutEffect } from '../zag/use-layout-effect'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './Dialog'
import type { DialogProps } from '../utils/dialogRoot'
import { useStableId } from '../utils/useStableId'

/** Una opción en la colección de Zag: su posición en `items` es el valor. */
type Entry = { key: string; item: unknown; text: string }

type CommandContextValue = {
  api: combobox.Api<PropTypes, Entry>
  /** Las opciones que coinciden con lo escrito, en orden. */
  filtered: Entry[]
  keyOf: (item: unknown) => string | undefined
}

const CommandContext = createContext<CommandContextValue | null>(null)

const useCommand = (part: string) => {
  const context = useContext(CommandContext)
  if (!context) throw new Error(`${part} va dentro de un Command`)
  return context
}

/** Texto de una opción si no llega `itemToStringValue`: su `label` o la opción misma, como base-ui. */
const defaultItemToString = (item: unknown): string =>
  item !== null && typeof item === 'object' && 'label' in item ? String((item as { label: unknown }).label) : String(item)

/** Sin mayúsculas ni acentos: el `contains` del Collator con `sensitivity: 'base'` que usa base-ui. */
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase()

type CommandProps<Item> = {
  /** Las opciones, en una lista plana. */
  items?: readonly Item[]
  /** El texto contra el que se filtra cada opción. */
  itemToStringValue?: (item: Item) => string
  /** Filtro propio, como el `filter` de base-ui; por defecto, «contiene» sin mayúsculas ni acentos. */
  filter?: ((item: Item, query: string, itemToString: (item: Item) => string) => boolean) | null
  /** Lo escrito en el buscador (base-ui llama `value` al texto del Autocomplete). */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Resalta la primera opción que coincide, así Enter elige sin tocar las flechas. */
  autoHighlight?: boolean | 'always'
  /** Si las flechas pasan del último al primero. */
  loopFocus?: boolean
  children?: ComponentChildren
}

/**
 * Lista de comandos con buscador: filtra al escribir, flechas para moverse y Enter para elegir.
 * Sobre el `combobox` de Zag en línea y siempre abierto, así la lista vive dentro del contenedor (una hoja, un
 * diálogo) y no en un popup propio.
 */
export const Command = <Item,>({
  items = [],
  itemToStringValue = defaultItemToString,
  filter,
  value,
  defaultValue = '',
  onValueChange,
  autoHighlight = 'always',
  loopFocus = true,
  children,
}: CommandProps<Item>) => {
  const [internalQuery, setInternalQuery] = useState(defaultValue)
  const query = value ?? internalQuery

  const entries = items.map((item, index) => ({ key: String(index), item, text: itemToStringValue(item) }))
  const filtered = entries.filter((entry) => {
    if (filter === null || query === '') return true
    if (filter) return filter(entry.item as Item, query, itemToStringValue)
    return fold(entry.text).includes(fold(query))
  })
  const filteredKey = filtered.map((entry) => `${entry.key}:${entry.text}`).join('|')
  const collection = useMemo(
    () =>
      combobox.collection<Entry>({
        items: filtered,
        itemToValue: (entry) => entry.key,
        itemToString: (entry) => entry.text,
      }),
    [filteredKey],
  )
  const keys = useMemo(() => new Map<unknown, string>(entries.map((entry) => [entry.item, entry.key])), [items])

  const service = useMachine(combobox.machine, {
    id: useStableId(),
    collection,
    // En línea y siempre abierto: no se cierra al elegir ni guarda lo elegido (el `onClick` de cada opción actúa).
    open: true,
    value: [],
    inputValue: query,
    onInputValueChange: ({ inputValue, reason }) => {
      if (reason !== 'input-change') return
      setInternalQuery(inputValue)
      onValueChange?.(inputValue)
    },
    selectionBehavior: 'preserve',
    closeOnSelect: false,
    inputBehavior: autoHighlight ? 'autohighlight' : 'none',
    // Sin capa propia: Escape y el clic fuera los recibe el diálogo o la hoja que la contiene.
    disableLayer: true,
    loopFocus,
  })
  const api = combobox.connect(service, normalizeProps)

  // `autoHighlight` de base-ui: la primera queda resaltada también sin escribir y tras cada filtrado.
  const first = filtered[0]?.key ?? null
  useSafeLayoutEffect(() => {
    if (!autoHighlight || first === null) return
    const current = api.highlightedValue
    if (current === null || !filtered.some((entry) => entry.key === current)) api.setHighlightValue(first)
  }, [filteredKey, autoHighlight, api.highlightedValue])

  return (
    <CommandContext.Provider value={{ api, filtered, keyOf: (item) => keys.get(item) }}>
      {/* Como la raíz de base-ui, no pinta elemento propio. */}
      {children}
    </CommandContext.Provider>
  )
}

/** El campo que filtra la lista, con su lupa. */
export const CommandInput = ({ className, class: classProp, onKeyDown, ...props }: ComponentProps<'input'>) => {
  const { api } = useCommand('CommandInput')
  const { defaultValue: _defaultValue, ...inputProps } = api.getInputProps() as Record<string, any>
  return (
    <div data-slot="command-input-wrapper" className="flex items-center gap-2 border-b border-border px-3">
      <SearchIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      <input
        {...mergeProps<Record<string, any>>(inputProps, props, {
            // Va al final: mergeProps llama primero al último, así corre antes que el de Zag (que cancela Enter).
            // Como base-ui: Enter hace clic en la opción resaltada, así su `onClick` corre igual que al tocarla.
            onKeyDown: (event: KeyboardEvent) => {
              onKeyDown?.(event as any)
              if (event.defaultPrevented || event.key !== 'Enter' || event.isComposing) return
              const value = api.highlightedValue
              const id = value === null ? null : (api.getItemProps({ item: { key: value } as Entry }) as { id: string }).id
              const item = id ? document.getElementById(id) : null
              if (!item) return
              event.preventDefault()
              item.click()
            },
            value: api.inputValue,
            'data-slot': 'command-input',
            className: cn(
              'h-12 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm',
              className,
              classProp,
            ),
          })}
      />
    </div>
  )
}

type CommandListProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Una función que dibuja cada opción que coincide, o las opciones ya dibujadas. */
  children?: ((item: any, index: number) => ComponentChildren) | ComponentChildren
}

/** La lista de opciones, con scroll propio. Como hijo, una función que dibuja cada opción. */
export const CommandList = ({ className, class: classProp, children, ...props }: CommandListProps) => {
  const { api, filtered } = useCommand('CommandList')
  const { hidden: _hidden, 'aria-labelledby': labelledby, ...contentProps } = api.getContentProps() as Record<
    string,
    any
  >
  return (
    <div
      {...mergeProps<Record<string, any>>(contentProps, props, {
        // El nombre de la lista es el del buscador (Zag apunta a una parte label que aquí no existe).
        'aria-labelledby': labelledby,
        'data-slot': 'command-list',
        className: cn('max-h-80 scroll-py-1 overflow-y-auto p-1 empty:p-0', className, classProp),
      })}
    >
      {typeof children === 'function'
        ? filtered.map((entry, index) => (children as (item: any, index: number) => ComponentChildren)(entry.item, index))
        : children}
    </div>
  )
}

/** Lo que se ve cuando nada coincide con lo escrito. */
export const CommandEmpty = ({ className, class: classProp, children, ...props }: ComponentProps<'div'>) => {
  const { filtered } = useCommand('CommandEmpty')
  return (
    // Siempre pintado (como base-ui) para que el lector de pantalla anuncie el cambio; vacío si hay opciones.
    <div
      role="status"
      aria-live="polite"
      data-slot="command-empty"
      className={cn('px-3 py-6 text-center text-sm text-muted-foreground empty:p-0', className, classProp)}
      {...props}
    >
      {filtered.length === 0 ? children : null}
    </div>
  )
}

type CommandItemProps = ComponentProps<'div'> & {
  /** La opción misma, de `items`. */
  value: unknown
  disabled?: boolean
  render?: VNode<any>
}

/** Una opción; `onClick` corre al tocarla y al pulsar Enter con ella resaltada. */
export const CommandItem = ({ className, class: classProp, value, disabled, onClick, ...props }: CommandItemProps) => {
  const { api, keyOf } = useCommand('CommandItem')
  const key = keyOf(value)
  if (key === undefined) throw new Error('El value de CommandItem es una de las opciones de `items`')
  const entry = { key } as Entry
  return (
    <div
      {...mergeProps<Record<string, any>>(api.getItemProps({ item: entry }), props, {
        onClick: disabled ? undefined : onClick,
        'aria-disabled': disabled ? 'true' : undefined,
        'data-disabled': disabled ? '' : undefined,
        'data-slot': 'command-item',
        className: cn(
          "relative flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-left text-base outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-highlight data-highlighted:text-highlight-foreground lg:min-h-9 lg:px-2.5 lg:text-sm [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          className,
          classProp,
        ),
      })}
    />
  )
}

/** Texto secundario a la derecha de una opción: un atajo, una dirección. */
export const CommandShortcut = ({ className, class: classProp, ...props }: ComponentProps<'span'>) => (
  <span
    data-slot="command-shortcut"
    className={cn('ml-auto truncate text-xs text-muted-foreground', className, classProp)}
    {...props}
  />
)

type CommandDialogProps = Pick<DialogProps, 'open' | 'defaultOpen' | 'onOpenChange'> & {
  /** El nombre del diálogo para el lector de pantalla; no se ve. */
  title: string
  description?: string
  children: ComponentChildren
}

/** Un `Command` en un diálogo arriba de la pantalla: la paleta que abre Ctrl/⌘+K. */
export const CommandDialog = ({ title, description, children, ...props }: CommandDialogProps) => (
  <Dialog {...props}>
    <DialogContent className="top-[12vh] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl">
      <DialogTitle className="sr-only">{title}</DialogTitle>
      {description ? <DialogDescription className="sr-only">{description}</DialogDescription> : null}
      {children}
    </DialogContent>
  </Dialog>
)
