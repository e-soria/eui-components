---
type: component
component: DateRangePicker
source: panel/src/components/eui/inputs/DateRangePicker.tsx
---

# DateRangePicker

Rango de fechas con dos inputs nativos `type="date"`, para filtros de tablas. El valor va en ISO `YYYY-MM-DD`; un campo vacío deja esa punta sin límite (`undefined`).

## Uso
```tsx
import { DateRangePicker, type DateRange } from "@/components/eui/inputs/DateRangePicker";

<DateRangePicker value={range} onChange={setRange} />
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `value` | `DateRange` | — | `{ from?, to? }`. |
| `onChange` | `(range: DateRange) => void` | — | Cambio de cualquiera de las puntas. |
| `fromLabel` | `string` | `"Desde"` | Nombre accesible del primer input. |
| `toLabel` | `string` | `"Hasta"` | Nombre accesible del segundo. |
| `className` | `string` | — | Clases del contenedor. |

## Preact
La API es la misma: `onChange` del componente recibe el rango en cada cambio de cualquiera de las puntas (por dentro, el evento `input` de cada fecha).
