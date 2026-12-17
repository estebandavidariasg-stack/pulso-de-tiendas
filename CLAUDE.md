@AGENTS.md

# Proyecto de hackatón

Son 2 horas y al final se presenta. Manda una demo corta que funcione y se vea impecable. El plan por minutos está en `PLAYBOOK.md`.

## Reglas

- Interfaz en español, con tildes. Código en inglés.
- La demo debe funcionar sin internet y sin clave de IA. No cargues nada de un CDN ni tipografías externas.
- Una respuesta simulada siempre se marca con `SourceBadge`. No muestres datos inventados como si fueran reales.
- Usa los componentes de `src/components/ui` y los colores del tema (`bg-primary`, `text-muted-foreground`, `text-success`...). Nada de colores fijos.
- Reutiliza `EmptyState`, `ErrorState` y `ListSkeleton` de `src/components/states.tsx`.
- Para gráficas usa `chart-1` a `chart-5` en orden, con leyenda y una tabla con los mismos datos.
- Código simple. Nada de funciones que no salgan en la demo.

## Zonas

Cada agente escribe solo en la suya. Si necesitas un cambio en otra, dilo en tu informe.

| Zona | Contenido |
|---|---|
| `src/contracts/` | Tipos compartidos. Se acuerdan primero y no se cambian sin avisar. |
| `src/app/(app)/`, `src/features/` (menos `pitch`) | Interfaz. |
| `src/data/`, `src/server/`, `src/app/api/` | Datos, lógica e IA. |
| `src/app/pitch/`, `src/features/pitch/`, `docs/guion-*.md`, `pitch.pdf` | Presentación. |
| `src/components/`, `src/lib/`, `src/config/`, `src/app/*.tsx`, `globals.css`, `package.json`, `e2e/` | Solo la sesión principal. |

## Comandos

- `npm run dev`: desarrollo. Usa un solo servidor, compartido por todos los agentes.
- `npm test`, `npm run typecheck`, `npm run lint`: revisiones rápidas, las puede correr cualquier agente.
- `npm run e2e`: compila y recorre la demo en computador y celular. Solo la sesión principal.
- `npm run check`: todo lo anterior junto.
- `npm run shots -- inicio estilo`: capturas en `capturas/`, en computador y celular, claro y oscuro. Avisa de errores y desbordes. Necesita la app corriendo. Úsalo en vez del MCP de Playwright, que deja archivos en la raíz.
- `npm run pitch:pdf`: exporta la presentación. Necesita la app corriendo.

## Next.js 16 en este proyecto

Lee las guías de `node_modules/next/dist/docs/` solo si vas a crear páginas o rutas. Para lógica y datos no hace falta.

`cacheComponents` está activo. `npm run dev` puede funcionar y aun así fallar la compilación:

- `params`, `searchParams`, `cookies()`, `headers()` y `fetch` sin caché van en un componente dentro de `<Suspense>`.
- `new Date()`, `Date.now()` y `Math.random()` no se usan al pintar. Para el día de hoy usa `useToday()` de `src/lib/use-today.ts`.

## Errores que ya encontramos

- **Fechas relativas en los datos de ejemplo:** el servidor y el navegador deben pintar lo mismo. Calcula `seed` desde `SEED_TODAY` y `browserSeed` desde `today()`, y en la pantalla usa `useToday()`.
- **Un dato se busca por `id`:** si el formulario crea un `id` nuevo, lo que dependa del anterior no cambia. Decide si la acción crea o actualiza.
- **Una respuesta de ejemplo de la IA que depende de la pantalla** se arma con `askAI({ prompt, fallback })`, no con un texto fijo.
- **Lo guardado en el navegador tapa los datos de ejemplo:** sube la versión de la clave (`:v1` a `:v2`) o borra los datos del sitio.
- En Git Bash, un argumento como `/estilo` se convierte en una ruta de Windows. Antepón `MSYS_NO_PATHCONV=1`.
- La ruta del proyecto tiene un espacio: ponla siempre entre comillas.
- Si los tipos fallan por `LayoutProps` o por archivos de `.next/types`, usa `npm run typecheck` en vez de `tsc`: los vuelve a generar.
