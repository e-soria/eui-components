import { render } from '@testing-library/preact'
import axe from 'axe-core'
import type { VNode } from 'preact'
import { renderToString } from 'preact-render-to-string'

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
