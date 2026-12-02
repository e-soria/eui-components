import { fireEvent, render } from '@testing-library/preact'
import axe from 'axe-core'
import type { VNode } from 'preact'
import { renderToString } from 'preact-render-to-string'
import { expect, vi } from 'vitest'

/** HTML del servidor; falla si trae atributos style (la CSP estricta los bloquea). */
export function renderSSR(vnode: VNode): string {
  const html = renderToString(vnode)
  if (/\sstyle=/.test(html)) throw new Error(`El SSR contiene style=: ${html}`)
  return html
}

/** Monta en jsdom y pasa axe; falla con los ids de las reglas violadas. */
export async function expectNoA11yViolations(vnode: VNode): Promise<void> {
  const { container } = render(vnode)
  // color-contrast no se puede medir en jsdom
  const result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } })
  if (result.violations.length) {
    throw new Error(`axe: ${result.violations.map((v) => `${v.id} (${v.nodes.length})`).join(', ')}`)
  }
}

/**
 * Clic fuera de un popup de Zag. Zag empieza a escuchar el `pointerdown` de fuera un frame y un `setTimeout(0)`
 * después de abrir: en el navegador nadie hace clic antes, pero en jsdom con carga sí. Se repite el clic hasta
 * que el popup empieza a cerrarse (`data-closed`) o desaparece.
 */
export async function clickOutside(target: () => Element | null, content: () => Element | null): Promise<void> {
  const closing = () => !content() || content()!.hasAttribute('data-closed')
  await vi.waitFor(() => {
    const element = target()
    if (!closing() && element) {
      fireEvent.pointerDown(element)
      fireEvent.click(element)
    }
    expect(closing()).toBe(true)
  })
}
