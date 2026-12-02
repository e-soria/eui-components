import { cva, type VariantProps } from 'class-variance-authority'
import { XIcon } from 'lucide-preact'
import type { ComponentProps, VNode } from 'preact'
import { useRef, useState } from 'preact/hooks'

import { Button } from '../buttons/Button'
import { cn } from '../utils/cn'
import {
  contentAriaProps,
  DialogContext,
  DialogTriggerPart,
  presenceProps,
  useDialogContext,
  useDialogPart,
  useDialogRoot,
  useInitialFocus,
  type DialogProps,
  type InitialFocus,
  type TriggerProps,
} from '../utils/dialogRoot'
import { useRender } from '../utils/useRender'
import { mergeProps, Portal } from '../zag'
import { useSafeLayoutEffect } from '../zag/use-layout-effect'

/** Raíz de la hoja: siempre montada y controlada con `open`; el botón atrás la cierra. */
export const Sheet = ({ children, ...props }: DialogProps) => {
  const value = useDialogRoot(props)
  return <DialogContext.Provider value={value}>{children}</DialogContext.Provider>
}

export const SheetTrigger = (props: TriggerProps) => <DialogTriggerPart dataSlot="sheet-trigger" {...props} />

export const SheetClose = ({
  render,
  ...props
}: ComponentProps<'button'> & { render?: VNode<any> | ((props: Record<string, any>) => VNode<any>) }) => {
  const { api } = useDialogContext('SheetClose')
  return useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps<Record<string, any>>(api.getCloseTriggerProps(), props, { 'data-slot': 'sheet-close' }),
  })
}

// `responsive` sube desde abajo en mobile y entra por la derecha desde `lg`.
// `border-border` en la base: los lados solo dicen dónde va el borde, y sin color heredaría el del texto.
const sheetVariants = cva(
  'fixed z-50 flex flex-col gap-4 border-border bg-popover bg-clip-padding text-sm text-popover-foreground shadow-lg transition duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0',
  {
    variants: {
      side: {
        top: 'inset-x-0 top-0 h-auto border-b data-ending-style:-translate-y-10 data-starting-style:-translate-y-10',
        bottom:
          'inset-x-0 bottom-0 h-auto border-t data-ending-style:translate-y-10 data-starting-style:translate-y-10',
        left: 'inset-y-0 left-0 h-full w-3/4 border-r data-ending-style:-translate-x-10 data-starting-style:-translate-x-10 sm:max-w-sm',
        right:
          'inset-y-0 right-0 h-full w-3/4 border-l data-ending-style:translate-x-10 data-starting-style:translate-x-10 sm:max-w-sm',
        responsive:
          'inset-x-0 bottom-0 h-auto max-h-[90dvh] rounded-t-2xl border-t data-ending-style:translate-y-10 data-starting-style:translate-y-10 lg:inset-x-auto lg:inset-y-0 lg:right-0 lg:h-full lg:max-h-none lg:w-full lg:max-w-md lg:rounded-none lg:border-t-0 lg:border-l lg:data-ending-style:translate-x-10 lg:data-ending-style:translate-y-0 lg:data-starting-style:translate-x-10 lg:data-starting-style:translate-y-0',
      },
    },
    defaultVariants: { side: 'right' },
  },
)

/** Duración total (la mayor transición, con su retraso) en ms. */
const transitionMs = (node: HTMLElement): number => {
  const style = getComputedStyle(node)
  const toMs = (value: string) => value.split(',').map((part) => (Number.parseFloat(part) || 0) * 1000)
  const durations = toMs(style.transitionDuration)
  const delays = toMs(style.transitionDelay)
  return Math.max(0, ...durations.map((duration, index) => duration + (delays[index] ?? 0)))
}

/**
 * Lo que base-ui hace con transiciones CSS (la hoja no usa animaciones, así que `@zag-js/presence`, que
 * espera `animationend`, no sirve): `data-starting-style` el primer frame, `data-ending-style` al cerrar y
 * desmontar cuando acaba la transición.
 */
const useTransitionStatus = (open: boolean) => {
  const [status, setStatus] = useState<'idle' | 'starting' | 'open' | 'ending'>('idle')
  const nodeRef = useRef<HTMLDivElement | null>(null)
  const wasOpenRef = useRef(false)

  useSafeLayoutEffect(() => {
    if (open) {
      wasOpenRef.current = true
      setStatus('starting')
      let second = 0
      // Dos frames: el navegador pinta el estado inicial antes de quitarlo y así transiciona.
      const first = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => setStatus('open'))
      })
      return () => {
        cancelAnimationFrame(first)
        cancelAnimationFrame(second)
      }
    }
    if (!wasOpenRef.current) return
    wasOpenRef.current = false
    setStatus('ending')
    let timer: ReturnType<typeof setTimeout> | undefined
    let node: HTMLElement | null = null
    const finish = (event?: Event) => {
      if (event && event.target !== node) return
      setStatus('idle')
    }
    const frame = requestAnimationFrame(() => {
      node = nodeRef.current
      const duration = node ? transitionMs(node) : 0
      if (!node || duration === 0) return finish()
      node.addEventListener('transitionend', finish)
      // Por si la transición no llega a correr (pestaña oculta, sin cambios).
      timer = setTimeout(finish, duration + 50)
    })
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      node?.removeEventListener('transitionend', finish)
    }
  }, [open])

  return {
    // Montada ya en el render en que se abre: la máquina busca el contenido al abrir.
    mounted: open || status !== 'idle',
    starting: open && status !== 'open',
    ending: !open,
    ref: nodeRef,
  }
}

type SheetContentProps = ComponentProps<'div'> &
  VariantProps<typeof sheetVariants> & {
    showCloseButton?: boolean
    closeLabel?: string
    initialFocus?: InitialFocus
  }

/** Panel con fondo oscurecido; `data-side` permite ajustar por lado desde afuera. */
export const SheetContent = ({
  className,
  class: classProp,
  children,
  side = 'right',
  showCloseButton = true,
  closeLabel = 'Cerrar',
  initialFocus,
  ...props
}: SheetContentProps) => {
  const context = useDialogContext('SheetContent')
  useInitialFocus(context, initialFocus)
  const { api } = context
  const transition = useTransitionStatus(api.open)
  if (!transition.mounted) return null
  const transitionAttrs = {
    'data-starting-style': transition.starting ? '' : undefined,
    'data-ending-style': transition.ending ? '' : undefined,
  }

  return (
    // En `document.body`; el Portal no pinta nada en el SSR.
    <Portal>
      <div
        {...presenceProps(api.getBackdropProps() as Record<string, any>, api.open)}
        {...transitionAttrs}
        data-slot="sheet-overlay"
        className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-backdrop-filter:backdrop-blur-xs"
      />
      <div {...(api.getPositionerProps() as Record<string, any>)}>
        <div
          ref={transition.ref}
          {...mergeProps<Record<string, any>>(contentAriaProps(context), props, {
            ...transitionAttrs,
            'data-slot': 'sheet-content',
            'data-side': side,
            className: cn(sheetVariants({ side }), className, classProp),
          })}
        >
          {children}
          {showCloseButton ? (
            <SheetClose
              aria-label={closeLabel}
              render={<Button variant="ghost" size="icon-sm" className="absolute top-3 right-3" />}
            >
              <XIcon aria-hidden="true" />
            </SheetClose>
          ) : null}
        </div>
      </div>
    </Portal>
  )
}

export const SheetHeader = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => (
  <div data-slot="sheet-header" className={cn('flex flex-col gap-0.5 p-4', className, classProp)} {...props} />
)

/** Cuerpo con scroll propio entre el encabezado y el pie. */
export const SheetBody = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="sheet-body"
    className={cn('flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4', className, classProp)}
    {...props}
  />
)

export const SheetFooter = ({ className, class: classProp, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="sheet-footer"
    className={cn('mt-auto flex flex-col gap-2 p-4', className, classProp)}
    {...props}
  />
)

export const SheetTitle = ({ className, class: classProp, ...props }: ComponentProps<'h2'>) => {
  const context = useDialogContext('SheetTitle')
  useDialogPart(context, 'title')
  return (
    <h2
      {...mergeProps<Record<string, any>>(context.api.getTitleProps(), props, {
        'data-slot': 'sheet-title',
        className: cn('font-heading text-base font-medium text-foreground', className, classProp),
      })}
    />
  )
}

export const SheetDescription = ({ className, class: classProp, ...props }: ComponentProps<'p'>) => {
  const context = useDialogContext('SheetDescription')
  useDialogPart(context, 'description')
  return (
    <p
      {...mergeProps<Record<string, any>>(context.api.getDescriptionProps(), props, {
        'data-slot': 'sheet-description',
        className: cn('text-sm text-muted-foreground', className, classProp),
      })}
    />
  )
}
