---
type: component
component: Panel
source: panel/src/components/eui/panels/Panel.tsx
---

# Panel

Grupo de filas tocables en una tarjeta con divisores, con un título chico en mayúsculas encima (opcional). Es la lista de ajustes de Configuración: cada bloque ("Congregación", "Reuniones", "Zona peligrosa") es un `Panel` y cada fila un [PanelButton](PanelButton.md).

## Uso
```tsx
import { PanelButton } from "@/components/eui/buttons/PanelButton";
import { Panel } from "@/components/eui/panels/Panel";

<Panel id="meetings_section" className="meetings-section" title="Reuniones">
  <PanelButton icon={Activity} tone="teal" title="Comprobaciones" description="Cada 5 minutos" onClick={openChecks} />
  <PanelButton icon={Mic2} tone="amber" title="Reunión Pública" description="Domingo · 10:00" onClick={openWeekend} />
</Panel>

<Panel id="danger_zone_section" className="danger-zone-section" title="Zona peligrosa" variant="destructive">
  <PanelButton icon={AlertTriangle} tone="destructive" title="Restablecer la aplicación" onClick={openReset} />
</Panel>
```

## Props
- `title`: título sobre la tarjeta, en un `<h2>`. Opcional.
- `variant`: `default` o `destructive` (título, borde y divisores en rojo).
- `children`: las filas, una debajo de la otra. Suelen ser `PanelButton`; una fila con otro contenido (ej. un badge a la derecha) se arma con `Button` `ghost` `size="row"` y `className="rounded-none px-3 lg:px-4"`.
- El resto de las props van al `<section>` raíz: el `id` y la clase de la sección.
