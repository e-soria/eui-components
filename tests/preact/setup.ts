import { cleanup } from '@testing-library/preact'
import { afterEach } from 'vitest'

afterEach(() => cleanup())

// APIs del navegador que jsdom no trae y usan los popups de Zag (posición y scroll de la lista).
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver
Element.prototype.scrollTo ??= function () {}
Element.prototype.scrollIntoView ??= function () {}
