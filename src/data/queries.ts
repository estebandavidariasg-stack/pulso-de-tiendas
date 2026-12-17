import type { Incident } from "@/contracts";
import {
  dayKey,
  formatAmount,
  formatClock,
  formatDateTime,
  formatDay,
  formatDuration,
  formatHour,
  hourOf,
} from "@/lib/format";
import { dataset, lostStoreHours, summarize } from "./availability";

// Consultas sobre los datos de disponibilidad. Las usan las herramientas de Claude
// (src/server/chat-tools.ts) y el motor local sin IA (./local-answer.ts): por eso los dos
// responden con los mismos números que el tablero.
// Cada consulta devuelve `label` (lo que se muestra en "Consultó:") y `data`, con las fechas
// y horas ya escritas en hora de Colombia.

const { meta } = dataset;
const BUCKET_MS = meta.bucketMinutes * 60_000;

/** Días de la muestra, de "2026-02-01" a "2026-02-11". Las consultas solo aceptan estos. */
export const knownDays = dataset.days.map((item) => item.day);

const PERIOD = `${formatDay(knownDays[0])} al ${formatDay(knownDays.at(-1)!)} de 2026`;

// El último día está incompleto si la medición termina antes de las 23:00.
const lastDay = dayKey(meta.to);
const isPartial = (day: string) => day === lastDay && hourOf(meta.to) < 23;
const PARTIAL_NOTE = isPartial(lastDay)
  ? `El ${formatDay(lastDay)} está incompleto: solo hay datos hasta las ${formatClock(meta.to)}.`
  : null;

const INCIDENT_RULE =
  `Una caída es cuando las tiendas visibles bajan más de ${Math.round(meta.rules.dropThresholdPct)} % ` +
  `frente a la mediana de los ${meta.rules.baselineWindowMinutes} minutos anteriores, ` +
  `entre las ${formatHour(meta.rules.operatingHours[0])} y las ${formatHour(meta.rules.operatingHours[1])}. ` +
  `Termina cuando vuelve al ${meta.rules.recoveryThresholdPct} % del nivel previo. ` +
  "Los cierres programados de cada noche no cuentan como caída.";

function describeIncident(incident: Incident) {
  return {
    day: formatDay(incident.day),
    start: formatClock(incident.start),
    end: formatClock(incident.end),
    durationMinutes: incident.durationMinutes,
    duration: formatDuration(incident.durationMinutes),
    /** Nivel previo: mediana de los 10 minutos anteriores. */
    baseline: incident.baseline,
    lowest: incident.lowest,
    lowestAt: formatClock(incident.lowestAt),
    dropPct: incident.dropPct,
    severity: incident.severity,
    recovered: incident.recovered,
  };
}

/** Promedio, pico, hora más fuerte y caídas de un día, o de todo el periodo si `day` es `null`. */
export function summaryQuery(day: string | null) {
  const summary = summarize(day);
  return {
    label: day ? `Resumen del ${formatDay(day)}` : "Resumen del periodo",
    data: {
      range: day ? formatDay(day) : PERIOD,
      avg: summary.avg,
      peak: {
        value: summary.peak.value,
        day: formatDay(dayKey(summary.peak.at)),
        time: formatClock(summary.peak.at),
      },
      busiestHour: { hour: formatHour(summary.busiestHour.hour), avg: summary.busiestHour.avg },
      incidents: summary.incidents.map(describeIncident),
      note: day && isPartial(day) ? PARTIAL_NOTE : null,
    },
  };
}

/** Los 11 días, uno por fila, y cuál tuvo el promedio más alto y más bajo entre los completos. */
export function dailyQuery() {
  const days = dataset.days.map((item) => ({
    day: formatDay(item.day),
    avg: item.avg,
    peak: item.max,
    peakAt: formatClock(item.maxAt),
    incidents: item.incidents,
    complete: !isPartial(item.day),
  }));
  const complete = days.filter((item) => item.complete);
  return {
    label: "Resumen por día",
    data: {
      days,
      highestAvgCompleteDay: complete.reduce((best, item) => (item.avg > best.avg ? item : best)),
      lowestAvgCompleteDay: complete.reduce((best, item) => (item.avg < best.avg ? item : best)),
      incompleteDay: days.find((item) => !item.complete) ?? null,
      note: PARTIAL_NOTE,
    },
  };
}

/** Promedio de tiendas visibles a cada hora del día, de un día o de todo el periodo. */
export function hourlyQuery(day: string | null) {
  const cells = day ? dataset.heatmap.filter((cell) => cell.day === day) : dataset.hours;
  const hours = cells.map((cell) => ({ hour: formatHour(cell.hour), avg: cell.avg }));
  return {
    label: day ? `Perfil por hora del ${formatDay(day)}` : "Perfil por hora del periodo",
    data: {
      range: day ? formatDay(day) : PERIOD,
      hours,
      busiest: hours.reduce((best, item) => (item.avg > best.avg ? item : best)),
      quietest: hours.reduce((best, item) => (item.avg < best.avg ? item : best)),
      note: "Las horas que faltan no tienen medición (cada noche, de 00:06 a 06:11 aprox.).",
    },
  };
}

/** Tiendas visibles en un momento: el intervalo de 5 minutos que contiene `time` ("HH:MM"). */
export function valueAtQuery(day: string, time: string) {
  const label = `Valor el ${formatDay(day)} a las ${time}`;
  const t = Date.parse(`${day}T${time}:00-05:00`); // Colombia es UTC−5 todo el año.
  const start = Math.floor(t / BUCKET_MS) * BUCKET_MS;
  const point = dataset.series.find((item) => item.t === start);

  if (point) {
    const incident = dataset.incidents.find(
      (item) => item.start < start + BUCKET_MS && item.end >= start,
    );
    return {
      label,
      data: {
        found: true as const,
        interval: `${formatClock(start)} a ${formatClock(start + BUCKET_MS)}`,
        avg: point.avg,
        min: point.min,
        max: point.max,
        /** Si ese momento cae dentro de una caída detectada. */
        incident: incident ? describeIncident(incident) : null,
      },
    };
  }

  // Sin medición: decir por qué.
  const gap = dataset.gaps.find((item) => t >= item.start && t <= item.end);
  let reason = `Está fuera del periodo medido, que va del ${formatDateTime(meta.from)} al ${formatDateTime(meta.to)}.`;
  if (gap?.nightly) {
    reason = `Cada noche no hay medición entre las ${formatClock(gap.start)} y las ${formatClock(gap.end)}.`;
  } else if (gap) {
    reason = `Hay un hueco en los datos de ${gap.minutes} min: del ${formatDateTime(gap.start)} a las ${formatClock(gap.end)}.`;
  }
  return { label, data: { found: false as const, reason } };
}

const STORE_HOURS_RULE =
  "Horas-tienda perdidas: cuántas tiendas dejaron de verse frente al nivel previo, multiplicado por el tiempo que faltaron. Es una estimación del impacto.";
const PERIOD_LOST_STORE_HOURS = dataset.incidents.reduce((total, incident) => total + lostStoreHours(incident), 0);

/** Caídas detectadas en un día, o en todo el periodo si `day` es `null`, con su costo en horas-tienda. */
export function incidentsQuery(day: string | null) {
  const incidents = (
    day ? dataset.incidents.filter((incident) => incident.day === day) : dataset.incidents
  ).map((incident) => {
    const lost = lostStoreHours(incident);
    return {
      ...describeIncident(incident),
      lostStoreHours: Math.round(lost),
      lostStoreHoursText: formatAmount(lost),
      /** Peso de esta caída en las horas-tienda perdidas de todo el periodo, en %. */
      shareOfPeriodPct: Math.round((lost / PERIOD_LOST_STORE_HOURS) * 100),
    };
  });
  const lost = incidents.reduce((total, incident) => total + incident.lostStoreHours, 0);
  return {
    label: day ? `Caídas del ${formatDay(day)}` : "Caídas detectadas",
    data: {
      range: day ? formatDay(day) : PERIOD,
      count: incidents.length,
      incidents,
      /** La caída que más horas-tienda costó. */
      costliest: [...incidents].sort((a, b) => b.lostStoreHours - a.lostStoreHours)[0] ?? null,
      lostStoreHours: lost,
      lostStoreHoursText: formatAmount(lost),
      totalInPeriod: dataset.incidents.length,
      periodLostStoreHours: Math.round(PERIOD_LOST_STORE_HOURS),
      periodLostStoreHoursText: formatAmount(PERIOD_LOST_STORE_HOURS),
      rule: INCIDENT_RULE,
      storeHoursRule: STORE_HOURS_RULE,
    },
  };
}

/** Dos días lado a lado, con la diferencia de promedio ya calculada. */
export function compareQuery(dayA: string, dayB: string) {
  const a = summaryQuery(dayA).data;
  const b = summaryQuery(dayB).data;
  return {
    label: `Comparación del ${formatDay(dayA)} y el ${formatDay(dayB)}`,
    data: {
      a,
      b,
      /** Promedio de `a` menos promedio de `b`. */
      avgDifference: a.avg - b.avg,
      /** Cuánto más alto (positivo) o más bajo (negativo) es el promedio de `a` frente al de `b`, en %. */
      avgDifferencePct: Math.round((a.avg / b.avg - 1) * 1000) / 10,
    },
  };
}

/** De dónde salen los datos: periodo, mediciones, huecos y reglas de detección. */
export function dataQualityQuery() {
  const nightly = dataset.gaps.filter((gap) => gap.nightly);
  return {
    label: "Calidad de los datos",
    data: {
      metric: meta.metric,
      from: formatDateTime(meta.from),
      to: formatDateTime(meta.to),
      timeZone: "Hora de Colombia",
      measurements: meta.rawPoints,
      secondsBetweenMeasurements: meta.rawStepSeconds,
      files: meta.files,
      chartIntervalMinutes: meta.bucketMinutes,
      nightlyPause: `Cada noche no hay medición entre las ${formatClock(nightly[0].start)} y las ${formatClock(nightly[0].end)} aprox.`,
      gaps: dataset.gaps
        .filter((gap) => !gap.nightly)
        .map((gap) => ({ from: formatDateTime(gap.start), to: formatClock(gap.end), minutes: gap.minutes })),
      incidentRule: INCIDENT_RULE,
      note: PARTIAL_NOTE,
    },
  };
}
