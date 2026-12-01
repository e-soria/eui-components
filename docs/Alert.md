---
type: component
component: Alert
source: panel/src/components/eui/feedback/Alert.tsx
---

# Alert

Alerta en línea que comunica un error, un éxito o un aviso sobre lo que está pasando. El rol para lectores de pantalla sale de la variante: `error` interrumpe (`alert`), `success` se anuncia sin interrumpir (`status`) y el resto se lee en su lugar; no se agrega a mano.

## Uso
```tsx
import { Alert } from "@/components/eui/feedback/Alert";

<Alert variant="error" title="No se pudo guardar el sitio" />
<Alert variant="warning" title="Faltan datos" description="Completa el teléfono para poder llamarlo." />
```

## Props
- `variant`: `info` (default), `success`, `warning` o `error`. Define color, ícono y rol.
- `title`: obligatorio, en negrita junto al ícono en ficha.
- `description`: opcional, siempre texto, va en un `<p>` debajo del título. Nada de listas, enlaces ni negritas adentro; un atajo va debajo de la alerta.
- `icon`: reemplaza el ícono de la variante.
- `className`: ajustes de layout local.

Para un dato destacado que no es un aviso se usa [HighlightMessage](HighlightMessage.md); para una lista sin contenido, [EmptyStateMessage](EmptyStateMessage.md).
