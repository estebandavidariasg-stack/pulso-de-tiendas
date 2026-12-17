"use client";

import { ShieldCheckIcon } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Area, AreaChart, ReferenceArea, XAxis, YAxis } from "recharts";
import { EmptyState } from "@/components/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type ChartConfig, ChartContainer, ChartTooltip } from "@/components/ui/chart";
import type { Incident } from "@/contracts";
import {
  formatClock,
  formatDay,
  formatDuration,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import { Legend, Panel, TooltipBox } from "./panel";

const config = {
  value: { label: "Tiendas visibles", color: "var(--chart-1)" },
} satisfies ChartConfig;

type DetailTooltipProps = {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: Incident["detail"][number] }>;
};

function DetailTooltip({ active, payload }: DetailTooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <TooltipBox
      title={formatClock(point.t)}
      rows={[{ label: "Tiendas visibles", value: formatNumber(point.value) }]}
    />
  );
}

type IncidentCardProps = {
  incident: Incident;
  /** Sin esta acción no se muestra el botón: el día ya está filtrado. */
  onSelect?: () => void;
};

function IncidentCard({ incident, onSelect }: IncidentCardProps) {
  const animated = !useReducedMotion();
  const when = `${formatDay(incident.day)}, ${formatClock(incident.start)}`;
  const first = incident.detail[0].t;
  const last = incident.detail[incident.detail.length - 1].t;

  return (
    <li className="py-5 first:pt-0 last:pb-0">
      <article
        aria-label={`Caída del ${when}`}
        className="grid gap-x-6 gap-y-3 sm:grid-cols-[16rem_minmax(0,1fr)]"
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold tabular-nums">
              {when} a {incident.recovered ? formatClock(incident.end) : "sin recuperar"}
            </h3>
            {incident.severity === "alta" ? (
              <Badge className="bg-foreground text-background">Severidad alta</Badge>
            ) : (
              <Badge variant="outline" className="border-foreground">
                Severidad media
              </Badge>
            )}
          </div>
          <p className="font-display text-5xl leading-[0.9] tabular-nums">
            −{formatPercent(incident.dropPct)}
          </p>
          <p className="text-sm tabular-nums">
            De {formatNumber(incident.baseline)} a {formatNumber(incident.lowest)}{" "}
            <span className="text-muted-foreground">tiendas</span>
          </p>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm tabular-nums">
            <dt className="text-muted-foreground">Duración</dt>
            <dd>{formatDuration(incident.durationMinutes)}</dd>
            <dt className="text-muted-foreground">Punto más bajo</dt>
            <dd>{formatClock(incident.lowestAt)}</dd>
          </dl>
          {onSelect && (
            <Button variant="outline" size="sm" className="pointer-coarse:h-10" onClick={onSelect}>
              Ver ese día
            </Button>
          )}
        </div>

        <ChartContainer
          config={config}
          className="aspect-auto h-32 w-full"
          role="img"
          aria-label={`Minuto a minuto de la caída del ${when}`}
        >
          <AreaChart data={incident.detail} margin={{ top: 4, right: 12, bottom: 0, left: 12 }}>
            <XAxis
              dataKey="t"
              type="number"
              scale="time"
              domain={["dataMin", "dataMax"]}
              ticks={[first, incident.start, incident.end, last]}
              tickFormatter={formatClock}
              tickLine={false}
              axisLine={false}
              tickMargin={6}
              minTickGap={4}
            />
            <YAxis hide domain={[0, "auto"]} />
            <ChartTooltip content={<DetailTooltip />} />
            <ReferenceArea
              x1={incident.start}
              x2={incident.end}
              fill="var(--ink)"
              fillOpacity={0.14}
              stroke="none"
            />
            <Area
              dataKey="value"
              type="linear"
              stroke="var(--color-value)"
              strokeWidth={1.5}
              fill="var(--color-value)"
              fillOpacity={0.12}
              isAnimationActive={animated}
              animationDuration={450}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ChartContainer>
      </article>
    </li>
  );
}

type IncidentListProps = {
  day: string | null;
  /** Caídas del filtro actual. */
  incidents: Incident[];
  onSelect: (day: string | null) => void;
};

/** Caídas del filtro: cuándo, cuánto y cómo se vio minuto a minuto. */
export function IncidentList({ day, incidents, onSelect }: IncidentListProps) {
  return (
    <Panel
      id="incidents-title"
      kicker="04 · En tinta"
      title="Caídas"
      description="Cada caída con su minuto a minuto, desde 15 minutos antes hasta 15 después."
    >
      {incidents.length === 0 ? (
        <EmptyState
          icon={ShieldCheckIcon}
          title="Sin caídas este día"
          description="Las tiendas visibles siguieron su ciclo normal."
          action={
            <Button variant="outline" onClick={() => onSelect(null)}>
              Ver todo el periodo
            </Button>
          }
        />
      ) : (
        <>
          <ul className="divide-y">
            {incidents.map((incident) => (
              <IncidentCard
                key={incident.id}
                incident={incident}
                onSelect={day === incident.day ? undefined : () => onSelect(incident.day)}
              />
            ))}
          </ul>
          <Legend
            items={[
              { label: "Tiendas visibles por minuto", swatch: "line" },
              { label: "Caída detectada", swatch: "drop" },
            ]}
          />
        </>
      )}
    </Panel>
  );
}
