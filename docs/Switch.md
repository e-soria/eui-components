---
type: component
component: Switch
source: panel/src/components/eui/inputs/Switch.tsx
---

# Switch

Switch crudo sobre el de base-ui, encendido en el color primario. Es la base de [SwitchField](SwitchField.md).

## Props
Las de `Switch.Root` de base-ui, más `size` (`"sm"` o `"default"`). `className` se une a las clases base.

## Preact
- **Estructura:** la raíz es un `<span>` con el control visible (`<span data-slot="switch">`) y un `<input type="checkbox">` nativo transparente encima, que recibe el clic y el foco (así lo hace Zag, como Ark). base-ui pinta un solo `<span role="switch">` enfocable.
- `id`, `aria-label`, `aria-labelledby` y `aria-describedby` van al input, así un `<label htmlFor>` lo nombra. El resto de props va al control.
- Las clases de foco del control usan `data-focus-visible` (el foco está en el input) además de `focus-visible:`.
- Props: `checked`, `defaultChecked`, `onCheckedChange(checked: boolean)`, `disabled`, `readOnly`, `required`, `name`, `value` y `aria-invalid`, más `size`.
- El input lleva `role="switch"` y `aria-checked`.
