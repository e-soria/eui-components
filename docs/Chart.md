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

## Preact
En Preact no hay recharts: `Chart` usa [Chart.js](https://www.chartjs.org) (`chart.js`) y el gráfico se describe con props en lugar de con componentes hijos.

```tsx
import { ChartContainer, type ChartConfig } from "@/components/eui/charts/Chart";

const config = { responseTime: { label: "Respuesta (ms)", color: "var(--brand)" } } satisfies ChartConfig;

<ChartContainer config={config} type="area" data={samples} xKey="hour" className="h-48 w-full" aria-label="Tiempo de respuesta por hora" role="img" />
```

- `ChartContainer`: las de un `div` más `config`, `type` (`line` | `area` | `bar` | `pie` | `doughnut`), `data` (filas), `xKey` (categoría o porción), `series` (por defecto, las claves de `config`), `stacked`, `tooltip` (`false` o props de `ChartTooltipContent`; activo por defecto), `legend` (`true` o props de `ChartLegendContent`; oculta por defecto), `options` (opciones de Chart.js que se combinan encima de las de EUI) e `initialDimension`.
- `ChartTooltipContent` y `ChartLegendContent` tienen las mismas props que en React y se pueden usar sueltos pasando `config`. El tooltip es HTML con el aspecto de EUI, no el del canvas.
- No existen `ChartTooltip`, `ChartLegend` ni `ChartStyle`: los dos primeros eran de recharts y el tercero escribía un `<style>` en línea que una CSP estricta bloquea. Los colores `--color-<serie>` se ponen en el contenedor desde el cliente y siguen el tema (`.dark`) al cambiar.
- En el servidor solo se pinta el contenedor con su `canvas` vacío; el gráfico se dibuja al hidratar. El alto lo reserva `aspect-video` o el `className`.
