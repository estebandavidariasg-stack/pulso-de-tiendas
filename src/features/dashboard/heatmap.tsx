"use client";

import { Fragment } from "react";
import { dataset } from "@/data/availability";
import { formatCompact, formatDay, formatHour, formatNumber, hourOf } from "@/lib/format";

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const cellKey = (day: string, hour: number) => `${day} ${hour}`;

const averages = new Map(dataset.heatmap.map((cell) => [cellKey(cell.day, cell.hour), cell.avg]));
const highest = Math.max(...dataset.heatmap.map((cell) => cell.avg));
/** Horas en las que empezó una caída. */
const incidentCells = new Set(
  dataset.incidents.map((incident) => cellKey(incident.day, hourOf(incident.start))),
);

/** De casi transparente (pocas tiendas) al color completo (el máximo del periodo). */
const intensity = (avg: number) =>
  `color-mix(in oklch, var(--chart-1) ${Math.round(8 + (92 * avg) / highest)}%, transparent)`;

const SCALE_STEPS = [0, 0.25, 0.5, 0.75, 1];

type HeatmapProps = {
  day: string | null;
  onSelect: (day: string | null) => void;
};

/** Pestaña "Patrón": mapa de calor con un renglón por día y una columna por hora. Tocar un día lo filtra. */
export function Heatmap({ day, onSelect }: HeatmapProps) {
  return (
    <div className="space-y-3">
      <p className="text-muted-foreground">
        Promedio de tiendas visibles por día y hora. Toca un día para filtrarlo.
      </p>
      <div
        className="grid items-center gap-px"
        style={{ gridTemplateColumns: "auto repeat(24, minmax(0, 1fr))" }}
      >
        <span />
        {HOURS.map((hour) => (
          <span
            key={hour}
            aria-hidden
            className="text-center text-[0.625rem] leading-5 text-muted-foreground tabular-nums"
          >
            {hour % 3 === 0 ? hour : ""}
          </span>
        ))}

        {dataset.days.map((item) => {
          const selected = item.day === day;
          const dimmed = day !== null && !selected;
          return (
            <Fragment key={item.day}>
              <button
                type="button"
                aria-pressed={selected}
                aria-label={`${formatDay(item.day)}: ${selected ? "quitar el filtro" : "ver solo este día"}`}
                onClick={() => onSelect(selected ? null : item.day)}
                className={`flex h-6 items-center gap-1 rounded-sm pr-2 text-left text-xs whitespace-nowrap tabular-nums outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring ${
                  selected ? "font-semibold text-foreground" : "text-muted-foreground"
                }`}
              >
                {formatDay(item.day)}
                {item.incidents > 0 && (
                  <span aria-hidden className="size-1.5 rounded-full bg-foreground" />
                )}
              </button>
              {HOURS.map((hour) => {
                const avg = averages.get(cellKey(item.day, hour));
                const label = `${formatDay(item.day)}, ${formatHour(hour)}`;
                if (avg === undefined) {
                  return <div key={hour} title={`${label}: sin medición`} className="h-6" />;
                }
                const hasIncident = incidentCells.has(cellKey(item.day, hour));
                const text = `${label}: ${formatNumber(avg)} tiendas visibles${hasIncident ? ", con caída" : ""}`;
                return (
                  <div
                    key={hour}
                    role="img"
                    aria-label={text}
                    title={text}
                    style={{ backgroundColor: intensity(avg) }}
                    className={`h-6 rounded-[2px] transition-opacity hover:outline-2 hover:outline-foreground/60 ${dimmed ? "opacity-35" : ""} ${
                      hasIncident ? "ring-2 ring-foreground ring-inset" : ""
                    }`}
                  />
                );
              })}
            </Fragment>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5 tabular-nums">
          0
          <span aria-hidden className="flex gap-px">
            {SCALE_STEPS.map((step) => (
              <span
                key={step}
                className="h-2.5 w-5 rounded-[2px]"
                style={{ backgroundColor: intensity(step * highest) }}
              />
            ))}
          </span>
          {formatCompact(highest)}
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-[2px] bg-chart-1/60 ring-2 ring-foreground ring-inset" />
          Hora en que empezó una caída
        </span>
        <span>Vacío: sin medición</span>
      </div>
    </div>
  );
}
