"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Incident } from "@/contracts";
import { formatClock, formatDateTime, formatDay, formatDuration, formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BentoCard, BentoGrid } from "./bento";

type IncidentStripProps = {
  day: string | null;
  /** Caídas del filtro actual. */
  incidents: Incident[];
  onSelect: (day: string | null) => void;
};

/** Las caídas del filtro, una tarjeta corta por caída. Tocar "Ver ese día" filtra el tablero. */
export function IncidentStrip({ day, incidents, onSelect }: IncidentStripProps) {
  if (incidents.length === 0) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg border bg-card px-4 py-3 lg:mr-22">
        <p className="text-sm">Sin caídas este día</p>
        <Button variant="outline" size="sm" className="pointer-coarse:h-11" onClick={() => onSelect(null)}>
          Ver todo el periodo
        </Button>
      </div>
    );
  }

  return (
    <section aria-labelledby="incidents-title" className="min-w-0">
      <h2 id="incidents-title" className="sr-only">
        Caídas detectadas
      </h2>
      {/* En computador deja libre la esquina del botón del asistente. */}
      <BentoGrid className="grid gap-3 sm:grid-cols-3 lg:pr-22">
        {incidents.map((incident, index) => (
          <BentoCard key={incident.id} order={index + 7}>
            <article
              aria-label={`Caída del ${formatDateTime(incident.start)}`}
              className="flex h-full flex-col gap-1 rounded-lg border bg-card p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold tabular-nums">
                  {formatDay(incident.day)}, {formatClock(incident.start)} a {formatClock(incident.end)}
                </h3>
                <Badge
                  variant={incident.severity === "alta" ? "default" : "outline"}
                  className={cn(incident.severity === "alta" ? "bg-foreground text-background" : "border-foreground")}
                >
                  Severidad {incident.severity}
                </Badge>
              </div>
              <div className="flex items-end justify-between gap-2">
                <p className="font-display text-3xl leading-none tabular-nums">−{formatPercent(incident.dropPct)}</p>
                {incident.day !== day && (
                  <Button
                    variant="ghost"
                    size="xs"
                    className="pointer-coarse:h-11"
                    onClick={() => onSelect(incident.day)}
                  >
                    Ver ese día
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground tabular-nums">
                De {formatNumber(incident.baseline)} a {formatNumber(incident.lowest)} ·{" "}
                {formatDuration(incident.durationMinutes)}
              </p>
            </article>
          </BentoCard>
        ))}
      </BentoGrid>
    </section>
  );
}
