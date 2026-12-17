import { formatNumber, formatPercent, plural } from "@/lib/format";
import {
  compareQuery,
  dailyQuery,
  dataQualityQuery,
  hourlyQuery,
  incidentsQuery,
  knownDays,
  summaryQuery,
  valueAtQuery,
} from "./queries";

// Motor local, sin IA: reconoce la intención de la pregunta por palabras clave, hace la misma
// consulta que haría Claude (./queries.ts) y redacta la respuesta con una plantilla.
// Responde cuando no hay clave, Claude falla, se agota el tiempo o se pasa el límite de uso.

type Answer = { text: string; queries: string[] };
type IncidentInfo = ReturnType<typeof summaryQuery>["data"]["incidents"][number];
type CostedIncident = ReturnType<typeof incidentsQuery>["data"]["incidents"][number];

const SUGGESTIONS =
  "Puedes preguntarme, por ejemplo: «¿Cuántas caídas hubo?», «¿A qué hora hay más tiendas visibles?» o «Compara el sábado 7 con el domingo 8».";

const n = formatNumber;
const drop = (pct: number) => `−${formatPercent(pct)}`;
/** "Se detectó 1 caída", "Se detectaron 3 caídas" */
const detected = (count: number) =>
  `${count === 1 ? "Se detectó" : "Se detectaron"} ${plural(count, "caída", "caídas")}`;
const describe = (incident: IncidentInfo) =>
  `de ${incident.start} a ${incident.end} (${incident.duration}) bajó de ${n(incident.baseline)} a ${n(incident.lowest)} tiendas (${drop(incident.dropPct)}, severidad ${incident.severity})`;
/** "4,4 M" → "4,4 M de horas-tienda"; "145 mil" → "145 mil horas-tienda" */
const storeHours = (amount: string) => `${amount}${amount.endsWith("M") ? " de" : ""} horas-tienda`;
/** "la del mar 10 feb, de 15:25 a 16:41 (1 h 16 min, −72,1 %)" */
const costlyOne = (incident: CostedIncident) =>
  `la del ${incident.day}, de ${incident.start} a ${incident.end} (${incident.duration}, ${drop(incident.dropPct)})`;

/** "¿Qué pasó el Miércoles?" → "¿que paso el miercoles?" */
const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

// "2026-02-10", "el 10", "martes 10", "10 de febrero". No toma horas ("10:30") ni porcentajes ("el 20 %").
const DAY_PATTERN =
  /2026-02-(\d{2})|\b(?:el|del|al|dia|lunes|martes|miercoles|jueves|viernes|sabado|domingo)\s+(\d{1,2})\b(?!:|\s*%)|\b(\d{1,2})\s+de\s+feb/g;

function findDays(question: string): string[] {
  const days: string[] = [];
  for (const match of question.matchAll(DAY_PATTERN)) {
    const day = `2026-02-${(match[1] ?? match[2] ?? match[3]).padStart(2, "0")}`;
    if (!days.includes(day)) days.push(day);
  }
  return days;
}

/** "a las 15:30", "15:30", "a las 3 pm" → "15:30", "15:30", "15:00" */
function findTime(question: string): string | null {
  const match = question.match(/\b(\d{1,2}):(\d{2})\b/) ?? question.match(/\ba las? (\d{1,2})\b/);
  if (!match) return null;
  let hour = Number(match[1]);
  const minutes = match[2] ?? "00";
  if (hour < 12 && /\bp\.? ?m\b|de la tarde|de la noche/.test(question)) hour += 12;
  if (hour > 23 || Number(minutes) > 59) return null;
  return `${String(hour).padStart(2, "0")}:${minutes}`;
}

export function answerLocally(question: string, day: string | null): Answer {
  const q = normalize(question);
  const has = (pattern: RegExp) => pattern.test(q);
  const days = findDays(q);

  if (days.some((item) => !knownDays.includes(item))) {
    return {
      text: `La muestra solo cubre del 1 al 11 de febrero de 2026, así que no tengo datos de esa fecha. ${SUGGESTIONS}`,
      queries: [],
    };
  }
  if (
    has(/ciudad|pais|zona|barrio|restaurante|categoria|por tienda|cada tienda|cual tienda|que tiendas?\b|pedido|venta|usuario|bogota|medellin|barranquilla|mexico|brasil/)
  ) {
    return {
      text: `La muestra no trae ese detalle: solo tiene un número, cuántas tiendas de Rappi estaban visibles en total en cada momento, del 1 al 11 de febrero de 2026. No hay datos por tienda, ciudad ni país. ${SUGGESTIONS}`,
      queries: [],
    };
  }

  // La fecha de la pregunta manda. Si no trae, se usa el filtro del tablero.
  const filter = day && knownDays.includes(day) ? day : null;
  const target = days[0] ?? filter;
  const time = findTime(q);
  const lowest = has(/menos|menor|peor|\bbaj|minim|pocas/);

  if (days.length >= 2) return compare(days[0], days[1]);
  if (has(/compar|versus|\bvs\b|diferencia/)) {
    return {
      text: "Dime los dos días que quieres comparar. Por ejemplo: «Compara el sábado 7 con el domingo 8».",
      queries: [],
    };
  }
  if (time) return target ? valueAt(target, time) : hourAverage(time);
  if (days.length === 0 && has(/resumen (ejecutivo|del periodo|general|de todo)/)) return executive();
  if (has(/por que|causa|motivo|razon/)) {
    const found = incidents(target);
    return {
      text: `La muestra no trae las causas: solo cuántas tiendas estaban visibles en cada momento. ${found.text}`,
      queries: found.queries,
    };
  }
  if (has(/\bcost|impacto|horas?[ -]tienda|mas car[ao]|peor caida|mas grave/)) return impact(target);
  if (has(/caida|cayo|cayeron|incidente|falla|bajon|interrupcion|anomalia|problema/)) return incidents(target);
  if (has(/\bhoras?\b/)) return hourly(target, lowest);
  if (has(/\bdias?\b/) && has(/\b(mas|menos|mayor|menor|mejor|peor|cada|todos)\b/)) return daily(lowest);
  if (has(/pico|maxim|record|tope/)) return peak(target);
  if (has(/dato|calidad|hueco|medicion|fuente|regla|detect|periodo|metrica|como se (mide|calcula)/)) {
    return dataQuality();
  }
  if (has(/que paso|resum|como (estuvo|fue|le fue)|promedio|cuantas tiendas/)) return summary(target);

  const fallback = summary(target);
  return {
    text: `No estoy seguro de haber entendido la pregunta, así que te dejo el resumen. ${fallback.text} ${SUGGESTIONS}`,
    queries: fallback.queries,
  };
}

function summary(day: string | null): Answer {
  const { label, data } = summaryQuery(day);
  const busiest = `la hora más fuerte fue las ${data.busiestHour.hour}, con ${n(data.busiestHour.avg)} en promedio`;
  let text: string;

  if (!day) {
    text =
      `Entre el 1 y el 11 de febrero hubo en promedio ${n(data.avg)} tiendas visibles. ` +
      `El pico fue de ${n(data.peak.value)} el ${data.peak.day} a las ${data.peak.time} y ${busiest}. ` +
      `${detected(data.incidents.length)}.`;
  } else if (data.incidents.length > 0) {
    text =
      `El ${data.range} hubo ${plural(data.incidents.length, "caída", "caídas")}: ${data.incidents.map(describe).join("; ")}. ` +
      `El pico del día fue de ${n(data.peak.value)} tiendas visibles a las ${data.peak.time} y el promedio, de ${n(data.avg)}.`;
  } else {
    text =
      `El ${data.range} hubo en promedio ${n(data.avg)} tiendas visibles. ` +
      `El pico fue de ${n(data.peak.value)} a las ${data.peak.time} y ${busiest}. No se detectaron caídas ese día.`;
  }
  return { text: data.note ? `${text} ${data.note}` : text, queries: [label] };
}

function peak(day: string | null): Answer {
  const { label, data } = summaryQuery(day);
  const text = day
    ? `El pico del ${data.range} fue de ${n(data.peak.value)} tiendas visibles, a las ${data.peak.time}.`
    : `El pico máximo del periodo fue de ${n(data.peak.value)} tiendas visibles, el ${data.peak.day} a las ${data.peak.time}.`;
  return { text, queries: [label] };
}

function incidents(day: string | null): Answer {
  const { label, data } = incidentsQuery(day);
  if (data.count === 0) {
    return {
      text: `El ${data.range} no se detectaron caídas. En todo el periodo hubo ${data.totalInPeriod}.`,
      queries: [label],
    };
  }
  const list = data.incidents.map((incident) => `El ${incident.day}, ${describe(incident)}.`).join(" ");
  const where = day ? `el ${data.range}` : "en todo el periodo";
  return { text: `${detected(data.count)} ${where}. ${list}`, queries: [label] };
}

/** Cuánto costaron las caídas en horas-tienda, y cuál fue la más cara. */
function impact(day: string | null): Answer {
  const { label, data } = incidentsQuery(day);
  const period = `≈ ${data.periodLostStoreHoursText}`;
  const costliest = data.costliest;
  if (!costliest) {
    return {
      text: `El ${data.range} no se detectaron caídas, así que no hubo horas-tienda perdidas. En todo el periodo se perdieron ${storeHours(period)} en ${plural(data.totalInPeriod, "caída", "caídas")}.`,
      queries: [label],
    };
  }
  let text: string;
  if (data.count === 1) {
    text = `La caída del ${costliest.day}, de ${costliest.start} a ${costliest.end} (${costliest.duration}, ${drop(costliest.dropPct)}), costó ≈ ${storeHours(costliest.lostStoreHoursText)}: el ${costliest.shareOfPeriodPct} % de las horas-tienda perdidas en todo el periodo (${period}).`;
  } else {
    const others = data.incidents
      .filter((incident) => incident !== costliest)
      .map((incident) => `${incident.day} ≈ ${incident.lostStoreHoursText} (${incident.shareOfPeriodPct} %)`)
      .join(" y ");
    text =
      `Las ${data.count} caídas costaron ≈ ${storeHours(data.lostStoreHoursText)}. ` +
      `La más cara fue ${costlyOne(costliest)}: ≈ ${storeHours(costliest.lostStoreHoursText)}, el ${costliest.shareOfPeriodPct} % del periodo. ` +
      `Las otras: ${others}.`;
  }
  return { text: `${text} ${data.storeHoursRule}`, queries: [label] };
}

/** Resumen del periodo en 4 frases: pico, hora más fuerte, caídas y la más cara con su peso. */
function executive(): Answer {
  const summary = summaryQuery(null);
  const { label, data } = incidentsQuery(null);
  const s = summary.data;
  const costliest = data.costliest!;
  return {
    text:
      `Entre el 1 y el 11 de febrero hubo en promedio ${n(s.avg)} tiendas visibles, con un pico de ${n(s.peak.value)} el ${s.peak.day} a las ${s.peak.time}. ` +
      `La hora más fuerte es las ${s.busiestHour.hour}, con ${n(s.busiestHour.avg)} en promedio. ` +
      `${detected(data.count)}, que costaron ≈ ${storeHours(data.lostStoreHoursText)}. ` +
      `La más cara fue ${costlyOne(costliest)}: ≈ ${storeHours(costliest.lostStoreHoursText)}, el ${costliest.shareOfPeriodPct} % del total.`,
    queries: [summary.label, label],
  };
}

function hourly(day: string | null, lowest: boolean): Answer {
  const { label, data } = hourlyQuery(day);
  const where = day ? `El ${data.range}` : "En todo el periodo";
  if (lowest) {
    return {
      text: `${where}, la hora con menos tiendas visibles fue las ${data.quietest.hour}, con ${n(data.quietest.avg)} en promedio. ${data.note}`,
      queries: [label],
    };
  }
  const [, second, third] = [...data.hours].sort((a, b) => b.avg - a.avg);
  return {
    text:
      `${where}, la hora con más tiendas visibles fue las ${data.busiest.hour}, con ${n(data.busiest.avg)} en promedio. ` +
      `Le siguen las ${second.hour} (${n(second.avg)}) y las ${third.hour} (${n(third.avg)}).`,
    queries: [label],
  };
}

/** Pregunta con hora pero sin día ("¿cuántas hay a las 15?"): promedio de esa hora en el periodo. */
function hourAverage(time: string): Answer {
  const { label, data } = hourlyQuery(null);
  const hour = `${time.slice(0, 2)}:00`;
  const found = data.hours.find((item) => item.hour === hour);
  return {
    text: found
      ? `En todo el periodo, entre las ${hour} y las ${time.slice(0, 2)}:59 hubo en promedio ${n(found.avg)} tiendas visibles. Si quieres un día concreto, dime cuál.`
      : `A las ${hour} no hay medición. ${data.note}`,
    queries: [label],
  };
}

function daily(lowest: boolean): Answer {
  const { label, data } = dailyQuery();
  const best = lowest ? data.lowestAvgCompleteDay : data.highestAvgCompleteDay;
  const partial = data.incompleteDay;
  let text = `Por promedio, entre los días completos, el que tuvo ${lowest ? "menos" : "más"} tiendas visibles fue el ${best.day} (${n(best.avg)}).`;
  if (partial && lowest && partial.avg < best.avg) {
    text += ` ${data.note} Su promedio es menor (${n(partial.avg)}), pero no es comparable.`;
  } else if (partial) {
    text += ` ${data.note} Por eso no entra en la comparación.`;
  }
  return { text, queries: [label] };
}

function valueAt(day: string, time: string): Answer {
  const { label, data } = valueAtQuery(day, time);
  const when = label.replace("Valor el", "El");
  if (!data.found) return { text: `${when} no hay medición. ${data.reason}`, queries: [label] };
  let text = `${when} había en promedio ${n(data.avg)} tiendas visibles (de ${data.interval}: mínimo ${n(data.min)}, máximo ${n(data.max)}).`;
  if (data.incident) text += ` Ese momento está dentro de una caída: ${describe(data.incident)}.`;
  return { text, queries: [label] };
}

function compare(dayA: string, dayB: string): Answer {
  const { label, data } = compareQuery(dayA, dayB);
  const { a, b } = data;
  const difference = `${formatPercent(Math.abs(data.avgDifferencePct))} ${data.avgDifferencePct >= 0 ? "más" : "menos"}`;
  const withIncidents = [a, b].filter((item) => item.incidents.length > 0);
  const incidentText =
    withIncidents.length === 0
      ? "Ninguno de los dos días tuvo caídas."
      : withIncidents
          .map(
            (item) =>
              `El ${item.range} hubo ${plural(item.incidents.length, "caída", "caídas")}: ${item.incidents.map(describe).join("; ")}.`,
          )
          .join(" ");
  return {
    text:
      `El ${a.range} tuvo en promedio ${n(a.avg)} tiendas visibles y el ${b.range}, ${n(b.avg)}: el primero tuvo ${difference}. ` +
      `Los picos fueron de ${n(a.peak.value)} (a las ${a.peak.time}) y de ${n(b.peak.value)} (a las ${b.peak.time}). ` +
      incidentText +
      [a.note, b.note].filter(Boolean).map((note) => ` ${note}`).join(""),
    queries: [label],
  };
}

function dataQuality(): Answer {
  const { label, data } = dataQualityQuery();
  return {
    text:
      `Los datos son una sola métrica, ${data.metric}: las tiendas visibles de Rappi, medidas cada ${data.secondsBetweenMeasurements} segundos ` +
      `del ${data.from} al ${data.to} (hora de Colombia). Son ${n(data.measurements)} mediciones en ${n(data.files)} archivos. ` +
      `${data.nightlyPause} Además hay ${plural(data.gaps.length, "hueco corto", "huecos cortos")} sin medición. ${data.incidentRule}`,
    queries: [label],
  };
}
