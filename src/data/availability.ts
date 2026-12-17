import type {
  AvailabilityDataset,
  Incident,
  RangeSummary,
  SeriesPoint,
} from "@/contracts";
import { dayKey } from "@/lib/format";
import generated from "./generated/availability.json";

// El archivo lo escribe `npm run data` (scripts/build-data.mjs) a partir de los CSV del reto.
// Ahí la serie y el detalle de las caídas vienen como pares, para que pese menos.
type Generated = Omit<AvailabilityDataset, "series" | "incidents"> & {
  series: [number, number, number, number][];
  incidents: (Omit<Incident, "detail"> & { detail: [number, number][] })[];
};

const source = generated as unknown as Generated;

export const dataset: AvailabilityDataset = {
  ...source,
  series: source.series.map(([t, avg, min, max]) => ({ t, avg, min, max })),
  incidents: source.incidents.map((incident) => ({
    ...incident,
    detail: incident.detail.map(([t, value]) => ({ t, value })),
  })),
};

/** Serie de 5 minutos de un día, o de todo el periodo si `day` es `null`. */
export function seriesFor(day: string | null): SeriesPoint[] {
  return day ? dataset.series.filter((point) => dayKey(point.t) === day) : dataset.series;
}

/** Resumen de un día, o de todo el periodo si `day` es `null`. */
export function summarize(day: string | null): RangeSummary {
  const stats = day ? dataset.days.find((item) => item.day === day) : undefined;
  const hours = day
    ? dataset.heatmap.filter((cell) => cell.day === day)
    : dataset.hours.map(({ hour, avg }) => ({ hour, avg }));
  const busiest = hours.reduce((best, cell) => (cell.avg > best.avg ? cell : best), hours[0]);

  return {
    day,
    avg: stats?.avg ?? dataset.meta.avg,
    peak: stats ? { value: stats.max, at: stats.maxAt } : dataset.meta.peak,
    busiestHour: { hour: busiest.hour, avg: busiest.avg },
    incidents: day ? dataset.incidents.filter((incident) => incident.day === day) : dataset.incidents,
  };
}

/**
 * Horas-tienda perdidas en una caída: cuántas tiendas dejaron de verse frente al nivel previo,
 * por cuánto tiempo. Se suma minuto a minuto entre el inicio y el fin. Es una estimación.
 */
export function lostStoreHours(incident: Incident): number {
  const missingStoreMinutes = incident.detail
    .filter((point) => point.t >= incident.start && point.t <= incident.end)
    .reduce((total, point) => total + Math.max(0, incident.baseline - point.value), 0);
  return missingStoreMinutes / 60;
}

/** La caída más grave de un día: "alta", "media" o `null` si no hubo. Colorea los puntos del semáforo. */
export function severityOf(day: string): Incident["severity"] | null {
  const severities = dataset.incidents.filter((incident) => incident.day === day).map((incident) => incident.severity);
  if (severities.includes("alta")) return "alta";
  return severities.length > 0 ? "media" : null;
}
