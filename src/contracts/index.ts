import { z } from "zod";

/**
 * Tipos compartidos entre interfaz, lógica y presentación.
 * Se acuerdan antes de repartir el trabajo y no se cambian sin avisar.
 */

// Entidad de ejemplo. Mañana se reemplaza por la del reto.
export const itemStatusSchema = z.enum(["pending", "active", "done"]);

export const itemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  status: itemStatusSchema,
  value: z.number(),
  createdAt: z.iso.datetime(),
});

export type ItemStatus = z.infer<typeof itemStatusSchema>;
export type Item = z.infer<typeof itemSchema>;

// IA
export const MAX_PROMPT_LENGTH = 4000;

export const askRequestSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(1, "Escribe un mensaje antes de enviar.")
    .max(
      MAX_PROMPT_LENGTH,
      `El mensaje es demasiado largo. El máximo son ${MAX_PROMPT_LENGTH} caracteres.`,
    ),
  /** Instrucciones de contexto para la IA. */
  system: z.string().max(MAX_PROMPT_LENGTH).optional(),
  /** Elige qué respuesta de ejemplo usar cuando no hay IA disponible. */
  topic: z.string().optional(),
  /** Respuesta de ejemplo armada con los datos de la pantalla. Se usa en vez de la del tema. */
  fallback: z.string().trim().min(1).max(MAX_PROMPT_LENGTH).optional(),
});

export type AskRequest = z.infer<typeof askRequestSchema>;

export type AskResult =
  | { text: string; source: "claude" }
  | { text: string; source: "example"; reason: "no_key" | "error" | "timeout" };

// ───────────────────────── Disponibilidad de tiendas (reto Rappi) ─────────────────────────
// Todos los instantes (`t`, `start`, `end`, `maxAt`...) son milisegundos UTC.
// Los días ("2026-02-06") y las horas (0 a 23) están en hora de Colombia.
// Para escribirlos en pantalla usa las funciones de `src/lib/format.ts`.

/** Intervalo de 5 minutos: promedio, mínimo y máximo de tiendas visibles. */
export type SeriesPoint = { t: number; avg: number; min: number; max: number };

export type DayStats = {
  day: string;
  /** Mediciones de 10 segundos que hay ese día. */
  points: number;
  avg: number;
  max: number;
  maxAt: number;
  incidents: number;
};

export type HourStats = { hour: number; avg: number; max: number };

/** Promedio de un día a una hora. Si no hubo medición, la celda no existe. */
export type HeatCell = { day: string; hour: number; avg: number };

export type Incident = {
  id: string;
  day: string;
  start: number;
  end: number;
  recovered: boolean;
  durationMinutes: number;
  /** Nivel previo: mediana de los 10 minutos anteriores. */
  baseline: number;
  lowest: number;
  lowestAt: number;
  /** Caída máxima frente al nivel previo, de 0 a 100. */
  dropPct: number;
  severity: "alta" | "media";
  /** Minuto a minuto, desde 15 minutos antes hasta 15 después. */
  detail: { t: number; value: number }[];
};

export type DataGap = { start: number; end: number; minutes: number; nightly: boolean };

export type AvailabilityDataset = {
  meta: {
    metric: string;
    files: number;
    rawPoints: number;
    rawStepSeconds: number;
    bucketMinutes: number;
    timeZone: string;
    from: number;
    to: number;
    avg: number;
    peak: { value: number; at: number };
    rules: {
      baselineWindowMinutes: number;
      dropThresholdPct: number;
      recoveryThresholdPct: number;
      operatingHours: [number, number];
    };
  };
  series: SeriesPoint[];
  days: DayStats[];
  hours: HourStats[];
  heatmap: HeatCell[];
  incidents: Incident[];
  gaps: DataGap[];
};

/** Resumen de todo el periodo o de un solo día. */
export type RangeSummary = {
  /** `null` es todo el periodo. */
  day: string | null;
  avg: number;
  peak: { value: number; at: number };
  /** Hora del día (0 a 23) con el promedio más alto, y ese promedio. */
  busiestHour: { hour: number; avg: number };
  incidents: Incident[];
};

// Chat sobre los datos
const daySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(MAX_PROMPT_LENGTH),
});

export const chatRequestSchema = z.object({
  /** Conversación completa. El último mensaje es la pregunta del usuario. */
  messages: z.array(chatMessageSchema).min(1).max(20),
  /** Día que el usuario tiene filtrado en el tablero. `null` es todo el periodo. */
  day: daySchema.nullable().default(null),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type ChatRequest = z.infer<typeof chatRequestSchema>;

export type ChatResult = {
  text: string;
  /** "claude": la redactó Claude con las consultas. "local": la armó el motor de reglas, sin IA. */
  source: "claude" | "local";
  /** Solo cuando es "local": por qué no respondió Claude. */
  reason?: "no_key" | "error" | "timeout" | "rate_limit";
  /** Consultas que se hicieron a los datos, en español. Ej.: "Caídas del 10 de febrero". */
  queries: string[];
};

// Firmas compartidas (no cambiar sin avisar):
//
// src/data/availability.ts  (ya existe)
//   dataset: AvailabilityDataset
//   seriesFor(day: string | null): SeriesPoint[]
//   summarize(day: string | null): RangeSummary
//
// src/data/local-answer.ts  (lógica; funciona en servidor y navegador, sin IA)
//   answerLocally(question: string, day: string | null): { text: string; queries: string[] }
//
// src/server/chat.ts  (lógica)
//   answerChat(request: ChatRequest): Promise<ChatResult>   // nunca lanza
//
// POST /api/chat  (lógica)  cuerpo: ChatRequest → ChatResult. Si el cuerpo no es válido: 400 { error }
//
// src/features/chat/ask-chat.ts  (chat)
//   askChat(request: ChatRequest): Promise<ChatResult>   // si la red falla, usa answerLocally
//
// src/features/chat/chat-panel.tsx  (chat)
//   ChatPanel({ day }: { day: string | null })   // `day` es el filtro actual del tablero
