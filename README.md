# Pulso de tiendas

Prueba técnica RappiMakers 2026 (AI-Powered Dashboard). Una app web con dos partes:

1. **Tablero** de la disponibilidad histórica de tiendas en una sola pantalla: filtro por día, indicadores, la serie en el tiempo, por hora y por día (tabla), y las caídas detectadas.
2. **Asistente**, detrás del botón naranja del bigote, que responde preguntas sobre esos mismos datos, escritas o por voz, con IA (Claude) y consultas calculadas por código.

![Tablero con la caída del 10 de febrero filtrada y el asistente](docs/img/caida-10-feb.png)

| | |
|---|---|
| App | https://pulso-de-tiendas.vercel.app |
| Guion | [docs/guion-4-minutos.md](docs/guion-4-minutos.md) |
| Autor | Esteban Arias |

## Los datos

El reto entrega un zip con 201 CSV. Cada archivo trae una sola fila: la métrica `synthetic_monitoring_visible_stores` (tiendas visibles), medida cada 10 segundos durante una hora, con las horas como columnas. Unidos y sin repetidos son **67.141 mediciones del 1 al 11 de febrero de 2026** (hora de Colombia).

`npm run data` ([scripts/build-data.mjs](scripts/build-data.mjs)) los procesa una sola vez y escribe `src/data/generated/availability.json` (103 KB):

- la serie en intervalos de 5 minutos (promedio, mínimo y máximo),
- el resumen por día, por hora y por día y hora,
- las caídas detectadas y los huecos sin medición.

La muestra es fija, así que no hace falta base de datos: la app carga al instante y se despliega sin nada más. Los CSV originales no están en el repositorio; para regenerar el archivo, descomprime el zip del reto en `datos-originales/extraido/` y ejecuta `npm run data`.

### Qué muestran

- Un ciclo diario claro: arranca cerca de cero a las 06:11, llega al pico entre las 14:00 y las 17:00 y baja hasta la medianoche. De 00:06 a 06:11 no hay medición.
- Pico del periodo: **6.198.472 tiendas** el viernes 6 de febrero a las 16:01.
- **3 caídas**: jueves 5 a las 21:09 (−36,1 %), domingo 8 a las 18:32 (−46,1 %) y martes 10 a las 15:25 (−72,1 %, 1 h 16 min).

### Cómo se detecta una caída

Una regla simple, que se puede explicar y revisar:

- Hay caída cuando el valor baja a **menos del 80 % de la mediana de los 10 minutos anteriores**.
- Solo entre las 07:00 y las 22:59: cada noche hay cierres programados que se repiten y darían falsas alarmas.
- Termina cuando el valor vuelve al 90 % del nivel previo.

## Cómo responde el asistente

```
pregunta + filtro del tablero
        │
        ▼
POST /api/chat ──► Claude elige una consulta ──► el código la ejecuta sobre los datos
                          ▲                                  │
                          └──────────── resultado ───────────┘
        │
        ▼
respuesta en español + "Consultó: …" (las consultas que se hicieron)
```

- El modelo **no recibe los datos crudos ni hace cuentas**. Recibe herramientas (resumen de un día, valor en un momento, caídas, comparar días…) definidas en [src/server/chat-tools.ts](src/server/chat-tools.ts). El código las ejecuta ([src/data/queries.ts](src/data/queries.ts)) y Claude redacta con el resultado.
- Los números del chat coinciden con los del tablero porque salen de las mismas funciones.
- Si no hay clave, Claude falla, tarda demasiado o se pasa el límite de uso, responde un **motor de reglas sin IA** ([src/data/local-answer.ts](src/data/local-answer.ts)) con las mismas consultas. La respuesta se marca en pantalla como "Sin IA".
- El asistente conoce el filtro del tablero: si estás viendo el 10 de febrero y preguntas "¿qué pasó?", responde sobre ese día.
- La muestra es una sola métrica agregada. No trae tiendas, ciudades ni causas, y el asistente lo dice en vez de inventar.

## Cómo usé la IA para construirlo

- **Claude Code** (modelo Claude Fable 5.2) como sesión principal: leyó el enunciado, exploró los CSV, propuso el diseño y escribió el procesamiento de datos y los tipos compartidos.
- **Cuatro agentes en paralelo** (tablero, panel de chat, lógica del chat y presentación), cada uno con su zona de archivos y un contrato de tipos y firmas acordado antes en [src/contracts/index.ts](src/contracts/index.ts).
- **Reglas para la IA** en [CLAUDE.md](CLAUDE.md) y un plan por minutos en [PLAYBOOK.md](PLAYBOOK.md), preparados la noche anterior junto con la base (Next.js 16, Tailwind, shadcn/ui, Recharts, Vitest y Playwright).
- **Pruebas automáticas** de la lógica (110) y del recorrido de la demo en computador y celular (14), como red de seguridad de lo que genera la IA.
- **Diseño:** las skills `impeccable` y `ui-ux-pro-max` para simplificar el tablero, y la presentación hecha en Canva a partir de una plantilla, editada con el conector de Canva y con capturas reales de la app.

## Correrlo

```bash
npm install
npm run dev        # http://localhost:3000
```

Funciona sin clave de IA: el asistente responde con el motor de reglas. Para respuestas de Claude, copia `.env.example` como `.env.local` y pon tu clave.

| Comando | Qué hace |
|---|---|
| `npm run data` | Vuelve a procesar los CSV |
| `npm test` | Pruebas de la lógica |
| `npm run e2e` | Compila y recorre la demo en computador y celular |
| `npm run check` | Tipos, estilo, pruebas y recorrido |

## Dónde está cada cosa

| Carpeta | Contenido |
|---|---|
| `scripts/build-data.mjs` | De los CSV al archivo de datos |
| `src/contracts/` | Tipos compartidos |
| `src/data/` | Datos, consultas y motor de reglas |
| `src/server/`, `src/app/api/chat/` | Llamada a Claude con herramientas |
| `src/features/dashboard/` | Tablero |
| `src/features/chat/` | Panel del asistente |
| `src/features/pitch/`, `docs/` | Presentación y guion |
