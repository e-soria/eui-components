import { render, screen } from '@testing-library/preact'
import { expect, test } from 'vitest'

test('preact renderiza en jsdom', () => {
  render(<p>hola</p>)
  expect(screen.getByText('hola').tagName).toBe('P')
})
