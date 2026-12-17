import type Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import {
  compareQuery,
  dailyQuery,
  dataQualityQuery,
  hourlyQuery,
  incidentsQuery,
  knownDays,
  summaryQuery,
  valueAtQuery,
} from "@/data/queries";

// Herramientas que le damos a Claude. Claude no recibe los datos: pide una consulta por su nombre,
// nuestro código la ejecuta sobre los datos reales (`runTool`) y Claude redacta con el resultado.

const DAY_HELP = `Día en formato AAAA-MM-DD, entre ${knownDays[0]} y ${knownDays.at(-1)}.`;
const dayProperty = { type: "string", description: DAY_HELP } as const;
const optionalDayProperty = {
  type: "string",
  description: `${DAY_HELP} Si se omite, la consulta es de todo el periodo.`,
} as const;

export const tools: Anthropic.Tool[] = [
  {
    name: "get_summary",
    description:
      "Resumen de un día o de todo el periodo: promedio de tiendas visibles, pico máximo y cuándo fue, hora más fuerte y caídas detectadas. Úsala para «¿qué pasó el día X?», «¿cuál fue el pico?» o «¿cuál es el promedio?».",
    input_schema: { type: "object", properties: { day: optionalDayProperty } },
  },
  {
    name: "get_daily_summary",
    description:
      "Los 11 días del periodo, uno por fila: promedio, pico, hora del pico y número de caídas. Indica qué día completo tuvo el promedio más alto y el más bajo, y cuál está incompleto. Úsala para «¿qué día tuvo más o menos tiendas?» o para ver la tendencia entre días.",
    input_schema: { type: "object", properties: {} },
  },
  {
    name: "get_hourly_profile",
    description:
      "Promedio de tiendas visibles a cada hora del día (00:00 a 23:00), de un día o de todo el periodo, con la hora más fuerte y la más baja. Úsala para «¿a qué hora hay más o menos tiendas?».",
    input_schema: { type: "object", properties: { day: optionalDayProperty } },
  },
  {
    name: "get_value_at",
    description:
      "Tiendas visibles en un momento exacto: promedio, mínimo y máximo del intervalo de 5 minutos que contiene esa hora, y si cae dentro de una caída. Si no hay medición, dice por qué (pausa de cada noche, hueco en los datos o fuera del periodo).",
    input_schema: {
      type: "object",
      properties: {
        day: dayProperty,
        time: { type: "string", description: "Hora de Colombia en formato HH:MM de 24 horas. Ej.: 15:30." },
      },
      required: ["day", "time"],
    },
  },
  {
    name: "get_incidents",
    description:
      "Caídas detectadas en un día o en todo el periodo: inicio, fin, duración, nivel previo, mínimo, porcentaje de caída y severidad, más la regla con la que se detectan. Trae también las horas-tienda perdidas de cada caída (número y texto), su peso en % sobre el total del periodo, el total y cuál fue la más cara (`costliest`). Úsala para «¿cuántas caídas hubo?», «¿cuál fue la peor o la más cara?» o «¿cuánto costó la caída?».",
    input_schema: { type: "object", properties: { day: optionalDayProperty } },
  },
  {
    name: "compare_days",
    description:
      "Compara dos días: promedio, pico, hora más fuerte y caídas de cada uno, y la diferencia de promedio de day_a frente a day_b, en tiendas y en porcentaje.",
    input_schema: {
      type: "object",
      properties: { day_a: dayProperty, day_b: dayProperty },
      required: ["day_a", "day_b"],
    },
  },
  {
    name: "get_data_quality",
    description:
      "De dónde salen los datos: métrica, periodo exacto, número de mediciones, cada cuánto se mide, huecos sin medición y regla de detección de caídas. Úsala para preguntas sobre la fuente, la calidad o el método.",
    input_schema: { type: "object", properties: {} },
  },
];

// Validación de lo que manda Claude. Los mensajes van en español porque Claude los lee para corregir.
const day = z.enum(knownDays, { error: `El día no es válido. ${DAY_HELP}` });
const time = z
  .string({ error: "Falta la hora, en formato HH:MM." })
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "La hora debe ir en formato HH:MM de 24 horas, de 00:00 a 23:59.");
const optionalDayInput = z.object({ day: day.nullish() });
const valueAtInput = z.object({ day, time });
const compareInput = z.object({ day_a: day, day_b: day });

const read = <T>(schema: z.ZodType<T>, input: unknown): T =>
  schema.parse(input, { error: () => "Los parámetros de la herramienta no son válidos." });

function query(name: string, input: unknown): { label: string; data: unknown } | null {
  switch (name) {
    case "get_summary":
      return summaryQuery(read(optionalDayInput, input).day ?? null);
    case "get_daily_summary":
      return dailyQuery();
    case "get_hourly_profile":
      return hourlyQuery(read(optionalDayInput, input).day ?? null);
    case "get_value_at": {
      const parsed = read(valueAtInput, input);
      return valueAtQuery(parsed.day, parsed.time);
    }
    case "get_incidents":
      return incidentsQuery(read(optionalDayInput, input).day ?? null);
    case "compare_days": {
      const parsed = read(compareInput, input);
      return compareQuery(parsed.day_a, parsed.day_b);
    }
    case "get_data_quality":
      return dataQualityQuery();
    default:
      return null;
  }
}

export type ToolResult = {
  /** Texto para "Consultó:". `null` si la consulta no se hizo. */
  label: string | null;
  /** Lo que se le devuelve a Claude: los datos en JSON o el mensaje de error. */
  content: string;
  isError: boolean;
};

/** Ejecuta la consulta que pidió Claude. Nunca lanza: si la entrada no sirve, devuelve el error para que corrija. */
export function runTool(name: string, input: unknown): ToolResult {
  try {
    const result = query(name, input);
    if (!result) {
      const names = tools.map((tool) => tool.name).join(", ");
      return { label: null, content: `No existe la herramienta "${name}". Las disponibles son: ${names}.`, isError: true };
    }
    return { label: result.label, content: JSON.stringify(result.data), isError: false };
  } catch (error) {
    const content =
      error instanceof z.ZodError ? error.issues[0].message : "No se pudo hacer la consulta.";
    return { label: null, content, isError: true };
  }
}
