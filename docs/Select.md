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

## Preact
- **Opciones:** Zag necesita la lista al crear la máquina, y el contenido cerrado no está montado. `Select` acepta `items` (`{ value, label, disabled? }[]` o `Record<value, label>`); sin ella, recorre sus hijos y recoge cada `SelectItem` (el label es su texto). El recorrido no entra en componentes propios: si los `SelectItem` salen de un componente del proyecto, hay que pasar `items`. Por lo mismo, el `id` de `SelectTrigger` y la posición de `SelectContent` (`side`, `align`, `sideOffset`, `alignOffset`) se leen solo si están escritos en el JSX de `Select`. [SelectField](SelectField.md) ya pasa `items`.
- `onValueChange` recibe un solo valor (`string` o `null`), como en base-ui.
- `alignItemWithTrigger` se acepta y se ignora: Zag no lo tiene, así que la lista se coloca según `side` y `align`.
- La lista no tiene las flechas de scroll de base-ui: se desplaza con la rueda, el dedo o el teclado.
- La opción activa se marca con `data-highlighted`: el foco no pasa a la opción (`aria-activedescendant`).
- El `<select>` nativo oculto para formularios solo se pinta con `name` o `required`.
- `SelectSeparator` lleva `aria-hidden`: un listbox solo admite opciones y grupos.
- `onOpenChange` recibe solo `(open)`: sin `eventDetails` de base-ui.
