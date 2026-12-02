import { render } from '@testing-library/preact'
import { renderToString } from 'preact-render-to-string'
import { expect, test } from 'vitest'
import { TextField } from '../../../registry/preact/inputs/TextField'
import { IdPrefix, useStableId } from '../../../registry/preact/utils/useStableId'

const inputId = (root: ParentNode) => root.querySelector('input')!.id

test('dos raíces con prefijos distintos dan ids distintos', () => {
  const a = document.createElement('div')
  const b = document.createElement('div')
  document.body.append(a, b)
  render(<IdPrefix value="filtros-"><TextField label="Nombre" /></IdPrefix>, { container: a })
  render(<IdPrefix value="lista-"><TextField label="Nombre" /></IdPrefix>, { container: b })
  expect(inputId(a)).toMatch(/^filtros-/)
  expect(inputId(b)).toMatch(/^lista-/)
  expect(inputId(a)).not.toBe(inputId(b))
  expect(document.querySelectorAll(`#${CSS.escape(inputId(a))}`)).toHaveLength(1)
})

test('sin IdPrefix el id es el de useId', () => {
  let stable = ''
  function Probe() {
    stable = useStableId()
    return null
  }
  render(<Probe />)
  expect(stable).toMatch(/^P\d/)
})

test('el SSR y el cliente dan el mismo id', () => {
  const tree = () => <IdPrefix value="isla-"><TextField label="Nombre" /></IdPrefix>
  const html = renderToString(tree())
  const ssrId = /<input[^>]*\sid="([^"]+)"/.exec(html)![1]
  const { container } = render(tree())
  expect(ssrId).toMatch(/^isla-/)
  expect(inputId(container)).toBe(ssrId)
})
