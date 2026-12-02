import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Sin esta extensión, `tailwind-merge` confunde `text-xxs` con un color y descarta una de las clases.
const euiTailwindMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['xxs'] }],
    },
  },
})

/** Une clases de Tailwind y resuelve los conflictos (la última gana). */
export const cn = (...inputs: ClassValue[]) => euiTailwindMerge(clsx(inputs))
