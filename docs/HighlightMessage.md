---
type: component
component: HighlightMessage
source: panel/src/components/eui/feedback/HighlightMessage.tsx
---

# HighlightMessage

Dato destacado de una pantalla, en ámbar: el acceso a la app de una persona, la lección de una parte. No es una alerta, así que no lleva rol para lectores de pantalla: se lee en su lugar.

## Uso
```tsx
import { KeyRound } from "lucide-react";

import { HighlightMessage } from "@/components/eui/feedback/HighlightMessage";

<HighlightMessage icon={KeyRound} titleHead="Acceso" title="Administrador" description="Puede editar todos los sitios." />
```

## Props
- `title`: el dato destacado.
- `titleHead`: antetítulo chico en mayúsculas.
- `description`: detalle, siempre texto en un `<p>`.
- `icon`: ícono en una ficha a la izquierda, opcional.
- `className`: ajustes de layout local.

Para errores, éxitos o avisos se usa [Alert](Alert.md).
