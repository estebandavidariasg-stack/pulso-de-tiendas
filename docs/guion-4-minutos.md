# Guion de 4 minutos

Va con la presentación de Canva "Pulso de tiendas · Presentación" (8 diapositivas). Las preguntas probables del jurado y sus respuestas están en [guion-presentacion.md](guion-presentacion.md#preguntas-probables-del-jurado-técnico).

## Antes de empezar

- Pestaña 1: la presentación de Canva en modo presentar.
- Pestaña 2: https://pulso-de-tiendas.vercel.app con "Todo el periodo" y el chat cerrado.
- Si vas a mostrar la voz: Chrome, micrófono permitido y probado una vez antes.

## Diapositiva por diapositiva

| # | Diapositiva | Tiempo | Qué dices |
|---|---|---|---|
| 1 | Pulso de tiendas | 0:00 | "Soy Esteban. Esto es Pulso de tiendas: un tablero y un chatbot sobre la disponibilidad de tiendas de Rappi. Les cuento qué construí, cómo usé la IA y por qué tomé cada decisión." |
| 2 | Un tablero y un chatbot | 0:15 | "El reto pedía dos cosas: visualizar el histórico y poder conversar con esos datos. Y una condición que me tomé en serio: poder explicar todo lo que construí." |
| 3 | Primero, los datos | 0:30 | "Antes de diseñar, exploré los datos. Eran 201 CSV con una sola métrica: tiendas visibles cada 10 segundos. 67.141 mediciones del 1 al 11 de febrero. El enunciado hablaba de cambios online/offline por tienda, pero los datos eran una serie agregada. Encontré un ciclo diario muy claro, un pico de 6.198.472 tiendas y tres caídas." |
| 4 | La demo | 1:00 | Cambias a la pestaña de la app (ver el recorrido de abajo). |
| 5 | Cómo construí con IA | 2:00 | "Usé Claude Code. Primero entendí los datos con scripts. Luego acordé los tipos y las firmas de las funciones, y con eso repartí el trabajo en agentes en paralelo: tablero, chat, lógica y presentación, cada uno en su zona. Las pruebas automáticas fueron mi red de seguridad: 110 de lógica y 14 recorridos en computador y celular." |
| 6 | No inventa cifras | 2:40 | "Lo más importante del chatbot: Claude no ve los datos ni hace cuentas. Tiene herramientas, como 'resumen de un día' o 'caídas'. Él decide cuál pedir, mi código la calcula y él redacta. Por eso el chat y el tablero dan siempre el mismo número, y cada respuesta muestra qué consultó. Si la IA falla, responde un motor de reglas, marcado como 'Sin IA'." |
| 7 | Tres decisiones | 3:20 | "Tres decisiones. Sin base de datos: la muestra es fija, así que proceso los CSV una vez y queda un archivo de 103 KB. Una regla de caída que se explica en una frase: menos del 80 % de la mediana de los 10 minutos anteriores. Y honestidad: lo que la muestra no trae, como ciudades o causas, el asistente lo dice. Lo siguiente sería alertas en vivo con esta misma regla." |
| 8 | ¿Qué quieren revisar? | 3:50 | "La app, el código y las pruebas están abiertos. ¿Qué quieren revisar?" |

## Recorrido de la demo (1 minuto)

1. **Todo el periodo.** Señalas los cuatro indicadores y el cuadrante "En el tiempo": "Once días con el mismo ritmo, un pico de 6.198.472 tiendas y tres caídas marcadas."
2. **Cuadrante "Caídas".** "Aquí está el valor agregado: no solo cuánto bajó, sino cuánto costó. Medí las horas-tienda perdidas: tiendas que dejaron de verse por el tiempo que duró. La línea naranja de abajo lo muestra: la del martes 10 pesa casi todo, unas 4,4 millones de horas-tienda, el 93 % del total."
3. **Tocas el 10 en el calendario de la izquierda.** Todo se filtra: el desplome de las 15:25 en la gráfica, el ritmo de ese día y su barra en "Día a día".
4. **Tocas el botón naranja del bigote y luego "¿Qué pasó el 10 de febrero?".** Mientras responde: "Sabe que estoy viendo el 10 de febrero." Cuando llega, señalas "Consultó: Resumen del mar 10 feb" y la insignia "Respuesta de Claude".
5. **Opcional, si sobra tiempo:** una pregunta por voz con el micrófono, o pasar el cursor por la cinta de "Ritmo del día".

## Si algo falla

| Falla | Qué haces |
|---|---|
| El chat tarda | A los 25 s responde el motor de reglas, marcado "Sin IA". Lo dices con naturalidad: "Este es el respaldo que les mencioné." |
| No hay internet | Abres la versión local (`npm run dev`) o sigues con las capturas de las diapositivas 4, 6 y 7. |
| La voz no entiende | Escribes la pregunta. La voz es un extra, no el centro. |

## Cuatro ideas que debes poder explicar

- **Horas-tienda:** se suma, minuto a minuto, cuántas tiendas faltaban frente al nivel previo, y se pasa a horas. Es una estimación: el nivel previo no sube con la tarde, así que tiende a quedarse corta.
- **Mediana y no promedio:** un par de valores raros no la mueven, así que el nivel previo es estable.
- **Por qué no de noche:** cada día entre las 23:00 y las 00:06 hay cierres programados; contarlos daría una falsa alarma diaria.
- **Tool use:** a Claude se le describen funciones; él pide una, el servidor la ejecuta y le devuelve el resultado.
- **Qué hiciste tú y qué la IA:** tú decidiste el enfoque, las reglas, el estilo y qué entraba; la IA exploró, escribió el código y las pruebas, y tú revisaste cada entrega.

## Si preguntan: ¿y con miles de millones de datos?

- **El navegador nunca recibe datos crudos.** Hoy 67.141 mediciones se resumen una vez en intervalos de 5 minutos (un archivo de 103 KB). Con miles de millones se hace lo mismo, pero en una base pensada para eso (por ejemplo ClickHouse o BigQuery) con tablas resumidas por minuto, 5 minutos, hora y día.
- **El detalle se pide según el zoom.** La gráfica ya cambia de 20 a 5 minutos al acercar; con más datos, cada zoom pediría al servidor solo el tramo visible con la resolución justa. Siempre se pintan unos cientos de puntos, no millones.
- **Las caídas se detectan al llegar los datos**, con la misma regla (80 % de la mediana de 10 minutos), en un proceso continuo, y se guardan aparte. El tablero y el chat leen esa tabla de caídas.
- **El chat no cambia:** sus herramientas consultan los resúmenes, no los datos crudos. Por eso la respuesta tarda lo mismo con 67 mil o con mil millones de mediciones.
- **La interfaz ya aguanta más caídas:** con más de tres, el cuadrante pasa a una lista ordenada por costo que se desliza por dentro.
