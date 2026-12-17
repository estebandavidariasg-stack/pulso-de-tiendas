"use client";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { RangeSummary } from "@/contracts";
import { dataset, severityOf } from "@/data/availability";
import {
  formatClock,
  formatDateTime,
  formatHour,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { BentoCard, BentoGrid } from "./bento";
import { CountUp } from "./motion";

/** Tiempo con el cursor encima antes de que aparezca la explicación. */
const EXPLAIN_DELAY_MS = 3000;

/** Línea mínima de tendencia: un valor por día (o por hora). El punto marca el día filtrado. */
function Trend({ values, highlight }: { values: number[]; highlight: number | null }) {
  const max = Math.max(...values);
  const x = (index: number) => (index / (values.length - 1)) * 100;
  const y = (value: number) => 26 - (value / max) * 22;
  const line = values.map((value, index) => `${index ? "L" : "M"}${x(index).toFixed(1)},${y(value).toFixed(1)}`).join(" ");
  return (
    <svg viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden className="h-7 w-full overflow-visible text-white/85">
      <path d={line} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      {highlight !== null && (
        <circle cx={x(highlight)} cy={y(values[highlight])} r="2.5" className="fill-white" vectorEffect="non-scaling-stroke" />
      )}
    </svg>
  );
}

/** Caídas por día como barras finas con el color del semáforo. */
function DropBars({ highlight }: { highlight: number | null }) {
  return (
    <div aria-hidden className="flex h-7 items-end gap-1">
      {dataset.days.map((item, index) => {
        const severity = severityOf(item.day);
        return (
          <span
            key={item.day}
            className={cn(
              "flex-1 rounded-[1px]",
              severity === "alta" ? "h-full bg-status-high" : severity === "media" ? "h-2/3 bg-status-medium" : "h-1 bg-status-ok/50",
              highlight !== null && highlight !== index && "opacity-35",
            )}
          />
        );
      })}
    </div>
  );
}

/** "+4,0 % vs. el periodo", en verde si sube y en rojo si baja. */
function Versus({ value, reference }: { value: number; reference: number }) {
  const change = (value / reference - 1) * 100;
  return (
    <span className={cn("font-medium", change >= 0 ? "text-status-ok" : "text-status-high-on-ink")}>
      {change >= 0 ? "▲" : "▼"} {formatPercent(Math.abs(change))}
      <span className="font-normal text-white/70"> vs. el periodo</span>
    </span>
  );
}

/**
 * Los cuatro indicadores del filtro, en una sola banda. Cada uno lleva su tendencia en los 11 días
 * y, con un día filtrado, su comparación con el periodo. Se explican al dejar el cursor encima.
 */
export function KpiCards({ summary }: { summary: RangeSummary }) {
  const { peak, avg, busiestHour, incidents } = summary;
  const worstDrop = Math.max(0, ...incidents.map((incident) => incident.dropPct));
  const scope = summary.day ? "de este día" : "de los 11 días";
  const dayIndex = summary.day ? dataset.days.findIndex((item) => item.day === summary.day) : null;
  const hours = Array.from({ length: 24 }, (_, hour) =>
    summary.day
      ? (dataset.heatmap.find((cell) => cell.day === summary.day && cell.hour === hour)?.avg ?? 0)
      : (dataset.hours.find((item) => item.hour === hour)?.avg ?? 0),
  );

  const cards = [
    {
      label: "Pico",
      value: peak.value,
      format: formatNumber,
      // Con un día filtrado basta la hora; en todo el periodo hace falta el día.
      detail: summary.day ? (
        <Versus value={peak.value} reference={dataset.meta.peak.value} />
      ) : (
        formatDateTime(peak.at)
      ),
      chart: <Trend values={dataset.days.map((item) => item.max)} highlight={dayIndex} />,
      explain: `El momento ${scope} con más tiendas de Rappi visibles en la app al mismo tiempo${summary.day ? `, a las ${formatClock(peak.at)}` : ""}.`,
    },
    {
      label: "Promedio",
      value: avg,
      format: formatNumber,
      detail: summary.day ? <Versus value={avg} reference={dataset.meta.avg} /> : "tiendas visibles",
      chart: <Trend values={dataset.days.map((item) => item.avg)} highlight={dayIndex} />,
      explain: `Cuántas tiendas había visibles, en promedio, en las horas con medición ${scope}.`,
    },
    {
      label: "Hora más fuerte",
      value: busiestHour.hour,
      format: formatHour,
      detail: `${formatNumber(busiestHour.avg)} en promedio`,
      chart: <Trend values={hours} highlight={busiestHour.hour} />,
      explain: `La hora del día que, en promedio, tuvo más tiendas visibles ${scope}.`,
    },
    {
      label: "Caídas detectadas",
      value: incidents.length,
      format: formatNumber,
      detail:
        incidents.length > 0
          ? `la mayor, −${formatPercent(worstDrop)}`
          : "ninguna en este filtro",
      chart: <DropBars highlight={dayIndex} />,
      explain:
        "Bajas repentinas de más del 20 % frente a los 10 minutos anteriores. Rojo: hubo una caída alta; ámbar: solo medias; verde: ninguna.",
      // El número de caídas lleva el color del semáforo.
      alert: incidents.length > 0,
    },
  ];

  const worst = incidents.some((incident) => incident.severity === "alta")
    ? "alta"
    : incidents.length > 0
      ? "media"
      : null;
  const dropTone = worst === "alta" ? "text-status-high-on-ink" : worst === "media" ? "text-status-medium" : "text-status-ok";

  return (
    <TooltipProvider delay={EXPLAIN_DELAY_MS}>
      <BentoGrid className="grid grid-cols-2 overflow-hidden rounded-lg bg-summary text-white xl:grid-cols-4 [&>*]:border-white/15 max-xl:[&>*:nth-child(odd)]:border-r max-xl:[&>*:nth-child(-n+2)]:border-b xl:[&>*:not(:last-child)]:border-r">
        {cards.map((card, index) => (
          <BentoCard key={card.label} order={index + 2} className="rounded-none">
            <Tooltip>
              <TooltipTrigger
                render={
                  <div
                    role="group"
                    aria-label={card.label}
                    tabIndex={0}
                    className="grid h-full grid-cols-1 items-end gap-x-3 gap-y-1 px-4 py-3 outline-none sm:grid-cols-[minmax(0,1fr)_5.5rem] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
                  />
                }
              >
                <p className="text-[0.6875rem] font-semibold sm:col-span-2 tracking-widest text-white/70 uppercase">
                  {card.label}
                </p>
                <p
                  className={cn(
                    "font-display text-[2.25rem] leading-none tabular-nums",
                    card.alert !== undefined && dropTone,
                  )}
                >
                  <CountUp value={card.value} format={card.format} />
                </p>
                {/* En celular la celda es angosta: la tendencia se queda para pantallas más grandes. */}
                <div className="hidden self-center sm:block">{card.chart}</div>
                <p className="truncate text-xs text-white/70 tabular-nums sm:col-span-2">{card.detail}</p>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-64 flex-col items-start gap-1 px-3 py-2.5 text-left">
                <span className="font-semibold">{card.label}</span>
                <span className="leading-relaxed opacity-85">{card.explain}</span>
              </TooltipContent>
            </Tooltip>
          </BentoCard>
        ))}
      </BentoGrid>
    </TooltipProvider>
  );
}
