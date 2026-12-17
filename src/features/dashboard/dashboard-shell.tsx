"use client";

import { MotionConfig, motion } from "motion/react";
import { useState } from "react";
import { dataset, summarize } from "@/data/availability";
import { ChatLauncher } from "@/features/chat/chat-launcher";
import { formatDay, formatNumber } from "@/lib/format";
import { DayFilter } from "./day-filter";
import { IncidentStrip } from "./incident-strip";
import { KpiCards } from "./kpi-cards";
import { enter } from "./motion";
import { Overview } from "./overview";

const { meta, days } = dataset;
const firstDay = days[0].day;
const lastDay = days[days.length - 1].day;

/** Título y contexto en una línea: los datos que se ven y de quién es la prueba. */
function TitleRow() {
  return (
    <motion.header {...enter(0)} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <h1 className="font-display text-4xl leading-none tracking-wide">Disponibilidad de tiendas</h1>
      <p className="text-xs text-muted-foreground">
        Del {formatDay(firstDay)} al {formatDay(lastDay)} de {firstDay.slice(0, 4)} ·{" "}
        {formatNumber(meta.rawPoints)} mediciones, una cada {meta.rawStepSeconds} s ·{" "}
        {/* Deja claro que es el proyecto de un candidato, no un producto oficial. */}
        Prueba técnica RappiMakers 2026 · Esteban Arias
      </p>
    </motion.header>
  );
}

/** Pantalla principal: guarda el filtro por día y lo reparte al tablero y al chat. */
export function DashboardShell() {
  // `null` es todo el periodo.
  const [day, setDay] = useState<string | null>(null);
  const summary = summarize(day);

  return (
    // Quien pide menos movimiento en su sistema ve solo cambios de opacidad.
    <MotionConfig reducedMotion="user">
      {/* En computador todo cabe en una pantalla: la altura es la de la ventana menos el menú. */}
      <div className="flex flex-col gap-3 lg:h-[calc(100dvh-5.5rem)]">
        <TitleRow />

        {/* En celular el filtro queda a la vista al bajar, debajo del menú. */}
        <motion.div {...enter(1)} className="sticky top-14 z-30 bg-background py-1 lg:static lg:py-0">
          <DayFilter day={day} onChange={setDay} />
        </motion.div>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          <KpiCards summary={summary} />
          <motion.div {...enter(6)} className="flex min-h-88 flex-1 flex-col lg:min-h-0">
            <Overview day={day} incidents={summary.incidents} onSelect={setDay} className="flex-1" />
          </motion.div>
          <IncidentStrip day={day} incidents={summary.incidents} onSelect={setDay} />
        </div>
      </div>

      <ChatLauncher day={day} />
    </MotionConfig>
  );
}
