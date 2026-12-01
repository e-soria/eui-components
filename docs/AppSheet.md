---
type: component
component: AppSheet
source: panel/src/components/eui/overlays/AppSheet.tsx
---

# AppSheet

Hoja armada para las páginas con un solo árbol de componentes. Es la [Sheet](Sheet.md) con `side="responsive"`: sube desde abajo en mobile y entra por la derecha desde `lg`. Trae el encabezado (título, antetítulo, acción), el cuerpo con scroll y el pie opcional. Reemplaza a `BottomSheet` a medida que las páginas se migran.

## Uso
```tsx
import { AppSheet } from "@/components/eui/overlays/AppSheet";

<AppSheet open={open} onOpenChange={setOpen} title="Filtros" doneLabel="Ver 12 sitios">
  …
</AppSheet>
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `open`, `onOpenChange` | — | — | Control de la hoja (siempre montada). |
| `title` | `string` | — | Título y nombre accesible. |
| `titleHead` | `string` | — | Antetítulo chico (ej. el sitio que se edita). |
| `leading`, `titleDetail`, `headerAction` | `ReactNode` | — | Avatar a la izquierda, detalle bajo el título y acción junto a él. |
| `doneLabel` | `string` | — | Botón del pie que cierra la hoja. |
| `footer` | `ReactNode` | — | Pie propio; reemplaza al de `doneLabel`. |
| `onBack` | `() => void` | — | Hoja apilada: muestra "‹ Volver" a la izquierda del título y oculta la ✕. |
| `backLabel` | `string` | `"Volver"` | Nombre del botón de `onBack` (su `aria-label` y su tooltip). |
| `contentClassName` | `string` | — | Clases del panel (ej. `max-lg:h-[85dvh]`). |
