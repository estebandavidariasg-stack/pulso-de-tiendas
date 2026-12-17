/**
 * ESTE ES EL ÚNICO ARCHIVO DE LA PRESENTACIÓN QUE SE EDITA.
 *
 * Guarda y /pitch se actualiza sola. Los campos con "?" son opcionales.
 * Faltan dos textos entre [corchetes]: los enlaces de la última diapositiva.
 *
 * - Una idea por diapositiva. El resto se dice hablando (docs/guion-presentacion.md).
 * - Los títulos se achican solos si son largos, pero a más de 90 caracteres ya no
 *   se leen desde el fondo de la sala. Los pasos, hasta unos 60.
 * - `npm run pitch:pdf` avisa si alguna diapositiva tiene demasiado texto.
 * - Si pones una cifra, que sea real y con su fuente. Si no la tienes, no la pongas.
 */

export type Slide =
  | CoverSlide
  | ProblemSlide
  | SolutionSlide
  | DemoSlide
  | ImpactSlide
  | NextSlide;

export type CoverSlide = {
  type: "cover";
  /** Nombre del proyecto. Corto: se ve enorme. */
  title: string;
  tagline: string;
  team?: string;
};

export type ProblemSlide = {
  type: "problem";
  title: string;
  /** Un caso concreto que ayude a imaginarlo. */
  detail?: string;
  /** De dónde sale el dato o el caso. */
  source?: string;
};

export type SolutionSlide = {
  type: "solution";
  title: string;
  /** Cómo funciona, en orden. Dos o tres pasos. */
  steps: string[];
};

export type DemoSlide = {
  type: "demo";
  title: string;
  /**
   * Captura opcional. Guarda la imagen en `public/` y escribe su ruta sin
   * "public": el archivo `public/demo.png` se pone como "/demo.png".
   */
  image?: { src: string; alt: string };
  /** Botón que abre la app en otra pestaña. */
  link: { href: string; label: string };
};

export type ImpactSlide = {
  type: "impact";
  /** Mitad izquierda: cómo es hoy. */
  before: string;
  /** Mitad derecha: cómo queda con el proyecto. */
  after: string;
  /** Cómo lo sabes: una prueba que hiciste, una fuente o un cálculo. */
  evidence?: string;
};

export type NextSlide = {
  type: "next";
  title: string;
  /** Lo que le pides al jurado. */
  ask: string;
  /**
   * Queda en pantalla durante las preguntas: enlace de la app o correo.
   * Para poner dos, sepáralos con un salto de línea ("\n").
   */
  contact?: string;
};

export const slides: Slide[] = [
  // 1. Portada
  {
    type: "cover",
    title: "Pulso de tiendas",
    tagline:
      "Un tablero de la disponibilidad de tiendas y un asistente que responde con esos mismos datos.",
    team: "Esteban Arias · Prueba RappiMakers 2026",
  },
  // 2. El reto en una frase
  {
    type: "problem",
    title: "El reto: un tablero y un chatbot sobre la disponibilidad de tiendas, en 2,5 horas",
    detail: "Y poder explicarlo todo: «Si no entendiste lo que construiste, no cuenta».",
    source: "Enunciado de la prueba. Desarrollo individual, con herramientas de IA.",
  },
  // 3. Primero, entender los datos
  {
    type: "solution",
    title: "Antes de diseñar, exploré los datos con la IA",
    steps: [
      "201 CSV, una sola métrica: tiendas visibles cada 10 segundos",
      "67.141 mediciones, del 1 al 11 de febrero de 2026",
      "Un ciclo diario claro y 3 caídas reales",
    ],
  },
  // 4. Demo en vivo
  {
    type: "demo",
    title: "Demo: el tablero, la caída del 10 de febrero y el asistente",
    link: { href: "/", label: "Abrir la demo" },
  },
  // 5. Cómo usé la IA para construir
  {
    type: "solution",
    title: "Construí con Claude Code y cuatro agentes en paralelo",
    steps: [
      "Reglas para la IA y una base probada desde la noche anterior",
      "Un contrato de tipos y firmas antes de repartir el trabajo",
      "Cada agente en su zona; la sesión principal integra y revisa",
    ],
  },
  // 6. Cómo funciona el asistente, con una pregunta de ejemplo
  {
    type: "solution",
    title: "El asistente no calcula: le pide los números al código",
    steps: [
      "Pregunto: «¿Qué pasó el 10 de febrero?»",
      "Claude elige las consultas (tool use) y el código las ejecuta",
      "Claude redacta con el resultado y muestra qué consultó",
    ],
  },
  // 7. Decisiones y por qué
  {
    type: "solution",
    title: "Tres decisiones y su porqué",
    steps: [
      "Sin base de datos: la muestra es fija y así carga al instante",
      "Regla de caída simple: se explica en una frase",
      "Respaldo sin IA, marcado en pantalla: nunca se queda muda",
    ],
  },
  // 8. Límites y siguiente paso
  {
    type: "impact",
    before: "Límite: una sola métrica agregada. Sin tiendas, ciudades ni causas.",
    after: "Siguiente paso: alertas en vivo con la misma regla",
    evidence:
      "Después: comparar con el mismo día de la semana anterior, datos por ciudad o vertical y evaluación automática de las respuestas.",
  },
  // 9. Cierre. Se queda puesta durante las preguntas.
  {
    type: "next",
    title: "Gracias. ¿Qué quieren revisar?",
    ask: "Puedo abrir el código de cualquier parte: los datos, la regla de caídas, el asistente o el trabajo con la IA.",
    contact: "[enlace de la app]\n[enlace del repositorio]",
  },
];
