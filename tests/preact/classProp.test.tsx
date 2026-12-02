import { cleanup, render } from '@testing-library/preact'
import type { VNode } from 'preact'
import { beforeAll, describe, expect, test, vi } from 'vitest'

vi.mock('chart.js', async () => {
  const { vi } = await import('vitest')
  class Chart {
    static register = vi.fn()
    update = vi.fn()
    destroy = vi.fn()
    constructor(public canvas: HTMLCanvasElement, public config: unknown) {}
  }
  const parts = [
    'LineController', 'BarController', 'PieController', 'DoughnutController', 'LineElement', 'PointElement',
    'BarElement', 'ArcElement', 'CategoryScale', 'LinearScale', 'Tooltip', 'Filler', 'Legend',
  ]
  return { Chart, ...Object.fromEntries(parts.map((name) => [name, { id: name }])) }
})

import { Badge } from '../../registry/preact/badges/Badge'
import { Button } from '../../registry/preact/buttons/Button'
import { Card } from '../../registry/preact/cards/Card'
import { ChartContainer } from '../../registry/preact/charts/Chart'
import { Progress } from '../../registry/preact/feedback/Progress'
import { Checkbox } from '../../registry/preact/inputs/Checkbox'
import { Chip, ChipGroup } from '../../registry/preact/inputs/ChipGroup'
import { Input } from '../../registry/preact/inputs/Input'
import { Select, SelectTrigger, SelectValue } from '../../registry/preact/inputs/Select'
import { Switch } from '../../registry/preact/inputs/Switch'
import { TextField } from '../../registry/preact/inputs/TextField'
import { Dialog, DialogContent, DialogTitle } from '../../registry/preact/overlays/Dialog'
import { Menu, MenuContent, MenuItem, MenuTrigger } from '../../registry/preact/overlays/Menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '../../registry/preact/overlays/Tooltip'
import { Separator } from '../../registry/preact/separator/Separator'
import { SidebarMenuButton, SidebarProvider } from '../../registry/preact/sidebar/Sidebar'
import { Table } from '../../registry/preact/tables/Table'
import { ActionBar } from '../../registry/preact/toolbars/ActionBar'

type Klass = { class?: string }

// Cada caso pinta el componente con `class` (o sin él) y dice qué elemento lleva las clases.
const cases: Array<[string, string, (p: Klass) => VNode]> = [
  ['Button', '[data-slot="button"]', (p) => <Button {...p}>Guardar</Button>],
  ['Badge', '[data-slot="badge"]', (p) => <Badge label="Nuevo" {...p} />],
  ['Card', '[data-slot="card"]', (p) => <Card {...p} />],
  ['Input', '[data-slot="input"]', (p) => <Input aria-label="Nombre" {...p} />],
  ['TextField', 'input', (p) => <TextField id="tf" label="Nombre" {...p} />],
  ['SelectTrigger', '[data-slot="select-trigger"]', (p) => (
    <Select items={[{ value: 'a', label: 'A' }]}>
      <SelectTrigger {...p}>
        <SelectValue placeholder="Elige" />
      </SelectTrigger>
    </Select>
  )],
  ['Checkbox', '[data-slot="checkbox"]', (p) => <Checkbox aria-label="Acepto" {...p} />],
  ['Switch', '[data-slot="switch"]', (p) => <Switch aria-label="Activo" {...p} />],
  ['ChipGroup', '[data-slot="chip-group"]', (p) => (
    <ChipGroup ariaLabel="Estado" value="a" onValueChange={() => {}} {...p}>
      <Chip value="a" label="A" />
    </ChipGroup>
  )],
  ['DialogContent', '[data-slot="dialog-content"]', (p) => (
    <Dialog open>
      <DialogContent {...p}>
        <DialogTitle>Título</DialogTitle>
      </DialogContent>
    </Dialog>
  )],
  ['MenuContent', '[data-slot="menu-content"]', (p) => (
    <Menu open>
      <MenuTrigger>Acciones</MenuTrigger>
      <MenuContent {...p}>
        <MenuItem>Editar</MenuItem>
      </MenuContent>
    </Menu>
  )],
  ['TooltipContent', '[data-slot="tooltip-content"]', (p) => (
    <Tooltip open>
      <TooltipTrigger>Guardar</TooltipTrigger>
      <TooltipContent {...p}>Guarda</TooltipContent>
    </Tooltip>
  )],
  ['Progress', '[data-slot="progress-track"]', (p) => <Progress aria-label="Carga" value={40} {...p} />],
  ['ActionBar', '[role="toolbar"]', (p) => <ActionBar ariaLabel="Acciones" {...p}>{null}</ActionBar>],
  ['SidebarMenuButton', '[data-slot="sidebar-menu-button"]', (p) => (
    <SidebarProvider>
      <SidebarMenuButton {...p}>Inicio</SidebarMenuButton>
    </SidebarProvider>
  )],
  ['ChartContainer', '[data-slot="chart"]', (p) => (
    <ChartContainer config={{ a: { label: 'A', color: 'red' } }} type="bar" data={[{ x: 'Ene', a: 1 }]} xKey="x" {...p} />
  )],
  ['Separator', '[data-slot="separator"]', (p) => <Separator {...p} />],
  ['Table', 'table', (p) => <Table {...p} />],
]

const classesOf = (selector: string, vnode: VNode) => {
  render(vnode)
  const element = document.querySelector(selector)
  expect(element, selector).not.toBeNull()
  const classes = Array.from(element!.classList)
  cleanup()
  return classes
}

// jsdom no trae matchMedia (lo usa el Sidebar).
beforeAll(() => {
  window.matchMedia = ((media: string) => ({
    matches: false,
    media,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
})

describe('`class` se combina con las clases base como `className`', () => {
  test.each(cases)('%s', (_name, selector, make) => {
    const base = classesOf(selector, make({}))
    expect(base.length).toBeGreaterThan(0)
    const withClass = classesOf(selector, make({ class: 'extra-x' }))
    expect(withClass).toContain('extra-x')
    for (const token of base) expect(withClass).toContain(token)
  })
})

describe('`class` en el elemento de `render`', () => {
  test('useRender combina el `class` del elemento con las clases del componente', () => {
    render(
      <Button render={<a href="/" class="from-render" />} class="extra-x">
        Ir
      </Button>,
    )
    const link = document.querySelector('[data-slot="button"]')!
    expect(link.tagName).toBe('A')
    expect(Array.from(link.classList)).toEqual(expect.arrayContaining(['from-render', 'extra-x', 'group/button']))
  })
  test('un trigger sin clases base junta `class` y `className`', () => {
    render(
      <Tooltip>
        <TooltipTrigger class="extra-x" className="extra-y">
          Guardar
        </TooltipTrigger>
        <TooltipContent>Guarda</TooltipContent>
      </Tooltip>,
    )
    const trigger = document.querySelector('[data-slot="tooltip-trigger"]')!
    expect(Array.from(trigger.classList)).toEqual(expect.arrayContaining(['extra-x', 'extra-y']))
  })
})
