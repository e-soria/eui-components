import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentChildren, ComponentProps } from 'preact'

import { Tooltip, TooltipContent, TooltipTrigger } from '../overlays/Tooltip'
import { cn } from '../utils/cn'
import { Button } from './Button'

// El ícono toma el tamaño del botón salvo que traiga su propia clase `size-*`.
const iconButtonVariants = cva('icon-button', {
  variants: {
    size: {
      xs: "size-8 rounded-[min(var(--radius-md),10px)] [&_svg:not([class*='size-'])]:size-3.5",
      sm: "size-9 rounded-[min(var(--radius-md),12px)] [&_svg:not([class*='size-'])]:size-4",
      md: "size-11 [&_svg:not([class*='size-'])]:size-5",
    },
  },
  defaultVariants: {
    size: 'sm',
  },
})

type IconButtonProps = Omit<
  ComponentProps<typeof Button>,
  'children' | 'size' | 'variant' | 'aria-label'
> &
  VariantProps<typeof iconButtonVariants> & {
    icon: ComponentChildren
    /** Verbo + objeto ("Año anterior"): es el `aria-label` y el texto del tooltip. */
    label: string
    /** `ghost` dentro de filas y campos; `outline` para íconos sueltos; `destructive` para lo que no se deshace. */
    variant?: 'ghost' | 'outline' | 'destructive'
    tooltip?: boolean
  }

/** Botón de solo ícono con nombre accesible obligatorio. */
export const IconButton = ({
  icon,
  label,
  size,
  variant = 'ghost',
  tooltip = false,
  className,
  class: classProp,
  ...buttonProps
}: IconButtonProps) => {
  const button = (
    <Button
      {...buttonProps}
      variant={variant}
      size="icon"
      aria-label={label}
      className={cn(iconButtonVariants({ size }), className, classProp)}
    >
      {icon}
    </Button>
  )

  if (!tooltip) return button

  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
