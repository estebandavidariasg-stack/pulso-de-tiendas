"use client";

import type { RangeSummary } from "@/contracts";
import {
  formatClock,
  formatDateTime,
  formatHour,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { CountUp, enter } from "./motion";

/** Los cuatro indicadores del filtro, en una sola banda. Las cifras cuentan hasta su nuevo valor al filtrar. */
export function KpiCards({ summary }: { summary: RangeSummary }) {
  const { peak, avg, busiestHour, incidents } = summary;
  const worstDrop = Math.max(0, ...incidents.map((incident) => incident.dropPct));

  const cards = [
    {
      label: "Pico",
      value: peak.value,
      format: formatNumber,
      // Con un día filtrado basta la hora; en todo el periodo hace falta el día.
      detail: summary.day ? `a las ${formatClock(peak.at)}` : formatDateTime(peak.at),
    },
    {
      label: "Promedio",
      value: avg,
      format: formatNumber,
      detail: "tiendas visibles",
    },
    {
      label: "Hora más fuerte",
      value: busiestHour.hour,
      format: formatHour,
      detail: `${formatNumber(busiestHour.avg)} en promedio`,
    },
    {
      label: "Caídas detectadas",
      value: incidents.length,
      format: formatNumber,
      detail:
        incidents.length > 0
          ? `la mayor, −${formatPercent(worstDrop)}`
          : "ninguna en este filtro",
      // El número de caídas lleva el color del semáforo.
      alert: incidents.length > 0,
    },
  ];

  const worst = incidents.some((incident) => incident.severity === "alta")
    ? "alta"
    : incidents.length > 0
      ? "media"
      : null;
  const dropTone = worst === "alta" ? "text-status-high" : worst === "media" ? "text-warning" : "text-success";

  return (
    <motion.div
      {...enter(2)}
      className="grid grid-cols-2 overflow-hidden rounded-lg border bg-card xl:grid-cols-4 [&>*]:border-border max-xl:[&>*:nth-child(odd)]:border-r max-xl:[&>*:nth-child(-n+2)]:border-b xl:[&>*:not(:last-child)]:border-r"
    >
      {cards.map((card) => (
        <div key={card.label} role="group" aria-label={card.label} className="space-y-1 px-4 py-3">
          <p className="text-[0.6875rem] font-semibold tracking-widest text-muted-foreground uppercase">{card.label}</p>
          <p
            className={cn(
              "font-display text-[2.25rem] leading-none tabular-nums",
              card.alert !== undefined && dropTone,
            )}
          >
            <CountUp value={card.value} format={card.format} />
          </p>
          <p className="text-xs text-muted-foreground tabular-nums">{card.detail}</p>
        </div>
      ))}
    </motion.div>
  );
}
