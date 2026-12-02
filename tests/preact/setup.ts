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

// jsdom no hace layout: sin cajas, Zag cree que nada es visible y no encuentra enfocables (foco inicial
// de un diálogo, trampa de foco). Un elemento conectado y fuera de `[hidden]` tiene una caja.
const originalGetClientRects = HTMLElement.prototype.getClientRects
HTMLElement.prototype.getClientRects = function (this: HTMLElement) {
  if (!this.isConnected || this.closest('[hidden]')) return originalGetClientRects.call(this)
  return [new DOMRect(0, 0, 1, 1)] as unknown as DOMRectList
}
