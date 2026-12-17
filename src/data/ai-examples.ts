// Respuestas para cuando no hay IA. La interfaz siempre las marca como ejemplo.
const examples: Record<string, string> = {
  general:
    "Hay tres mejoras en curso y tres por empezar. La más costosa es organizar el archivo de fotografías, con 3,2 millones de pesos. Conviene cerrar primero la encuesta de satisfacción: cuesta solo 90 mil pesos y sus resultados ayudan a ordenar lo demás.",
  summary:
    "De ocho mejoras, dos están terminadas, tres avanzan y tres siguen pendientes. Casi todo el costo de lo que está en curso, 5,05 de 5,14 millones de pesos, corresponde al archivo de fotografías y al catálogo.",
  ideas:
    "1. Abrir una jornada de voluntariado al mes para avanzar en el catálogo.\n2. Invitar a los vecinos a contar la historia detrás de cada fotografía.\n3. Publicar en la entrada un tablero con el avance de cada mejora.",
  plan:
    "Semana 1: cerrar la encuesta y revisar los resultados.\nSemana 2: pedir cotizaciones de las luces y reparar el mobiliario.\nSemanas 3 y 4: completar el catálogo con apoyo de voluntarios.",
};

export function getExample(topic = "general"): string {
  return Object.hasOwn(examples, topic) ? examples[topic] : examples.general;
}
