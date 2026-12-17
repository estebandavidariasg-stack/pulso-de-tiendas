"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Incident } from "@/contracts";
import { DaysTable } from "./days-table";
import { Heatmap } from "./heatmap";
import { HourlyProfile } from "./hourly-profile";
import { IncidentList } from "./incident-list";
import { DURATION, EASE } from "./motion";
import { PANEL_CARD } from "./panel";

const TABS = [
  { value: "caidas", label: "Caídas" },
  { value: "patron", label: "Patrón" },
  { value: "ritmo", label: "Ritmo" },
  { value: "datos", label: "Datos" },
] as const;

type TabValue = (typeof TABS)[number]["value"];

type DetailTabsProps = {
  day: string | null;
  /** Caídas del filtro actual. */
  incidents: Incident[];
  onSelect: (day: string | null) => void;
};

/** El detalle del tablero en una sola sección: una pestaña por pregunta, en vez de una página larga. */
export function DetailTabs({ day, incidents, onSelect }: DetailTabsProps) {
  const [tab, setTab] = useState<TabValue>("caidas");

  return (
    <section aria-labelledby="detail-title" className="min-w-0">
      <h2 id="detail-title" className="sr-only">
        Detalle
      </h2>
      <Card className={`gap-0 py-0 ${PANEL_CARD}`}>
        <Tabs value={tab} onValueChange={(value) => setTab(value as TabValue)} className="gap-0">
          <TabsList
            variant="line"
            className="w-full justify-start gap-0 border-b p-0 px-1 group-data-horizontal/tabs:h-12 sm:px-2"
          >
            {TABS.map((item) => (
              <TabsTrigger
                key={item.value}
                value={item.value}
                className="h-full flex-1 px-3 font-display text-xl font-normal tracking-wide after:hidden sm:flex-none sm:px-4"
              >
                {item.label}
                {/* La raya naranja es un solo elemento que se desliza de una pestaña a otra. */}
                {item.value === tab && (
                  <motion.span
                    layoutId="detail-tab-active"
                    aria-hidden
                    className="absolute inset-x-2 -bottom-px h-0.5 bg-brand"
                    transition={{ duration: DURATION.base, ease: EASE }}
                  />
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Un solo panel: al cambiar de pestaña el contenido sale y el nuevo entra. */}
          <TabsContent value={tab} className="p-(--card-spacing)">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: DURATION.fast, ease: EASE }}
              >
                {tab === "caidas" && (
                  <IncidentList day={day} incidents={incidents} onSelect={onSelect} />
                )}
                {tab === "patron" && <Heatmap day={day} onSelect={onSelect} />}
                {tab === "ritmo" && <HourlyProfile day={day} />}
                {tab === "datos" && <DaysTable day={day} onSelect={onSelect} />}
              </motion.div>
            </AnimatePresence>
          </TabsContent>
        </Tabs>
      </Card>
    </section>
  );
}
