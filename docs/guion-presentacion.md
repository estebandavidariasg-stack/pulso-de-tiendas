# Guion para presentar

Las diapositivas están en `/pitch` y su texto se cambia en `src/features/pitch/slides.ts`. Aquí está lo que se dice en voz alta. Reemplaza los [corchetes] y cambia cualquier frase que no dirías tú.

Tres reglas:

1. No leas la pantalla. La diapositiva dice una cosa y tú cuentas el resto.
2. Di solo lo que puedas demostrar. Si un dato no es tuyo, di de dónde salió.
3. Ensaya dos veces con cronómetro. Si te pasas, quita una frase; no hables más rápido.

## Antes de empezar

- [ ] La app abierta y la demo hecha una vez completa, en el mismo computador que vas a usar.
- [ ] `/pitch` en la primera diapositiva y en pantalla completa (F11).
- [ ] Notificaciones apagadas, cargador conectado, zoom del navegador al 100 %.
- [ ] Plan B listo: video de la demo guardado en el computador y `pitch.pdf` en una USB o en el celular.
- [ ] Decidido quién habla y quién maneja el teclado.

**Teclas:** flecha derecha, espacio o AvPág para avanzar; flecha izquierda o RePág para volver. Inicio y Fin saltan a la primera y a la última. También puedes hacer clic: a la derecha avanza, en el tercio izquierdo retrocede.

**La demo** se abre en otra pestaña. Al cerrarla con Ctrl+W vuelves a la misma diapositiva.

## Versión de 3 minutos

| Diapositiva | Tiempo | Va en |
|---|---|---|
| 1. Portada | 10 s | 0:10 |
| 2. Problema | 35 s | 0:45 |
| 3. Solución | 30 s | 1:15 |
| 4. Demo | 60 s | 2:15 |
| 5. Impacto | 25 s | 2:40 |
| 6. Siguiente paso | 20 s | 3:00 |

**1. Portada**

> Hola, somos [nombres]. Hicimos [proyecto], que le sirve a [quién] para [qué].

**2. Problema**

> Piensen en [nombre de la persona]. [Dónde está y qué intenta hacer]. Hoy le toca [lo que hace ahora], y eso le cuesta [tiempo, plata o paciencia]. Lo sabemos porque [hablamos con alguien, lo vivimos, lo dice tal fuente].

Haz una pausa antes de cambiar. Si aquí no se entiende el problema, la demo no va a importar.

**3. Solución**

> Con [proyecto], [persona] hace [una acción] y recibe [un resultado]. Son tres pasos: [uno], [dos] y [tres]. Mejor se los muestro.

**4. Demo**

> Soy [persona] y acabo de [situación]. Entro aquí, [acción]. Y miren: [resultado].

Un solo recorrido, de principio a fin. Di qué vas a hacer antes de hacer clic y quédate callado un segundo cuando salga el resultado. No muestres menús ni configuración.

**5. Impacto**

> Antes, [persona] tardaba [X]. En la prueba que acabamos de hacer fueron [Y].

Si no mediste nada, dilo así:

> Todavía no lo hemos probado con usuarios. Lo que sí vieron es que [tarea] ahora se hace en [número real de pasos].

**6. Siguiente paso**

> Lo primero que haríamos es [una cosa concreta]. Para eso necesitamos [lo que pides]. Gracias. ¿Qué quieren saber?

Deja esta diapositiva puesta durante las preguntas.

¿Dan 5 minutos? Suma lo que está en [guion-5-minutos.md](guion-5-minutos.md).

## Si la demo falla

Dale diez segundos, no más. Nadie espera que todo salga perfecto, pero ver a alguien peleando con la pantalla se hace eterno.

1. **Recarga una vez** y sigue hablando: "Mientras carga, les cuento qué van a ver".
2. **Si no vuelve, pon el video** o muestra la captura: "Hoy no quiso, así que les muestro la grabación de hace un rato". Narra lo mismo que ibas a narrar.
3. **Si tampoco hay video**, cierra la pestaña y cuenta el recorrido sobre la diapositiva de la solución, paso por paso.

Según lo que pase:

- **Se cayó internet:** la app corre en el computador, así que sigue en `http://localhost:3000`. La IA responde con ejemplos guardados.
- **La IA dio una respuesta de ejemplo:** la app lo marca. Dilo: "Esta respuesta es un ejemplo guardado, porque ahora no hay conexión con la IA". No la presentes como real.
- **No sirve el proyector:** abre `/pitch` en el celular y pásalo, o comparte `pitch.pdf`.

No pidas disculpas tres veces. Una frase y sigues.

## Preguntas probables del jurado

Responde en dos o tres frases. Si no sabes, di "eso no lo hemos comprobado" y cuenta cómo lo averiguarías.

**¿Qué funciona de verdad y qué está simulado?**
> Funciona [lo que sí]. Está simulado [lo que no], y lo hicimos así porque [razón].

Ten esta respuesta lista palabra por palabra. Es la que más confianza da, o quita.

**¿Cuánto de esto hicieron hoy?**
> Llegamos con una base genérica: el estilo, los botones y la plantilla de la presentación. Todo lo de [proyecto] lo hicimos hoy.

**¿Cómo saben que el problema existe?**
> [Con quién hablaron o qué fuente vieron]. Son pocas personas todavía; por eso lo primero sería hablar con [cuántas] más.

**¿En qué se diferencia de [algo que ya existe]?**
> [Esa opción] sirve para [lo que hace bien]. Nosotros nos enfocamos en [el momento que no resuelve].

**¿Por qué usaron IA? ¿Y si se equivoca?**
> La usamos para [tarea], porque [razón]. Si se equivoca, [persona] lo puede [revisar, corregir o ignorar] antes de que pase algo.

Si no usaron IA: "No la necesitaba. El problema se resolvía con algo más simple".

**¿Quién pagaría por esto?**
> Creemos que [quién], porque hoy ya gasta en [qué]. Nos falta preguntarle cuánto pagaría.

**¿Qué pasa con los datos de las personas?**
> En esta versión los datos son de ejemplo y se quedan en el navegador. Antes de usar datos reales haría falta [permiso, cuentas, guardado seguro].

Si usaste la IA con conexión, agrega que el texto que se escribe ahí sí sale del computador.

**¿Aguanta muchos usuarios?**
> Así como está, no: es un prototipo. Para crecer habría que [base de datos, cuentas]. Primero queremos saber si le sirve a [primer grupo].

**¿Qué fue lo más difícil?**
> [Una decisión de verdad y qué dejaron por fuera].
