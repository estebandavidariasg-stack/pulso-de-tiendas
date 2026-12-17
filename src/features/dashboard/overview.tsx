"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import type { Incident } from "@/contracts";
import { formatDayLong } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DaysTable } from "./days-table";
import { HourlyProfile } from "./hourly-profile";
import { MethodNote } from "./method-note";
import { DURATION, EASE } from "./motion";
import { PANEL_CARD } from "./panel";
import { TimelineChart } from "./timeline-chart";

const VIEWS = [
  { value: "tiempo", label: "En el tiempo" },
  { value: "hora", label: "Por hora" },
  { value: "dia", label: "Por día" },
] as const;

type View = (typeof VIEWS)[number]["value"];

type OverviewProps = {
  day: string | null;
  /** Caídas del filtro actual. */
  incidents: Incident[];
  onSelect: (day: string | null) => void;
  className?: string;
};

/** La tarjeta principal: los mismos datos vistos en el tiempo, por hora o en tabla por día. */
export function Overview({ day, incidents, onSelect, className }: OverviewProps) {
  const [view, setView] = useState<View>("tiempo");

  return (
    <section aria-labelledby="overview-title" className={cn("flex min-h-0 min-w-0 flex-col", className)}>
      <Card className={`h-full min-h-0 gap-3 ${PANEL_CARD}`}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-(--card-spacing)">
          <div className="min-w-0">
            <h2 id="overview-title" className="font-display text-2xl leading-none tracking-wide">
              Tiendas visibles
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {day ? `El ${formatDayLong(day)}` : "Los 11 días del periodo"}
            </p>
          </div>
          <div className="flex items-center gap-1">
            {/* El resaltado es un solo elemento que se desliza entre las vistas. */}
            <div role="group" aria-label="Vista" className="flex rounded-full bg-muted p-1">
              {VIEWS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={view === item.value}
                  onClick={() => setView(item.value)}
                  className="relative rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:py-2"
                >
                  {view === item.value && (
                    <motion.span
                      layoutId="overview-view"
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-card shadow-sm"
                      transition={{ duration: DURATION.base, ease: EASE }}
                    />
                  )}
                  <span className="relative">{item.label}</span>
                </button>
              ))}
            </div>
            <MethodNote />
          </div>
        </div>

        <div className="min-h-0 flex-1 px-(--card-spacing)">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={view}
              className="h-full"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: DURATION.fast, ease: EASE }}
            >
              {view === "tiempo" && <TimelineChart day={day} incidents={incidents} />}
              {view === "hora" && <HourlyProfile day={day} />}
              {view === "dia" && <DaysTable day={day} onSelect={onSelect} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </Card>
    </section>
  );
}
