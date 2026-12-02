import { isValidElement, type ComponentChildren, type ComponentProps } from 'preact'

import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '../utils/cn'
import { useRender, type UseRenderOptions } from '../utils/useRender'

export const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-transparent bg-clip-padding text-base font-semibold tracking-wide whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary:
          'relative overflow-hidden border-brand/60 bg-gradient-to-br from-brand-soft via-brand to-brand-deep text-brand-foreground shadow-[0_18px_36px_-16px_var(--brand-glow)] hover:from-brand-soft hover:via-brand-soft hover:to-brand [a]:hover:bg-brand/80',
        outline:
          'border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground',
        secondary:
          'relative overflow-hidden border-border bg-subtle text-subtle-foreground shadow-sm hover:bg-subtle/80 hover:shadow-md [a]:hover:bg-subtle/80',
        // Alto contraste: invierte fondo y texto del tema (el `default` clásico de shadcn).
        contrast:
          'bg-foreground text-background hover:bg-foreground/85 aria-expanded:bg-foreground/85',
        ghost:
          'hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground',
        destructive:
          'border border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20',
        'destructive-solid':
          'bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20',
        green:
          'border border-green-color/40 bg-green-color/10 text-green-color hover:bg-green-color/20 focus-visible:border-green-color/40 focus-visible:ring-green-color/20',
        orange:
          'border border-orange-color/40 bg-orange-color/10 text-orange-color hover:bg-orange-color/20 focus-visible:border-orange-color/40 focus-visible:ring-orange-color/20',
        amber:
          'border border-amber-color/40 bg-amber-color/10 text-amber-color hover:bg-amber-color/20 focus-visible:border-amber-color/40 focus-visible:ring-amber-color/20',
        blue: 'border border-blue-color/40 bg-blue-color/10 text-blue-color hover:bg-blue-color/20 focus-visible:border-blue-color/40 focus-visible:ring-blue-color/20',
        purple:
          'border border-purple-color/40 bg-purple-color/10 text-purple-color hover:bg-purple-color/20 focus-visible:border-purple-color/40 focus-visible:ring-purple-color/20',
        link: 'text-brand underline-offset-4 hover:underline',
      },
      size: {
        default:
          'h-11 gap-2 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3',
        xs: "h-8 gap-1 rounded-[min(var(--radius-md),10px)] px-2.5 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-11 gap-1.5 rounded-[min(var(--radius-md),12px)] px-3 text-sm has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        lg: 'h-12 gap-2 px-5 has-data-[icon=inline-end]:pr-3.5 has-data-[icon=inline-start]:pl-3.5',
        icon: 'size-11',
        'icon-xs':
          "size-8 rounded-[min(var(--radius-md),10px)] [&_svg:not([class*='size-'])]:size-3",
        'icon-sm': 'size-9 rounded-[min(var(--radius-md),12px)]',
        'icon-lg': 'size-12',
        // Fila de lista tocable entera: alto según el contenido y se oscurece al tocar en lugar de hundirse.
        row: 'h-auto w-full justify-between gap-3 px-4 py-3 text-left text-sm font-normal tracking-normal whitespace-normal active:bg-muted/60 active:not-aria-[haspopup]:translate-y-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
)

type RenderProp = UseRenderOptions['render']

type ButtonProps = Omit<ComponentProps<'button'>, 'className'> &
  VariantProps<typeof buttonVariants> & {
    className?: string
    class?: string
    render?: RenderProp
  }

type ButtonLinkProps = Omit<ComponentProps<'a'>, 'className'> & {
  render?: RenderProp
  className: string
  children: ComponentChildren
}

// Un `render` que no es `<button>` es un enlace: sin la semántica de botón que le pondría base-ui.
const isLinkRender = (render: unknown): boolean =>
  isValidElement(render) && render.type !== 'button'

const ButtonLink = ({ render, className, children, ...props }: ButtonLinkProps) =>
  useRender({
    defaultTagName: 'a',
    render,
    props: { 'data-slot': 'button', className, children, ...props },
  })

/** Botón nativo (`<button type="button">`); con un `render` de enlace (`<Link>`) se dibuja como enlace. */
export const Button = ({
  className,
  class: classProp,
  variant = 'primary',
  size = 'default',
  children,
  render,
  ...props
}: ButtonProps) => {
  const buttonClassName = cn(buttonVariants({ variant, size, className }), classProp)
  const content =
    variant === 'primary' ? (
      <>
        {/* Brillo que cruza el botón al pasar el mouse. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-white/0 via-white/20 to-white/0 transition-transform duration-700 group-hover/button:translate-x-[320%]"
        />
        {children}
      </>
    ) : (
      children
    )

  if (isLinkRender(render)) {
    return (
      <ButtonLink
        render={render}
        className={buttonClassName}
        {...(props as Omit<ButtonLinkProps, 'render' | 'className' | 'children'>)}
      >
        {content}
      </ButtonLink>
    )
  }

  // Lo que pinta el Button de base-ui: `type="button"` (el del usuario prevalece) y `data-disabled`.
  return useRender({
    defaultTagName: 'button',
    render,
    props: {
      type: 'button',
      'data-slot': 'button',
      'data-disabled': props.disabled ? '' : undefined,
      className: buttonClassName,
      ...props,
      children: content,
    },
  })
}
