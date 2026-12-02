# EUI Preact · Fase 2: base Preact — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dejar lista la base de EUI para Preact:
- herramientas de tests y tipos;
- el adaptador de Zag;
- el helper `useRender`;
- todos los componentes que no necesitan una máquina de Zag.

**Architecture:**
- **Dónde va el código:** cada componente es `registry/preact/<tipo>/<Componente>.tsx` y se porta de `registry/react/<tipo>/<Componente>.tsx`, con la misma API, clases, `cva` y `data-slot`.
- **Comportamiento:** lo que en React daba `@base-ui/react` lo dan aquí elementos nativos (componentes sin estado) o Zag (fases 3 a 5).
- **Tests:** viven fuera del registro (`tests/preact/`), para que la CLI nunca los copie.

**Tech Stack:**
- Preact 11.2 y preact-render-to-string 6.8.
- Zag 1.49.0 (`@zag-js/core`, `types`, `utils`, `store`).
- Vitest 5 con jsdom, `@testing-library/preact` 3.2 y axe-core 4.14.
- TypeScript 7, con cva, clsx, tailwind-merge y lucide-preact.

**Spec:** `docs/superpowers/specs/2026-12-02-eui-preact-design.md`.

## Reglas de port (valen para todas las tareas de componentes)

1. **Misma API pública que React:**
   - mismos nombres exportados, props, variantes (`cva`), defaults, clases, `data-slot`, `data-*` y comentarios JSDoc.
   - Hay que copiar los strings de clases sin tocarlos, salvo que se diga otra cosa.
2. **Imports:**
   - `react` → `preact` / `preact/hooks`.
   - `lucide-react` → `lucide-preact` (mismos nombres de icono).
   - Tipos: `ComponentProps<'button'>`, `ComponentChildren` (en lugar de `ReactNode`), `VNode` (en lugar de `ReactElement`), todos `import type` de `preact`.
   - `'use client'` se elimina.
3. **Primitivos de base-ui sin estado → nativos, con el mismo DOM y ARIA que pinta base-ui:**
   - `Button` → `<button type="button">`; si es `disabled`, añade `data-disabled`.
   - `Input` → `<input>`.
   - `Fieldset.Root`/`Legend` → `<fieldset>`/`<legend>`.
   - `Separator` → `<div role="separator" aria-orientation={orientation} data-orientation={orientation}>`.
   - `Progress` y los demás con estado **no** entran en esta fase.
4. **`useRender` y `mergeProps` de base-ui** → `../utils/useRender` (Task 4) y `mergeProps` de `@zag-js/core`.
5. **`className`:** se usa `className` como en React (Preact 11 lo acepta en tipos y DOM; el SSR lo convierte en `class`).
6. **Sin `style` en el HTML del servidor:** está prohibido el atributo `style` en JSX con valores estáticos; se usa una clase. El test SSR (Task 2) lo verifica.
7. **Fidelidad:** cada componente lleva arriba el mismo comentario que su original React, si lo tiene.

## Mapa de ficheros

```
package.json                    devDependencies + scripts test, test:cli, test:preact, typecheck
vitest.config.ts                jsdom, include tests/preact/**/*.test.tsx
tsconfig.json                   jsx react-jsx + jsxImportSource preact, solo registry/preact y tests/preact
tests/preact/setup.ts           limpieza entre tests
tests/preact/helpers.tsx        renderSSR (sin style=), expectNoA11yViolations (axe)
registry/preact/zag/            adaptador: machine.ts, bindable.ts, normalize-props.ts, portal.tsx, refs.ts, stable.ts, track.ts, use-layout-effect.ts, index.ts
registry/preact/utils/useRender.ts
registry/preact/<tipo>/*.tsx    componentes de la fase
tests/preact/zag/*.test.tsx, tests/preact/utils/*.test.tsx, tests/preact/<tipo>/*.test.tsx
bin/eui.mjs                     list: ignora lo compartido al decidir si hay componentes
```

---

### Task 1: Herramientas

**Files:** Modify `package.json`; Create `vitest.config.ts`, `tsconfig.json`, `tests/preact/setup.ts`

- [ ] **Step 1: Dependencias de desarrollo** (no se publican: `files` solo incluye `bin` y `registry`)

```bash
cd /d/projects/eui-components
npm i -D preact@11.2.0 preact-render-to-string@6.8.3 @testing-library/preact@3.2.6 vitest@5.1.2 jsdom@31.0.1 axe-core@4.14.1 typescript@7.0.2 lucide-preact@1.86.0 class-variance-authority@0.7.1 clsx@2.1.1 tailwind-merge@3.7.3 @zag-js/core@1.49.0 @zag-js/types@1.49.0 @zag-js/utils@1.49.0 @zag-js/store@1.49.0 @zag-js/switch@1.49.0
```

`@zag-js/switch` se instala solo para probar el adaptador con una máquina real. Añadir `node_modules/` al `.gitignore` si no está.

- [ ] **Step 2: Scripts en `package.json`**

```json
  "scripts": {
    "test": "npm run test:cli && npm run test:preact",
    "test:cli": "node --test \"bin/**/*.test.mjs\"",
    "test:preact": "vitest run",
    "typecheck": "tsc --noEmit"
  },
```

- [ ] **Step 3: `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  esbuild: { jsx: 'automatic', jsxImportSource: 'preact' },
  test: {
    environment: 'jsdom',
    include: ['tests/preact/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/preact/setup.ts'],
  },
})
```

Si Vitest 5 ya no acepta `esbuild` (usa `oxc`), usar `oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } }`. Comprobarlo con el test del Step 6.

- [ ] **Step 4: `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "jsxImportSource": "preact",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["vitest/globals"]
  },
  "include": ["registry/preact", "tests/preact", "vitest.config.ts"]
}
```

- [ ] **Step 5: `tests/preact/setup.ts`**

```ts
import { cleanup } from '@testing-library/preact'
import { afterEach } from 'vitest'

afterEach(() => cleanup())
```

- [ ] **Step 6: Test de humo** `tests/preact/smoke.test.tsx`

```tsx
import { render, screen } from '@testing-library/preact'
import { expect, test } from 'vitest'

test('preact renderiza en jsdom', () => {
  render(<p>hola</p>)
  expect(screen.getByText('hola').tagName).toBe('P')
})
```

Run: `npm test` → los tests CLI (17) y el de humo pasan. Run: `npm run typecheck` → sin errores.

- [ ] **Step 7: Commit** `chore: herramientas de tests y tipos para EUI Preact`

---

### Task 2: Helpers de test (SSR sin `style=` y axe)

**Files:** Create `tests/preact/helpers.tsx`, `tests/preact/helpers.test.tsx`

- [ ] **Step 1: Test que falla**

```tsx
import { expect, test } from 'vitest'
import { expectNoA11yViolations, renderSSR } from './helpers'

test('renderSSR devuelve el HTML', () => {
  expect(renderSSR(<b className="x">y</b>)).toBe('<b class="x">y</b>')
})

test('renderSSR falla si hay style=', () => {
  expect(() => renderSSR(<b style={{ color: 'red' }}>y</b>)).toThrow(/style=/)
})

test('axe detecta una imagen sin alt', async () => {
  await expect(expectNoA11yViolations(<img src="a.png" />)).rejects.toThrow(/image-alt/)
})

test('axe pasa con HTML correcto', async () => {
  await expectNoA11yViolations(<button type="button">Guardar</button>)
})
```

Run: `npx vitest run tests/preact/helpers.test.tsx` → FAIL (no existe `./helpers`).

- [ ] **Step 2: Implementación**

```tsx
import { render } from '@testing-library/preact'
import axe from 'axe-core'
import type { VNode } from 'preact'
import { renderToString } from 'preact-render-to-string'

/** HTML del servidor; falla si trae atributos style (la CSP estricta los bloquea). */
export function renderSSR(vnode: VNode): string {
  const html = renderToString(vnode)
  if (/\sstyle=/.test(html)) throw new Error(`El SSR contiene style=: ${html}`)
  return html
}

/** Monta en jsdom y pasa axe; falla con los ids de las reglas violadas. */
export async function expectNoA11yViolations(vnode: VNode): Promise<void> {
  const { container } = render(vnode)
  // color-contrast no se puede medir en jsdom
  const result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } })
  if (result.violations.length) {
    throw new Error(`axe: ${result.violations.map((v) => `${v.id} (${v.nodes.length})`).join(', ')}`)
  }
}
```

Run: PASS. **Commit** `test: helpers de SSR sin style y axe`

---

### Task 3: Adaptador de Zag para Preact

Se porta `@zag-js/react@1.49.0` sin inventar lógica.

**Files:** Create `registry/preact/zag/{machine,bindable,normalize-props,portal,refs,stable,track,use-layout-effect}.ts(x)` y `index.ts`; Test `tests/preact/zag/adapter.test.tsx`

- [ ] **Step 1: Obtener el código TypeScript original** (no publicarlo en el repo, solo de referencia):

```bash
SRC="C:/Users/esori/AppData/Local/Temp/claude/46c0393120ceae8e/87855507-afdf-499d-a702-eb7b1f0c7d39/scratchpad/zag-src"
git clone --depth 1 --branch "@zag-js/react@1.49.0" https://github.com/chakra-ui/zag.git "$SRC" \
  || git clone --depth 1 https://github.com/chakra-ui/zag.git "$SRC"
ls "$SRC/packages/frameworks/react/src"
```

Si la etiqueta no existe, usar la rama por defecto y comprobar que `packages/frameworks/react/package.json` dice `1.49.0`. Si no coincide, usar el JS compilado de `npm pack @zag-js/react@1.49.0` (`package/dist/*.mjs`) como fuente y tiparlo.

- [ ] **Step 2: Test que falla** `tests/preact/zag/adapter.test.tsx`, con la máquina real de `@zag-js/switch`:

```tsx
import * as zagSwitch from '@zag-js/switch'
import { fireEvent, render, screen } from '@testing-library/preact'
import { useId, useState } from 'preact/hooks'
import { renderToString } from 'preact-render-to-string'
import { expect, test, vi } from 'vitest'
import { normalizeProps, Portal, useMachine } from '../../../registry/preact/zag'

function Toggle(props: { checked?: boolean; onCheckedChange?: (c: boolean) => void; defaultChecked?: boolean }) {
  const service = useMachine(zagSwitch.machine, { id: useId(), ...props })
  const api = zagSwitch.connect(service, normalizeProps)
  return (
    <label {...api.getRootProps()}>
      <input {...api.getHiddenInputProps()} />
      <span {...api.getControlProps()} />
      <span {...api.getLabelProps()}>Avisos</span>
    </label>
  )
}

test('no controlado: cambia al hacer clic', async () => {
  render(<Toggle />)
  const input = screen.getByRole('switch') as HTMLInputElement
  expect(input.checked).toBe(false)
  fireEvent.click(input)
  await vi.waitFor(() => expect(input.checked).toBe(true))
})

test('controlado: sigue la prop y avisa del cambio', async () => {
  const onChange = vi.fn()
  function Host() {
    const [checked, setChecked] = useState(false)
    return <Toggle checked={checked} onCheckedChange={(d: any) => { onChange(d.checked); setChecked(d.checked) }} />
  }
  render(<Host />)
  const input = screen.getByRole('switch') as HTMLInputElement
  fireEvent.click(input)
  await vi.waitFor(() => expect(onChange).toHaveBeenCalledWith(true))
  await vi.waitFor(() => expect(input.checked).toBe(true))
})

test('desmontar no deja errores ni avisos', () => {
  const error = vi.spyOn(console, 'error')
  const { unmount } = render(<Toggle />)
  unmount()
  expect(error).not.toHaveBeenCalled()
})

test('SSR: renderiza sin tocar window', () => {
  expect(() => renderToString(<Toggle defaultChecked />)).not.toThrow()
})

test('Portal: monta en body en el navegador y nada en SSR', () => {
  render(<div id="host"><Portal><p>flotante</p></Portal></div>)
  expect(document.body.lastElementChild?.textContent).toBe('flotante')
  expect(renderToString(<Portal><p>flotante</p></Portal>)).toBe('')
})
```

Nota: la API del callback de switch en 1.49 es `onCheckedChange(details: { checked })`. Si el nombre difiere, ajustarlo leyendo `node_modules/@zag-js/switch/dist/index.d.ts`.

Run → FAIL (no existe el módulo).

- [ ] **Step 3: Portar** cada fichero de `packages/frameworks/react/src` a `registry/preact/zag/`, con estos cambios y ninguno más:

| React | Preact |
|---|---|
| `import … from 'react'` (hooks) | `import … from 'preact/hooks'` |
| `flushSync(fn)` de `react-dom` | `fn()` (Preact no tiene modo síncrono separado; `preact/compat` hace lo mismo) |
| `useSyncExternalStore` (solo se reexporta en index) | no se exporta |
| `createPortal` de `react-dom` | `createPortal` de `preact` (Preact 11 lo trae en el núcleo) |
| `React.Children.map(children, c => createPortal(c, node))` | `createPortal(<>{children}</>, node)` |
| `ReactNode` / `JSX` de React | `ComponentChildren` / `JSX` de `preact` |
| `'use client'` | se elimina |

**Diferencias de comportamiento respecto a React:**
- **`Portal` en SSR:** devuelve `null`. El original devuelve los hijos en línea, pero el spec exige que los popups no salgan en el HTML del servidor.
- **`normalize-props.ts`:** `createNormalizer` debe traducir a nombres de Preact:
  - `onChange` → `onInput` cuando el elemento es `input` (salvo `type` checkbox/radio), `textarea` o `select`;
  - `onDoubleClick` → `onDblClick`;
  - `defaultValue` y `defaultChecked` se dejan, porque Preact 11 los aplica.

  Implementación:

```ts
import { createNormalizer } from '@zag-js/types'

// Zag genera props con nombres de React; Preact usa los eventos nativos.
const KEY_MAP: Record<string, string> = { onDoubleClick: 'onDblClick' }
const isTextual = (props: Record<string, any>) => props.type !== 'checkbox' && props.type !== 'radio'

export const normalizeProps = createNormalizer((props: Record<string, any>) => {
  const result: Record<string, any> = {}
  for (const key in props) {
    if (key === 'onChange' && isTextual(props)) result.onInput = props[key]
    else result[KEY_MAP[key] ?? key] = props[key]
  }
  return result
})
```

  `createNormalizer` recibe los props sin la etiqueta, así que el criterio es por `type`. Los props de Zag para `<select>` y `<textarea>` no llevan `type`, por eso también pasan a `onInput`, que dispara en ambos.

- **`index.ts`:** exporta `useMachine`, `normalizeProps`, `Portal`, `mergeProps` (reexportado de `@zag-js/core`) y los tipos `PortalProps`.
- **Cabecera de cada fichero:** `// Portado de @zag-js/react@1.49.0 (MIT, Chakra Systems). Cambios: hooks de preact, sin flushSync, Portal de preact.`

Run tests → PASS. Run `npm run typecheck` → sin errores.

- [ ] **Step 4: Commit** `feat(preact): adaptador de Zag para Preact`

---

### Task 4: `useRender` (prop polimórfica `render`)

**Files:** Create `registry/preact/utils/useRender.ts`; Test `tests/preact/utils/useRender.test.tsx`

Reproduce la API que usan los componentes de EUI: `useRender({ defaultTagName, render, props, state })`.
- **Sin `render`:** crea `defaultTagName` con `props`.
- **Con un elemento:** lo clona y combina sus props con `mergeProps(props, render.props)`; las clases se concatenan y los handlers se encadenan.
- **Con una función:** `render(props, state)`.
- **`state`:** cada clave verdadera se pinta como `data-<clave>` (`slot` → `data-slot="x"`, `current: true` → `data-current=""`); las falsas se omiten.

- [ ] **Step 1: Test que falla**

```tsx
import { fireEvent, render, screen } from '@testing-library/preact'
import { expect, test, vi } from 'vitest'
import { useRender } from '../../../registry/preact/utils/useRender'

function Item(p: any) {
  const { render: r, ...rest } = p
  return useRender({ defaultTagName: 'a', render: r, props: { className: 'base', ...rest }, state: { slot: 'item', current: p.current } })
}

test('etiqueta por defecto y data-* desde state', () => {
  render(<Item href="/x" current>Ir</Item>)
  const a = screen.getByText('Ir')
  expect(a.tagName).toBe('A')
  expect(a.getAttribute('data-slot')).toBe('item')
  expect(a.hasAttribute('data-current')).toBe(true)
})

test('render elemento: combina clases y encadena handlers', () => {
  const a = vi.fn(), b = vi.fn()
  render(<Item onClick={a} render={<button type="button" className="extra" onClick={b} />}>Ok</Item>)
  const el = screen.getByText('Ok')
  expect(el.tagName).toBe('BUTTON')
  expect(el.className).toBe('base extra')
  fireEvent.click(el)
  expect(a).toHaveBeenCalled(); expect(b).toHaveBeenCalled()
})

test('render función', () => {
  render(<Item render={(props: any) => <span {...props} />}>Fn</Item>)
  expect(screen.getByText('Fn').tagName).toBe('SPAN')
})
```

- [ ] **Step 2: Implementación**

```ts
import { mergeProps } from '@zag-js/core'
import { cloneElement, h, isValidElement, type JSX, type VNode } from 'preact'

type State = Record<string, string | boolean | undefined>
type RenderProp = VNode<any> | ((props: Record<string, any>, state: State) => VNode<any>)

export type UseRenderOptions = {
  defaultTagName: keyof JSX.IntrinsicElements
  render?: RenderProp
  props?: Record<string, any>
  state?: State
}

/** Estado → atributos data-*: `true` → presente, string → valor, falso → ausente. */
const dataAttributesOf = (state: State = {}) =>
  Object.fromEntries(
    Object.entries(state)
      .filter(([, value]) => value !== false && value != null)
      .map(([key, value]) => [`data-${key}`, value === true ? '' : value]),
  )

/** Pinta `defaultTagName` o el elemento/función de `render`, con las props combinadas (como base-ui). */
export function useRender({ defaultTagName, render, props = {}, state }: UseRenderOptions): VNode<any> {
  const finalProps = { ...dataAttributesOf(state), ...props }
  if (typeof render === 'function') return render(finalProps, state ?? {})
  if (isValidElement(render)) return cloneElement(render, mergeProps(finalProps, render.props as Record<string, any>))
  return h(defaultTagName as string, finalProps)
}
```

Comprobar que `mergeProps` de `@zag-js/core` combina `className` (y no solo `class`). Si no lo hace, concatenar a mano `className` con `cn` de `./cn` antes de clonar y añadir un test para ello.

Run → PASS. **Commit** `feat(preact): useRender para la prop render`

---

### Task 5: Componentes de presentación

**Files:** Create en `registry/preact/` los siguientes ficheros, portados de su par en `registry/react/` según las «Reglas de port»:
- `cards/Card.tsx`, `panels/Panel.tsx`, `tables/Table.tsx`, `separator/Separator.tsx`
- `avatar/Avatar.tsx`, `badges/Badge.tsx`
- `feedback/{Alert,EmptyStateActions,EmptyStateMessage,FormErrorAlert,HighlightMessage,LoadingSpinner,PageEmptyStateMessage}.tsx`

Test: `tests/preact/presentacion.test.tsx`

- [ ] **Step 1: Test** con una tabla de casos. Para cada componente:
  - el SSR no lanza error y no lleva `style=` (`renderSSR`);
  - axe no da violaciones;
  - el `data-slot` coincide con el de React.

```tsx
import { describe, expect, test } from 'vitest'
import { expectNoA11yViolations, renderSSR } from './helpers'
import { Card } from '../../registry/preact/cards/Card'
// …un import por componente, con los mismos nombres que exporta su par de React

// Un caso por componente exportado: el JSX mínimo válido y el data-slot que debe aparecer.
const CASES: Array<[string, () => any, string]> = [
  ['Card', () => <Card>Contenido</Card>, 'card'],
  // Completar con TODOS los exports de los ficheros de esta tarea, leyendo cada .tsx de React
  // para su JSX mínimo y su data-slot. Ningún export queda sin caso.
]

describe.each(CASES)('%s', (_name, make, slot) => {
  test('SSR sin style y con data-slot', () => expect(renderSSR(make())).toContain(`data-slot="${slot}"`))
  test('axe', () => expectNoA11yViolations(make()))
})
```

Para obtener la lista de exports: `grep -h "^export const\|^export function" registry/react/<fichero>`. Un export que no es un componente (por ejemplo `badgeVariants`) no lleva caso. Para comprobar que los datos son los mismos, añadir: `expect(Object.keys(await import(preact))).toEqual(Object.keys(await import(react)))` no es viable, porque React no se instala. En su lugar, comparar con un script la lista `grep` de exports de ambos ficheros (Step 3).

- [ ] **Step 2: Portar** los ficheros. Run tests → PASS. Run `npm run typecheck` → sin errores.

- [ ] **Step 3: Paridad de exports y clases**

```bash
for f in $(cd registry/preact && find cards panels tables separator avatar badges feedback -name "*.tsx"); do
  diff <(grep -oE "^export (const|function|type) \w+" registry/react/$f | sort) <(grep -oE "^export (const|function|type) \w+" registry/preact/$f | sort) || echo "EXPORTS DIFIEREN: $f"
  diff <(grep -oE "'[^']*(px-|gap-|rounded|text-|bg-)[^']*'" registry/react/$f | sort) <(grep -oE "'[^']*(px-|gap-|rounded|text-|bg-)[^']*'" registry/preact/$f | sort) >/dev/null || echo "CLASES DIFIEREN: $f"
done
```

Expected: no imprime nada. Una diferencia de clases solo se acepta si la justifica una regla de port; anotarla en el informe.

- [ ] **Step 4: Commit** `feat(preact): componentes de presentación`

---

### Task 6: Campos sin máquina

**Files:** Create en `registry/preact/inputs/`: `Input`, `Textarea`, `FieldLabel`, `FieldFooter`, `Fieldset`, `TextField`, `TextareaField`, `PasswordField`, `ColorField`, `DateRangePicker` (`.tsx`). Test: `tests/preact/inputs/campos.test.tsx`

- [ ] **Step 1: Test.** Primero los casos SSR, axe y `data-slot` de la Task 5, uno por export. Después, estos de comportamiento:

```tsx
import { fireEvent, render, screen } from '@testing-library/preact'
import { expect, test, vi } from 'vitest'
import { TextField } from '../../../registry/preact/inputs/TextField'
import { PasswordField } from '../../../registry/preact/inputs/PasswordField'

test('TextField: label asociado y onInput', () => {
  const onInput = vi.fn()
  render(<TextField label="Nombre" onInput={onInput} />)
  const input = screen.getByLabelText('Nombre')
  fireEvent.input(input, { target: { value: 'Ana' } })
  expect(onInput).toHaveBeenCalled()
})

test('TextField: error enlazado con aria-describedby y aria-invalid', () => {
  render(<TextField label="Email" error="Obligatorio" />)
  const input = screen.getByLabelText('Email')
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(document.getElementById(input.getAttribute('aria-describedby')!.split(' ')[0])?.textContent).toContain('Obligatorio')
})

test('PasswordField: el botón muestra y oculta la contraseña', () => {
  render(<PasswordField label="Clave" />)
  const input = screen.getByLabelText('Clave') as HTMLInputElement
  expect(input.type).toBe('password')
  fireEvent.click(screen.getByRole('button'))
  expect(input.type).toBe('text')
})
```

Antes de escribirlos, leer los ficheros React. Si las props reales tienen otro nombre (por ejemplo `errorMessage` en lugar de `error`), usar el nombre real; la API es la de React. En los de React, `onChange` de un input de texto pasa a llamarse `onInput` en la documentación de Preact. Los props se reenvían tal cual, así que el consumidor elige.

**Dependencias de PasswordField:**
- `PasswordField` importa `Button`, así que esta tarea va después de la Task 7.
- Si se ejecutan en orden, hacer la Task 7 antes que la 6.

- [ ] **Step 2: Portar.** Tests → PASS, typecheck → OK. Ejecutar el script de paridad (Task 5, Step 3) con `inputs/`.
- [ ] **Step 3: Commit** `feat(preact): campos de formulario sin máquina`

---

### Task 7: Botones, navegación y utilidades

**Files:** Create:
- `registry/preact/buttons/Button.tsx`, `buttons/PanelButton.tsx`
- `navigation/Breadcrumb.tsx`, `navigation/TabNav.tsx`, `navigation/Pagination.tsx`
- `hooks/useIsMobile.ts`, `sidebar/sidebarCookie.ts`

Test: `tests/preact/navegacion.test.tsx`

`IconButton` no entra en esta tarea, porque depende de `Tooltip` (fase 4).

**`Button`:**
- Usa `useRender` de la Task 4 en lugar de `ButtonPrimitive` y `useRender` de base-ui.
- Sin `render`, o con `render` de un `<button>`: pinta `<button type="button">` (el `type` del usuario prevalece), con `data-slot="button"` y `data-disabled` si está deshabilitado.
- `render` de otro elemento (`isLinkRender`): pinta un enlace, igual que `ButtonLink` en React.

- [ ] **Step 1: Test**

```tsx
import { fireEvent, render, screen } from '@testing-library/preact'
import { expect, test, vi } from 'vitest'
import { Button } from '../../registry/preact/buttons/Button'
import { TabNav, TabNavItem } from '../../registry/preact/navigation/TabNav'
import { expectNoA11yViolations, renderSSR } from './helpers'

test('Button: type button, data-slot y clic', () => {
  const onClick = vi.fn()
  render(<Button onClick={onClick}>Guardar</Button>)
  const b = screen.getByRole('button', { name: 'Guardar' })
  expect(b.getAttribute('type')).toBe('button')
  expect(b.getAttribute('data-slot')).toBe('button')
  fireEvent.click(b)
  expect(onClick).toHaveBeenCalled()
})

test('Button: render de enlace es un <a> sin role button', () => {
  render(<Button render={<a href="/x" />} variant="outline">Ir</Button>)
  const a = screen.getByRole('link', { name: 'Ir' })
  expect(a.getAttribute('href')).toBe('/x')
  expect(a.getAttribute('data-slot')).toBe('button')
})

test('Button primary: SSR sin style', () => {
  expect(renderSSR(<Button>Hola</Button>)).toContain('data-slot="button"')
})

test('TabNavItem: aria-current y data-current', async () => {
  render(<TabNav aria-label="Secciones"><TabNavItem href="/a" isCurrent>A</TabNavItem><TabNavItem href="/b">B</TabNavItem></TabNav>)
  const a = screen.getByRole('link', { name: 'A' })
  expect(a.getAttribute('aria-current')).toBe('page')
  expect(a.hasAttribute('data-current')).toBe(true)
  await expectNoA11yViolations(<TabNav aria-label="Secciones"><TabNavItem href="/a">A</TabNavItem></TabNav>)
})
```

Añadir también los casos SSR, axe y `data-slot` (patrón de la Task 5) de `PanelButton`, `Breadcrumb` y `Pagination`, y un test de `useIsMobile`: con `window.matchMedia` simulado, devuelve true o false y se actualiza con el evento `change`.

- [ ] **Step 2: Portar.** Tests → PASS, typecheck → OK, paridad → OK.
- [ ] **Step 3: Commit** `feat(preact): botones, navegación y utilidades`

---

### Task 8: CLI — `list` en Preact

**Files:** Modify `bin/eui.mjs` (`runList`), `bin/eui.e2e.test.mjs`

`list` solo muestra componentes del framework: excluye `utils/cn.ts` y el resto de `shared/`. Para eso, `createRegistry` expone `isShared(libraryPath)`.

- [ ] **Step 1: Test unitario** en `bin/lib/registry.test.mjs`:

```js
test('isShared distingue shared de framework', () => {
  const reg = createRegistry(fakeRegistry(), 'react')
  assert.equal(reg.isShared('utils/cn.ts'), true)
  assert.equal(reg.isShared('buttons/Button.tsx'), false)
})
```

- [ ] **Step 2:** En `createRegistry`, guardar `const sharedPaths = new Set(listFiles(join(registryRoot, 'shared')))` y devolver `isShared: (p) => sharedPaths.has(p)`. En `runList`, filtrar `!registry.isShared(libraryPath)`.
- [ ] **Step 3: E2E:**
  - El test «preact: list…» pasa a comprobar que `list` en Preact muestra `buttons: Button, PanelButton` y **no** `utils`.
  - En React, `list` deja de mostrar `utils: cn`. Es un cambio intencionado solo de `list`: no afecta a los archivos copiados.
- [ ] **Step 4:** `npm test` → PASS. **Commit** `fix(cli): list muestra solo componentes del framework`

---

### Task 9: Cierre de la fase

- [ ] `npm test` (CLI + Preact) y `npm run typecheck` → verdes.
- [ ] **Prueba en un proyecto Preact vacío** (en el scratchpad):

```bash
P="C:/Users/esori/AppData/Local/Temp/claude/46c0393120ceae8e/87855507-afdf-499d-a702-eb7b1f0c7d39/scratchpad/proyecto-preact"
mkdir -p "$P" && cd "$P" && echo '{"name":"p","dependencies":{"preact":"*"}}' > package.json
node /d/projects/eui-components/bin/eui.mjs init --framework preact
node /d/projects/eui-components/bin/eui.mjs add button text-field alert --dry-run 2>/dev/null || true
```

  Como no existe `--dry-run`, ejecutar `add button text-field alert` con todos sus paquetes ya declarados en `package.json`: `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-preact`, `@zag-js/core`, `tw-animate-css`.

  Comprobar:
  - Se copian `buttons/Button.tsx`, `utils/useRender.ts`, `utils/cn.ts`, `inputs/TextField.tsx` y lo que estos importan.
  - En la salida no aparece `react`, `@base-ui` ni `lucide-react`. Verificarlo con `grep -r "from 'react\|@base-ui\|lucide-react" src/`, que no debe dar nada.
- [ ] Revisión de código independiente de la fase (subagente revisor) y arreglo de lo que encuentre.
- [ ] **No hacer push.** Informar al usuario.
