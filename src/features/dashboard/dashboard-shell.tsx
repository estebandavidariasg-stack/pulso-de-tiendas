"use client";

import { MotionConfig, motion } from "motion/react";
import { useState } from "react";
import { dataset, lostStoreHours, summarize } from "@/data/availability";
import { ChatLauncher } from "@/features/chat/chat-launcher";
import { RappiLogo } from "@/components/rappi-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { DownloadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatClock, formatDateTime, formatDay, formatDayLong, formatHour } from "@/lib/format";
import { DayCalendar } from "./day-calendar";
import { DayFilter } from "./day-filter";
import { IncidentStrip } from "./incident-strip";
import { KpiCards } from "./kpi-cards";
import { enter } from "./motion";
import { DayBars } from "./day-bars";
import { HourlyProfile } from "./hourly-profile";
import { MethodNote } from "./method-note";
import { Quadrant } from "./panel";
import { TimelineChart } from "./timeline-chart";

const { days } = dataset;
const firstDay = days[0].day;
const lastDay = days[days.length - 1].day;

/** Marca, calendario y contexto de los datos. Solo en computador; en celular manda el menú de arriba. */
function Sidebar({ day, onChange }: { day: string | null; onChange: (day: string | null) => void }) {
  return (
    <aside className="hidden min-h-0 flex-col gap-6 overflow-y-auto border-r bg-card px-5 py-5 lg:flex">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <RappiLogo className="h-7 w-auto shrink-0 text-brand" />
          <ThemeToggle />
        </div>
        <p className="font-display text-3xl leading-none tracking-wide">Pulso de tiendas</p>
      </div>

      <DayCalendar day={day} onChange={onChange} />

      <div className="mt-auto space-y-1 border-t pt-4 text-xs text-muted-foreground">
        <p>
          <span className="font-medium text-foreground">Horas-tienda:</span> tiendas que dejaron de
          verse × el tiempo que duró.
        </p>
        <p className="pt-1 text-foreground">Prueba técnica RappiMakers 2026 · Esteban Arias</p>
      </div>
    </aside>
  );
}

/** "Martes 10 de febrero" o "Del 1 al 11 de febrero de 2026" */
function scopeLabel(day: string | null) {
  if (day) {
    const label = formatDayLong(day);
    return `${label[0].toUpperCase()}${label.slice(1)}`;
  }
  // "miércoles 11 de febrero" → "11 de febrero"
  const lastLabel = formatDayLong(lastDay).split(" ").slice(1).join(" ");
  return `Del ${Number(firstDay.slice(8))} al ${lastLabel} de ${firstDay.slice(0, 4)}`;
}

/** Descarga el resumen del filtro en CSV: indicadores y caídas con sus horas-tienda. */
function downloadSummary(day: string | null) {
  const summary = summarize(day);
  const rows: (string | number)[][] = [
    ["Pulso de tiendas", scopeLabel(day)],
    [],
    ["Indicador", "Valor", "Detalle"],
    ["Pico", summary.peak.value, formatDateTime(summary.peak.at)],
    ["Promedio", summary.avg, "tiendas visibles"],
    ["Hora más fuerte", formatHour(summary.busiestHour.hour), `${summary.busiestHour.avg} en promedio`],
    ["Caídas detectadas", summary.incidents.length, ""],
    [],
    ["Caída", "Fin", "Duración (min)", "Caída (%)", "Nivel previo", "Mínimo", "Severidad", "Horas-tienda perdidas"],
    ...summary.incidents.map((incident) => [
      formatDateTime(incident.start),
      formatClock(incident.end),
      incident.durationMinutes,
      incident.dropPct,
      incident.baseline,
      incident.lowest,
      incident.severity,
      Math.round(lostStoreHours(incident)),
    ]),
  ];
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";")).join("\n");
  // La marca BOM hace que Excel lea bien las tildes.
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `pulso-de-tiendas-${day ?? "periodo"}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

/** Título y el alcance del filtro, en una línea. Las gráficas dicen el resto. */
function TitleRow({ day }: { day: string | null }) {
  return (
    <motion.header {...enter(0)} className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <h1 className="font-display text-4xl leading-none tracking-wide">Disponibilidad de tiendas</h1>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {scopeLabel(day)}
      </p>
      <Button
        variant="outline"
        size="sm"
        aria-label="Descargar resumen"
        title="Descargar resumen en CSV"
        className="ml-auto max-sm:size-10 max-sm:px-0"
        onClick={() => downloadSummary(day)}
      >
        <DownloadIcon aria-hidden />
        <span className="hidden sm:inline">Descargar resumen</span>
      </Button>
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
      {/* En computador: barra lateral fija y el tablero completo en una sola pantalla. */}
      <div className="lg:grid lg:h-dvh lg:grid-cols-[17.5rem_minmax(0,1fr)]">
        <Sidebar day={day} onChange={setDay} />

        <div className="flex min-h-0 min-w-0 flex-col gap-4 lg:overflow-hidden lg:p-6">
          <TitleRow day={day} />

          {/* En celular el filtro es una fila de días que queda a la vista al bajar. */}
          <motion.div {...enter(1)} className="sticky top-14 z-30 bg-background py-1 lg:hidden">
            <DayFilter day={day} onChange={setDay} />
          </motion.div>

          <KpiCards summary={summary} />

          {/* Cuatro divisiones en cruz: el tiempo y el ritmo arriba, las caídas y los días abajo. */}
          <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:grid-rows-2">
            <Quadrant
              id="timeline-title"
              title="En el tiempo"
              caption="Acerca con la rueda o con +, y arrastra para recorrer"
              action={<MethodNote />}
              className="min-h-80 lg:min-h-0"
            >
              {/* La `key` quita el zoom al cambiar de día. */}
              <TimelineChart key={day ?? "periodo"} day={day} incidents={summary.incidents} />
            </Quadrant>
            <Quadrant
              id="hourly-title"
              title="Ritmo del día"
              caption={day ? `Cada hora del ${formatDay(day)}` : "Promedio de cada hora en los 11 días"}
              className="min-h-64 lg:min-h-0"
            >
              <HourlyProfile day={day} />
            </Quadrant>
            <IncidentStrip day={day} incidents={summary.incidents} onSelect={setDay} />
            <DayBars day={day} onSelect={setDay} />
          </div>
        </div>
      </div>

      <ChatLauncher day={day} />
    </MotionConfig>
  );
}
