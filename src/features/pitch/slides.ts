/**
 * ESTE ES EL ÚNICO ARCHIVO DE LA PRESENTACIÓN QUE SE EDITA.
 *
 * Cambia cada texto entre [corchetes] por el tuyo y guarda: /pitch se actualiza
 * sola. Los campos con "?" son opcionales; si no los necesitas, borra la línea.
 *
 * - Una idea por diapositiva. El resto se dice hablando (docs/guion-presentacion.md).
 * - Los títulos se achican solos si son largos, pero a más de 90 caracteres ya no
 *   se leen desde el fondo de la sala. El resto de textos, hasta unos 100.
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
  /** Queda en pantalla durante las preguntas: enlace de la app o correo. */
  contact?: string;
};

export const slides: Slide[] = [
  {
    type: "cover",
    title: "[Nombre del proyecto]",
    tagline: "[En una línea: qué hace y para quién]",
    team: "[Nombres del equipo]",
  },
  {
    type: "problem",
    title: "[En una frase: a quién le pasa y qué le cuesta]",
    detail: "[Un caso concreto: una persona, un momento, qué sale mal]",
    source: "[De dónde lo sabes: entrevista, dato con fuente o experiencia propia]",
  },
  {
    type: "solution",
    title: "[En una frase: qué puede hacer ahora esa persona]",
    steps: [
      "[Primero, la persona hace esto]",
      "[Luego, la app hace esto]",
      "[Al final, recibe esto]",
    ],
  },
  {
    type: "demo",
    title: "[Lo que van a ver en la demo]",
    // image: { src: "/demo.png", alt: "[Qué se ve en la captura]" },
    link: { href: "/", label: "Abrir la demo" },
  },
  {
    type: "impact",
    before: "Hoy, [qué hace esa persona y cuánto le cuesta]",
    after: "Con [proyecto], [qué cambia para ella]",
    evidence: "[Cómo lo sabes: prueba, fuente o cálculo]",
  },
  {
    type: "next",
    title: "[Lo primero que harías si el proyecto sigue]",
    ask: "[Qué le pides al jurado: un piloto, un contacto, un dato]",
    contact: "[Enlace de la app o correo]",
  },
];
