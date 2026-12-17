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

/** Con más caídas que esto, las tarjetas no caben: se pasa a una lista ordenada por costo. */
const LIST_FROM = 3;

/** Lista compacta: una fila por caída, de la más cara a la más barata, con su mini curva. */
function IncidentList({ incidents, day, onSelect }: IncidentStripProps) {
  const sorted = [...incidents].sort((a, b) => lostStoreHours(b) - lostStoreHours(a));
  return (
    <ul className="h-full space-y-1.5 overflow-y-auto pr-1">
      {sorted.map((incident) => {
        const tone = TONE[incident.severity];
        return (
          <li key={incident.id}>
            <article
              aria-label={`Caída del ${formatDateTime(incident.start)}`}
              className="grid grid-cols-[auto_minmax(0,1fr)_5rem_auto_auto] items-center gap-3 rounded-lg bg-card px-3 py-1.5 text-card-foreground shadow-sm"
            >
              <span aria-hidden className={cn("size-2 rounded-full bg-current", tone.mark)} />
              <h3 className="truncate text-xs font-semibold tabular-nums">
                {formatDay(incident.day)} · {formatClock(incident.start)}
                <span className="sr-only">, severidad {incident.severity}</span>
              </h3>
              <div className={cn("h-6", tone.mark)}>
                <DropShape incident={incident} />
              </div>
              <p className="text-right text-xs tabular-nums">
                <span className="font-semibold">−{formatPercent(incident.dropPct)}</span>{" "}
                <span className="text-muted-foreground">≈ {formatAmount(lostStoreHours(incident))} h-tienda</span>
              </p>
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
                <span />
              )}
            </article>
          </li>
        );
      })}
    </ul>
  );
}

type IncidentStripProps = {
  day: string | null;
  /** Caídas del filtro actual. */
  incidents: Incident[];
  onSelect: (day: string | null) => void;
};

/**
 * Cuadrante "Caídas". Cada tarjeta se lee de arriba abajo: cuándo, la forma de la caída y cuánto
 * costó. Con varias caídas van una al lado de otra; con una sola, ocupa el cuadrante y suma el detalle.
 */
export function IncidentStrip({ day, incidents, onSelect }: IncidentStripProps) {
  const single = incidents.length === 1;

  return (
    <Quadrant id="incidents-title" title="Caídas" caption="Minuto a minuto y su costo en horas-tienda" tone="summary">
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
      ) : incidents.length > LIST_FROM ? (
        <IncidentList incidents={incidents} day={day} onSelect={onSelect} />
      ) : (
        <BentoGrid className="grid gap-3 sm:h-full sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
          {incidents.map((incident, index) => {
            const lost = lostStoreHours(incident);
            const tone = TONE[incident.severity];
            return (
              <BentoCard key={incident.id} order={index + 7} className="h-full">
                <article
                  aria-label={`Caída del ${formatDateTime(incident.start)}`}
                  className="relative flex h-full flex-col gap-2 overflow-hidden rounded-lg border-transparent bg-card px-3 pt-2.5 pb-3 text-card-foreground shadow-md"
                >
                  {/* Cuándo */}
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="flex min-w-0 items-center gap-1.5 text-xs font-semibold tabular-nums">
                      {/* Con varias tarjetas, la severidad es un punto del semáforo; con una sola, la insignia. */}
                      {!single && <span aria-hidden className={cn("size-2 shrink-0 rounded-full bg-current", tone.mark)} />}
                      <span className="truncate">
                        {formatDay(incident.day)} · {formatClock(incident.start)}
                        {single && ` a ${formatClock(incident.end)}`}
                      </span>
                      {!single && <span className="sr-only">, severidad {incident.severity}</span>}
                    </h3>
                    {single && (
                      <Badge variant="outline" className={cn("shrink-0", tone.badge)}>
                        {tone.label}
                      </Badge>
                    )}
                  </div>

                  {/* La forma */}
                  <div className={cn("h-24 sm:h-auto sm:min-h-10 sm:flex-1", tone.mark)}>
                    <DropShape incident={incident} />
                  </div>

                  {/* Cuánto */}
                  <div className="flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display text-2xl leading-none tabular-nums">
                        −{formatPercent(incident.dropPct)}
                      </p>
                      <p className="mt-1 text-xs font-medium whitespace-nowrap tabular-nums">
                        ≈ {formatAmount(lost)} h-tienda
                      </p>
                    </div>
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
                  {/* El detalle completo, solo cuando hay espacio: una sola caída en el cuadrante. */}
                  {single ? (
                    <p className="text-xs text-muted-foreground tabular-nums">
                      De {formatNumber(incident.baseline)} a {formatNumber(incident.lowest)} tiendas en{" "}
                      {formatDuration(incident.durationMinutes)}
                    </p>
                  ) : (
                    <p className="sr-only">
                      De {formatNumber(incident.baseline)} a {formatNumber(incident.lowest)} tiendas en{" "}
                      {formatDuration(incident.durationMinutes)}
                    </p>
                  )}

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
