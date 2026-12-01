---
type: component
component: Select
source: panel/src/components/eui/inputs/Select.tsx
---

# Select

Desplegable sobre el `Select` de base-ui, para elegir una entre 5 opciones o más (con menos, [SegmentedControl](SegmentedControl.md)). El campo tiene el mismo alto y borde que [Input](Input.md); la lista flotante toma el ancho del campo y marca la opción elegida con un check. En mobile cada opción mide 44 px de alto; desde `lg`, 36 px.

## Uso
```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/eui/inputs/Select";

<Select value={role} onValueChange={setRole}>
  <SelectTrigger id={roleFieldId} className="w-full">
    <SelectValue placeholder="Elige el rol" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="admin">Administrador</SelectItem>
  </SelectContent>
</Select>
```

## Partes
| Parte | Qué es |
|---|---|
| `Select` | Estado (`value`, `onValueChange`, `disabled`…); el `Root` de base-ui. |
| `SelectTrigger` | El campo que abre la lista; `size` `"default"` (48 px) o `"sm"`. |
| `SelectValue` | Texto elegido o `placeholder`; acepta una función para formatearlo. |
| `SelectContent` | La lista flotante; `side`, `align` y `alignItemWithTrigger` (por defecto se alinea con la opción elegida). |
| `SelectItem` | Una opción (`value`). |
| `SelectGroup`, `SelectLabel`, `SelectSeparator` | Grupos de opciones con título y separador. |

El label va aparte, con [FieldLabel](FieldLabel.md) apuntando al `id` del trigger, y el error con [FieldFooter](FieldFooter.md).
