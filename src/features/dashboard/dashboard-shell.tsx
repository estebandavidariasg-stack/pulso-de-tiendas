"use client";

import { MessageCircleIcon } from "lucide-react";
import { AnimatePresence, MotionConfig, motion, useInView, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { RappiLogo } from "@/components/rappi-logo";
import { Button } from "@/components/ui/button";
import { dataset, summarize } from "@/data/availability";
import { ChatPanel } from "@/features/chat/chat-panel";
import { formatDay, formatNumber } from "@/lib/format";
import { DayFilter } from "./day-filter";
import { DetailTabs } from "./detail-tabs";
import { KpiCards } from "./kpi-cards";
import { DURATION, EASE, enter } from "./motion";
import { TimelineChart } from "./timeline-chart";

const { meta, days } = dataset;
const firstDay = days[0].day;
const lastDay = days[days.length - 1].day;

/** Apertura compacta: el titular y el logo sobre naranja, y una línea de contexto en tinta. */
function Hero() {
  return (
    <motion.header {...enter(0)} className="overflow-hidden rounded-xl">
      <div className="flex items-center justify-between gap-4 bg-brand px-5 py-4 text-brand-foreground sm:px-7 sm:py-5">
        <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[0.9] tracking-wide text-balance">
          Disponibilidad de tiendas
        </h1>
        <RappiLogo className="h-8 w-auto shrink-0 sm:h-11" />
      </div>
      <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 bg-ink px-5 py-2.5 text-sm text-background sm:px-7">
        <p>
          Del {formatDay(firstDay)} al {formatDay(lastDay)} de {firstDay.slice(0, 4)} ·{" "}
          {formatNumber(meta.rawPoints)} mediciones, una cada {meta.rawStepSeconds} segundos
        </p>
        {/* Deja claro que es el proyecto de un candidato, no un producto oficial. */}
        <p className="opacity-80">Prueba técnica RappiMakers 2026 · Esteban Arias</p>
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
      <div className="space-y-4">
        <Hero />

        {/* El filtro queda a la vista al bajar, debajo del menú. */}
        <motion.div {...enter(1)} className="sticky top-14 z-30 bg-background py-1">
          <DayFilter day={day} onChange={setDay} />
        </motion.div>

        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-6">
          <div className="min-w-0 space-y-4">
            <KpiCards summary={summary} />
            <motion.div {...enter(6)}>
              <TimelineChart day={day} incidents={summary.incidents} />
            </motion.div>
            <DetailTabs day={day} incidents={summary.incidents} onSelect={setDay} />
          </div>

          {/* En computador el chat acompaña al tablero; en celular queda debajo. */}
          <div id="asistente" ref={chatRef} className="min-w-0 scroll-mt-28 lg:sticky lg:top-28">
            <ChatPanel day={day} />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {!chatInView && (
          <motion.div
            className="fixed right-4 bottom-4 z-40 lg:hidden"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: DURATION.base, ease: EASE }}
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
