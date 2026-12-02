import { fireEvent, render, screen } from '@testing-library/preact'
import { expect, test, vi } from 'vitest'
import { useRender } from '../../../registry/preact/utils/useRender'

function Item(p: any) {
  const { render: r, ...rest } = p
  return useRender({ defaultTagName: 'a', render: r, props: { className: 'base', ...rest }, state: { slot: 'item', current: p.current } })
}

test('etiqueta por defecto y data-* desde state', () => {
  render(<Item href="/x" current>Ir</Item>)
  const a = screen.getByText('Ir')
  expect(a.tagName).toBe('A')
  expect(a.getAttribute('data-slot')).toBe('item')
  expect(a.hasAttribute('data-current')).toBe(true)
})

test('render elemento: combina clases y encadena handlers', () => {
  const a = vi.fn(), b = vi.fn()
  render(<Item onClick={a} render={<button type="button" className="extra" onClick={b} />}>Ok</Item>)
  const el = screen.getByText('Ok')
  expect(el.tagName).toBe('BUTTON')
  expect(el.className).toBe('base extra')
  fireEvent.click(el)
  expect(a).toHaveBeenCalled(); expect(b).toHaveBeenCalled()
})

test('render función', () => {
  render(<Item render={(props: any) => <span {...props} />}>Fn</Item>)
  expect(screen.getByText('Fn').tagName).toBe('SPAN')
})
