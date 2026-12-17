# Guion para presentar Pulso de tiendas

Las diapositivas están en `/pitch` y su texto se cambia en `src/features/pitch/slides.ts`. Aquí está lo que se dice en voz alta. Cambia cualquier frase que no dirías tú: el jurado es técnico y va a notar si recitas.

El reto pide una presentación sobre **qué herramientas de IA usaste, cómo y por qué**. No es una venta: es contar el proceso y las decisiones, con la demo en la mitad.

Tres reglas:

1. No leas la pantalla. La diapositiva dice una cosa y tú cuentas el resto.
2. Di solo lo que puedas explicar si te piden abrir el código. El enunciado lo advierte: "Si no entendiste lo que construiste, no cuenta".
3. Ensaya dos veces con cronómetro. Si te pasas, quita una frase; no hables más rápido.

## Antes de empezar

- [ ] La app abierta en otra pestaña, sin filtro de día y con el chat vacío. La demo hecha una vez completa en el mismo computador.
- [ ] Mira si el asistente está respondiendo con IA o marcado como "Sin IA", para decirlo tal cual en la demo.
- [ ] `/pitch` en la primera diapositiva y en pantalla completa (F11).
- [ ] La última diapositiva ya tiene los enlaces de verdad, no los textos entre corchetes.
- [ ] Notificaciones apagadas, cargador conectado, zoom del navegador al 100 %.
- [ ] Plan B: `pitch.pdf` a la mano y la app corriendo en el computador (`npm run dev`) por si la publicada no carga.

**Teclas:** flecha derecha, espacio o AvPág para avanzar; flecha izquierda o RePág para volver. Inicio y Fin saltan a la primera y a la última. También puedes hacer clic: a la derecha avanza, en el tercio izquierdo retrocede.

**La demo** se abre en otra pestaña. Al cerrarla con Ctrl+W vuelves a la misma diapositiva.

## Guion de 5 minutos

| Diapositiva | Tiempo | Va en |
|---|---|---|
| 1. Portada | 15 s | 0:15 |
| 2. El reto | 25 s | 0:40 |
| 3. Primero, los datos | 40 s | 1:20 |
| 4. Demo | 60 s | 2:20 |
| 5. Cómo construí con IA | 45 s | 3:05 |
| 6. Cómo funciona el asistente | 40 s | 3:45 |
| 7. Tres decisiones | 45 s | 4:30 |
| 8. Límites y siguiente paso | 20 s | 4:50 |
| 9. Cierre | 10 s | 5:00 |

**1. Portada (15 s)**

> Hola, soy Esteban Arias. Esto es Pulso de tiendas: un tablero con la disponibilidad de tiendas y un asistente que responde preguntas sobre esos mismos datos. Les voy a contar sobre todo cómo lo construí y por qué decidí cada cosa.

**2. El reto (25 s)**

> El reto era construir, en dos horas y media, un tablero y un chatbot sobre la disponibilidad de tiendas. Y traía una regla que me tomé en serio: hay que poder explicar todo lo que uno usa; si no entendiste lo que construiste, no cuenta. Por eso, en cada decisión me pregunté si después la podía explicar aquí.

**3. Primero, los datos (40 s)**

> Lo primero que hice con la IA no fue programar: fue mirar los datos. Y menos mal. El enunciado habla de cambios de estado de las tiendas, pero el archivo trae otra cosa: 201 CSV con una sola métrica, cuántas tiendas están visibles, medida cada diez segundos. Unidos son 67.141 mediciones, del 1 al 11 de febrero de 2026.
>
> Ahí salieron dos cosas. Un ciclo que se repite todos los días: arranca hacia las seis de la mañana, llega al pico entre las dos y las cinco de la tarde y baja hasta la medianoche. Y tres caídas que se salen de ese ciclo. Eso fue lo que decidí mostrar.

Esta es la diapositiva que muestra cómo piensas. No la corras.

**4. Demo (60 s)**

Di qué vas a hacer antes de cada clic y quédate callado un segundo cuando salga el resultado.

1. Clic en "Abrir la demo".

   > Este es el tablero, con todo el periodo. El pico fue de 6.198.472 tiendas visibles, el viernes 6 de febrero a las 16:01. Y en la gráfica están marcadas las tres caídas.

2. Clic en "mar 10 feb".

   > Me voy al martes 10. A las 15:25 se desploma: pasa de 5,7 millones a 1,6 millones de tiendas visibles. Es una caída del 72,1 %, y dura una hora y dieciséis minutos.

3. En el chat, clic en "¿Qué pasó el 10 de febrero?". Espera la respuesta.

   > Le pregunto al asistente qué pasó ese día. Responde con los mismos números del tablero y, debajo, dice qué consultó.

4. Quita el filtro del día y escribe "¿A qué hora hay más tiendas visibles?".

   > Y una pregunta sobre el patrón: ¿a qué hora hay más tiendas visibles? A las cinco de la tarde.

5. Ctrl+W para volver a la presentación.

Ojo con el paso 4: el chat conoce el filtro del tablero. Si sigues en el 10 de febrero, puede responder sobre ese día y no sobre todo el periodo.

Si la respuesta sale marcada "Sin IA", dilo y sigue:

> Esta la respondió el motor de reglas, sin IA; la pantalla lo marca. Los números son los mismos porque usa las mismas consultas.

**5. Cómo construí con IA (45 s)**

> Construí con Claude Code, el asistente de programación de Anthropic, con el modelo Claude Fable 5.2. Tres cosas lo hicieron rendir.
>
> Una: llegué con una base ya probada y un archivo de reglas para la IA, escritos la noche anterior, porque en dos horas y media no hay tiempo de instalar ni de discutir convenciones.
>
> Dos: lo primero fue un contrato, que son los tipos y las firmas de las funciones, acordado antes de repartir el trabajo.
>
> Tres: con ese contrato, cuatro agentes trabajaron a la vez, en el tablero, el panel del chat, la lógica del chat y esta presentación, cada uno en su zona de archivos para no pisarse. La sesión principal integra y revisa, y las pruebas automáticas son la red de seguridad de lo que la IA genera.

Si preguntan por los nombres: las reglas están en `CLAUDE.md`, el plan por minutos en `PLAYBOOK.md` y el contrato en `src/contracts/index.ts`. Las pruebas son Vitest para la lógica y Playwright para el recorrido.

**6. Cómo funciona el asistente (40 s)**

> El asistente usa la API de Claude con herramientas, lo que se llama tool use. El modelo no recibe los datos crudos y no hace cuentas.
>
> Con la pregunta de la demo, "¿qué pasó el 10 de febrero?", pasa esto: Claude elige qué consultar, por ejemplo el resumen y las caídas de ese día. El código ejecuta esas consultas sobre los datos y le devuelve el resultado. Y Claude redacta.
>
> Así los números los calcula el código, son los mismos del tablero porque salen de las mismas funciones, y cuesta menos que mandarle todos los datos. Además el chat conoce el filtro del tablero: si estoy viendo el 10 de febrero y pregunto "¿qué pasó?", responde sobre ese día.

Si vas tarde, quita la última frase.

**7. Tres decisiones (45 s)**

> Tres decisiones más. Sin base de datos: la muestra es fija, así que los datos se procesan una sola vez y quedan en un archivo de 103 KB. La app carga al instante.
>
> Una regla de caída simple, a propósito: hay caída cuando el valor baja a menos del 80 % de la mediana de los diez minutos anteriores. Prefiero algo que se pueda explicar y discutir a un modelo opaco.
>
> Y un respaldo sin IA: si Claude no está disponible, responde un motor de reglas con las mismas consultas, y la pantalla lo marca como "Sin IA". Nunca se queda muda y nunca presenta algo simulado como si fuera de la IA.

**8. Límites y siguiente paso (20 s)**

> Lo que no hace: la muestra es una sola métrica agregada. No trae tiendas, ciudades ni causas, y cuando le preguntan por eso, el asistente lo dice en vez de inventar. Con más tiempo, lo primero serían alertas en vivo con la misma regla. Después, comparar contra el mismo día de la semana anterior y evaluar automáticamente las respuestas del asistente.

**9. Cierre (10 s)**

> Aquí quedan la app y el repositorio. Gracias. Díganme qué parte quieren revisar y abrimos el código.

Deja esta diapositiva puesta durante las preguntas.

¿Quieres todo en una hoja? Está en [guion-5-minutos.md](guion-5-minutos.md).

## Si la demo falla

Dale diez segundos, no más. Nadie espera que todo salga perfecto, pero ver a alguien peleando con la pantalla se hace eterno.

1. **Recarga una vez** y sigue hablando: "Mientras carga, les cuento qué van a ver".
2. **Si la app publicada no abre**, usa la del computador: `http://localhost:3000`. El tablero no necesita internet.
3. **Si tampoco**, cierra la pestaña y cuenta el recorrido sobre la diapositiva 6, paso por paso.

Según lo que pase:

- **La IA no responde o se cayó internet:** el asistente contesta con el motor de reglas y lo marca como "Sin IA". Dilo así, no lo presentes como respuesta de Claude. Es justo la decisión de la diapositiva 7 funcionando.
- **No sirve el proyector:** abre `/pitch` en el celular o comparte `pitch.pdf`.

No pidas disculpas tres veces. Una frase y sigues.

## Datos para tener a mano

Todo sale de los datos del reto. Si te piden una cifra que no está aquí, búscala en el tablero en vez de decirla de memoria.

**La muestra**

- 201 CSV. Cada uno trae una fila: la métrica `synthetic_monitoring_visible_stores`, medida cada 10 segundos durante una hora, con las horas como columnas.
- 67.141 mediciones del 1 al 11 de febrero de 2026, en hora de Colombia.
- Promedio del periodo: 3.208.767 tiendas visibles. Pico: 6.198.472, el viernes 6 de febrero a las 16:01.
- Hora más fuerte: las 17:00, con un promedio de 5.247.763.
- Cada día arranca cerca de cero a las 06:11. No hay medición de 00:06 a 06:11. Los cierres programados son cada noche, entre las 23:00 y las 00:06.

**Las tres caídas**

| Cuándo | Caída | Duración |
|---|---|---|
| Jueves 5 de febrero, 21:09 | −36,1 % | 7 min |
| Domingo 8 de febrero, 18:32 | −46,1 % | 10 min |
| Martes 10 de febrero, 15:25 | −72,1 % (de 5.739.458 a 1.600.223) | 1 h 16 min |

**La regla completa** (está en `scripts/build-data.mjs`)

- El nivel previo es la mediana de las mediciones de los 10 minutos anteriores. Hacen falta al menos 30 mediciones, que son 5 minutos.
- Una medición queda marcada si está por debajo del 80 % de ese nivel.
- Solo cuenta entre las 07:00 y las 22:59, y solo si el nivel previo es de al menos 300.000 tiendas.
- Las mediciones marcadas con menos de 30 minutos entre sí son la misma caída. Hacen falta al menos tres para que cuente.
- La caída termina cuando el valor vuelve al 90 % del nivel previo.
- Es "alta" si cae 40 % o más, y "media" si cae menos.

**Dónde está cada cosa**

- Procesamiento de los datos: `scripts/build-data.mjs`, con `npm run data`.
- Contrato de tipos y firmas: `src/contracts/index.ts`.
- Consultas sobre los datos, las mismas para el tablero y el chat: `src/data/availability.ts`.
- Asistente con la API de Claude: `src/server/chat.ts`.
- Motor de reglas sin IA: `src/data/local-answer.ts`.
- Reglas para la IA y plan: `CLAUDE.md` y `PLAYBOOK.md`.

## Preguntas probables del jurado técnico

Responde en dos o tres frases. Si no sabes, di "eso no lo comprobé" y cuenta cómo lo averiguarías.

**1. ¿Por qué la mediana y no el promedio?**

> Porque el promedio se deja arrastrar. Cuando empieza una caída, los primeros valores bajos entran en la ventana de diez minutos, y con un promedio el nivel de referencia bajaría enseguida, justo cuando lo necesito quieto. La mediana no se mueve hasta que más de la mitad de la ventana está abajo. Además, cuando empieza la caída ese nivel queda fijo, y contra él se mide la recuperación.

**2. ¿Por qué 80 %?**

> Es un umbral elegido mirando estos datos, no un número mágico. Con 80 % salen tres caídas, que son las que vieron marcadas en la gráfica. Para no alarmar por un punto suelto hacen falta al menos tres mediciones por debajo, y la noche queda por fuera porque los cierres programados se repiten todos los días y darían falsas alarmas. No lo calibré contra incidentes confirmados, porque la muestra no los trae. Con datos reales, eso sería lo primero.

**3. ¿Qué pasa si el modelo se equivoca de herramienta?**

> Los números seguirían siendo reales, porque los calcula el código. Lo que puede pasar es que respondan otra pregunta. Por eso cada respuesta muestra qué consultó: si pregunté por el 10 y consultó el 8, se ve. Hoy no tengo una evaluación automática de eso. Es de lo primero que haría con más tiempo: una lista de preguntas con la consulta que se espera para cada una.

**4. ¿Por qué no una base de datos?**

> Porque la muestra es fija: son once días que no cambian. Las 67.141 mediciones, resumidas en intervalos de cinco minutos, caben en un archivo de 103 KB que se genera una vez, con `npm run data`. Así la app carga al instante y se puede publicar sin nada más. Con datos en vivo sí haría falta una base de datos pensada para series de tiempo.

**5. ¿Cómo evitas que invente números?**

> El modelo no recibe los datos crudos y no calcula. Solo ve el resultado de las consultas que ejecuta el código, que son las mismas funciones del tablero, y la respuesta muestra qué consultó. Si le preguntan algo que la muestra no trae, como una tienda, una ciudad o la causa de una caída, lo dice. No es una garantía absoluta, porque el texto final lo escribe el modelo. Por eso cualquier cifra del chat se puede comprobar contra el tablero.

**6. ¿Cuánto hizo la IA y cuánto tú?**

> Casi todo el código lo escribió la IA, y no lo voy a disfrazar. Lo mío fue preparar la base y las reglas la noche anterior, decidir qué se construía y qué se quedaba por fuera, revisar lo que entregaba cada agente y entender cada pieza lo suficiente para explicarla aquí. Si quieren, abrimos cualquier archivo y lo recorremos.

Esta respuesta es la que más confianza da, o quita. Ajústala hasta que cada frase sea cierta para ti, y no digas "revisé" de un archivo que no abriste.

**7. ¿Cómo escalaría a datos reales?**

> Cambia la entrada, no la idea. Hoy un script procesa los archivos una sola vez. Con datos en vivo, ese paso sería un proceso que recibe cada medición y la guarda en una base de datos de series de tiempo. La misma regla se evaluaría al llegar cada dato, y de ahí saldrían las alertas. Las herramientas del asistente consultarían esa base en vez de un archivo. Eso no lo construí: es el plan.

**8. ¿Qué es "synthetic monitoring"?**

> Es monitoreo sintético: en vez de esperar a que un usuario real se encuentre con el problema, un proceso automático hace la misma revisión cada cierto tiempo y anota lo que ve. Por el nombre de la métrica, `synthetic_monitoring_visible_stores`, entiendo que aquí ese proceso cuenta cada diez segundos cuántas tiendas aparecen visibles. Es mi lectura del nombre: el enunciado no lo explica.

**Una más, que solo tú puedes responder: ¿por qué Claude Code y no otra herramienta?** Ten lista tu razón verdadera, en dos frases.
