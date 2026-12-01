---
type: component
component: AppDialogFooter
source: panel/src/components/eui/overlays/AppDialogFooter.tsx
---

# AppDialogFooter

Pie de [AppDialog](AppDialog.md): reparte uno o dos botones en partes iguales. En mobile van uno debajo del otro con la acción principal arriba (`flex-col-reverse`); desde `sm`, lado a lado con la acción principal a la derecha. La acción principal va siempre al final.

## Uso
```tsx
import { AppDialogFooter } from "@/components/eui/overlays/AppDialogFooter";

<AppDialogFooter>
  <Button variant="outline" size="lg" className="h-auto min-h-12 font-semibold whitespace-normal">Cancelar</Button>
  <Button size="lg" className="h-auto min-h-12 font-semibold whitespace-normal">Guardar</Button>
</AppDialogFooter>
```

`h-auto min-h-12 whitespace-normal` deja que un texto largo ocupe dos líneas en lugar de cortarse.

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `children` | `ReactNode` | — | Uno o dos botones, con la acción principal al final. |
