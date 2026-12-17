# Plan para las 2 horas

La meta es **una sola función, terminada e impecable**, y una presentación que se entienda a la primera.

## Antes de empezar

- [ ] Cargador, adaptador para el proyector e internet del celular como respaldo.
- [ ] Abrir Claude Code en esta carpeta y escribir: `Lee PLAYBOOK.md y CLAUDE.md. Hoy es la hackatón.`
- [ ] `npm run dev` y abrir http://localhost:3000.
- [ ] Confirmar con los organizadores si permiten código base e IA. Si no permiten código, ver [Empezar desde cero](#empezar-desde-cero).

## Plan por minutos

| Minuto | Tú | Claude | Termina cuando |
|---|---|---|---|
| 0–15 | Pegas el reto completo y eliges la idea | Propone 3 ideas, las critica y recomienda una | Hay una frase: "Ayudamos a ___ a ___" |
| 15–25 | Apruebas el recorrido de la demo | Define tipos, nombre, color y los datos exactos de la demo | Pasa la [prueba del recorrido](#antes-de-lanzar-los-agentes) y `npm run typecheck` |
| 25–75 | Revisas pantallas y decides dudas | Tres agentes en paralelo: interfaz, lógica y presentación | El recorrido completo funciona en el navegador |
| 75–95 | Haces la demo tú, sin ayuda | Integra, corrige y corre `npm run check` | Todo en verde |
| 95–110 | Grabas el video de respaldo | Pule textos y detalles, y exporta el PDF | Existen el video y `pitch.pdf` |
| 110–120 | Ensayas en voz alta, con reloj | Hace de jurado y pregunta | Terminas dentro del tiempo |

**Desde el minuto 95 no se agrega nada nuevo.**

En el simulacro, con un reto inventado, los agentes tardaron 2 minutos (presentación), 4 (lógica) y 11 (interfaz). De los tipos a la app integrada y probada pasaron 13. El tiempo que sobre va a pulir y ensayar, no a agregar funciones.

## Antes de lanzar los agentes

En el minuto 15 a 25. Ahorra más tiempo que cualquier otro paso.

1. **Agrega los tipos nuevos sin borrar los de ejemplo.** `Item` se elimina en la integración; antes, rompe la compilación de todos.
2. **Escribe la demo con datos exactos:** qué se ve al abrir, qué se escribe o se toca y qué cambia. "Aparece A; agrego X; ahora aparece B".
3. **Recorre cada paso contra los tipos:** qué función lo hace, con qué dato y si crea o actualiza. Si un paso no se puede responder, los tipos están mal.
4. Pon las firmas de las funciones compartidas en un comentario de `src/contracts/index.ts`.
5. Guarda una versión con `git commit`.

## Al integrar

En el minuto 75 a 95, la sesión principal:

1. Confirma que `src/app/(app)/page.tsx` ya no usa el ejemplo y borra `src/features/items/`, `src/data/items.ts`, `src/data/items.test.ts` e `Item` de los contratos.
2. Quita "Estilo" del menú en `src/config/site.ts`.
3. Reescribe `e2e/demo.spec.ts` con la demo real y agrega las pantallas nuevas a `e2e/pages.spec.ts`.
4. Corre `npm run check`.
5. Toma una captura de la app, guárdala como `public/demo.png` y actívala en `slides.ts`.

## Cómo elegir la idea

Gana la que cumpla las tres:

1. **Se entiende en una frase** y resuelve algo que el jurado reconoce.
2. **Se puede mostrar en menos de un minuto**, de principio a fin.
3. **Cabe en una sola pantalla principal.**

Si hay empate, la que puedas contar con una persona real como ejemplo.

## Si vamos tarde

Se recorta en este orden:

1. Pantallas secundarias. Queda solo la del recorrido.
2. Tema oscuro y celular, si se presenta en computador.
3. Gráficas. Una tabla clara funciona.
4. IA real. Queda la respuesta de ejemplo, marcada como tal.

No se recorta: el recorrido principal, los datos de ejemplo creíbles, el video de respaldo ni el ensayo.

| Si en el minuto… | no está… | entonces… |
|---|---|---|
| 20 | la idea elegida | Se toma la recomendada por Claude |
| 60 | la pantalla principal funcionando | Se recortan los puntos 1 a 3 |
| 95 | `npm run check` en verde | Se arregla solo lo que aparece en la demo |

## Mensajes listos

Claude completa los corchetes en el minuto 25 y lanza los tres agentes a la vez.

### Agente de interfaz

> Lee `CLAUDE.md` y `src/contracts/index.ts`. Construye [pantalla] en `src/app/(app)/` y `src/features/[nombre]/`. Recorrido exacto que se mostrará: [pasos con datos]. Los datos vienen de [almacén] y la IA de `askAI`, con las firmas de los contratos: no las cambies. Si aún no existen, escribe contra las firmas. Toma `src/features/items/` como modelo, pero no lo borres. Incluye los estados vacío, de carga y de error. Usa las reglas de calidad de la skill `impeccable` y su detector, pero salta la entrevista, `PRODUCT.md` y el revisor aparte. Hay un servidor en http://localhost:3000: no inicies otro ni ejecutes `npm run build`. Revisa con `npm run shots`. Escribe solo en tu zona. Al final, informa qué quedó funcionando, qué no y qué dudas tienes.

### Agente de lógica

> Lee `CLAUDE.md` y `src/contracts/index.ts`. Implementa [reglas o cálculos] en `src/data/` y `src/server/`, con las firmas de los contratos: no las cambies. Empieza por crear los archivos con las firmas y datos básicos, porque la interfaz ya los está usando; luego escribe las pruebas y después la lógica. Crea [cantidad] datos de ejemplo creíbles sobre [tema], en un almacén nuevo. Recorrido exacto de la demo: [pasos con datos]. Agrega una prueba que lo fije. Reescribe `src/data/ai-examples.ts` para el tema nuevo, sin nombrar datos que puedan no coincidir con la pantalla. No borres `src/data/items.ts`. No ejecutes `npm run build`. Escribe solo en tu zona. Al final, informa el resultado real de las pruebas y qué dudas tienes.

### Agente de presentación

> Lee `CLAUDE.md`, `src/contracts/index.ts`, `src/features/pitch/slides.ts` y `docs/guion-presentacion.md`. Escribe las diapositivas y el guion de [idea], para [minutos] minutos. Problema: [frase]. A quién le pasa: [persona]. Recorrido exacto de la demo: [pasos con datos]. Equipo: [nombres]. Contacto: [enlace o correo]. No inventes cifras ni clientes: si falta un dato, dilo en el informe. Una idea por diapositiva, frases cortas. Escribe solo en tu zona. Al final, informa la duración estimada y qué datos debo confirmar.

## Qué cambiar primero

| Qué | Dónde |
|---|---|
| Nombre, descripción y menú (quitar "Estilo") | `src/config/site.ts` |
| Color | `--brand-h` y `--brand-c` en `src/app/globals.css` |
| Tipos de datos | `src/contracts/index.ts` |
| Datos de ejemplo | Un almacén nuevo en `src/data/`, con `items.ts` como modelo |
| Respuestas de ejemplo de la IA | `src/data/ai-examples.ts` |
| Diapositivas | `src/features/pitch/slides.ts` |
| Recorrido de prueba | `e2e/demo.spec.ts` |

## Para presentar

1. Cerrar `npm run dev` y ejecutar `npm run build && npm start`. Es más rápido y estable que `npm run dev`.
2. Abrir http://localhost:3000/pitch y, en otra pestaña, la app con los datos listos.
3. Cerrar notificaciones y subir el zoom del navegador hasta que se lea desde el fondo.
4. Borrar los datos del sitio para volver a los de ejemplo, y no tocar la demo hasta presentar.
5. Tener abiertos el video y `pitch.pdf`.

## Si algo falla

| Falla | Qué hacer |
|---|---|
| Internet | Nada: la app corre en tu computador. La IA responde con ejemplos, marcados |
| La IA tarda o falla | A los 20 segundos aparece el ejemplo. Explícalo con naturalidad |
| La app se cae en la demo | Video de respaldo y seguir hablando |
| Datos raros en pantalla | Borrar los datos del sitio en el navegador y recargar: vuelven los de ejemplo |
| El proyector no conecta | `pitch.pdf` en otro computador |
| Un agente se atasca | Detenerlo a los 10 minutos y que la sesión principal haga una versión más simple |

## Si se publica en internet

- `vercel` crea una versión de prueba y `vercel --prod` la pública.
- **No pongas la clave de IA en Vercel.** `/api/ai` no pide contraseña: cualquiera con el enlace podría gastar tu saldo. La versión publicada responde con ejemplos marcados, y la IA real se muestra desde tu computador.

## Empezar desde cero

Solo si no permiten llevar código. Estas versiones ya se probaron juntas:

```bash
npx create-next-app@16.5.2 app --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes
cd app
npm install zod lucide-react recharts @anthropic-ai/sdk
npm install -D @types/node@^24 vitest @playwright/test
npx shadcn@4.24.1 init -d -y
npx shadcn@4.24.1 add -y button card input label textarea select table badge tabs dialog skeleton sonner chart separator switch tooltip progress alert empty spinner
```

- Lanza la instalación en el minuto 0, mientras se elige la idea. La primera vez tardó 8 minutos.
- El nombre de la carpeta va en minúsculas y sin espacios, o el instalador lo rechaza.
- `@types/node@^24` evita un conflicto con Vitest.
- Pide a Claude que siga `docs/superpowers/plans/2026-12-16-base-hackaton.md` recortado a lo que use la demo.
