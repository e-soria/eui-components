---
type: component
component: ColorField
source: panel/src/components/eui/inputs/ColorField.tsx
---

# ColorField

Elegir un color entre muestras redondas, con label, pista y error. Por dentro son radios nativos con el mismo `name`: las flechas cambian de muestra, el formulario recibe un solo valor en su `FormData` y el lector de pantalla anuncia cuál está elegida. Con `allowCustom`, una última muestra abre el selector de color del sistema.

Lo elegido se marca con un contorno, nunca cambiando el color: el color de la muestra es el valor.

## Uso
```tsx
import { ColorField } from "@/components/eui/inputs/ColorField";

const SERVER_COLORS = [
  { value: "#3b82f6", label: "Azul" },
  { value: "#22c55e", label: "Verde" },
  { value: "#f59e0b", label: "Ámbar" },
];

// Sin estado: el formulario lee `color` de su FormData.
<ColorField label="Color" name="color" options={SERVER_COLORS} defaultValue="#3b82f6" allowCustom error={fieldErrors.color} />

// Controlado.
<ColorField label="Color" options={SERVER_COLORS} value={color} onValueChange={setColor} />
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `label` | `string` | — | Texto visible que nombra el grupo. |
| `options` | `ColorOption[]` | — | `{ value, label }` de cada muestra: el hex y su nombre para el lector de pantalla. |
| `name` | `string` | — | Nombre del campo en el `FormData`. |
| `value` | `string` | — | Color elegido, controlado. |
| `defaultValue` | `string` | `""` | Color inicial cuando no es controlado; vacío = ninguno. |
| `onValueChange` | `(value) => void` | — | Se llama al elegir otro color. |
| `allowCustom` | `boolean` | `false` | Añade la muestra que abre el selector del sistema. |
| `customLabel` | `string` | `"Otro color"` | Nombre accesible de la muestra propia. |
| `customPickerLabel` | `string` | `"Elegir otro color"` | Nombre accesible del selector. |
| `required` | `boolean` | `false` | Sufijo del label y `aria-required`. |
| `hideRequiredHint` | `boolean` | `false` | Oculta el sufijo del label. |
| `error` | `string` | — | Mensaje de error bajo las muestras. |
| `hint` | `ReactNode` | — | Pista bajo las muestras cuando no hay error. |
| `className` | `string` | — | Clases del contenedor. |

Un valor que no está en `options` cuenta como color propio: con `allowCustom` se pinta en la última muestra.

## Preact
- El color de cada muestra se pone desde el cliente (CSSOM) y no con `style`, que la CSP estricta bloquea en el HTML del servidor: antes de hidratar, las muestras salen sin color.
- El selector de color del sistema avisa con `onInput`, así el color se aplica mientras se mueve, igual que en React.
