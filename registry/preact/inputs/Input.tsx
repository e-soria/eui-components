import type { ComponentProps, HTMLInputTypeAttribute } from 'preact'

import { cn } from '../utils/cn'

// Las props de `<input>` de Preact son una unión discriminada por `type` y `role`; se aplanan en la API
// y se vuelven a la unión al pintar.
type InputProps = Omit<ComponentProps<'input'>, 'type'> & { type?: HTMLInputTypeAttribute }

/** Input crudo, para buscadores y casos sin label; con label se usa `TextField`. */
export const Input = ({ className, class: classProp, type, ...props }: InputProps) => (
  <input
    {...({
      type,
      'data-slot': 'input',
      className: cn(
        'h-12 w-full min-w-0 rounded-[6px] border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input-background dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
        className,
        classProp,
      ),
      ...props,
    } as ComponentProps<'input'>)}
  />
)
