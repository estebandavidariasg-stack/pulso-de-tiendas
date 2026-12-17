"use client";

import { useReducedMotion } from "motion/react";
import { Bar, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts";
import { type ChartConfig, ChartContainer, ChartTooltip } from "@/components/ui/chart";
import { dataset } from "@/data/availability";
import { formatCompact, formatDay, formatHour, formatNumber } from "@/lib/format";
import { Legend, Panel, TooltipBox } from "./panel";

/** Una hora del día. Sin medición, el valor no existe y la barra no se pinta. */
type HourRow = { hour: number; selected?: number; period?: number };

const config = {
  selected: { label: "Selección", color: "var(--chart-1)" },
  period: { label: "Promedio del periodo", color: "var(--chart-2)" },
} satisfies ChartConfig;

type HourlyTooltipProps = {
  day: string | null;
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: HourRow }>;
};

function HourlyTooltip({ day, active, payload }: HourlyTooltipProps) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;

  const rows = [];
  if (row.selected !== undefined) {
    rows.push({
      label: day ? formatDay(day) : "Promedio del periodo",
      value: formatNumber(row.selected),
    });
  }
  if (row.period !== undefined) {
    rows.push({ label: "Promedio del periodo", value: formatNumber(row.period) });
  }
  if (rows.length === 0) rows.push({ label: "Sin medición", value: "" });
  return <TooltipBox title={formatHour(row.hour)} rows={rows} />;
}

/** Perfil por hora: promedio de cada hora del día. Con un día filtrado, ese día frente al periodo. */
export function HourlyProfile({ day }: { day: string | null }) {
  const animated = !useReducedMotion();
  const rows: HourRow[] = Array.from({ length: 24 }, (_, hour) => {
    const period = dataset.hours.find((item) => item.hour === hour)?.avg;
    if (!day) return { hour, selected: period };
    const cell = dataset.heatmap.find((item) => item.day === day && item.hour === hour);
    return { hour, selected: cell?.avg, period };
  });

  return (
    <Panel
      id="hourly-title"
      kicker="03 · Ritmo del día"
      title="Perfil por hora"
      description={
        day
          ? `Promedio de cada hora del ${formatDay(day)}, frente al promedio del periodo.`
          : "Promedio de tiendas visibles en cada hora del día."
      }
    >
      <ChartContainer
        config={config}
        className="aspect-auto h-56 w-full"
        role="img"
        aria-label="Promedio de tiendas visibles por hora del día"
      >
        <ComposedChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="hour"
            tickFormatter={(hour: number) => `${hour} h`}
            interval={2}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
          />
          <YAxis tickFormatter={formatCompact} tickLine={false} axisLine={false} width={48} />
          <ChartTooltip content={<HourlyTooltip day={day} />} />
          <Bar
            dataKey="selected"
            fill="var(--color-selected)"
            radius={[3, 3, 0, 0]}
            isAnimationActive={animated}
            animationDuration={400}
            animationEasing="ease-out"
          />
          {day && (
            <Line
              dataKey="period"
              type="linear"
              stroke="var(--color-period)"
              strokeWidth={2}
              dot={{ r: 2, fill: "var(--color-period)" }}
              isAnimationActive={animated}
              animationDuration={500}
              animationEasing="ease-out"
            />
          )}
        </ComposedChart>
      </ChartContainer>
      <Legend
        items={
          day
            ? [
                { label: formatDay(day), swatch: "bar" },
                { label: "Promedio del periodo", swatch: "lineAlt" },
              ]
            : [{ label: "Promedio del periodo", swatch: "bar" }]
        }
      />
    </Panel>
  );
}
