"use client";

import { useState } from "react";
import {
  Area,
  Brush,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import { type ChartConfig, ChartContainer, ChartTooltip } from "@/components/ui/chart";
import type { Incident, SeriesPoint } from "@/contracts";
import { dataset, seriesFor } from "@/data/availability";
import {
  dayKey,
  formatClock,
  formatCompact,
  formatDateTime,
  formatDay,
  formatDayLong,
  formatNumber,
} from "@/lib/format";
import { useChartDraw } from "./motion";
import { Legend, TooltipBox } from "./panel";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
/** En todo el periodo se pinta un punto cada 20 minutos, para que la gráfica sea ligera. */
const PERIOD_STEP_MINUTES = 20;

/** Un punto de la gráfica. Cuando `avg` es `null` la línea se corta: ahí no hubo medición. */
type ChartPoint = { t: number; avg: number | null; range: [number, number] | null };

const config = {
  avg: { label: "Tiendas visibles", color: "var(--chart-1)" },
} satisfies ChartConfig;

/** Junta los intervalos de 5 minutos en intervalos más largos. */
function downsample(series: SeriesPoint[], stepMs: number): SeriesPoint[] {
  const groups: { point: SeriesPoint; count: number }[] = [];
  for (const point of series) {
    const t = Math.floor(point.t / stepMs) * stepMs;
    const last = groups.at(-1);
    if (last && last.point.t === t) {
      last.point.avg += point.avg;
      last.point.min = Math.min(last.point.min, point.min);
      last.point.max = Math.max(last.point.max, point.max);
      last.count += 1;
    } else {
      groups.push({ point: { ...point, t }, count: 1 });
    }
  }
  return groups.map(({ point, count }) => ({ ...point, avg: Math.round(point.avg / count) }));
}

/** Agrega un punto vacío donde falta medición, para que la línea no una los dos lados del hueco. */
function withBreaks(series: SeriesPoint[], stepMs: number): ChartPoint[] {
  const points: ChartPoint[] = [];
  series.forEach((point, index) => {
    const previous = series[index - 1];
    if (previous && point.t - previous.t > stepMs) {
      points.push({ t: previous.t + stepMs, avg: null, range: null });
    }
    points.push({ t: point.t, avg: point.avg, range: [point.min, point.max] });
  });
  return points;
}

/** Marcas del eje X: el mediodía de cada día, o cada 3 horas si hay un día filtrado. */
function xTicks(day: string | null): number[] {
  if (!day) return dataset.days.map((item) => Date.parse(`${item.day}T12:00:00-05:00`));
  const midnight = Date.parse(`${day}T00:00:00-05:00`);
  return [0, 3, 6, 9, 12, 15, 18, 21].map((hour) => midnight + hour * HOUR);
}

// El eje Y es el mismo en todo el periodo y en cada día, para poder comparar un día con otro.
const Y_STEP = 2_000_000;
const Y_MAX = Math.ceil(dataset.meta.peak.value / 500_000) * 500_000;
const Y_TICKS = Array.from({ length: Math.floor(Y_MAX / Y_STEP) + 1 }, (_, index) => index * Y_STEP);

/** "vie 6 feb" → "vie 6": en el eje el mes sobra. */
const shortDay = (t: number) => formatDay(dayKey(t)).split(" ").slice(0, 2).join(" ");

type TimelineTooltipProps = {
  showRange: boolean;
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: ChartPoint }>;
};

function TimelineTooltip({ showRange, active, payload }: TimelineTooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point || point.avg === null || point.range === null) return null;

  const rows = [{ label: "Tiendas visibles", value: formatNumber(point.avg) }];
  if (showRange) {
    rows.push(
      { label: "Mínimo", value: formatNumber(point.range[0]) },
      { label: "Máximo", value: formatNumber(point.range[1]) },
    );
  }
  return <TooltipBox title={formatDateTime(point.t)} rows={rows} />;
}

type TimelineChartProps = {
  day: string | null;
  /** Caídas del filtro actual. */
  incidents: Incident[];
};

/** Gráfica principal: tiendas visibles en el tiempo, con las caídas marcadas. */
export function TimelineChart({ day, incidents }: TimelineChartProps) {
  // La línea se dibuja al entrar y al cambiar de día.
  const draw = useChartDraw();
  const stepMinutes = day ? dataset.meta.bucketMinutes : PERIOD_STEP_MINUTES;
  const stepMs = stepMinutes * MINUTE;
  const series = day ? seriesFor(day) : downsample(seriesFor(null), stepMs);
  const points = withBreaks(series, stepMs);
  // Huecos sin medición que no son los de la madrugada. Solo con un día filtrado, y solo los que
  // duran al menos un intervalo: uno más corto no alcanza a cortar la línea.
  const gaps = day
    ? dataset.gaps.filter(
        (gap) => !gap.nightly && gap.minutes >= stepMinutes && dayKey(gap.start) === day,
      )
    : [];

  // Zoom: la barra de abajo elige el tramo visible. Con zoom, el eje se ajusta solo.
  const [range, setRange] = useState<{ start: number; end: number } | null>(null);
  const zoomed = range !== null && (range.start > 0 || range.end < points.length - 1);
  const visibleSpan = zoomed ? points[range.end].t - points[range.start].t : Infinity;
  const showClock = day !== null || visibleSpan < 2 * 24 * HOUR;

  const legend: React.ComponentProps<typeof Legend>["items"] = [
    { label: `Promedio cada ${stepMinutes} min`, swatch: "line" },
  ];
  if (day) legend.push({ label: "Entre el mínimo y el máximo", swatch: "band" });
  legend.push({ label: "Caída detectada", swatch: "drop" });
  if (gaps.length > 0) legend.push({ label: "Sin medición", swatch: "gap" });

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <ChartContainer
        config={config}
        className="aspect-auto min-h-40 w-full flex-1"
        role="img"
        aria-label={
          day
            ? `Tiendas visibles el ${formatDayLong(day)}`
            : "Tiendas visibles en todo el periodo"
        }
      >
        <ComposedChart data={points} margin={{ top: 20, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="t"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            ticks={zoomed ? undefined : xTicks(day)}
            tickFormatter={showClock ? formatClock : shortDay}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={8}
          />
          <YAxis
            tickFormatter={formatCompact}
            tickLine={false}
            axisLine={false}
            width={48}
            domain={[0, Y_MAX]}
            ticks={Y_TICKS}
          />
          <ChartTooltip content={<TimelineTooltip showRange={day !== null} />} />
          <Brush
            dataKey="t"
            height={20}
            travellerWidth={8}
            stroke="var(--color-avg)"
            fill="var(--card)"
            tickFormatter={showClock ? formatClock : shortDay}
            onChange={({ startIndex, endIndex }) => {
              if (startIndex !== undefined && endIndex !== undefined) setRange({ start: startIndex, end: endIndex });
            }}
          />

          {gaps.map((gap) => (
            <ReferenceArea
              key={gap.start}
              x1={gap.start}
              x2={gap.end}
              fill="var(--muted-foreground)"
              fillOpacity={0.15}
              stroke="none"
            />
          ))}
          {incidents.map((incident) => (
            <ReferenceArea
              key={incident.id}
              x1={incident.start}
              x2={incident.end}
              fill="var(--ink)"
              fillOpacity={0.14}
              stroke="none"
            />
          ))}
          {/* En 11 días una caída de minutos es más angosta que un píxel: la línea la hace visible. */}
          {incidents.map((incident) => (
            <ReferenceLine
              key={incident.id}
              x={incident.start}
              stroke="var(--ink)"
              strokeWidth={1.5}
              strokeDasharray="4 3"
              label={{
                value: "CAÍDA",
                position: "top",
                fill: "var(--ink)",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "0.12em",
              }}
            />
          ))}

          {day ? (
            <>
              <Area
                key={`range-${day}`}
                dataKey="range"
                type="linear"
                fill="var(--color-avg)"
                fillOpacity={0.25}
                stroke="none"
                activeDot={false}
                {...draw}
              />
              <Line
                key={`avg-${day}`}
                dataKey="avg"
                type="linear"
                stroke="var(--color-avg)"
                strokeWidth={2}
                dot={false}
                {...draw}
              />
            </>
          ) : (
            <Area
              dataKey="avg"
              type="linear"
              stroke="var(--color-avg)"
              strokeWidth={1.5}
              fill="var(--color-avg)"
              fillOpacity={0.12}
              {...draw}
            />
          )}
        </ComposedChart>
      </ChartContainer>
      <Legend items={legend} />
    </div>
  );
}
