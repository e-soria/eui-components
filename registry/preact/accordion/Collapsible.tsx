import { createContext, type ComponentProps, type VNode } from 'preact'
import { useContext, useLayoutEffect, useRef, useState } from 'preact/hooks'

import * as collapsible from '@zag-js/collapsible'

import { cn } from '../utils/cn'
import { useRender } from '../utils/useRender'
import { useStableId } from '../utils/useStableId'
import { mergeProps, normalizeProps, useMachine, type PropTypes } from '../zag'

type CollapsibleApi = collapsible.Api<PropTypes>

const CollapsibleContext = createContext<CollapsibleApi | null>(null)

const useCollapsible = (part: string) => {
  const api = useContext(CollapsibleContext)
  if (!api) throw new Error(`${part} va dentro de <Collapsible>`)
  return api
}

/** Estado de base-ui que leen las clases (`data-open:*`, `group-data-open/collapsible:*`). */
const openAttrs = (open: boolean) => ({ 'data-open': open ? '' : undefined, 'data-closed': open ? undefined : '' })

type CollapsibleProps = Omit<ComponentProps<'div'>, 'onChange'> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, eventDetails: Record<string, never>) => void
  disabled?: boolean
}

/** Bloque plegable; un hijo reacciona al estado con `group-data-open/collapsible:*`. */
export const Collapsible = ({ className, class: classProp, open, defaultOpen, onOpenChange, disabled, children, ...props }: CollapsibleProps) => {
  const service = useMachine(collapsible.machine, {
    id: useStableId(),
    open,
    defaultOpen,
    onOpenChange: ({ open: next }) => onOpenChange?.(next, {}),
    disabled,
  })
  const api = collapsible.connect(service, normalizeProps)
  return (
    <CollapsibleContext.Provider value={api}>
      <div
        {...mergeProps<Record<string, any>>(api.getRootProps(), props, {
          ...openAttrs(api.open),
          'data-disabled': api.disabled ? '' : undefined,
          'data-slot': 'collapsible',
          className: cn('group/collapsible', className, classProp),
        })}
      >
        {children}
      </div>
    </CollapsibleContext.Provider>
  )
}

type CollapsibleTriggerProps = ComponentProps<'button'> & {
  render?: VNode<any> | ((props: Record<string, any>, state: Record<string, any>) => VNode<any>)
}

export const CollapsibleTrigger = ({ render, ...props }: CollapsibleTriggerProps) => {
  const api = useCollapsible('CollapsibleTrigger')
  return useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps<Record<string, any>>(api.getTriggerProps(), props, {
      ...openAttrs(api.open),
      // Atributo de base-ui en el trigger.
      'data-panel-open': api.open ? '' : undefined,
      'data-slot': 'collapsible-trigger',
    }),
  })
}

type Phase = 'starting' | 'ending' | null

// Anima el alto con `grid-template-rows` de `0fr` a `1fr`, sin medir el contenido.
export const CollapsiblePanel = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => {
  const api = useCollapsible('CollapsiblePanel')
  const ref = useRef<HTMLDivElement>(null)
  // Zag solo espera animaciones (`animationend`) y oculta el panel en el frame siguiente, lo que corta la
  // transición de `grid-template-rows`. Como base-ui, el panel se oculta cuando terminan sus transiciones y
  // se marcan `data-starting-style`/`data-ending-style`.
  const [shown, setShown] = useState(api.open)
  const [phase, setPhase] = useState<Phase>(null)
  const mounted = useRef(false)

  useLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    let frame = 0
    if (api.open) {
      setShown(true)
      setPhase('starting')
      // Dos frames: el navegador pinta primero el estado inicial (`0fr`) y luego transiciona.
      frame = requestAnimationFrame(() => (frame = requestAnimationFrame(() => setPhase(null))))
      return () => cancelAnimationFrame(frame)
    }
    let cancelled = false
    setPhase('ending')
    frame = requestAnimationFrame(() => {
      const animations = ref.current?.getAnimations?.() ?? []
      Promise.all(animations.map((animation) => animation.finished))
        .catch(() => undefined)
        .then(() => {
          if (cancelled) return
          setShown(false)
          setPhase(null)
        })
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [api.open])

  // Sin `hidden` ni `style` de Zag: la visibilidad la decide `shown` y la animación usa clases, no medidas.
  const { hidden: _hidden, style: _style, ...contentProps } = api.getContentProps() as Record<string, any>
  return (
    <div
      ref={ref}
      {...mergeProps<Record<string, any>>(contentProps, props, {
        ...openAttrs(api.open),
        'data-starting-style': phase === 'starting' ? '' : undefined,
        'data-ending-style': phase === 'ending' ? '' : undefined,
        hidden: !shown,
        'data-slot': 'collapsible-panel',
        className: cn(
          'grid grid-rows-[0fr] overflow-hidden transition-[grid-template-rows] duration-300 ease-out data-open:grid-rows-[1fr] data-starting-style:grid-rows-[0fr] data-ending-style:grid-rows-[0fr]',
          className,
          classProp,
        ),
      })}
    />
  )
}
