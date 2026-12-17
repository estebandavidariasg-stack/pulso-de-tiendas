"use client";

import { ArrowUpRightIcon, CheckIcon } from "lucide-react";
import { motion } from "motion/react";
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
import { EASE } from "./motion";
import { Quadrant } from "./panel";

// La barra de peso se mide contra la caída más cara de todo el periodo.
const maxLost = Math.max(...dataset.incidents.map(lostStoreHours));

/** Semáforo: alta en rojo, media en ámbar. */
const TONE = {
  alta: { mark: "text-status-high", bar: "bg-status-high", label: "Alta" },
  media: { mark: "text-status-medium", bar: "bg-status-medium", label: "Media" },
} as const;

/** La caída minuto a minuto: la curva, el nivel previo punteado y la franja que duró. */
function DropShape({ incident }: { incident: Incident }) {
  const points = incident.detail;
  const low = Math.min(incident.lowest, ...points.map((point) => point.value)) * 0.85;
  const high = Math.max(incident.baseline, ...points.map((point) => point.value)) * 1.04;
  const first = points[0].t;
  const span = points[points.length - 1].t - first;
  const x = (t: number) => ((t - first) / span) * 100;
  const y = (value: number) => (1 - (value - low) / (high - low)) * 100;
  const line = points
    .map((point, index) => `${index ? "L" : "M"}${x(point.t).toFixed(2)},${y(point.value).toFixed(2)}`)
    .join(" ");

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="h-full w-full overflow-visible">
      <rect
        x={x(incident.start)}
        y="0"
        width={x(incident.end) - x(incident.start)}
        height="100"
        className="fill-current opacity-10"
      />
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
 * Cuadrante "Caídas": un ranking de la más cara a la más barata en horas-tienda. Es el mismo diseño
 * con 1, 3 o 300 caídas: con pocas, las filas crecen; con muchas, la lista se desliza por dentro.
 */
export function IncidentStrip({ day, incidents, onSelect }: IncidentStripProps) {
  const ranked = [...incidents].sort((a, b) => lostStoreHours(b) - lostStoreHours(a));

  return (
    <Quadrant id="incidents-title" title="Caídas" caption="De la más cara a la más barata, en horas-tienda perdidas">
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
        <ol className="flex h-full flex-col divide-y overflow-y-auto">
          {ranked.map((incident, index) => {
            const lost = lostStoreHours(incident);
            const tone = TONE[incident.severity];
            return (
              <li key={incident.id} className="flex min-h-14 flex-1">
                <article
                  aria-label={`Caída del ${formatDateTime(incident.start)}`}
                  className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 py-2 sm:grid-cols-[auto_minmax(0,9rem)_minmax(0,1fr)_auto]"
                >
                  <span aria-hidden className={cn("size-2.5 rounded-full bg-current", tone.mark)} />
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold tabular-nums">
                      {formatDay(incident.day)} · {formatClock(incident.start)}
                    </h3>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {formatDuration(incident.durationMinutes)} · <span className={tone.mark}>{tone.label}</span>
                    </p>
                    <p className="sr-only">
                      De {formatNumber(incident.baseline)} a {formatNumber(incident.lowest)} tiendas en{" "}
                      {formatDuration(incident.durationMinutes)}
                    </p>
                  </div>

                  {/* La forma de la caída. En celular se omite: no cabe. */}
                  <div className={cn("hidden h-full max-h-28 min-h-8 sm:block", tone.mark)}>
                    <DropShape incident={incident} />
                  </div>

                  {/* Cuánto costó, con su peso frente a la más cara. */}
                  <div className="flex items-center gap-2">
                    <div className="w-28 text-right">
                      <p className="font-display text-2xl leading-none tabular-nums">−{formatPercent(incident.dropPct)}</p>
                      <p className="mt-1 text-xs font-medium whitespace-nowrap tabular-nums">
                        ≈ {formatAmount(lost)} h-tienda
                      </p>
                      <span className="mt-1 block h-1 overflow-hidden rounded-full bg-muted">
                        <motion.span
                          className={cn("block h-full origin-left rounded-full", tone.bar)}
                          style={{ width: `${(lost / maxLost) * 100}%` }}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.6, delay: 0.4 + index * 0.08, ease: EASE }}
                        />
                      </span>
                    </div>
                    {incident.day !== day ? (
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Ver ese día"
                        title="Ver ese día"
                        className="pointer-coarse:size-11"
                        onClick={() => onSelect(incident.day)}
                      >
                        <ArrowUpRightIcon aria-hidden />
                      </Button>
                    ) : (
                      <span className="size-6" />
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      )}
    </Quadrant>
  );
}
