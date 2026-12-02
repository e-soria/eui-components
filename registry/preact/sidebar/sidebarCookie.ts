// En su propio archivo, sin `'use client'`, para que el layout del servidor pueda leer el valor.

/** Cookie donde `SidebarProvider` guarda si el sidebar está abierto (`true`) o plegado (`false`). */
export const SIDEBAR_COOKIE_NAME = 'sidebar_state'

/** Una semana, en segundos. */
export const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
