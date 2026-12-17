# Simulacro del 16 de diciembre de 2026

Reto inventado: "Ayuden a restaurantes pequeños a desperdiciar menos comida". Se construyó "Platillo del día" en una copia desechable, con tres agentes en paralelo y los mensajes de `PLAYBOOK.md`.

| Etapa | Duración |
|---|---|
| Agente de presentación | 2 min |
| Agente de lógica | 4 min |
| Agente de interfaz | 11 min |
| Total, de definir los tipos a pasar `npm run check` | 13 min |

No incluye elegir la idea, la revisión de una persona, el video ni el ensayo. Tampoco se probó la IA real, porque no había clave.

## Qué se corrigió en la base

- Una ruta con parámetro (`/pedido/[id]`) hacía fallar la compilación por el menú. Ahora está dentro de `Suspense`.
- `formatDate` mostraba un día menos con fechas sin hora.
- Faltaba una forma de usar datos de ejemplo con fechas cercanas a hoy: `browserSeed` y `useToday()`.
- El texto de ejemplo de la IA no podía depender de la pantalla: `fallback` en `askAI`.
- `StatusBadge` dependía de los tipos de ejemplo.
- Los avisos tapaban botones en la parte baja de la pantalla.
- El PDF avisa si quedan textos entre corchetes.

## Qué cambió en la forma de trabajar

- Los tipos nuevos se agregan sin borrar los de ejemplo, que salen en la integración.
- La demo se define con datos exactos antes de lanzar a los agentes. En el simulacro faltó, y el plato recomendado no habría cambiado al agregar un ingrediente.
- Los tres agentes reciben el recorrido completo desde el primer mensaje.
