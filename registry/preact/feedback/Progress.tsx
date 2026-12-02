import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'preact'
import { useLayoutEffect, useRef } from 'preact/hooks'

import { cn } from '../utils/cn'

export const progressVariants = cva('relative w-full overflow-hidden rounded-full bg-muted', {
  variants: {
    size: {
      sm: 'h-0.5',
      md: 'h-1',
    },
  },
  defaultVariants: {
    size: 'md',
  },
})

type ProgressProps = Omit<ComponentProps<'div'>, 'className' | 'value'> &
  VariantProps<typeof progressVariants> & {
    /** Valor actual; `null` para un progreso indeterminado. */
    value: number | null
    min?: number
    max?: number
    /** Clases de la pista: ancho máximo o margen del sitio donde va. */
    className?: string
    class?: string
  }

/** Barra de progreso de 0 a 100 (`value`); el de shadcn sobre el de base-ui. */
export const Progress = ({ className, class: classProp, size = 'md', value, min = 0, max = 100, ...props }: ProgressProps) => {
  const indicatorRef = useRef<HTMLDivElement>(null)
  const indeterminate = value == null
  // Con un rango vacío o invertido (max <= min) no hay fracción que calcular: 0 %.
  const percent = indeterminate
    ? null
    : max > min
      ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))
      : 0

  // El ancho se pone desde el cliente por CSSOM: un atributo `style` en el HTML lo bloquea la CSP estricta.
  useLayoutEffect(() => {
    if (indicatorRef.current) indicatorRef.current.style.width = percent == null ? '' : `${percent}%`
  }, [percent])

  return (
    <div
      role="progressbar"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : value}
      aria-valuetext={percent == null ? undefined : `${Math.round(percent)}%`}
      data-indeterminate={indeterminate ? '' : undefined}
      data-progressing={!indeterminate && value < max ? '' : undefined}
      data-complete={!indeterminate && value >= max ? '' : undefined}
      {...props}
      data-slot="progress"
      data-size={size}
      className="w-full"
    >
      <div data-slot="progress-track" className={cn(progressVariants({ size }), className, classProp)}>
        {/* base-ui pone el ancho del indicador según `value`; aquí solo el color y la transición. */}
        <div
          ref={indicatorRef}
          data-slot="progress-indicator"
          className={cn(
            'h-full bg-brand transition-[width] duration-700 ease-linear motion-reduce:transition-none',
            // Antes de hidratar no hay ancho: sin esto el SSR pintaría la barra llena.
            'w-0',
          )}
        />
      </div>
    </div>
  )
}
