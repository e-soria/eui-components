import { createContext, toChildArray, type ComponentChildren, type ComponentProps, type VNode } from 'preact'
import { useContext, useMemo } from 'preact/hooks'

import * as select from '@zag-js/select'
import { CheckIcon, ChevronDownIcon } from 'lucide-preact'

import { cn } from '../utils/cn'
import { mergeProps, normalizeProps, Portal, useMachine, type PropTypes } from '../zag'
import { useStableId } from '../utils/useStableId'

type SelectItemData = { value: string; label: string; disabled?: boolean }

const SelectContext = createContext<select.Api<PropTypes, SelectItemData> | null>(null)
const SelectGroupContext = createContext<string | null>(null)

const useSelect = (part: string) => {
  const api = useContext(SelectContext)
  if (!api) throw new Error(`${part} va dentro de un Select`)
  return api
}

/** Texto plano de unos hijos: el label de un `SelectItem` para la colección y la búsqueda al teclear. */
const textOf = (node: ComponentChildren): string =>
  toChildArray(node)
    .map((child) => (typeof child === 'object' ? textOf((child as VNode<any>).props.children) : String(child)))
    .join('')

type Found = {
  items: SelectItemData[]
  triggerId?: string
  content?: Pick<SelectContentProps, 'side' | 'align' | 'sideOffset' | 'alignOffset'>
}

/** Recorre los hijos (sin entrar en componentes propios) y recoge ítems, el id del trigger y la posición del contenido. */
const scan = (children: ComponentChildren, found: Found): Found => {
  for (const child of toChildArray(children)) {
    if (typeof child !== 'object') continue
    const { type, props } = child as VNode<any>
    if (type === SelectItem) {
      found.items.push({ value: props.value, label: textOf(props.children), disabled: props.disabled })
      continue
    }
    if (type === SelectTrigger && props.id) found.triggerId = props.id
    if (type === SelectContent) found.content = props
    scan(props.children, found)
  }
  return found
}

type SelectProps = {
  /** Las opciones; sin ella se recogen de los `SelectItem` hijos. */
  items?: ReadonlyArray<{ value: string; label: string; disabled?: boolean }> | Record<string, string>
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  required?: boolean
  name?: string
  children?: ComponentChildren
}

const SIDES: Record<string, string> = { 'inline-start': 'left', 'inline-end': 'right' }

/**
 * Desplegable sobre el `Select` de base-ui; con label se usa `SelectField`.
 *
 * Preact: la colección sale de `items` o, si no llega, de los `SelectItem` hijos. El recorrido no entra en
 * componentes propios: usa `items` si los ítems salen de un componente propio. Por lo mismo, el `id` de
 * `SelectTrigger` y la posición de `SelectContent` se leen solo si son hijos directos (a cualquier profundidad de JSX).
 */
export const Select = ({
  items,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  disabled,
  required,
  name,
  children,
}: SelectProps) => {
  const found = scan(children, { items: [] })
  const list: SelectItemData[] = items
    ? Array.isArray(items)
      ? [...items]
      : Object.entries(items).map(([v, label]) => ({ value: v, label }))
    : found.items
  const key = JSON.stringify(list)
  const collection = useMemo(
    () =>
      select.collection<SelectItemData>({
        items: list,
        itemToValue: (item) => item.value,
        itemToString: (item) => item.label,
        isItemDisabled: (item) => !!item.disabled,
      }),
    [key],
  )
  const { side = 'bottom', align = 'center', sideOffset = 4, alignOffset = 0 } = found.content ?? {}
  const zagSide = SIDES[side] ?? side

  const service = useMachine(select.machine, {
    id: useStableId(),
    ids: found.triggerId ? { trigger: found.triggerId } : undefined,
    collection,
    value: value === undefined ? undefined : value == null ? [] : [value],
    defaultValue: defaultValue == null ? undefined : [defaultValue],
    onValueChange: ({ value: next }) => onValueChange?.(next[0] ?? null),
    open,
    defaultOpen,
    onOpenChange: ({ open: next }) => onOpenChange?.(next),
    disabled,
    required,
    name,
    positioning: {
      placement: (align === 'center' ? zagSide : `${zagSide}-${align}`) as select.PositioningOptions['placement'],
      gutter: sideOffset,
      shift: alignOffset,
      sameWidth: true,
    },
  })
  const api = select.connect(service, normalizeProps)
  // Sin style (SSR) → sr-only; sin el aria-labelledby a la parte label de Zag, que no se pinta.
  const {
    style: _style,
    'aria-labelledby': _labelledby,
    defaultValue: _defaultValue,
    ...hiddenProps
  } = api.getHiddenSelectProps() as Record<string, any>

  return (
    <SelectContext.Provider value={api}>
      {children}
      {/* Para formularios: base-ui pinta un input oculto; aquí el select nativo de Zag, solo si hace falta. */}
      {name || required ? (
        <select {...hiddenProps} value={api.value[0] ?? ''} className="sr-only">
          <option value="" />
          {collection.items.map((item) => (
            <option key={item.value} value={item.value} disabled={item.disabled}>
              {item.label}
            </option>
          ))}
        </select>
      ) : null}
    </SelectContext.Provider>
  )
}

export const SelectGroup = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => {
  const api = useSelect('SelectGroup')
  const id = useStableId()
  return (
    <SelectGroupContext.Provider value={id}>
      <div
        {...mergeProps<Record<string, any>>(api.getItemGroupProps({ id }), props, {
          'data-slot': 'select-group',
          className: cn('flex scroll-my-1 flex-col gap-0.5', className, classProp),
        })}
      />
    </SelectGroupContext.Provider>
  )
}

type SelectValueProps = Omit<ComponentProps<'span'>, 'children'> & {
  placeholder?: string
  /** Como en base-ui: nodo fijo o función del valor elegido. */
  children?: ComponentChildren | ((value: string | null) => ComponentChildren)
}

/** Muestra el label de la opción elegida; si no está en la colección, el valor crudo (como base-ui). */
export const SelectValue = ({ className, class: classProp, placeholder, children, ...props }: SelectValueProps) => {
  const api = useSelect('SelectValue')
  const current = api.value[0] ?? null
  const content =
    typeof children === 'function'
      ? children(current)
      : children !== undefined
        ? children
        : current == null
          ? placeholder
          : api.valueAsString || current
  return (
    <span
      {...mergeProps<Record<string, any>>(api.getValueTextProps(), props, {
        'data-slot': 'select-value',
        'data-placeholder': current == null ? '' : undefined,
        className: cn('flex flex-1 text-left', className, classProp),
      })}
    >
      {content}
    </span>
  )
}

type SelectTriggerProps = Omit<ComponentProps<'button'>, 'size'> & {
  size?: 'sm' | 'default'
}

export const SelectTrigger = ({
  className,
  class: classProp,
  size = 'default',
  children,
  // El id lo fija `Select` en Zag (`ids.trigger`) al leer los hijos; aquí manda el de la máquina.
  id: _id,
  ...props
}: SelectTriggerProps) => {
  const api = useSelect('SelectTrigger')
  const { 'aria-labelledby': _labelledby, ...triggerProps } = api.getTriggerProps() as Record<string, any>
  return (
    <button
      {...mergeProps<Record<string, any>>(triggerProps, props, {
        'data-slot': 'select-trigger',
        'data-size': size,
        // Estado de base-ui que leen las clases.
        'data-popup-open': api.open ? '' : undefined,
        'data-placeholder': api.value.length === 0 ? '' : undefined,
        className: cn(
          "flex w-fit cursor-pointer items-center justify-between gap-1.5 rounded-[6px] border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground data-[size=default]:h-12 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-input-background dark:hover:bg-foreground/5 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          className,
          classProp,
        ),
      })}
    >
      {children}
      <ChevronDownIcon
        {...(api.getIndicatorProps() as Record<string, any>)}
        className="pointer-events-none size-4 text-muted-foreground"
      />
    </button>
  )
}

type SelectContentProps = ComponentProps<'div'> & {
  side?: 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end'
  sideOffset?: number
  align?: 'start' | 'center' | 'end'
  alignOffset?: number
  /** base-ui: alinea la opción elegida con el trigger. Zag no lo tiene: se acepta y se ignora. */
  alignItemWithTrigger?: boolean
}

/** Lista flotante del ancho del campo; por defecto se alinea con la opción elegida. */
export const SelectContent = ({
  className,
  class: classProp,
  children,
  // La posición la lee `Select` de estas props al crear la máquina.
  side: _side,
  sideOffset: _sideOffset,
  align: _align,
  alignOffset: _alignOffset,
  alignItemWithTrigger = true,
  ...props
}: SelectContentProps) => {
  const api = useSelect('SelectContent')
  const contentProps = api.getContentProps() as Record<string, any>
  const placement: string = contentProps['data-placement'] ?? ''
  const [, alignPart] = placement.split('-')
  // Sin el aria-labelledby a la parte label (no se pinta): el listbox toma el nombre del trigger.
  const { 'aria-labelledby': _labelledby, ...listboxProps } = contentProps
  const { tabIndex: _tabIndex, 'aria-labelledby': _listLabelledby, ...listProps } = api.getListProps() as Record<
    string,
    any
  >
  return (
    // El style de posición de Zag solo existe en el cliente: el Portal no pinta nada en el SSR.
    <Portal>
      <div {...(api.getPositionerProps() as Record<string, any>)} className="isolate z-99">
        <div
          {...mergeProps<Record<string, any>>(listboxProps, props, {
            'aria-labelledby': (api.getTriggerProps() as Record<string, any>).id,
            'data-slot': 'select-content',
            'data-align-trigger': alignItemWithTrigger,
            'data-open': api.open ? '' : undefined,
            'data-closed': api.open ? undefined : '',
            'data-align': alignPart ?? 'center',
            className: cn(
              'relative isolate z-99 max-h-(--available-height) w-(--anchor-width) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[align-trigger=true]:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
              // Zag da el ancho del trigger en --reference-width; base-ui lo llama --anchor-width.
              '[--anchor-width:var(--reference-width)]',
              className,
              classProp,
            ),
          })}
        >
          <div {...listProps} className="flex flex-col gap-0.5 p-1">
            {children}
          </div>
        </div>
      </div>
    </Portal>
  )
}

export const SelectLabel = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => {
  const api = useSelect('SelectLabel')
  const groupId = useContext(SelectGroupContext) ?? ''
  return (
    <div
      {...mergeProps<Record<string, any>>(api.getItemGroupLabelProps({ htmlFor: groupId }), props, {
        'data-slot': 'select-label',
        className: cn('px-3 py-1.5 text-xs font-semibold text-muted-foreground lg:px-2.5', className, classProp),
      })}
    />
  )
}

type SelectItemProps = Omit<ComponentProps<'div'>, 'value'> & {
  value: string
  disabled?: boolean
}

// 44 px de alto en mobile (área táctil) y 36 px desde `lg`.
export const SelectItem = ({ className, class: classProp, children, value, disabled, ...props }: SelectItemProps) => {
  const api = useSelect('SelectItem')
  const item = api.collection.find(value) ?? { value, label: textOf(children), disabled }
  const { selected } = api.getItemState({ item })
  return (
    <div
      {...mergeProps<Record<string, any>>(api.getItemProps({ item }), props, {
        'data-slot': 'select-item',
        'data-selected': selected ? '' : undefined,
        className: cn(
          "relative flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-md py-2.5 pr-10 pl-3 text-base outline-hidden transition-colors select-none focus:bg-highlight focus:text-highlight-foreground active:bg-highlight not-data-[variant=destructive]:focus:**:text-highlight-foreground data-selected:font-semibold data-disabled:pointer-events-none data-disabled:opacity-50 lg:min-h-9 lg:py-2 lg:pr-9 lg:pl-2.5 lg:text-sm [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
          // Zag no mueve el foco a la opción (aria-activedescendant): el equivalente de focus: es data-highlighted.
          'data-highlighted:bg-highlight data-highlighted:text-highlight-foreground not-data-[variant=destructive]:data-highlighted:**:text-highlight-foreground',
          className,
          classProp,
        ),
      })}
    >
      <span {...(api.getItemTextProps({ item }) as Record<string, any>)} className="flex flex-1 shrink-0 gap-2 whitespace-nowrap">
        {children}
      </span>
      {selected ? (
        <span
          {...(api.getItemIndicatorProps({ item }) as Record<string, any>)}
          className="pointer-events-none absolute right-3 flex size-4 items-center justify-center text-brand"
        >
          <CheckIcon className="pointer-events-none" />
        </span>
      ) : null}
    </div>
  )
}

// Un listbox solo admite option y group: la línea es decorativa y queda fuera del árbol accesible.
export const SelectSeparator = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => (
  <div
    role="separator"
    aria-hidden="true"
    aria-orientation="horizontal"
    data-orientation="horizontal"
    data-slot="select-separator"
    className={cn('pointer-events-none -mx-1 my-1 h-px bg-separator', className, classProp)}
    {...props}
  />
)
