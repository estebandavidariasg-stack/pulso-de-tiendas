"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { dataset, severityOf } from "@/data/availability";
import { formatCompact, formatDay, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DaysTable } from "./days-table";
import { EASE } from "./motion";
import { Quadrant } from "./panel";

const maxAvg = Math.max(...dataset.days.map((item) => item.avg));
const lastDay = dataset.days[dataset.days.length - 1].day;

type DayBarsProps = {
  day: string | null;
  onSelect: (day: string | null) => void;
};

/** Cuadrante "Día a día": una barra por día con su promedio. Tocar una barra filtra ese día. */
export function DayBars({ day, onSelect }: DayBarsProps) {
  const [asTable, setAsTable] = useState(false);

  return (
    <Quadrant
      id="days-title"
      title="Día a día"
      caption="Promedio de tiendas visibles"
      className="min-h-72 lg:min-h-0"
      action={
        <Button variant="ghost" size="xs" className="pointer-coarse:h-11" onClick={() => setAsTable((current) => !current)}>
          {asTable ? "Ver barras" : "Ver tabla"}
        </Button>
      }
    >
      {asTable ? (
        <DaysTable day={day} onSelect={onSelect} />
      ) : (
        // En computador deja libre la esquina del botón del asistente.
        <ul aria-label="Promedio de tiendas visibles por día" className="flex h-full gap-1.5 lg:pr-14">
          {dataset.days.map((item, index) => {
            const selected = item.day === day;
            const incomplete = item.day === lastDay;
            const severity = severityOf(item.day);
            const [weekday, number] = formatDay(item.day).split(" ");
            return (
              <li key={item.day} className="flex min-w-0 flex-1">
                <button
                  type="button"
                  aria-pressed={selected}
                  aria-label={`${formatDay(item.day)}: ${formatNumber(item.avg)} tiendas en promedio${item.incidents > 0 ? ", con caída" : ""}${incomplete ? ", día incompleto" : ""}`}
                  onClick={() => onSelect(selected ? null : item.day)}
                  className="group flex min-w-0 flex-1 flex-col items-center gap-1 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span
                    className={cn(
                      "text-[0.625rem] whitespace-nowrap tabular-nums transition-opacity",
                      selected ? "font-semibold opacity-100" : "text-muted-foreground opacity-0 group-hover:opacity-100",
                    )}
                  >
                    {formatCompact(item.avg)}
                  </span>
                  <span className="relative flex w-full flex-1 items-end">
                    <motion.span
                      className={cn(
                        "w-full origin-bottom rounded-t-sm transition-colors",
                        selected ? "bg-primary" : "bg-brand/30 group-hover:bg-brand/55",
                        // El último día solo tiene la mañana: se ve rayado para no compararlo igual.
                        incomplete && !selected && "bg-[repeating-linear-gradient(135deg,color-mix(in_oklch,var(--brand)_30%,transparent)_0_3px,transparent_3px_6px)]",
                      )}
                      style={{ height: `${(item.avg / maxAvg) * 100}%` }}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.5, delay: 0.3 + index * 0.03, ease: EASE }}
                    />
                  </span>
                  <span className="flex flex-col items-center leading-tight">
                    <span className={cn("text-xs tabular-nums", selected ? "font-semibold" : "text-muted-foreground")}>
                      {number}
                    </span>
                    <span className="text-[0.625rem] text-muted-foreground">{weekday}</span>
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "size-1.5 rounded-full",
                      severity === "alta" ? "bg-status-high" : severity === "media" ? "bg-status-medium" : "bg-transparent",
                    )}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Quadrant>
  );
}
