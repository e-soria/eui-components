---
type: component
component: SegmentedControl
source: panel/src/components/eui/inputs/SegmentedControl.tsx
---

# SegmentedControl

Elegir 1 entre 2 a 4 opciones cortas, todas a la vista, en lugar de un desplegable. Es un grupo de radios accesible: un solo tope de tabulación y las flechas, Inicio y Fin cambian la opción. Una línea de 1 px separa las opciones y se oculta junto a la activa. La activa va rellena en el color primario o en ámbar, o teñida en lima (`tone`). Con 5 opciones o más, un `Select`.

## Uso
```tsx
import { SegmentedControl } from "@/components/eui/inputs/SegmentedControl";

<SegmentedControl label="Género" required options={GENDER_OPTIONS} tone="amber" value={field.value} onChange={field.onChange} error={error} />
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `options` | `SegmentedOption[]` | — | `{ value, label }` de cada opción. |
| `value` | `string` | — | Opción activa; vacío = ninguna. |
| `onChange` | `(value) => void` | — | Elige otra opción. |
| `label` | `string` | — | Texto visible; sin él, `ariaLabel`. |
| `ariaLabel` | `string` | — | Nombre accesible sin label visible. |
| `required` | `boolean` | `false` | Sufijo del label y `aria-required`. |
| `hideRequiredHint` | `boolean` | `false` | Oculta el sufijo del label. |
| `error` | `string` | — | Mensaje de error bajo el control. |
| `tone` | `"primary" \| "amber" \| "lime"` | `"primary"` | Color de la opción activa, en `--segmented-tone`: `lime` la tiñe (fondo al 16 %, borde al 45 % y texto en el tono). |
| `size` | `"default" \| "sm"` | `"default"` | `sm`: 36 px de alto y cada opción del ancho de su texto, para filas con el control a la derecha. Por debajo de `sm` (640 px) llena el ancho con columnas iguales. |
| `className` | `string` | — | Clases del contenedor. |

Mejora para llevar a CongreDocs: `tone="lime"`, `size="sm"` y las divisiones entre opciones, y el `sm` a todo el ancho en un teléfono.
