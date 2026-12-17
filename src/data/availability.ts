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
