---
type: component
component: Fieldset
source: panel/src/components/eui/inputs/Fieldset.tsx
---

# Fieldset

Grupo de controles con su título, sobre el `Fieldset` de base-ui. Renderiza un `<fieldset>` sin el borde ni el relleno del navegador y la leyenda con la misma tipografía que [FieldLabel](FieldLabel.md). Se usa cuando el título nombra a varios controles (una matriz de checkboxes, un grupo de radios, los datos de una dirección) y no a uno solo, que es lo que hace un `<label>`. Los lectores de pantalla anuncian la leyenda al entrar al grupo, y `disabled` deshabilita todos sus controles.

## Uso
```tsx
import { Fieldset } from "@/components/eui/inputs/Fieldset";

<Fieldset legend="Permisos de la aplicación">
  …checkboxes…
</Fieldset>
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `legend` | `ReactNode` | — | Título del grupo. |
| `children` | `ReactNode` | — | Los controles del grupo. |
| `disabled` | `boolean` | `false` | Deshabilita todo el grupo. |
| `className` | `string` | — | Clases extra del `<fieldset>`. |
| `legendClassName` | `string` | — | Clases extra de la leyenda. |

## Preact
Es un `<fieldset>` y un `<legend>` nativos, con las props de un `<fieldset>`; `disabled` es el nativo.
