# Base para la hackatón: diseño corto

Fecha: 2026-12-16. Evento: 2026-12-17. Estado: pendiente de aprobación.

## Intención

Mañana hay 2 horas para crear y al final se presenta lo hecho. El reto no se conoce. Hoy dejamos resuelto todo lo que no depende del reto, para que las 2 horas se usen en la idea.

## Objetivos

- Abrir el proyecto mañana y empezar por la idea, sin instalar ni configurar nada.
- Que el resultado se vea pulido y profesional.
- Que varios agentes trabajen a la vez sin pisarse los archivos.
- Que la demo funcione aunque falle el internet del evento.

## Lo que no haremos

- Adivinar el reto ni construir funciones de un tema concreto.
- Usuarios, contraseñas, pagos o base de datos en la nube, salvo que el reto los pida.
- Usar el logo o la marca de Rappi.

**Sería un fracaso:** pasar la primera media hora arreglando la base, o llegar con tantas piezas que cueste más entenderlas que usarlas.

## Enfoques considerados

| Enfoque | A favor | En contra |
|---|---|---|
| A. Solo plan y cuentas | Cumple cualquier regla | Mañana se gasta tiempo montando el proyecto |
| **B. Base genérica (elegido)** | Se empieza por la idea, con el estilo ya definido | Puede que no permitan llevar código |
| C. Adivinar el reto | Gran ventaja si se acierta | Se pierde si no, y es lo más expuesto a las reglas |

El usuario eligió B el 2026-12-16 para llegar lo más preparado posible.

## Decisiones técnicas (propuestas por Claude)

- **App:** Next.js 16 con TypeScript y Tailwind 4. Interfaz y servidor viven en un solo proyecto. Las versiones exactas las fija el instalador oficial y quedan congeladas en `package-lock.json`.
- **Componentes:** shadcn/ui, iconos de lucide y gráficas con Recharts.
- **Datos:** archivos locales de ejemplo, con los cambios guardados en el navegador. Sin base de datos.
- **IA:** una sola ruta del servidor. Con clave usa Claude; sin clave o sin internet responde con ejemplos guardados, y la interfaz lo indica para no presentar como real una respuesta simulada.
- **Presentación:** diapositivas dentro de la misma app, en `/pitch`, con el mismo estilo y exportables a PDF.
- **Pruebas:** Vitest para la lógica y Playwright para el recorrido de la demo, en tamaño computador y celular.

## Partes y dueños

Cada agente escribe solo en su zona. `contracts` se acuerda primero y no se cambia sin avisar.

| Zona | Contenido | Dueño mañana |
|---|---|---|
| `src/contracts/` | Tipos de datos compartidos | Se define en conjunto, minuto 15 a 25 |
| `src/app/` y `src/features/` | Pantallas de la idea | Agente de interfaz |
| `src/server/` y `src/data/` | Lógica, datos de ejemplo e IA | Agente de lógica |
| `src/app/pitch/` | Diapositivas | Agente de presentación |
| `src/components/ui/` | Componentes base | Nadie: ya vienen listos |
| `e2e/` | Recorrido de la demo | Integración, minuto 75 a 95 |

## Estilo visual

Base sobria con un color de acento que se cambia en un solo lugar. Incluye modo claro y oscuro, tipografía, espaciado, botones, formularios, tarjetas, tablas, gráficas, y estados vacío, de carga y de error. Una página `/estilo` muestra todo junto para revisarlo de un vistazo.

## Documentos de apoyo

- `PLAYBOOK.md`: plan por minutos, qué recortar si hay atraso y los mensajes listos para lanzar cada agente.
- `CLAUDE.md`: reglas del proyecto para que todos los agentes trabajen igual.
- Guion de presentación: problema, solución, demo, impacto y siguiente paso.

## Publicación

GitHub y Vercel, con sesión iniciada hoy por el usuario. Si algo falla mañana, la demo corre en el computador y queda el video de respaldo.

## Cómo sabremos que está listo

1. La app compila, y pasan las pruebas de lógica y el recorrido en ambos tamaños.
2. Funciona sin internet y sin clave de IA.
3. `/pitch` se ve bien y se exporta a PDF.
4. Un simulacro con un reto inventado, en una copia desechable, confirma que los agentes trabajan en paralelo sin choques.

## Riesgos

- **No permiten código previo:** `PLAYBOOK.md` incluye los pasos para recrear la base desde cero.
- **No permiten IA:** el plan por minutos y el guion siguen sirviendo, pero habría que reducir el alcance.
- **Internet malo:** dependencias ya instaladas y demo local.

## Pendiente del usuario

- Preguntar a los organizadores si permiten código base e IA, y cuánto dura la presentación.
- Iniciar sesión en GitHub y Vercel.
- Opcional: una clave de API de Claude para respuestas reales.
