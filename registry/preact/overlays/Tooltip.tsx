import { createContext, type ComponentChildren, type ComponentProps, type VNode } from 'preact'
import { useContext, useState } from 'preact/hooks'

import * as tooltip from '@zag-js/tooltip'

import { cn } from '../utils/cn'
import { useRender } from '../utils/useRender'
import { mergeProps, normalizeProps, Portal, useMachine, usePresence, type PropTypes } from '../zag'
import { useSafeLayoutEffect } from '../zag/use-layout-effect'
import { useStableId } from '../utils/useStableId'

type Side = 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end'
type Align = 'start' | 'center' | 'end'
type Positioning = { side: Side; align: Align; sideOffset: number; alignOffset: number }

type TooltipContextValue = {
  api: tooltip.Api<PropTypes>
  /** `TooltipContent` registra aquí su posición: la máquina la lee al abrir. */
  setPositioning: (positioning: Positioning) => void
}

const TooltipContext = createContext<TooltipContextValue | null>(null)

const useTooltip = (part: string) => {
  const context = useContext(TooltipContext)
  if (!context) throw new Error(`${part} va dentro de un Tooltip`)
  return context
}

const SIDES: Record<string, string> = { 'inline-start': 'left', 'inline-end': 'right' }

type TooltipProps = {
  open?: boolean
  defaultOpen?: boolean
  /** Misma firma que base-ui; Zag no da la razón del cambio, así que `details` llega como `{}`. */
  onOpenChange?: (open: boolean, details: { reason?: string }) => void
  disabled?: boolean
  /**
   * Retraso al abrir con hover, en ms (600, como base-ui). En base-ui va en `TooltipTrigger` o en
   * `Tooltip.Provider`; Zag lo lleva en la máquina, así que aquí va en la raíz. El paso inmediato entre
   * tooltips seguidos (lo que comparte el Provider) Zag lo hace solo.
   */
  delay?: number
  /** Retraso al cerrar, en ms (0, como base-ui). */
  closeDelay?: number
  children?: ComponentChildren
}

/** Raíz del tooltip; la demora la comparte el `Tooltip.Provider` de base-ui que monte la app. */
export const Tooltip = ({ open, defaultOpen, onOpenChange, disabled, delay = 600, closeDelay = 0, children }: TooltipProps) => {
  const [positioning, setPositioning] = useState<Positioning>({
    side: 'top',
    align: 'center',
    sideOffset: 4,
    alignOffset: 0,
  })
  const zagSide = SIDES[positioning.side] ?? positioning.side
  const service = useMachine(tooltip.machine, {
    id: useStableId(),
    open,
    defaultOpen,
    onOpenChange: ({ open: next }) => onOpenChange?.(next, {}),
    disabled,
    openDelay: delay,
    closeDelay,
    positioning: {
      placement: (positioning.align === 'center'
        ? zagSide
        : `${zagSide}-${positioning.align}`) as tooltip.PositioningOptions['placement'],
      gutter: positioning.sideOffset,
      shift: positioning.alignOffset,
    },
  })
  const api = tooltip.connect(service, normalizeProps)
  return <TooltipContext.Provider value={{ api, setPositioning }}>{children}</TooltipContext.Provider>
}

type TooltipTriggerProps = ComponentProps<'button'> & {
  /** Como en base-ui: elemento o función que sustituye al `<button>`. */
  render?: VNode<any> | ((props: Record<string, any>, state: Record<string, any>) => VNode<any>)
}

export const TooltipTrigger = ({ render, ...props }: TooltipTriggerProps) => {
  const { api } = useTooltip('TooltipTrigger')
  return useRender({
    defaultTagName: 'button',
    render,
    // `data-slot` va antes de las props, como en React: quien lo envuelve (SidebarMenuButton) pone el suyo.
    props: mergeProps<Record<string, any>>(
      render ? {} : { type: 'button' },
      { 'data-slot': 'tooltip-trigger' },
      api.getTriggerProps(),
      props,
      {
        // Estado de base-ui que pueden leer las clases.
        'data-popup-open': api.open ? '' : undefined,
      },
    ),
  })
}

type TooltipContentProps = ComponentProps<'div'> & {
  side?: Side
  sideOffset?: number
  align?: Align
  alignOffset?: number
}

/** Globo con flecha en contraste invertido, arriba del elemento por defecto. */
export const TooltipContent = ({
  className,
  class: classProp,
  side = 'top',
  sideOffset = 4,
  align = 'center',
  alignOffset = 0,
  children,
  ...props
}: TooltipContentProps) => {
  const { api, setPositioning } = useTooltip('TooltipContent')
  useSafeLayoutEffect(() => {
    setPositioning({ side, align, sideOffset, alignOffset })
  }, [side, align, sideOffset, alignOffset])
  const presence = usePresence({ present: api.open })
  if (!presence.present) return null

  const { hidden: _hidden, ...contentProps } = api.getContentProps() as Record<string, any>
  // Zag da el lado en el contenido; base-ui también en la flecha, que lo usa para colocarse.
  const placedSide: string | undefined = contentProps['data-side']
  const { width: _width, height: _height, ...arrowStyle } = (api.getArrowProps() as Record<string, any>).style ?? {}

  return (
    // El style de posición de Zag solo existe en el cliente: el Portal no pinta nada en el SSR.
    <Portal>
      <div {...(api.getPositionerProps() as Record<string, any>)} className="isolate z-50">
        <div
          ref={presence.ref}
          {...mergeProps<Record<string, any>>(contentProps, props, {
            'data-slot': 'tooltip-content',
            'data-open': api.open ? '' : undefined,
            'data-closed': api.open ? undefined : '',
            'data-align': (contentProps['data-placement'] ?? '').split('-')[1] ?? 'center',
            className: cn(
              'z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-sm text-background data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
              className,
              classProp,
            ),
          })}
        >
          {children}
          {/* El tamaño lo dan las clases (`size-2.5`), no el `--arrow-size` de Zag. */}
          <div
            {...(api.getArrowProps() as Record<string, any>)}
            style={arrowStyle}
            aria-hidden="true"
            data-side={placedSide}
            className="z-50 size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5"
          />
        </div>
      </div>
    </Portal>
  )
}
