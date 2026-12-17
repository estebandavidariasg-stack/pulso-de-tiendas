# Base para la hackatón: plan de construcción

> **Para agentes:** usar superpowers:executing-plans en las tareas de la sesión principal y superpowers:dispatching-parallel-agents en las tareas 2 y 3, que son independientes.

**Objetivo:** dejar hoy una base de app web pulida y probada, para que mañana las 2 horas se usen en la idea.

**Arquitectura:** un proyecto Next.js con zonas separadas por carpeta. `src/contracts` define los tipos compartidos; interfaz, lógica y presentación dependen de ahí y nunca entre sí. Los datos viven en el navegador y la IA pasa por una sola ruta del servidor.

**Tecnologías:** Next.js 16.5.2, React 19.3, TypeScript 5.9, Tailwind 4.3, shadcn/ui (base-nova), Recharts 3.8, Zod 4, Vitest 5, Playwright 1.66, @anthropic-ai/sdk 1.22.

**Diseño:** `docs/superpowers/specs/2026-12-16-base-hackaton-design.md`

## Reglas globales

- Textos de la interfaz en español y con tildes. Nombres de código en inglés.
- La demo funciona sin internet y sin clave de IA. Nada se carga de un CDN, tampoco las tipografías.
- Una respuesta simulada siempre se marca como ejemplo en la interfaz.
- Sin logo ni marca de Rappi. Sin usuarios, pagos ni base de datos en la nube.
- Colores solo con las variables del tema (`bg-primary`, `text-muted-foreground`, etc.).
- Antes de usar una función de Next, leer su guía en `node_modules/next/dist/docs/`: esta versión cambió varias.
- Cada agente escribe solo en los archivos de su tarea. `package.json` lo edita únicamente la sesión principal.
- Sin commits hasta que el usuario dé su nombre y correo para git.

## Puntos de revisión

1. Datos dañados o de otra forma en `localStorage`: se vuelve a los de ejemplo sin romper la pantalla (tarea 2).
2. Clave de IA inválida, límite alcanzado o espera larga: respuesta de ejemplo marcada como tal (tarea 2).
3. Mensaje vacío o demasiado largo a la IA: error 400 con texto claro en español (tarea 2).
4. Avanzar más allá de la última diapositiva, o recargar a mitad de la presentación: se queda donde estaba (tarea 3).
5. Textos largos en un celular de 390 px: sin desplazamiento horizontal (tarea 5).

---

### Tarea 1: Terreno común (sesión principal)

**Archivos:** `src/contracts/index.ts`, `vitest.config.ts`, `playwright.config.ts`, `.env.example`, `.gitignore`, `package.json`.

**Produce:** los tipos `Item`, `ItemStatus`, `AskRequest`, `AskResult`, el esquema `askRequestSchema` y los comandos `test`, `e2e`, `pitch:pdf` y `check`.

- [ ] Crear los archivos.
- [ ] `npx tsc --noEmit` termina sin errores.

### Tarea 2: Lógica, datos e IA (agente en paralelo)

**Archivos:** `src/data/store.ts`, `src/data/use-collection.ts`, `src/data/items.ts`, `src/data/ai-examples.ts`, `src/server/ai.ts`, `src/app/api/ai/route.ts`, `src/features/ai/ask.ts`, `src/features/ai/source-badge.tsx`, y pruebas `src/data/store.test.ts`, `src/server/ai.test.ts`, `src/app/api/ai/route.test.ts`.

**Consume:** `src/contracts`.

**Produce:**
- `createStore<T extends { id: string }>(options: { key: string; seed: T[]; schema: z.ZodType<T>; storage?: Storage }): Store<T>`
- `Store<T> = { getSnapshot(): T[]; getServerSnapshot(): T[]; subscribe(fn: () => void): () => void; add(item: T): void; update(id: string, patch: Partial<T>): void; remove(id: string): void; reset(): void }`
- `useCollection<T extends { id: string }>(store: Store<T>): T[]`
- `itemsStore: Store<Item>` con 8 elementos de ejemplo
- `getExample(topic?: string): string`
- `generateAnswer(request: AskRequest, options?: { client?: ClaudeClient; timeoutMs?: number }): Promise<AskResult>`
- `POST /api/ai`: recibe `AskRequest`, responde `AskResult`, o `{ error: string }` con 400
- `askAI(request: AskRequest): Promise<AskResult>` para el navegador
- `<SourceBadge source={AskResult["source"]} />`, con el texto "Respuesta de ejemplo" cuando es simulada

**Pruebas (primero fallan, luego pasan):**
- [ ] Almacén: agrega, actualiza, borra y reinicia; avisa a los suscriptores; `getSnapshot` devuelve la misma referencia si nada cambió.
- [ ] Almacén: con JSON inválido, con elementos que no cumplen el esquema o con un `storage` que lanza error, devuelve los de ejemplo.
- [ ] IA: sin clave → `source: "example"`, `reason: "no_key"`.
- [ ] IA: el cliente lanza error → `reason: "error"`; supera `timeoutMs` → `reason: "timeout"`. Nunca lanza.
- [ ] IA: respuesta correcta → `source: "claude"` con el texto recibido.
- [ ] Ruta: mensaje vacío, de más de 4000 caracteres o cuerpo que no es JSON → 400 con `error` en español.
- [ ] `npm test` pasa completo.

Modelo por defecto `claude-opus-5-5`, cambiable con `ANTHROPIC_MODEL`. Confirmar identificador y parámetros con la skill `claude-api`. Espera máxima: 20 segundos.

### Tarea 3: Presentación (agente en paralelo)

**Archivos:** `src/app/pitch/page.tsx`, `src/features/pitch/slides.ts`, `src/features/pitch/deck.tsx`, `src/features/pitch/navigation.ts`, `src/features/pitch/navigation.test.ts`, `scripts/pitch-pdf.mjs`, `docs/guion-presentacion.md`.

**Produce:**
- `slides: Slide[]`, único archivo que se edita mañana, con seis diapositivas: portada, problema, solución, demo, impacto y siguiente paso
- `nextIndex(current: number, key: string, total: number): number`
- `parseHash(hash: string, total: number): number`
- `npm run pitch:pdf` → `pitch.pdf`, una página 16:9 por diapositiva

**Pruebas:**
- [ ] Flecha derecha, espacio y AvPág avanzan; flecha izquierda y RePág retroceden; Inicio y Fin saltan a los extremos; otra tecla no hace nada.
- [ ] En la última no avanza y en la primera no retrocede.
- [ ] `parseHash("#3", 6)` es `2`; `""`, `"#abc"`, `"#0"` y `"#99"` dan `0`.
- [ ] La diapositiva actual queda en la dirección (`/pitch#3`) y se conserva al recargar.
- [ ] El PDF tiene tantas páginas como diapositivas.

### Tarea 4: Estilo visual y pantallas (sesión principal, skill `impeccable`)

**Archivos:** `src/app/globals.css`, `src/app/layout.tsx`, `src/app/(app)/layout.tsx`, `src/app/(app)/page.tsx`, `src/app/(app)/estilo/page.tsx`, `src/app/not-found.tsx`, `src/app/error.tsx`, `src/components/` (encabezado, cambio de tema, estados), `src/fonts/`.

- [ ] Tipografías guardadas en el proyecto con `next/font/local`.
- [ ] Color de acento definido en un solo lugar, con contraste AA en claro y oscuro.
- [ ] `/estilo` muestra botones, formularios, tarjetas, tabla, gráfica y los estados vacío, de carga y de error.
- [ ] `/` es una pantalla de ejemplo que usa `itemsStore` y `askAI`.
- [ ] Revisión con capturas en 1280 y 390 px, en claro y oscuro.

### Tarea 5: Integración (sesión principal)

**Archivos:** `e2e/demo.spec.ts`, `e2e/pages.spec.ts`.

- [ ] Recorrido: abrir, crear un elemento, recargar y confirmar que sigue ahí, pedir una respuesta de IA y ver la marca de ejemplo.
- [ ] `/`, `/estilo` y `/pitch` sin errores de consola ni desplazamiento horizontal, incluso con un título de 120 caracteres.
- [ ] Ninguna petición sale de `localhost`.
- [ ] `npm run check` pasa completo (tipos, lint, pruebas, compilación y recorrido).

### Tarea 6: Guías de trabajo (sesión principal)

**Archivos:** `PLAYBOOK.md`, `CLAUDE.md`, `README.md`.

- [ ] `PLAYBOOK.md`: plan por minutos, qué recortar si hay atraso, mensajes para cada agente, pasos para recrear la base desde cero, y qué hacer si falla internet, la IA o la publicación.
- [ ] `CLAUDE.md`: reglas globales, zonas y comandos.

### Tarea 7: Simulacro

- [ ] Copiar el proyecto a la carpeta temporal, inventar un reto y construirlo con agentes en paralelo siguiendo solo `PLAYBOOK.md`.
- [ ] Registrar cuánto tardó cada etapa y qué estorbó; corregirlo en la base.
- [ ] Revisión final de código por un agente que no participó.
