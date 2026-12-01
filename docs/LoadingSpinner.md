---
type: component
component: LoadingSpinner
source: panel/src/components/eui/feedback/LoadingSpinner.tsx
---

# LoadingSpinner

Indicador de carga: un ícono que gira, centrado en el espacio disponible. Es lo único que se muestra mientras cargan los datos de una página, una hoja o una sección; nunca una alerta ni un estado vacío con "Cargando…". Lleva `role="status"` y el nombre "Cargando" (`label`) para los lectores de pantalla.

## Uso
```tsx
import { LoadingSpinner } from "@/components/eui/feedback/LoadingSpinner";

{isLoading ? <LoadingSpinner /> : <SitesView … />}

// Dentro de una hoja, con alto propio en lugar de ocupar el espacio libre
<LoadingSpinner className="py-10" />
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `className` | `string` | `flex-1` | Clases del contenedor. Si se pasa, reemplaza al `flex-1` que lo estira en un contenedor flex. |
| `label` | `string` | `"Cargando"` | Nombre que anuncia el lector de pantalla. |
