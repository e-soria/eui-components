import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '../utils/cn'

const COLORED_TONES = [
  'primary',
  'purple',
  'blue',
  'teal',
  'green',
  'lime',
  'orange',
  'amber',
  'violet',
  'destructive',
] as const

// El tono fija `--avatar-tone`; `neutral` es el estilo monocromo y los demás lo pintan suave.
const avatarVariants = cva(
  'avatar grid shrink-0 place-items-center rounded-full border font-heading font-bold tracking-[-0.02em] transition-colors duration-200 ease-out',
  {
    variants: {
      tone: {
        neutral: 'border-border/70 bg-card text-foreground/85 [--avatar-tone:var(--foreground)]',
        primary: '[--avatar-tone:var(--brand)]',
        purple: '[--avatar-tone:var(--purple-color)]',
        blue: '[--avatar-tone:var(--blue-color)]',
        teal: '[--avatar-tone:var(--teal-color)]',
        green: '[--avatar-tone:var(--green-color)]',
        lime: '[--avatar-tone:var(--lime-color)]',
        orange: '[--avatar-tone:var(--orange-color)]',
        amber: '[--avatar-tone:var(--amber-color)]',
        violet: '[--avatar-tone:var(--violet-color)]',
        destructive: '[--avatar-tone:var(--destructive)]',
      },
      size: {
        sm: 'size-8 text-[10px]',
        md: 'size-10 text-[12px]',
        lg: 'size-12 text-sm',
      },
      // Dentro de un botón (el disparador de un menú): el borde se enciende al pasar el mouse y con el menú abierto.
      interactive: {
        true: '[:hover>&]:border-(--avatar-tone)/60 [[aria-expanded=true]>&]:border-(--avatar-tone)',
        false: '',
      },
    },
    compoundVariants: [
      {
        tone: [...COLORED_TONES],
        className: 'border-(--avatar-tone)/35 bg-(--avatar-tone)/10 text-(--avatar-tone)',
      },
    ],
    defaultVariants: {
      tone: 'neutral',
      size: 'sm',
      interactive: false,
    },
  },
)

// Las iniciales salen del nombre completo o del par nombre / apellido, nunca de los dos a la vez.
type AvatarNameProps =
  | { name: string; firstName?: never; lastName?: never }
  | { firstName: string; lastName: string; name?: never }

type AvatarProps = AvatarNameProps & {
  className?: string
  class?: string
} & VariantProps<typeof avatarVariants>

const initialOf = (word: string | undefined): string => word?.trim().charAt(0) ?? ''

// Del nombre completo, la primera y la última palabra: "Ana María López" → "AL".
const initialsOf = (nameProps: AvatarNameProps): string => {
  if (nameProps.name === undefined) {
    return `${initialOf(nameProps.firstName)}${initialOf(nameProps.lastName)}`
  }

  const words = nameProps.name.trim().split(/\s+/).filter(Boolean)
  const lastWord = words.length > 1 ? words.at(-1) : undefined

  return `${initialOf(words[0])}${initialOf(lastWord)}`
}

/** Círculo con las iniciales de una persona; decorativo, va junto a su nombre visible. */
export const Avatar = ({ size, tone, interactive, className, class: classProp, ...nameProps }: AvatarProps) => {
  const initials = initialsOf(nameProps).toUpperCase() || '··'

  return (
    <span
      data-slot="avatar"
      aria-hidden="true"
      className={cn(avatarVariants({ tone, size, interactive }), className, classProp)}
    >
      {initials}
    </span>
  )
}
