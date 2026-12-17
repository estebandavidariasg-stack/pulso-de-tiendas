"use client";

import { ArrowUpRightIcon, CheckIcon } from "lucide-react";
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

// La línea de impacto se mide contra la peor caída de todo el periodo.
const maxLost = Math.max(...dataset.incidents.map(lostStoreHours));

/** Semáforo: alta en rojo, media en ámbar. El color de la marca (`text-*`) pinta la curva y la línea. */
const TONE = {
  alta: { mark: "text-status-high", badge: "border-transparent bg-status-high text-white", label: "Alta" },
  media: {
    mark: "text-status-medium",
    badge: "border-status-medium bg-status-medium/15 text-warning",
    label: "Media",
  },
} as const;

/**
 * La caída minuto a minuto: la curva, el nivel previo punteado y la franja que duró.
 * Se dibuja con SVG simple para que quepa en cualquier alto.
 */
function DropShape({ incident }: { incident: Incident }) {
  const points = incident.detail;
  const low = Math.min(incident.lowest, ...points.map((point) => point.value)) * 0.85;
  const high = Math.max(incident.baseline, ...points.map((point) => point.value)) * 1.04;
  const first = points[0].t;
  const span = points[points.length - 1].t - first;
  const x = (t: number) => ((t - first) / span) * 100;
  const y = (value: number) => (1 - (value - low) / (high - low)) * 100;
  const line = points.map((point, index) => `${index ? "L" : "M"}${x(point.t).toFixed(2)},${y(point.value).toFixed(2)}`).join(" ");

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="h-full w-full overflow-visible">
      <rect x={x(incident.start)} y="0" width={x(incident.end) - x(incident.start)} height="100" className="fill-current opacity-10" />
      <line
        x1="0"
        x2="100"
        y1={y(incident.baseline)}
        y2={y(incident.baseline)}
        className="stroke-muted-foreground"
        strokeDasharray="3 3"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
      <path d={`${line} L100,100 L0,100 Z`} className="fill-current opacity-15" />
      <motion.path
        d={line}
        fill="none"
        className="stroke-current"
        strokeWidth="1.75"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
      />
    </svg>
  );
}

type IncidentStripProps = {
  day: string | null;
  /** Caídas del filtro actual. */
  incidents: Incident[];
  onSelect: (day: string | null) => void;
};

/**
 * Cuadrante "Caídas": una tarjeta por caída que se reparte el espacio. Con una sola caída, su curva
 * ocupa todo el cuadrante; sin caídas, un estado tranquilo en verde.
 */
export function IncidentStrip({ day, incidents, onSelect }: IncidentStripProps) {
  return (
    <Quadrant id="incidents-title" title="Caídas" caption="Minuto a minuto, con su impacto en horas-tienda">
      {incidents.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center gap-3 py-4 text-center">
          <span className="grid size-10 place-items-center rounded-full bg-status-ok/15 text-success">
            <CheckIcon aria-hidden className="size-5" />
          </span>
          <div className="space-y-0.5">
            <p className="text-sm font-medium">Sin caídas este día</p>
            <p className="text-xs text-muted-foreground">Las tiendas se mantuvieron visibles todo el día.</p>
          </div>
          <Button variant="outline" size="sm" className="pointer-coarse:h-11" onClick={() => onSelect(null)}>
            Ver todo el periodo
          </Button>
        </div>
      ) : (
        <BentoGrid className="grid h-full auto-rows-fr gap-3 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] sm:auto-rows-auto">
          {incidents.map((incident, index) => {
            const lost = lostStoreHours(incident);
            const tone = TONE[incident.severity];
            return (
              <BentoCard key={incident.id} order={index + 7} className="h-full">
                <article
                  aria-label={`Caída del ${formatDateTime(incident.start)}`}
                  className="relative flex h-full flex-col gap-1.5 overflow-hidden rounded-lg border bg-card px-3 pt-2.5 pb-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display text-[1.75rem] leading-none tabular-nums">−{formatPercent(incident.dropPct)}</p>
                    <Badge variant="outline" className={cn("shrink-0", tone.badge)}>
                      {tone.label}
                    </Badge>
                  </div>

                  <div className={cn("min-h-12 flex-1", tone.mark)}>
                    <DropShape incident={incident} />
                  </div>

                  <div className="space-y-0.5">
                    <h3 className="text-xs font-semibold tabular-nums">
                      {formatDay(incident.day)}, {formatClock(incident.start)} a {formatClock(incident.end)}
                    </h3>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      De {formatNumber(incident.baseline)} a {formatNumber(incident.lowest)} tiendas en{" "}
                      {formatDuration(incident.durationMinutes)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold whitespace-nowrap tabular-nums">≈ {formatAmount(lost)} h-tienda</p>
                    {incident.day !== day && (
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Ver ese día"
                        title="Ver ese día"
                        className="-mr-1 shrink-0 pointer-coarse:size-11"
                        onClick={() => onSelect(incident.day)}
                      >
                        <ArrowUpRightIcon aria-hidden />
                      </Button>
                    )}
                  </div>

                  {/* La línea del borde inferior: su largo es el peso de la caída en horas-tienda. */}
                  <motion.span
                    aria-hidden
                    className={cn("absolute bottom-0 left-0 h-1 origin-left rounded-r-full bg-current", tone.mark)}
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
