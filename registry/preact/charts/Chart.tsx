import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Filler,
  LinearScale,
  LineController,
  LineElement,
  PieController,
  PointElement,
  Tooltip,
  type ChartConfiguration,
  type ChartOptions,
  type TooltipModel,
} from 'chart.js'
import { createContext, render, type ComponentChildren, type ComponentProps, type ComponentType } from 'preact'
import { useContext, useLayoutEffect, useRef } from 'preact/hooks'

import { cn } from '../utils/cn'
import { useStableId } from '../utils/useStableId'

// Solo lo que usan los tipos soportados: sin `chart.js/auto`, el resto se queda fuera del bundle.
Chart.register(
  LineController,
  BarController,
  PieController,
  DoughnutController,
  LineElement,
  PointElement,
  BarElement,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Filler,
)

// Cada tema con el selector que lo activa: { NOMBRE: SELECTOR_CSS }
const THEMES = { light: '', dark: '.dark' } as const

const INITIAL_DIMENSION = { width: 320, height: 200 } as const

/** Etiqueta, ícono y color (o color por tema) de cada serie, por la clave de sus datos. */
export type ChartConfig = Record<
  string,
  {
    label?: ComponentChildren
    icon?: ComponentType
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  )
>

export type ChartSeriesType = 'line' | 'area' | 'bar' | 'pie' | 'doughnut'

type ChartRow = Record<string, unknown>

/** Un valor del tooltip: la serie (`key`), su nombre, su cifra, su color y la fila de datos. */
export type ChartTooltipItem = {
  key: string
  name: string
  value: unknown
  color: string
  payload: ChartRow
}

/** Un ítem de la leyenda: la serie (o la categoría en pie/doughnut) y su color. */
export type ChartLegendItem = {
  key: string
  color: string
}

type ChartContextProps = {
  config: ChartConfig
}

const ChartContext = createContext<ChartContextProps | null>(null)

// Fuera del contenedor, la config llega por props.
function useChart(config?: ChartConfig) {
  const context = useContext(ChartContext)
  const resolved = config ?? context?.config

  if (!resolved) {
    throw new Error('useChart must be used within a <ChartContainer />')
  }

  return { config: resolved }
}

const isPolar = (type: ChartSeriesType) => type === 'pie' || type === 'doughnut'

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype

// Combina las opciones del usuario encima de las de EUI, objeto a objeto.
function mergeOptions(base: Record<string, unknown>, extra: Record<string, unknown>): Record<string, unknown> {
  const merged: Record<string, unknown> = { ...base }
  for (const [key, value] of Object.entries(extra)) {
    const current = merged[key]
    merged[key] = isPlainObject(current) && isPlainObject(value) ? mergeOptions(current, value) : value
  }
  return merged
}

const withAlpha = (color: string, percent: number) => `color-mix(in oklab, ${color} ${percent}%, transparent)`

// Escribe `--color-<serie>` en el contenedor por CSSOM según el tema activo (`.dark` en un ancestro).
// Un `<style>` en línea lo bloquea la CSP estricta.
function applyColorVariables(element: HTMLElement, config: ChartConfig) {
  const theme: keyof typeof THEMES = element.closest(THEMES.dark) ? 'dark' : 'light'
  for (const [key, itemConfig] of Object.entries(config)) {
    const color = itemConfig.theme?.[theme] ?? itemConfig.color
    if (color) element.style.setProperty(`--color-${key}`, color)
    else element.style.removeProperty(`--color-${key}`)
  }
  return theme
}

// El color que ve el navegador; si no lo resuelve (jsdom), el de `config`.
function resolveColor(element: HTMLElement, config: ChartConfig, key: string, theme: keyof typeof THEMES) {
  const computed = getComputedStyle(element).getPropertyValue(`--color-${key}`).trim()
  if (computed) return computed
  const itemConfig = config[key]
  return itemConfig?.theme?.[theme] ?? itemConfig?.color ?? ''
}

const readToken = (element: HTMLElement, name: string) =>
  getComputedStyle(element).getPropertyValue(name).trim() || undefined

type ContainerState = {
  config: ChartConfig
  type: ChartSeriesType
  data: ReadonlyArray<ChartRow>
  xKey: string
  series: string[]
  stacked: boolean
  tooltip: boolean | ChartTooltipContentProps
  options?: ChartOptions
}

// Los equivalentes de las clases `[&_.recharts-…]` de React, como opciones de Chart.js.
function buildConfiguration(
  element: HTMLElement,
  state: ContainerState,
  external: ((args: { chart: Chart; tooltip: TooltipModel<never> }) => void) | undefined,
) {
  const { config, type, data, xKey, series, stacked, tooltip, options } = state
  const theme = applyColorVariables(element, config)
  const color = (key: string) => resolveColor(element, config, key, theme)
  const polar = isPolar(type)

  const datasets = series.map((key) => {
    if (polar) {
      return {
        label: key,
        data: data.map((row) => row[key]),
        // Cada porción con el color de su categoría; si no lo tiene, el de la serie.
        backgroundColor: data.map((row) => color(String(row[xKey])) || color(key)),
        borderWidth: 0,
      }
    }
    const seriesColor = color(key)
    return {
      label: key,
      data: data.map((row) => row[key]),
      borderColor: seriesColor,
      backgroundColor: type === 'area' ? withAlpha(seriesColor, 30) : seriesColor,
      ...(type === 'area' ? { fill: stacked ? 'stack' : true } : {}),
      ...(type === 'bar' ? { borderRadius: 4, borderWidth: 0 } : { borderWidth: 2, pointRadius: 0 }),
    }
  })

  const mutedForeground = readToken(element, '--muted-foreground')
  const border = readToken(element, '--border')
  const axis = (grid: boolean) => ({
    stacked,
    border: { display: false },
    grid: { display: grid, color: border ? withAlpha(border, 50) : undefined },
    ticks: { color: mutedForeground },
  })

  const euiOptions: Record<string, unknown> = {
    responsive: true,
    maintainAspectRatio: false,
    ...(polar ? {} : { interaction: { mode: 'index', intersect: false }, scales: { x: axis(false), y: axis(true) } }),
    plugins: {
      legend: { display: false },
      tooltip: tooltip === false || !external ? { enabled: false } : { enabled: false, external },
    },
  }

  return {
    type: (type === 'area' ? 'line' : type) as ChartConfiguration['type'],
    data: { labels: data.map((row) => row[xKey]), datasets },
    options: (options ? mergeOptions(euiOptions, options as Record<string, unknown>) : euiOptions) as ChartOptions,
  }
}

export type ChartContainerProps = Omit<ComponentProps<'div'>, 'children'> & {
  config: ChartConfig
  type: ChartSeriesType
  /** Filas de datos, como en recharts. */
  data: ReadonlyArray<ChartRow>
  /** Clave de la categoría (eje X, o porción en pie/doughnut). */
  xKey: string
  /** Series a dibujar; por defecto, las claves de `config`. */
  series?: string[]
  stacked?: boolean
  /** `false` lo oculta; un objeto son las props de `ChartTooltipContent`. Por defecto, activo. */
  tooltip?: boolean | ChartTooltipContentProps
  /** `true` o props de `ChartLegendContent` para mostrar la leyenda. Por defecto, oculta. */
  legend?: boolean | ChartLegendContentProps
  /** Opciones de Chart.js que se combinan encima de las de EUI (salida de emergencia). */
  options?: ChartOptions
  initialDimension?: {
    width: number
    height: number
  }
}

/** Contenedor responsive del gráfico: reparte los colores de `config` como `--color-<serie>` y dibuja con Chart.js. */
export function ChartContainer({
  id,
  className,
  class: classProp,
  config,
  type,
  data,
  xKey,
  series,
  stacked = false,
  tooltip = true,
  legend = false,
  options,
  initialDimension = INITIAL_DIMENSION,
  ...props
}: ChartContainerProps) {
  const uniqueId = useStableId()
  const chartId = `chart-${id ?? uniqueId.replace(/:/g, '')}`
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<Chart | null>(null)
  const seriesKeys = series ?? Object.keys(config)

  const state: ContainerState = { config, type, data, xKey, series: seriesKeys, stacked, tooltip, options }
  const stateRef = useRef(state)
  stateRef.current = state

  // Tooltip externo de Chart.js: `ChartTooltipContent` en HTML sobre el canvas, con el aspecto de EUI.
  const externalRef = useRef((args: { chart: Chart; tooltip: TooltipModel<never> }) => {
    const host = tooltipRef.current
    if (!host) return
    const { tooltip: model } = args
    const current = stateRef.current
    if (model.opacity === 0 || current.tooltip === false) {
      host.hidden = true
      return
    }
    const polar = isPolar(current.type)
    const points = model.dataPoints ?? []
    const payload: ChartTooltipItem[] = points.map((point) => {
      const row = current.data[point.dataIndex] ?? {}
      const key = polar ? String(row[current.xKey]) : (current.series[point.datasetIndex] ?? 'value')
      return { key, name: key, value: point.raw, color: `var(--color-${key})`, payload: row }
    })
    const tooltipProps = typeof current.tooltip === 'object' ? current.tooltip : {}
    render(
      <ChartTooltipContent
        {...tooltipProps}
        config={current.config}
        active
        label={points[0] ? String(points[0].label) : undefined}
        payload={payload}
      />,
      host,
    )
    host.hidden = false
    host.style.left = `${model.caretX}px`
    host.style.top = `${model.caretY}px`
  })

  const update = () => {
    const chart = chartRef.current
    const element = containerRef.current
    if (!chart || !element) return
    const next = buildConfiguration(element, stateRef.current, externalRef.current)
    chart.data = next.data as Chart['data']
    chart.options = next.options as Chart['options']
    chart.update()
  }

  useLayoutEffect(() => {
    const element = containerRef.current
    const canvas = canvasRef.current
    const host = tooltipRef.current
    if (!element || !canvas) return
    const chart = new Chart(canvas, buildConfiguration(element, stateRef.current, externalRef.current) as ChartConfiguration)
    chartRef.current = chart

    // Al cambiar de tema se vuelven a resolver los colores.
    const observer = new MutationObserver(update)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] })

    return () => {
      observer.disconnect()
      chart.destroy()
      chartRef.current = null
      if (host) render(null, host)
    }
  }, [type])

  // Datos u opciones nuevos: se actualiza el mismo Chart.
  const firstRender = useRef(true)
  useLayoutEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    update()
  })

  const legendProps = typeof legend === 'object' ? legend : {}
  const legendKeys = isPolar(type) ? data.map((row) => String(row[xKey])) : seriesKeys

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        ref={containerRef}
        data-slot="chart"
        data-chart={chartId}
        className={cn('flex aspect-video flex-col justify-center text-xs', className, classProp)}
        {...props}
      >
        <div className="relative h-full min-h-0 w-full flex-1">
          <canvas ref={canvasRef} width={initialDimension.width} height={initialDimension.height} />
          <div ref={tooltipRef} hidden className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+0.5rem)]" />
        </div>
        {legend !== false && (
          <ChartLegendContent
            {...legendProps}
            payload={legendKeys.map((key) => ({ key, color: `var(--color-${key})` }))}
          />
        )}
      </div>
    </ChartContext.Provider>
  )
}

// Color de un indicador por CSSOM: un atributo `style` en el HTML lo bloquea la CSP estricta.
function useColorRef<T extends HTMLElement>(apply: (element: T) => void, deps: unknown[]) {
  const ref = useRef<T>(null)
  useLayoutEffect(() => {
    if (ref.current) apply(ref.current)
  }, deps)
  return ref
}

function TooltipIndicator({ color, className }: { color: string; className: string }) {
  const ref = useColorRef<HTMLDivElement>(
    (element) => {
      element.style.setProperty('--color-bg', color)
      element.style.setProperty('--color-border', color)
    },
    [color],
  )
  return <div ref={ref} data-slot="chart-tooltip-indicator" className={className} />
}

export type ChartTooltipContentProps = Omit<ComponentProps<'div'>, 'label' | 'color'> & {
  /** Config de las series; dentro de `ChartContainer` llega sola. */
  config?: ChartConfig
  active?: boolean
  /** Categoría del punto (valor de `xKey`). */
  label?: string
  /** Un valor por serie. */
  payload?: ChartTooltipItem[]
  hideLabel?: boolean
  hideIndicator?: boolean
  indicator?: 'line' | 'dot' | 'dashed'
  nameKey?: string
  labelKey?: string
  labelClassName?: string
  color?: string
  labelFormatter?: (label: ComponentChildren, payload: ChartTooltipItem[]) => ComponentChildren
  formatter?: (value: unknown, name: string, item: ChartTooltipItem, index: number, row: ChartRow) => ComponentChildren
}

/** Globo de valores del gráfico, con etiqueta, indicador de color y cifra por serie. */
export function ChartTooltipContent({
  config: configProp,
  active,
  payload,
  className,
  class: classProp,
  indicator = 'dot',
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  labelClassName,
  formatter,
  color,
  nameKey,
  labelKey,
}: ChartTooltipContentProps) {
  const { config } = useChart(configProp)

  if (!active || !payload?.length) {
    return null
  }

  const tooltipLabel = (() => {
    if (hideLabel) {
      return null
    }

    const [item] = payload
    const key = `${labelKey ?? item?.key ?? item?.name ?? 'value'}`
    const itemConfig = getPayloadConfigFromPayload(config, item, key)
    const value = !labelKey && typeof label === 'string' ? (config[label]?.label ?? label) : itemConfig?.label

    if (labelFormatter) {
      return <div className={cn('font-medium', labelClassName)}>{labelFormatter(value, payload)}</div>
    }

    if (!value) {
      return null
    }

    return <div className={cn('font-medium', labelClassName)}>{value}</div>
  })()

  const nestLabel = payload.length === 1 && indicator !== 'dot'

  return (
    <div
      data-slot="chart-tooltip"
      className={cn(
        'grid min-w-[8rem] items-start gap-1.5 rounded-lg border border-border/50 bg-popover text-popover-foreground px-2.5 py-1.5 text-xs shadow-xl',
        className,
        classProp,
      )}
    >
      {!nestLabel ? tooltipLabel : null}
      <div className="grid gap-1.5">
        {payload.map((item, index) => {
          const key = `${nameKey ?? item.name ?? item.key ?? 'value'}`
          const itemConfig = getPayloadConfigFromPayload(config, item, key)
          const indicatorColor = color ?? item.color

          return (
            <div
              key={index}
              className={cn(
                'flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground',
                indicator === 'dot' && 'items-center',
              )}
            >
              {formatter && item?.value !== undefined && item.name ? (
                formatter(item.value, item.name, item, index, item.payload)
              ) : (
                <>
                  {itemConfig?.icon ? (
                    <itemConfig.icon />
                  ) : (
                    !hideIndicator && (
                      <TooltipIndicator
                        color={indicatorColor}
                        className={cn('shrink-0 rounded-[2px] border-(--color-border) bg-(--color-bg)', {
                          'h-2.5 w-2.5': indicator === 'dot',
                          'w-1': indicator === 'line',
                          'w-0 border-[1.5px] border-dashed bg-transparent': indicator === 'dashed',
                          'my-0.5': nestLabel && indicator === 'dashed',
                        })}
                      />
                    )
                  )}
                  <div
                    className={cn(
                      'flex flex-1 justify-between leading-none',
                      nestLabel ? 'items-end' : 'items-center',
                    )}
                  >
                    <div className="grid gap-1.5">
                      {nestLabel ? tooltipLabel : null}
                      <span className="text-muted-foreground">{itemConfig?.label ?? item.name}</span>
                    </div>
                    {item.value != null && (
                      <span className="font-mono font-medium text-foreground tabular-nums">
                        {typeof item.value === 'number' ? item.value.toLocaleString() : String(item.value)}
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function LegendIndicator({ color }: { color: string }) {
  const ref = useColorRef<HTMLDivElement>(
    (element) => {
      element.style.backgroundColor = color
    },
    [color],
  )
  return <div ref={ref} data-slot="chart-legend-indicator" className="h-2 w-2 shrink-0 rounded-[2px]" />
}

export type ChartLegendContentProps = Omit<ComponentProps<'div'>, 'color'> & {
  /** Config de las series; dentro de `ChartContainer` llega sola. */
  config?: ChartConfig
  hideIcon?: boolean
  nameKey?: string
  verticalAlign?: 'top' | 'bottom'
  payload?: ChartLegendItem[]
}

/** Leyenda del gráfico con el color y la etiqueta de cada serie. */
export function ChartLegendContent({
  config: configProp,
  className,
  class: classProp,
  hideIcon = false,
  payload,
  verticalAlign = 'bottom',
  nameKey,
}: ChartLegendContentProps) {
  const { config } = useChart(configProp)

  if (!payload?.length) {
    return null
  }

  return (
    <div
      data-slot="chart-legend"
      className={cn('flex items-center justify-center gap-4', verticalAlign === 'top' ? 'pb-3' : 'pt-3', className, classProp)}
    >
      {payload.map((item, index) => {
        const key = `${nameKey ?? item.key ?? 'value'}`
        const itemConfig = getPayloadConfigFromPayload(config, item, key)

        return (
          <div
            key={index}
            className={cn('flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3 [&>svg]:text-muted-foreground')}
          >
            {itemConfig?.icon && !hideIcon ? <itemConfig.icon /> : <LegendIndicator color={item.color} />}
            {itemConfig?.label}
          </div>
        )
      })}
    </div>
  )
}

// Busca la config de una serie por la clave del dato o por el valor que trae el payload.
function getPayloadConfigFromPayload(config: ChartConfig, payload: unknown, key: string) {
  if (typeof payload !== 'object' || payload === null) {
    return undefined
  }

  const payloadPayload =
    'payload' in payload && typeof payload.payload === 'object' && payload.payload !== null
      ? payload.payload
      : undefined

  let configLabelKey: string = key

  if (key in payload && typeof payload[key as keyof typeof payload] === 'string') {
    configLabelKey = payload[key as keyof typeof payload] as string
  } else if (
    payloadPayload &&
    key in payloadPayload &&
    typeof payloadPayload[key as keyof typeof payloadPayload] === 'string'
  ) {
    configLabelKey = payloadPayload[key as keyof typeof payloadPayload] as string
  }

  return configLabelKey in config ? config[configLabelKey] : config[key]
}
