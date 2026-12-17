# Guion de 5 minutos, en una hoja

Es el resumen de [guion-presentacion.md](guion-presentacion.md), para repasar justo antes de entrar. Allá están las frases completas, los datos y las preguntas del jurado.

La idea de fondo: el reto pide contar **qué IA usaste, cómo y por qué**. Cada diapositiva responde una de esas tres.

| Diapositiva | Tiempo | Va en | Lo que no puede faltar |
|---|---|---|---|
| 1. Portada | 15 s | 0:15 | Tablero y asistente sobre los mismos datos. Vas a contar el cómo y el porqué. |
| 2. El reto | 25 s | 0:40 | Dos horas y media. "Si no entendiste lo que construiste, no cuenta". |
| 3. Primero, los datos | 40 s | 1:20 | El enunciado habla de cambios de estado; el archivo trae una sola métrica. 201 CSV, 67.141 mediciones, un ciclo diario y 3 caídas. |
| 4. Demo | 60 s | 2:20 | Pico de 6.198.472. Caída del 10 de febrero: −72,1 %, 1 h 16 min. El chat da los mismos números y dice qué consultó. |
| 5. Cómo construí con IA | 45 s | 3:05 | Claude Code con Claude Fable 5.2. Base y reglas desde la noche anterior, un contrato, cuatro agentes en paralelo, pruebas. |
| 6. Cómo funciona el asistente | 40 s | 3:45 | Tool use: Claude elige la consulta, el código calcula, Claude redacta. |
| 7. Tres decisiones | 45 s | 4:30 | Sin base de datos. Regla simple: menos del 80 % de la mediana de los 10 minutos anteriores. Respaldo "Sin IA". |
| 8. Límites y siguiente paso | 20 s | 4:50 | Una sola métrica agregada: sin tiendas, ciudades ni causas. Sigue: alertas en vivo. |
| 9. Cierre | 10 s | 5:00 | Enlaces en pantalla. Ofrece abrir el código. |

## La demo en cuatro clics

1. "Abrir la demo": el tablero con el pico y las tres caídas marcadas.
2. "mar 10 feb": el desplome de las 15:25.
3. En el chat, "¿Qué pasó el 10 de febrero?": mismos números y "Consultó: …".
4. Sin filtro de día, "¿A qué hora hay más tiendas visibles?": las 17:00.

Ctrl+W y vuelves a la presentación. Si una respuesta sale marcada "Sin IA", dilo.

## Si el tiempo cambia

- **Te avisan que queda un minuto:** salta a la 7 y cierra con la 8. Las decisiones valen más que otro clic en la demo.
- **Te dan solo 3 minutos:** junta la 1 y la 2 en una frase, haz la demo con los pasos 1 a 3 y de la 5 a la 7 di solo la idea de cada una.
- **Te dan más de 5 minutos:** no agregues diapositivas. Abre el código donde está cada decisión: la regla de caídas en `scripts/build-data.mjs`, el contrato en `src/contracts/index.ts` y el asistente en `src/server/chat.ts`.
