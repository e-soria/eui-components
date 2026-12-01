import { Progress as ProgressPrimitive } from '@base-ui/react/progress'
import { cva, type VariantProps } from 'class-variance-authority'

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

type ProgressProps = Omit<ProgressPrimitive.Root.Props, 'className'> &
  VariantProps<typeof progressVariants> & {
    /** Clases de la pista: ancho máximo o margen del sitio donde va. */
    className?: string
  }

/** Barra de progreso de 0 a 100 (`value`); el de shadcn sobre el de base-ui. */
export const Progress = ({ className, size = 'md', ...props }: ProgressProps) => (
  <ProgressPrimitive.Root data-slot="progress" data-size={size} className="w-full" {...props}>
    <ProgressPrimitive.Track
      data-slot="progress-track"
      className={cn(progressVariants({ size }), className)}
    >
      {/* base-ui pone el ancho del indicador según `value`; aquí solo el color y la transición. */}
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="h-full bg-brand transition-[width] duration-700 ease-linear motion-reduce:transition-none"
      />
    </ProgressPrimitive.Track>
  </ProgressPrimitive.Root>
)
