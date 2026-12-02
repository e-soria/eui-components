---
type: component
component: Checkbox
source: panel/src/components/eui/inputs/Checkbox.tsx
---

# Checkbox

Checkbox crudo sobre el de base-ui, con el tilde en el color primario. Es la base de [CheckboxField](CheckboxField.md); solo, se usa en matrices donde el label es el encabezado de la columna.

## Props
Las de `Checkbox.Root` de base-ui (`checked`, `onCheckedChange`, `disabled`…). `className` se une a las clases base.

## Preact
- **Estructura:** la raíz es un `<span>` con el control visible (`<span data-slot="checkbox">`) y un `<input type="checkbox">` nativo transparente encima, que recibe el clic y el foco (así lo hace Zag, como Ark). base-ui pinta un solo `<span role="checkbox">` enfocable.
- `id`, `aria-label`, `aria-labelledby` y `aria-describedby` van al input, así un `<label htmlFor>` lo nombra. El resto de props va al control.
- Las clases de foco del control usan `data-focus-visible` (el foco está en el input) además de `focus-visible:`.
- Props: `checked`, `defaultChecked`, `onCheckedChange(checked: boolean)`, `indeterminate`, `disabled`, `readOnly`, `required`, `name`, `value` y `aria-invalid`.
