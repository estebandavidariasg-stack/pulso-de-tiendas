import { Card, CardContent } from "@/components/ui/card";
import type { RangeSummary } from "@/contracts";
import {
  formatClock,
  formatDateTime,
  formatHour,
  formatNumber,
  formatPercent,
} from "@/lib/format";

/** Los cuatro indicadores del filtro actual. */
export function KpiCards({ summary }: { summary: RangeSummary }) {
  const { peak, avg, busiestHour, incidents } = summary;
  const worstDrop = Math.max(0, ...incidents.map((incident) => incident.dropPct));

  const cards = [
    {
      label: "Pico",
      value: formatNumber(peak.value),
      // Con un día filtrado basta la hora; en todo el periodo hace falta el día.
      detail: summary.day ? `a las ${formatClock(peak.at)}` : formatDateTime(peak.at),
    },
    {
      label: "Promedio",
      value: formatNumber(avg),
      detail: "tiendas visibles",
    },
    {
      label: "Hora más fuerte",
      value: formatHour(busiestHour.hour),
      detail: `${formatNumber(busiestHour.avg)} en promedio`,
    },
    {
      label: "Caídas detectadas",
      value: formatNumber(incidents.length),
      detail:
        incidents.length > 0
          ? `la mayor, −${formatPercent(worstDrop)}`
          : "ninguna en este filtro",
      alert: incidents.length > 0,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label} size="sm" role="group" aria-label={card.label}>
          <CardContent className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{card.label}</p>
            <p
              className={`text-xl font-semibold tracking-tight tabular-nums sm:text-2xl ${card.alert ? "text-destructive" : ""}`}
            >
              {card.value}
            </p>
            <p className="text-xs text-muted-foreground tabular-nums">{card.detail}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
