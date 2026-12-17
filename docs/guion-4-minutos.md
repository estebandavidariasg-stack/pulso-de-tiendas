# Guion de 4 minutos

Va con la presentación de Canva "HACKATON RAPPI V3" (8 diapositivas). Las preguntas probables del jurado y sus respuestas están en [guion-presentacion.md](guion-presentacion.md#preguntas-probables-del-jurado-técnico).

## Antes de empezar

- Pestaña 1: la presentación de Canva en modo presentar.
- Pestaña 2: https://pulso-de-tiendas.vercel.app con "Todo el periodo" y el chat cerrado.
- Escanea una vez el QR de la última diapositiva con tu celular para confirmar que abre la app.
- Si vas a mostrar la voz: Chrome, micrófono permitido y probado una vez antes.

## Diapositiva por diapositiva

| # | Diapositiva | Tiempo | Qué dices |
|---|---|---|---|
| 1 | Pulso de tiendas | 0:00 | "Soy Esteban. Esto es Pulso de tiendas, un tablero y un asistente con IA sobre la disponibilidad de tiendas de Rappi. Les cuento qué construí, qué herramientas usé, cómo y por qué." |
| 2 | Un tablero y un chatbot | 0:15 | "El reto pedía dos cosas. Visualizar el histórico y poder conversar con esos datos. Y una regla que me tomé en serio, entender y explicar cada decisión." |
| 3 | Primero, los datos | 0:30 | "Antes de diseñar, exploré los datos. Eran 201 CSV con una sola métrica, las tiendas visibles en la app cada 10 segundos, del 1 al 11 de febrero. En total, 67.141 mediciones. El enunciado hablaba de cambios por tienda, pero los datos eran una serie agregada. Con un script los uní, limpié y resumí. Encontré un ciclo diario muy claro, con el pico entre las 14 y las 17 h, un máximo de 6.198.472 tiendas y tres caídas. La peor costó 4,4 millones de horas-tienda." |
| 4 | La demo, en un minuto | 1:00 | Cambias a la pestaña de la app (ver el recorrido de abajo). |
| 5 | Cómo construí con IA | 2:00 | "Usé Claude Code en todo el proceso. Empecé con una lluvia de ideas para entender el reto y los datos antes de escribir código. Luego definí los tipos compartidos y repartí el trabajo en agentes en paralelo, datos, interfaz, chat y presentación, cada uno en su zona para no pisarse. Para el diseño usé las skills ui-ux-pro-max e impeccable, para que la interfaz tuviera criterio y no pareciera una plantilla. Y lo hice responsive, con 134 pruebas automáticas que recorren la demo en computador y celular antes de cada despliegue." |
| 6 | El chatbot · No inventa cifras | 2:40 | "Lo más importante del chatbot es que Claude no ve los datos ni hace cuentas. Usa tool use. Tiene siete herramientas, como 'resumen de un día' o 'caídas'. Él decide cuál pedir, mi código la calcula y él redacta. Por eso el chat y el tablero dan siempre el mismo número, y cada respuesta muestra qué consultó. Se le puede preguntar por texto o por voz. Si la IA falla, responde un motor de reglas, marcado 'Sin IA'." |
| 7 | Con qué y por qué | 3:15 | "Con qué lo hice y por qué. Next.js 16 y Vercel, porque la interfaz y la API del chat viven en un solo proyecto, la clave de Claude queda en el servidor y se publica en minutos. La API de Claude con tool use, para que el chat responda con datos reales. Recharts y Motion, para gráficas claras y un movimiento que guía. Tailwind y shadcn/ui, para una interfaz consistente y accesible. ¿Y por qué así? Para medir el costo de cada caída y no solo verla, tener todo en una sola pantalla, también en el celular, y un chat que muestra de dónde sale cada cifra." |
| 8 | ¿Algo más por revisar? | 3:50 | "La app está en línea. Pueden escanear el QR y probarla ahora mismo. El código y las pruebas están en GitHub. ¿Qué quieren revisar?" |

## Recorrido de la demo (1 minuto)

1. **Todo el periodo.** Señalas las cuatro tarjetas y la gráfica "En el tiempo". "Once días con el mismo ritmo, un pico de 6.198.472 tiendas y tres caídas marcadas en gris."
2. **El cuadrante "Caídas".** "Aquí está el valor agregado. No solo cuánto bajó, sino cuánto costó. Mido las horas-tienda perdidas, es decir, las tiendas que dejaron de verse por el tiempo que duró. Están ordenadas de la más cara a la más barata. La del martes 10 pesa casi todo, unas 4,4 millones de horas-tienda, el 93 % del total."
3. **Tocas el 10 en el calendario de la izquierda.** Todo se filtra. "La línea punteada es el mismo martes de la semana anterior, lo esperado. La naranja es lo real, y a las 15:25 se desploma." Si quieres, acercas con + sobre la caída y arrastras de lado.
4. **Tocas el bigote y luego "¿Qué pasó el 10 de febrero?".** Mientras responde dices "Sabe que estoy viendo el 10 de febrero." Cuando llega, señalas "Consultó: Resumen del mar 10 feb" y la insignia "Respuesta de Claude".
5. **Opcional, si sobra tiempo.** Una pregunta por voz con el micrófono, o "¿Cuál fue la caída más cara?".

## Si algo falla

| Falla | Qué haces |
|---|---|
| El chat tarda | A los 25 s responde el motor de reglas, marcado "Sin IA". Lo dices con naturalidad. "Este es el respaldo que les mencioné." |
| No hay internet | Abres la versión local (`npm run dev`) o sigues con las capturas de las diapositivas 4, 6 y 7. |
| La voz no entiende | Escribes la pregunta. La voz es un extra, no el centro. |

## Ideas que debes poder explicar

- **Horas-tienda.** Minuto a minuto se suma cuántas tiendas faltaban frente al nivel previo, y se pasa a horas. Es una estimación: el nivel previo no sube con la tarde, así que tiende a quedarse corta.
- **Mediana y no promedio.** Un par de valores raros no la mueven, así que el nivel previo es estable.
- **Por qué no de noche.** Cada día entre las 23:00 y las 00:06 hay cierres programados. Contarlos daría una falsa alarma diaria.
- **Alta o media.** Una caída es alta si baja 40 % o más, y media si baja menos.
- **Tool use.** A Claude se le describen funciones. Él pide una, el servidor la ejecuta y le devuelve el resultado.
- **Qué hiciste tú y qué la IA.** Tú decidiste el enfoque, las reglas, el diseño y qué entraba. La IA exploró, escribió el código y las pruebas, y tú revisaste cada entrega.

## Si preguntan: ¿y con miles de millones de datos?

- **El navegador nunca recibe datos crudos.** Hoy 67.141 mediciones se resumen una vez en intervalos de 5 minutos. Con miles de millones se hace lo mismo, pero en una base de datos para análisis (por ejemplo ClickHouse o BigQuery), con tablas resumidas por minuto, 5 minutos, hora y día.
- **El detalle se pide según el zoom.** La gráfica ya cambia de 20 a 5 minutos al acercar. Con más datos, cada zoom pediría al servidor solo el tramo visible con la resolución justa. Siempre se pintan unos cientos de puntos, no millones.
- **Las caídas se detectan al llegar los datos**, con la misma regla, en un proceso continuo, y se guardan aparte. El tablero y el chat leen esa tabla de caídas.
- **El chat no cambia.** Sus herramientas consultan los resúmenes, no los datos crudos. Por eso tarda lo mismo con 67 mil o con mil millones de mediciones.
- **La interfaz ya aguanta más caídas.** El cuadrante es una lista ordenada por costo que se desliza por dentro.
