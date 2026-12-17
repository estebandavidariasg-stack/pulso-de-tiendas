"use client";

import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Incident } from "@/contracts";
import { dataset, lostStoreHours } from "@/data/availability";
import {
  formatAmount,
  formatClock,
  formatDateTime,
  formatDay,
  formatDuration,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { BentoCard, BentoGrid } from "./bento";
import { EASE } from "./motion";
import { Quadrant } from "./panel";

// La barra de impacto se mide contra la peor caída de todo el periodo.
const maxLost = Math.max(...dataset.incidents.map(lostStoreHours));

type IncidentStripProps = {
  day: string | null;
  /** Caídas del filtro actual. */
  incidents: Incident[];
  onSelect: (day: string | null) => void;
};

/**
 * Cuadrante "Caídas": una fila por caída. La barra muestra cuántas horas-tienda costó cada una,
 * así se ve de un vistazo cuál pesó más.
 */
export function IncidentStrip({ day, incidents, onSelect }: IncidentStripProps) {
  return (
    <Quadrant id="incidents-title" title="Caídas" caption="Impacto en horas-tienda perdidas">
      {incidents.length === 0 ? (
        <div className="flex h-full flex-col items-start justify-center gap-2">
          <p className="text-sm">Sin caídas este día</p>
          <Button variant="outline" size="sm" className="pointer-coarse:h-11" onClick={() => onSelect(null)}>
            Ver todo el periodo
          </Button>
        </div>
      ) : (
        <BentoGrid className="grid gap-2">
          {incidents.map((incident, index) => {
            const lost = lostStoreHours(incident);
            return (
              <BentoCard key={incident.id} order={index + 7}>
                <article
                  aria-label={`Caída del ${formatDateTime(incident.start)}`}
                  className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 overflow-hidden rounded-lg border bg-card px-3 pt-2 pb-2.5"
                >
                  <p className="row-span-2 font-display text-[1.75rem] leading-none tabular-nums">
                    −{formatPercent(incident.dropPct)}
                  </p>
                  <div className="flex min-w-0 items-center gap-2">
                    <h3 className="truncate text-xs font-semibold tabular-nums">
                      {formatDay(incident.day)}, {formatClock(incident.start)} a {formatClock(incident.end)}
                    </h3>
                    <Badge
                      variant={incident.severity === "alta" ? "default" : "outline"}
                      className={cn(
                        "shrink-0",
                        incident.severity === "alta" ? "bg-foreground text-background" : "border-foreground",
                      )}
                    >
                      {incident.severity === "alta" ? "Alta" : "Media"}
                    </Badge>
                  </div>
                  <p className="text-right text-xs font-semibold whitespace-nowrap tabular-nums">
                    ≈ {formatAmount(lost)} h-tienda
                  </p>
                  <p className="truncate text-xs text-muted-foreground tabular-nums">
                    De {formatNumber(incident.baseline)} a {formatNumber(incident.lowest)} tiendas en{" "}
                    {formatDuration(incident.durationMinutes)}
                  </p>
                  {incident.day !== day ? (
                    <Button
                      variant="ghost"
                      size="xs"
                      className="justify-self-end pointer-coarse:h-11"
                      onClick={() => onSelect(incident.day)}
                    >
                      Ver ese día
                    </Button>
                  ) : (
                    <span />
                  )}
                  {/* La línea del borde inferior: su largo es el peso de la caída en horas-tienda. */}
                  <motion.span
                    aria-hidden
                    className="absolute bottom-0 left-0 h-1 origin-left rounded-r-full bg-brand"
                    style={{ width: `${(lost / maxLost) * 100}%` }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.6, delay: 0.4 + index * 0.08, ease: EASE }}
                  />
                </article>
              </BentoCard>
            );
          })}
        </BentoGrid>
      )}
    </Quadrant>
  );
}
