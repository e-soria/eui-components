---
type: component
component: Card
source: panel/src/components/eui/cards/Card.tsx
---

# Card

Superficie con borde que agrupa un bloque de contenido: un formulario, un resumen, un dato con su explicación. Para una lista de filas tocables, [Panel](Panel.md).

Sin hooks: se puede usar desde un componente de servidor.

## Uso
```tsx
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/eui/cards/Card";

<section id="new_server_section" className="new-server-section">
  <Card>
    <CardHeader>
      <CardTitle>Datos del servidor</CardTitle>
      <CardDescription>Llámalo por lo que vas a poner dentro.</CardDescription>
    </CardHeader>
    <ServerForm />
  </Card>
</section>
```

## Piezas
- `Card`: la superficie. Apila sus hijos con `gap-6` y lleva `p-6`; en `className`, lo propio de ese sitio (más padding en escritorio, un ancho). El resto de las props van al `<div>`.
- `CardHeader`: título y descripción, con `gap-2`.
- `CardTitle`: el título, en un heading. `level` (`2`, `3` o `4`, por defecto `2`) elige el nivel según dónde vaya la tarjeta en la página.
- `CardDescription`: el texto bajo el título, en un `<p>`.

La tarjeta es un `<div>`: si el bloque es una sección de la página, el `<section>` con su `id` va por fuera.
