"use client";

import { MessageCircleIcon } from "lucide-react";
import { AnimatePresence, MotionConfig, motion, useInView, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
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
import { EASE, enter } from "./motion";
import { KICKER } from "./panel";
import { TimelineChart } from "./timeline-chart";

const { meta, days } = dataset;
const firstDay = days[0].day;
const lastDay = days[days.length - 1].day;

/** Apertura de la página: etiqueta, titular gigante sobre naranja y la línea de datos en tinta. */
function Hero() {
  return (
    <motion.header {...enter(0)} className="space-y-3">
      <p className={`flex items-start gap-3 ${KICKER}`}>
        <span aria-hidden className="mt-[0.45rem] h-0.5 w-8 shrink-0 bg-brand" />
        Prueba RappiMakers 2026 · Tiendas visibles · 1 al 11 de febrero
      </p>
      <div className="overflow-hidden rounded-xl">
        <div className="relative bg-brand px-5 pt-7 pb-14 text-brand-foreground sm:px-8 sm:pt-9 sm:pb-16">
          <h1 className="font-display text-[clamp(3rem,10vw,6.5rem)] leading-[0.88] tracking-wide">
            Disponibilidad de tiendas
          </h1>
          {/* Adorno: un pulso que se dibuja al abrir. No representa datos. */}
          <svg
            aria-hidden
            viewBox="0 0 1200 48"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-2 h-10 w-full opacity-60 sm:bottom-3"
          >
            <motion.path
              d="M0 30 H560 l16 -6 l16 6 h36 l18 -26 l22 40 l16 -14 h44 l16 -6 l16 6 H1200"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, delay: 0.25, ease: "easeInOut" }}
            />
          </svg>
        </div>
        <p className="bg-ink px-5 py-3 text-sm text-background sm:px-8">
          Tiendas visibles (<span className="wrap-anywhere">{meta.metric}</span>), del{" "}
          {formatDay(firstDay)} al {formatDay(lastDay)} de {firstDay.slice(0, 4)}.{" "}
          {formatNumber(meta.rawPoints)} mediciones, una cada {meta.rawStepSeconds} segundos.
        </p>
      </div>
    </motion.header>
  );
}

/** Pantalla principal: guarda el filtro por día y lo reparte al tablero y al chat. */
export function DashboardShell() {
  // `null` es todo el periodo.
  const [day, setDay] = useState<string | null>(null);
  const summary = summarize(day);

  // En celular el chat queda al final: un botón flotante lleva hasta él y se va cuando ya se ve.
  const chatRef = useRef<HTMLDivElement>(null);
  const chatInView = useInView(chatRef);
  const reduceMotion = useReducedMotion();
  const goToChat = () =>
    chatRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });

  return (
    // Quien pide menos movimiento en su sistema ve solo cambios de opacidad.
    <MotionConfig reducedMotion="user">
      <div className="space-y-6">
        <Hero />

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="min-w-0 space-y-5">
            {/* El filtro queda a la vista al bajar, debajo del menú. */}
            <motion.div {...enter(1)} className="sticky top-14 z-30 bg-background py-1">
              <DayFilter day={day} onChange={setDay} />
            </motion.div>

            <KpiCards summary={summary} />
            <TimelineChart day={day} incidents={summary.incidents} />
            <Heatmap day={day} onSelect={setDay} />
            <HourlyProfile day={day} />
            <IncidentList day={day} incidents={summary.incidents} onSelect={setDay} />
            <DaysTable day={day} onSelect={setDay} />
            <MethodNote />
          </div>

          {/* En computador el chat acompaña al tablero; en celular queda debajo. */}
          <div id="asistente" ref={chatRef} className="min-w-0 scroll-mt-20 lg:sticky lg:top-20">
            <ChatPanel day={day} />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {!chatInView && (
          <motion.div
            className="fixed right-4 bottom-4 z-40 lg:hidden"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            <Button size="lg" className="rounded-full shadow-lg" onClick={goToChat}>
              <MessageCircleIcon aria-hidden />
              Preguntar
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
