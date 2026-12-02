import { cva, type VariantProps } from 'class-variance-authority'
import type { LucideIcon } from 'lucide-preact'

import { cn } from '../utils/cn'

// El tono fija `--badge-tone` y cada estilo lo pinta a su manera.
const badgeVariants = cva(
  'badge inline-flex w-fit shrink-0 items-center justify-center uppercase',
  {
    variants: {
      variant: {
        solid: 'rounded bg-(--badge-tone)/15 font-bold tracking-wider text-(--badge-tone)',
        outline:
          'rounded-full border border-(--badge-tone)/30 bg-(--badge-tone)/10 font-mono font-semibold tracking-[0.12em] text-(--badge-tone)',
      },
      tone: {
        neutral: '[--badge-tone:var(--muted-foreground)]',
        primary: '[--badge-tone:var(--brand)]',
        purple: '[--badge-tone:var(--purple-color)]',
        blue: '[--badge-tone:var(--blue-color)]',
        teal: '[--badge-tone:var(--teal-color)]',
        green: '[--badge-tone:var(--green-color)]',
        lime: '[--badge-tone:var(--lime-color)]',
        orange: '[--badge-tone:var(--orange-color)]',
        amber: '[--badge-tone:var(--amber-color)]',
        violet: '[--badge-tone:var(--violet-color)]',
        destructive: '[--badge-tone:var(--destructive)]',
      },
      size: {
        xs: 'h-4 gap-0.5 px-1.5 text-xxs [&_svg]:size-2.5',
        sm: 'h-5 min-w-7 gap-1 px-2 text-xxs [&_svg]:size-3',
        lg: 'h-7 gap-1.5 px-3 text-sm [&_svg]:size-4',
      },
    },
    defaultVariants: {
      variant: 'solid',
      tone: 'neutral',
      size: 'sm',
    },
  },
)

export type BadgeSize = NonNullable<VariantProps<typeof badgeVariants>['size']>

type BadgeProps = {
  label: string
  icon?: LucideIcon
  className?: string
  class?: string
} & VariantProps<typeof badgeVariants>

/** Etiqueta corta en mayúsculas: `solid` para estados y categorías, `outline` para identidades. */
export const Badge = ({ label, tone, variant, icon: Icon, size, className, class: classProp }: BadgeProps) => (
  <span data-slot="badge" className={cn(badgeVariants({ variant, tone, size }), className, classProp)}>
    {Icon ? <Icon aria-hidden="true" /> : null}
    {label}
  </span>
)
