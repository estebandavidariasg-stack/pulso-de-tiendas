"use client";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { RangeSummary } from "@/contracts";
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

/**
 * Los cuatro indicadores del filtro, en una sola banda. Las cifras cuentan hasta su nuevo valor al
 * filtrar, y cada uno se explica si se deja el cursor encima unos segundos.
 */
export function KpiCards({ summary }: { summary: RangeSummary }) {
  const { peak, avg, busiestHour, incidents } = summary;
  const worstDrop = Math.max(0, ...incidents.map((incident) => incident.dropPct));
  const scope = summary.day ? "de este día" : "de los 11 días";

  const cards = [
    {
      label: "Pico",
      value: peak.value,
      format: formatNumber,
      // Con un día filtrado basta la hora; en todo el periodo hace falta el día.
      detail: summary.day ? `a las ${formatClock(peak.at)}` : formatDateTime(peak.at),
      explain: `El momento ${scope} con más tiendas de Rappi visibles en la app al mismo tiempo.`,
    },
    {
      label: "Promedio",
      value: avg,
      format: formatNumber,
      detail: "tiendas visibles",
      explain: `Cuántas tiendas había visibles, en promedio, en las horas con medición ${scope}.`,
    },
    {
      label: "Hora más fuerte",
      value: busiestHour.hour,
      format: formatHour,
      detail: `${formatNumber(busiestHour.avg)} en promedio`,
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
  const dropTone = worst === "alta" ? "text-status-high" : worst === "media" ? "text-warning" : "text-success";

  return (
    <TooltipProvider delay={EXPLAIN_DELAY_MS}>
      <BentoGrid className="grid grid-cols-2 overflow-hidden rounded-lg border bg-card xl:grid-cols-4 [&>*]:border-border max-xl:[&>*:nth-child(odd)]:border-r max-xl:[&>*:nth-child(-n+2)]:border-b xl:[&>*:not(:last-child)]:border-r">
        {cards.map((card, index) => (
          <BentoCard key={card.label} order={index + 2} className="rounded-none">
            <Tooltip>
              <TooltipTrigger
                render={
                  <div
                    role="group"
                    aria-label={card.label}
                    tabIndex={0}
                    className="h-full space-y-1 px-4 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
                  />
                }
              >
                <p className="text-[0.6875rem] font-semibold tracking-widest text-muted-foreground uppercase">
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
                <p className="text-xs text-muted-foreground tabular-nums">{card.detail}</p>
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
