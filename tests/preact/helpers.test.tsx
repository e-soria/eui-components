import { expect, test } from 'vitest'
import { expectNoA11yViolations, renderSSR } from './helpers'

test('renderSSR devuelve el HTML', () => {
  expect(renderSSR(<b className="x">y</b>)).toBe('<b class="x">y</b>')
})

test('renderSSR falla si hay style=', () => {
  expect(() => renderSSR(<b style={{ color: 'red' }}>y</b>)).toThrow(/style=/)
})

test('axe detecta una imagen sin alt', async () => {
  await expect(expectNoA11yViolations(<img src="a.png" />)).rejects.toThrow(/image-alt/)
})

test('axe pasa con HTML correcto', async () => {
  await expectNoA11yViolations(<button type="button">Guardar</button>)
})
