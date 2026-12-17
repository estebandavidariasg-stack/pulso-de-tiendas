"use client";

import { MessageCircleIcon } from "lucide-react";
import { AnimatePresence, MotionConfig, motion, useInView, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { dataset, summarize } from "@/data/availability";
import { ChatPanel } from "@/features/chat/chat-panel";
import { formatDay, formatNumber } from "@/lib/format";
import { DayFilter } from "./day-filter";
import { IncidentStrip } from "./incident-strip";
import { KpiCards } from "./kpi-cards";
import { DURATION, EASE, enter } from "./motion";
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

  // En celular el chat queda al final: un botón flotante lleva hasta él y se va cuando ya se ve.
  const chatRef = useRef<HTMLDivElement>(null);
  const chatInView = useInView(chatRef);
  const reduceMotion = useReducedMotion();
  const goToChat = () =>
    chatRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });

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

        <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="flex min-h-0 min-w-0 flex-col gap-3">
            <KpiCards summary={summary} />
            <motion.div {...enter(6)} className="flex min-h-88 flex-1 flex-col lg:min-h-0">
              <Overview day={day} incidents={summary.incidents} onSelect={setDay} className="flex-1" />
            </motion.div>
            <IncidentStrip day={day} incidents={summary.incidents} onSelect={setDay} />
          </div>

          {/* En computador el chat ocupa la columna derecha completa; en celular queda debajo. */}
          <div id="asistente" ref={chatRef} className="min-h-0 min-w-0 scroll-mt-28">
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
