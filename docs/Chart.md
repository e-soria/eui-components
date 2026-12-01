---
type: component
component: Chart
source: panel/src/components/eui/charts/Chart.tsx
---

# Chart

Gráficos de shadcn sobre [`recharts`](https://recharts.org): `ChartContainer` (contenedor responsive), `ChartTooltip` / `ChartTooltipContent`, `ChartLegend` / `ChartLegendContent` y `ChartStyle`. Es la excepción acordada a «EUI primero»: shadcn ya resuelve bien los gráficos y no tiene sentido reescribirlos sobre base-ui. Va con `"use client"`.

## Config
`ChartConfig` define, por la clave de los datos de cada serie, su `label`, un `icon` opcional y su color: `color` fijo o `theme` con un valor para `light` y otro para `dark`. El color puede ser un token del tema (`var(--brand)`). `ChartContainer` lo reparte como `--color-<serie>`, que las series usan con `var(--color-<serie>)`.

## Uso
```tsx
import { Area, AreaChart, XAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/eui/charts/Chart";

const config = { responseTime: { label: "Respuesta (ms)", color: "var(--brand)" } } satisfies ChartConfig;

<ChartContainer config={config} className="h-48 w-full">
  <AreaChart data={samples}>
    <XAxis dataKey="hour" />
    <ChartTooltip content={<ChartTooltipContent />} />
    <Area dataKey="responseTime" stroke="var(--color-responseTime)" fill="var(--color-responseTime)" />
  </AreaChart>
</ChartContainer>
```

## Props
- `ChartContainer`: las de un `div` más `config` y `initialDimension` (tamaño inicial antes de medir). Por defecto es `aspect-video`; con `className` se fija otra altura.
- `ChartTooltipContent`: `indicator` (`dot` | `line` | `dashed`), `hideLabel`, `hideIndicator`, `nameKey`, `labelKey`, `formatter`, `labelFormatter`.
- `ChartLegendContent`: `hideIcon`, `nameKey`.

## Dependencia
Necesita `recharts` (versión fija en `package.json`). Al llevar EUI a otro proyecto, instalarlo solo si se usa `Chart`.
