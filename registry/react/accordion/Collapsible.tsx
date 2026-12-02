'use client'

import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible'

import { cn } from '../utils/cn'

/** Bloque plegable; un hijo reacciona al estado con `group-data-open/collapsible:*`. */
export const Collapsible = ({ className, ...props }: CollapsiblePrimitive.Root.Props) => (
  <CollapsiblePrimitive.Root
    data-slot="collapsible"
    className={cn('group/collapsible', className)}
    {...props}
  />
)

export const CollapsibleTrigger = (props: CollapsiblePrimitive.Trigger.Props) => (
  <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} />
)

// Anima el alto con `grid-template-rows` de `0fr` a `1fr`, sin medir el contenido.
export const CollapsiblePanel = ({ className, ...props }: CollapsiblePrimitive.Panel.Props) => (
  <CollapsiblePrimitive.Panel
    data-slot="collapsible-panel"
    className={cn(
      'grid grid-rows-[0fr] overflow-hidden transition-[grid-template-rows] duration-300 ease-out data-open:grid-rows-[1fr] data-starting-style:grid-rows-[0fr] data-ending-style:grid-rows-[0fr]',
      className,
    )}
    {...props}
  />
)
