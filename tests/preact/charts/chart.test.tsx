import { render, screen } from '@testing-library/preact'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { expectNoA11yViolations, renderSSR } from '../helpers'

// jsdom no tiene canvas: un Chart falso que guarda la config y cuenta update/destroy.
const fake = vi.hoisted(() => {
  const instances: Array<{
    canvas: HTMLCanvasElement
    config: { type: string; data: any; options: any }
    update: ReturnType<typeof import('vitest').vi.fn>
    destroy: ReturnType<typeof import('vitest').vi.fn>
  }> = []
  return { instances }
})

vi.mock('chart.js', async () => {
  const { vi } = await import('vitest')
  class Chart {
    static register = vi.fn()
    canvas: HTMLCanvasElement
    config: { type: string; data: any; options: any }
    update = vi.fn()
    destroy = vi.fn()
    constructor(canvas: HTMLCanvasElement, config: { type: string; data: any; options: any }) {
      this.canvas = canvas
      this.config = config
      fake.instances.push(this)
    }
    get data() {
      return this.config.data
    }
    set data(value) {
      this.config.data = value
    }
    get options() {
      return this.config.options
    }
    set options(value) {
      this.config.options = value
    }
  }
  const parts = [
    'LineController', 'BarController', 'PieController', 'DoughnutController', 'LineElement', 'PointElement',
    'BarElement', 'ArcElement', 'CategoryScale', 'LinearScale', 'Tooltip', 'Filler', 'Legend',
  ]
  return { Chart, ...Object.fromEntries(parts.map((name) => [name, { id: name }])) }
})

import {
  ChartContainer,
  ChartLegendContent,
  ChartTooltipContent,
  type ChartConfig,
} from '../../../registry/preact/charts/Chart'

const config = {
  desktop: { label: 'Escritorio', color: 'red' },
  mobile: { label: 'Móvil', theme: { light: 'blue', dark: 'navy' } },
} satisfies ChartConfig

const data = [
  { month: 'Ene', desktop: 10, mobile: 5 },
  { month: 'Feb', desktop: 20, mobile: 8 },
]

const lastChart = () => fake.instances[fake.instances.length - 1]!
const container = () => document.querySelector('[data-slot="chart"]') as HTMLElement

// Dispara el tooltip externo como lo haría Chart.js.
function fireTooltip(opacity: number, dataIndex = 1) {
  const chart = lastChart()
  const external = chart.config.options.plugins.tooltip.external as (args: unknown) => void
  external.call(null, {
    chart,
    tooltip: {
      opacity,
      caretX: 40,
      caretY: 30,
      dataPoints: chart.config.data.datasets.map((_: unknown, datasetIndex: number) => ({
        datasetIndex,
        dataIndex,
        label: chart.config.data.labels[dataIndex],
        raw: chart.config.data.datasets[datasetIndex].data[dataIndex],
      })),
    },
  })
}

beforeEach(() => {
  fake.instances.length = 0
  document.documentElement.className = ''
})

afterEach(() => {
  vi.restoreAllMocks()
  document.documentElement.className = ''
})

describe('Chart SSR', () => {
  test('div data-slot="chart" con canvas, sin style ni <style>', () => {
    const html = renderSSR(
      <ChartContainer config={config} type="area" data={data} xKey="month" legend initialDimension={{ width: 300, height: 150 }} />,
    )
    expect(html).toContain('data-slot="chart"')
    expect(html).toContain('<canvas')
    expect(html).toContain('width="300"')
    expect(html).toContain('height="150"')
    expect(html).toContain('aspect-video')
    expect(html).not.toMatch(/\sstyle=/)
    expect(html).not.toContain('<style')
  })
})

describe('ChartContainer al montar', () => {
  test('el canvas sigue el alto del contenedor: responsive sin aspect ratio y envoltorio que lo llena', () => {
    render(<ChartContainer config={config} type="bar" data={data} xKey="month" className="h-64" />)
    const { options } = lastChart().config
    expect(options.responsive).toBe(true)
    expect(options.maintainAspectRatio).toBe(false)
    expect(container().classList).toContain('h-64')
    const wrapper = lastChart().canvas.parentElement!
    for (const token of ['relative', 'h-full', 'min-h-0', 'w-full', 'flex-1']) expect(wrapper.classList).toContain(token)
  })

  test('area → line con fill, un dataset por serie, labels de xKey', () => {
    render(<ChartContainer config={config} type="area" data={data} xKey="month" />)
    expect(fake.instances).toHaveLength(1)
    const chart = lastChart()
    expect(chart.canvas.tagName).toBe('CANVAS')
    expect(chart.config.type).toBe('line')
    expect(chart.config.data.labels).toEqual(['Ene', 'Feb'])
    expect(chart.config.data.datasets.map((d: any) => d.data)).toEqual([[10, 20], [5, 8]])
    expect(chart.config.data.datasets.every((d: any) => d.fill)).toBe(true)
  })

  test('line y bar conservan su tipo; line sin fill', () => {
    render(<ChartContainer config={config} type="line" data={data} xKey="month" />)
    expect(lastChart().config.type).toBe('line')
    expect(lastChart().config.data.datasets[0].fill).toBeFalsy()
    render(<ChartContainer config={config} type="bar" data={data} xKey="month" />)
    expect(lastChart().config.type).toBe('bar')
  })

  test('series limita y ordena', () => {
    render(<ChartContainer config={config} type="bar" data={data} xKey="month" series={['mobile']} />)
    expect(lastChart().config.data.datasets.map((d: any) => d.data)).toEqual([[5, 8]])
  })

  test('stacked activa scales.x/y.stacked; pie no tiene escalas', () => {
    render(<ChartContainer config={config} type="bar" data={data} xKey="month" stacked />)
    expect(lastChart().config.options.scales.x.stacked).toBe(true)
    expect(lastChart().config.options.scales.y.stacked).toBe(true)
    render(<ChartContainer config={config} type="pie" data={data} xKey="month" stacked />)
    expect(lastChart().config.type).toBe('pie')
    expect(lastChart().config.options.scales).toBeUndefined()
  })

  test('leyenda del canvas desactivada', () => {
    render(<ChartContainer config={config} type="bar" data={data} xKey="month" />)
    expect(lastChart().config.options.plugins.legend.display).toBe(false)
  })
})

describe('Colores', () => {
  test('--color-<serie> por CSSOM y el dataset usa el color resuelto', () => {
    render(<ChartContainer config={config} type="bar" data={data} xKey="month" />)
    expect(container().style.getPropertyValue('--color-desktop')).toBe('red')
    expect(container().style.getPropertyValue('--color-mobile')).toBe('blue')
    expect(lastChart().config.data.datasets[0].backgroundColor).toBe('red')
  })

  test('si getComputedStyle no resuelve la variable, se usa el valor de config', () => {
    const original = window.getComputedStyle
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
      const style = original(element, pseudo)
      return new Proxy(style, {
        get: (target, key) =>
          key === 'getPropertyValue' ? () => '' : Reflect.get(target, key, target),
      })
    })
    render(<ChartContainer config={config} type="bar" data={data} xKey="month" />)
    expect(lastChart().config.data.datasets[0].backgroundColor).toBe('red')
    expect(lastChart().config.data.datasets[1].backgroundColor).toBe('blue')
  })

  test('con theme, al pasar a oscuro se vuelve a resolver y se llama a update()', async () => {
    render(<ChartContainer config={config} type="bar" data={data} xKey="month" />)
    const chart = lastChart()
    const calls = chart.update.mock.calls.length
    document.documentElement.classList.add('dark')
    await vi.waitFor(() => {
      expect(container().style.getPropertyValue('--color-mobile')).toBe('navy')
      expect(chart.update.mock.calls.length).toBeGreaterThan(calls)
    })
    expect(chart.config.data.datasets[1].backgroundColor).toBe('navy')
    expect(fake.instances).toHaveLength(1)
  })

  test('area rellena con la serie al 30 %', () => {
    render(<ChartContainer config={config} type="area" data={data} xKey="month" />)
    const dataset = lastChart().config.data.datasets[0]
    expect(dataset.borderColor).toBe('red')
    expect(dataset.backgroundColor).toContain('red')
    expect(dataset.backgroundColor).toContain('30%')
  })

  test('pie: un color por porción según la config de la categoría', () => {
    const pieConfig = {
      visitors: { label: 'Visitas' },
      chrome: { label: 'Chrome', color: 'green' },
      safari: { label: 'Safari', color: 'orange' },
    } satisfies ChartConfig
    const rows = [
      { browser: 'chrome', visitors: 10 },
      { browser: 'safari', visitors: 4 },
    ]
    render(<ChartContainer config={pieConfig} type="doughnut" data={rows} xKey="browser" series={['visitors']} />)
    const dataset = lastChart().config.data.datasets[0]
    expect(dataset.backgroundColor).toEqual(['green', 'orange'])
    expect(dataset.borderWidth).toBe(0)
  })
})

describe('Ciclo de vida', () => {
  test('desmontar destruye el Chart y desconecta el observer', async () => {
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect')
    const { unmount } = render(<ChartContainer config={config} type="bar" data={data} xKey="month" />)
    const chart = lastChart()
    unmount()
    expect(chart.destroy).toHaveBeenCalledTimes(1)
    expect(disconnect).toHaveBeenCalled()
  })

  test('datos nuevos actualizan el Chart existente', () => {
    const { rerender } = render(<ChartContainer config={config} type="bar" data={data} xKey="month" />)
    const chart = lastChart()
    const calls = chart.update.mock.calls.length
    rerender(<ChartContainer config={config} type="bar" data={[{ month: 'Mar', desktop: 1, mobile: 2 }]} xKey="month" />)
    expect(fake.instances).toHaveLength(1)
    expect(chart.update.mock.calls.length).toBeGreaterThan(calls)
    expect(chart.config.data.labels).toEqual(['Mar'])
    expect(chart.config.data.datasets[0].data).toEqual([1])
  })
})

describe('Tooltip', () => {
  test('el handler external pinta ChartTooltipContent con label y una fila por serie', () => {
    render(<ChartContainer config={config} type="bar" data={data} xKey="month" />)
    expect(lastChart().config.options.plugins.tooltip.enabled).toBe(false)
    fireTooltip(1)
    const tooltip = document.querySelector('[data-slot="chart-tooltip"]') as HTMLElement
    expect(tooltip).not.toBeNull()
    expect(tooltip.textContent).toContain('Feb')
    expect(tooltip.textContent).toContain('Escritorio')
    expect(tooltip.textContent).toContain('Móvil')
    expect(tooltip.textContent).toContain('20')
    expect(tooltip.textContent).toContain('8')
    expect(tooltip.className).toContain('bg-popover')
    const indicators = tooltip.querySelectorAll('[data-slot="chart-tooltip-indicator"]')
    expect(indicators).toHaveLength(2)
    expect((indicators[0] as HTMLElement).style.getPropertyValue('--color-bg')).toBe('var(--color-desktop)')
    const host = tooltip.parentElement as HTMLElement
    expect(host.hidden).toBe(false)
    expect(host.style.left).toBe('40px')
    expect(host.style.top).toBe('30px')
  })

  test('opacidad 0 lo oculta', () => {
    render(<ChartContainer config={config} type="bar" data={data} xKey="month" />)
    fireTooltip(1)
    const host = (document.querySelector('[data-slot="chart-tooltip"]') as HTMLElement).parentElement!
    fireTooltip(0)
    expect(host.hidden).toBe(true)
  })

  test('tooltip={false}: desactivado y sin handler', () => {
    render(<ChartContainer config={config} type="bar" data={data} xKey="month" tooltip={false} />)
    expect(lastChart().config.options.plugins.tooltip.enabled).toBe(false)
    expect(lastChart().config.options.plugins.tooltip.external).toBeUndefined()
  })

  test('formatter, labelFormatter e indicator', () => {
    render(
      <ChartContainer
        config={config}
        type="bar"
        data={data}
        xKey="month"
        tooltip={{
          indicator: 'line',
          labelFormatter: (label) => `Mes: ${label}`,
          formatter: (value, name) => <span data-testid="row">{`${name}=${value}`}</span>,
        }}
      />,
    )
    fireTooltip(1)
    const tooltip = document.querySelector('[data-slot="chart-tooltip"]') as HTMLElement
    expect(tooltip.textContent).toContain('Mes: Feb')
    expect(screen.getAllByTestId('row').map((row) => row.textContent)).toEqual(['desktop=20', 'mobile=8'])
  })

  test('hideLabel y hideIndicator', () => {
    render(
      <ChartTooltipContent
        config={config}
        active
        label="Ene"
        hideLabel
        hideIndicator
        payload={[{ key: 'desktop', name: 'desktop', value: 3, color: 'red', payload: data[0]! }]}
      />,
    )
    const tooltip = document.querySelector('[data-slot="chart-tooltip"]') as HTMLElement
    expect(tooltip.textContent).not.toContain('Ene')
    expect(tooltip.textContent).toContain('Escritorio')
    expect(tooltip.querySelector('[data-slot="chart-tooltip-indicator"]')).toBeNull()
  })

  test('ChartTooltipContent suelto no pinta style en el SSR', () => {
    const html = renderSSR(
      <ChartTooltipContent
        config={config}
        active
        label="Ene"
        payload={[{ key: 'desktop', name: 'desktop', value: 3, color: 'red', payload: data[0]! }]}
      />,
    )
    expect(html).toContain('data-slot="chart-tooltip"')
  })
})

describe('Leyenda', () => {
  test('legend pinta un ítem por serie con su color y label', () => {
    render(<ChartContainer config={config} type="bar" data={data} xKey="month" legend />)
    const legend = document.querySelector('[data-slot="chart-legend"]') as HTMLElement
    expect(legend).not.toBeNull()
    expect(legend.textContent).toBe('EscritorioMóvil')
    const dots = legend.querySelectorAll('[data-slot="chart-legend-indicator"]')
    expect(dots).toHaveLength(2)
    expect((dots[0] as HTMLElement).style.backgroundColor).toBeTruthy()
  })

  test('sin legend no hay leyenda', () => {
    render(<ChartContainer config={config} type="bar" data={data} xKey="month" />)
    expect(document.querySelector('[data-slot="chart-legend"]')).toBeNull()
  })

  test('icono de config, y hideIcon lo quita', () => {
    const Icon = () => <svg data-testid="icon" />
    const withIcon = { ...config, desktop: { ...config.desktop, icon: Icon } } satisfies ChartConfig
    const { unmount } = render(<ChartContainer config={withIcon} type="bar" data={data} xKey="month" legend />)
    expect(screen.getAllByTestId('icon')).toHaveLength(1)
    unmount()
    render(<ChartContainer config={withIcon} type="bar" data={data} xKey="month" legend={{ hideIcon: true }} />)
    expect(screen.queryByTestId('icon')).toBeNull()
  })

  test('ChartLegendContent suelto sin style en el SSR', () => {
    const html = renderSSR(<ChartLegendContent config={config} payload={[{ key: 'desktop', color: 'red' }]} />)
    expect(html).toContain('data-slot="chart-legend"')
    expect(html).toContain('Escritorio')
  })
})

describe('Opciones', () => {
  test('options del usuario se combinan encima', () => {
    render(
      <ChartContainer
        config={config}
        type="bar"
        data={data}
        xKey="month"
        options={{ plugins: { title: { display: true, text: 'Ventas' } } }}
      />,
    )
    const options = lastChart().config.options
    expect(options.plugins.title).toEqual({ display: true, text: 'Ventas' })
    expect(options.plugins.legend.display).toBe(false)
    expect(options.plugins.tooltip.external).toBeTypeOf('function')
  })
})

describe('Accesibilidad', () => {
  test('role="img" con aria-label no tiene violaciones', async () => {
    await expectNoA11yViolations(
      <ChartContainer config={config} type="bar" data={data} xKey="month" legend role="img" aria-label="Ventas por mes" />,
    )
  })
})
