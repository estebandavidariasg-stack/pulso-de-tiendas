"use client";

import { useState } from "react";
import { dataset, summarize } from "@/data/availability";
import { ChatPanel } from "@/features/chat/chat-panel";
import { formatDay, formatNumber } from "@/lib/format";
import { DayFilter } from "./day-filter";
import { DaysTable } from "./days-table";
import { Heatmap } from "./heatmap";
import { HourlyProfile } from "./hourly-profile";
import { IncidentList } from "./incident-list";
import { KpiCards } from "./kpi-cards";
import { MethodNote } from "./method-note";
import { TimelineChart } from "./timeline-chart";

const { meta, days } = dataset;
const firstDay = days[0].day;
const lastDay = days[days.length - 1].day;

/** Pantalla principal: guarda el filtro por día y lo reparte al tablero y al chat. */
export function DashboardShell() {
  // `null` es todo el periodo.
  const [day, setDay] = useState<string | null>(null);
  const summary = summarize(day);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="min-w-0 space-y-4">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Disponibilidad de tiendas</h1>
          <p className="text-sm text-muted-foreground">
            Tiendas visibles (<span className="wrap-anywhere">{meta.metric}</span>), del{" "}
            {formatDay(firstDay)} al {formatDay(lastDay)} de {firstDay.slice(0, 4)}.{" "}
            {formatNumber(meta.rawPoints)} mediciones, una cada {meta.rawStepSeconds} segundos.
          </p>
        </header>

        {/* El filtro queda a la vista al bajar, debajo del menú. */}
        <div className="sticky top-14 z-30 bg-background py-1">
          <DayFilter day={day} onChange={setDay} />
        </div>

        <KpiCards summary={summary} />
        <TimelineChart day={day} incidents={summary.incidents} />
        <Heatmap day={day} onSelect={setDay} />
        <HourlyProfile day={day} />
        <IncidentList day={day} incidents={summary.incidents} onSelect={setDay} />
        <DaysTable day={day} onSelect={setDay} />
        <MethodNote />
      </div>

      {/* En computador el chat acompaña al tablero; en celular queda debajo. */}
      <div className="min-w-0 lg:sticky lg:top-20">
        <ChatPanel day={day} />
      </div>
    </div>
  );
}
