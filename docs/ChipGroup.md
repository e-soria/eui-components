---
type: component
component: ChipGroup
source: panel/src/components/eui/inputs/ChipGroup.tsx
---

# ChipGroup

Fila de chips excluyentes para filtrar una lista (Todos · En línea · Caídos…), con scroll horizontal si no entran. Sobre el `ToggleGroup` de base-ui: cada `Chip` es un botón con `aria-pressed`, un solo tope de tabulación y flechas entre los chips. Tocar el chip elegido no lo desmarca.

## Uso
```tsx
import { Chip, ChipGroup } from "@/components/eui/inputs/ChipGroup";

<ChipGroup ariaLabel="Filtrar por estado" value={activeKey} onValueChange={selectChip}>
  <Chip value="all" label="Todos" count={42} />
  <Chip value="down" label="Caídos" count={2} tone="destructive" />
</ChipGroup>
```

## Props
`ChipGroup`:
- `ariaLabel`: nombre del grupo para lectores de pantalla.
- `value`: chip elegido; `""` si ninguno coincide (ej. un filtro aplicado desde una hoja).
- `onValueChange`: recibe el `value` del chip tocado.
- `className`: se une a las clases de la fila.

`Chip`:
- `value`, `label`.
- `count`: cantidad opcional a la derecha.
- `tone`: `neutral` (default), `primary`, `green`, `lime`, `blue`, `purple`, `violet`, `orange`, `teal`, `amber` o `destructive`. Sin elegir, solo el punto lleva el color; elegido, también el borde, el fondo y el texto.

## Preact
Va sobre el `toggle-group` de Zag en modo múltiple: así cada `Chip` es un `<button>` con `aria-pressed` dentro de un `role="group"`, como en base-ui (en modo simple Zag pinta `radiogroup`). La exclusión la hace `ChipGroup`: `onValueChange` recibe solo el chip recién tocado, y tocar el elegido no lo llama.
