"use client";

import { Card, CardContent } from "@/components/ui/card";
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

/** Los cuatro indicadores del filtro actual. Las cifras cuentan hasta su nuevo valor al filtrar. */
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
      // Con caídas, la tarjeta se invierte a tinta: es lo excepcional del tablero.
      alert: incidents.length > 0,
    },
  ];

  return (
    <BentoGrid className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {cards.map((card, index) => (
        <BentoCard key={card.label} order={index + 2}>
          <Card
            size="sm"
            role="group"
            aria-label={card.label}
            className={cn(
              "h-full rounded-lg border ring-0 transition-colors duration-200",
              card.alert && "border-ink bg-ink text-background",
            )}
          >
            <CardContent className="space-y-1.5">
              <p
                className={cn(
                  "text-[0.6875rem] font-semibold tracking-widest uppercase",
                  card.alert ? "opacity-80" : "text-muted-foreground",
                )}
              >
                {card.label}
              </p>
              <p
                className={cn(
                  "font-display text-4xl leading-[0.9] tabular-nums sm:text-[2.75rem]",
                  !card.alert && (card.label === "Caídas detectadas" ? "text-success" : "text-brand"),
                )}
              >
                <CountUp value={card.value} format={card.format} />
              </p>
              <p className={cn("text-xs tabular-nums", card.alert ? "opacity-80" : "text-muted-foreground")}>
                {card.detail}
              </p>
            </CardContent>
          </Card>
        </BentoCard>
      ))}
    </BentoGrid>
  );
}
