"use client";

import { MinusIcon, PlusIcon, RotateCcwIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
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
import { cn } from "@/lib/utils";
import { useChartDraw } from "./motion";
import { Legend, TooltipBox } from "./panel";

const MINUTE = 60_000;
const WEEK = 7 * 24 * 60 * MINUTE;
const HOUR = 60 * MINUTE;
/** La lupa no acerca a menos de media hora. */
const MIN_SPAN = 30 * 60_000;
/** Márgenes del área de dibujo: el eje Y a la izquierda y un respiro a la derecha. */
const PLOT_LEFT = 48;
const PLOT_RIGHT = 8;
/** En todo el periodo se pinta un punto cada 20 minutos, para que la gráfica sea ligera. */
const PERIOD_STEP_MINUTES = 20;

/** Un punto de la gráfica. Cuando `avg` es `null` la línea se corta: ahí no hubo medición. */
type ChartPoint = { t: number; avg: number | null; range: [number, number] | null; prev?: number | null };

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
  const fullSeries = day ? seriesFor(day) : seriesFor(null);
  const fullRange: [number, number] = [fullSeries[0].t, fullSeries[fullSeries.length - 1].t];

  // Lupa: la rueda acerca o aleja alrededor del cursor y arrastrar mueve el tramo de lado a lado.
  // `view` es el tramo visible; `null` es todo.
  const [view, setView] = useState<[number, number] | null>(null);
  const [x0, x1] = view ?? fullRange;
  const span = x1 - x0;
  const zoomed = view !== null;

  // Con poco tramo a la vista, se pasa a la serie de 5 minutos: hay más detalle que mostrar.
  const detailed = day !== null || span < 3 * 24 * HOUR;
  const stepMinutes = detailed ? dataset.meta.bucketMinutes : PERIOD_STEP_MINUTES;
  const stepMs = stepMinutes * MINUTE;
  const series = detailed ? fullSeries : downsample(fullSeries, stepMs);
  // Esperado vs. real: con un día filtrado, el mismo día de la semana anterior corrido 7 días.
  const prevDay = day ? dayKey(Date.parse(`${day}T12:00:00-05:00`) - WEEK) : null;
  const hasPrev = prevDay !== null && dataset.days.some((item) => item.day === prevDay);
  const prevByTime = new Map(hasPrev ? seriesFor(prevDay).map((point) => [point.t + WEEK, point.avg]) : []);
  const points = withBreaks(series, stepMs).map((point) => ({ ...point, prev: prevByTime.get(point.t) ?? null }));
  const showClock = day !== null || span < 2 * 24 * HOUR;
  // Con zoom de varios días, cada marca dice día y hora para que no se repita "dom 8, dom 8".
  const tickLabel = showClock ? formatClock : zoomed ? (t: number) => `${shortDay(t)} ${formatClock(t)}` : shortDay;

  const zoomTo = (nextSpan: number, anchor: number, anchorRatio: number) => {
    const fullSpan = fullRange[1] - fullRange[0];
    const clamped = Math.min(fullSpan, Math.max(MIN_SPAN, nextSpan));
    if (clamped >= fullSpan) return setView(null);
    let start = anchor - clamped * anchorRatio;
    start = Math.min(Math.max(start, fullRange[0]), fullRange[1] - clamped);
    setView([start, start + clamped]);
  };
  const zoomBy = (factor: number) => zoomTo(span * factor, x0 + span / 2, 0.5);

  // La rueda necesita un escuchador no pasivo para que no mueva la página mientras se acerca.
  const areaRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef({ x0, span, zoomTo });
  useEffect(() => {
    viewRef.current = { x0, span, zoomTo };
  });
  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const { x0: start, span: width, zoomTo: zoom } = viewRef.current;
      const rect = area.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left - PLOT_LEFT) / (rect.width - PLOT_LEFT - PLOT_RIGHT)));
      zoom(width * (event.deltaY > 0 ? 1.25 : 0.8), start + width * ratio, ratio);
    };
    area.addEventListener("wheel", onWheel, { passive: false });
    return () => area.removeEventListener("wheel", onWheel);
  }, []);

  const drag = useRef<{ x: number; start: number } | null>(null);
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    drag.current = { x: event.clientX, start: x0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !areaRef.current) return;
    const width = areaRef.current.getBoundingClientRect().width - PLOT_LEFT - PLOT_RIGHT;
    const shift = ((drag.current.x - event.clientX) / width) * span;
    const start = Math.min(Math.max(drag.current.start + shift, fullRange[0]), fullRange[1] - span);
    setView([start, start + span]);
  };
  const endDrag = () => {
    drag.current = null;
  };

  // Huecos sin medición que no son los de la madrugada. Solo con un día filtrado, y solo los que
  // duran al menos un intervalo: uno más corto no alcanza a cortar la línea.
  const gaps = day
    ? dataset.gaps.filter(
        (gap) => !gap.nightly && gap.minutes >= stepMinutes && dayKey(gap.start) === day,
      )
    : [];

  const legend: React.ComponentProps<typeof Legend>["items"] = [
    { label: `Cada ${stepMinutes} min`, swatch: "line" },
  ];
  if (day) legend.push({ label: "Mínimo y máximo", swatch: "band" });
  // El mismo día de la semana, siete días antes.
  if (hasPrev) legend.push({ label: "Semana anterior", swatch: "prev" });
  legend.push({ label: "Caída", swatch: "drop" });
  if (gaps.length > 0) legend.push({ label: "Sin medición", swatch: "gap" });

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div
        ref={areaRef}
        className={cn("flex min-h-0 flex-1 touch-pan-y flex-col", zoomed && "cursor-grab active:cursor-grabbing")}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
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
        <ComposedChart data={points.filter((point) => point.t >= x0 - stepMs && point.t <= x1 + stepMs)} margin={{ top: 20, right: PLOT_RIGHT, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="t"
            type="number"
            scale="time"
            domain={[x0, x1]}
            allowDataOverflow
            ticks={zoomed ? undefined : xTicks(day)}
            tickFormatter={tickLabel}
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

          {gaps.map((gap) => (
            <ReferenceArea
              key={gap.start}
              x1={gap.start}
              x2={gap.end}
              fill="var(--muted-foreground)"
              fillOpacity={0.15}
              stroke="none"
              ifOverflow="hidden"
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
              ifOverflow="hidden"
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
              {hasPrev && (
                <Line
                  key={`prev-${day}`}
                  dataKey="prev"
                  type="linear"
                  stroke="var(--muted-foreground)"
                  strokeWidth={1.25}
                  strokeDasharray="4 3"
                  dot={false}
                  activeDot={false}
                  connectNulls={false}
                  {...draw}
                />
              )}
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
      </div>
      {/* Leyenda a la izquierda y lupa a la derecha. En celular la lupa sube y la leyenda va en dos columnas. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Legend
          items={legend}
          className="order-2 w-full max-sm:grid max-sm:grid-cols-2 sm:order-1 sm:w-auto sm:flex-1"
        />
        <div
          role="group"
          aria-label="Lupa"
          className="order-1 ml-auto flex shrink-0 items-center divide-x overflow-hidden rounded-md border bg-card sm:order-2"
        >
          {zoomed && (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Ver todo"
              title="Ver todo"
              className="rounded-none pointer-coarse:size-10"
              onClick={() => setView(null)}
            >
              <RotateCcwIcon aria-hidden />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Alejar"
            title="Alejar"
            className="rounded-none pointer-coarse:size-10"
            disabled={!zoomed}
            onClick={() => zoomBy(1.6)}
          >
            <MinusIcon aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Acercar"
            title="Acercar"
            className="rounded-none pointer-coarse:size-10"
            disabled={span <= MIN_SPAN}
            onClick={() => zoomBy(0.6)}
          >
            <PlusIcon aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  );
}
