"use client";

import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { dataset, severityOf } from "@/data/availability";
import { formatDay } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DURATION, EASE } from "./motion";

type ChipProps = {
  selected: boolean;
  label: string;
  /** Nombre accesible, cuando hace falta decir más que el texto. */
  name?: string;
  /** Punto del semáforo: la caída más grave del día. */
  marked?: "alta" | "media" | null;
  onClick: () => void;
};

function Chip({ selected, label, name, marked, onClick }: ChipProps) {
  return (
    <Button
      size="sm"
      variant="outline"
      aria-pressed={selected}
      aria-label={name}
      className={cn(
        "relative pointer-coarse:h-11",
        selected &&
          "border-transparent bg-transparent text-primary-foreground hover:bg-transparent hover:text-primary-foreground dark:border-transparent dark:bg-transparent dark:hover:bg-transparent",
      )}
      onClick={onClick}
    >
      {/* El fondo naranja es un solo elemento que se desliza de un día a otro. */}
      {selected && (
        <motion.span
          layoutId="day-filter-active"
          aria-hidden
          className="absolute -inset-px rounded-[inherit] bg-primary"
          transition={{ duration: DURATION.base, ease: EASE }}
        />
      )}
      <span className="relative flex items-center gap-1.5">
        {label}
        {marked && (
          <span
            aria-hidden
            className={cn(
              "size-1.5 rounded-full",
              selected ? "bg-primary-foreground" : marked === "alta" ? "bg-status-high" : "bg-status-medium",
            )}
          />
        )}
      </span>
    </Button>
  );
}

type DayFilterProps = {
  day: string | null;
  onChange: (day: string | null) => void;
};

/** Filtro del tablero: todo el periodo o un solo día. El punto marca los días con caída. */
export function DayFilter({ day, onChange }: DayFilterProps) {
  return (
    // En celular la fila se desliza hacia los lados, sin desbordar la página.
    <motion.div layoutScroll className="-mx-4 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0">
      <div role="group" aria-label="Filtrar por día" className="flex w-max gap-1.5 sm:w-auto sm:flex-wrap">
        <Chip selected={day === null} label="Todo el periodo" onClick={() => onChange(null)} />
        {dataset.days.map((item) => (
          <Chip
            key={item.day}
            selected={item.day === day}
            label={formatDay(item.day)}
            // El punto solo se ve: el nombre del botón lo dice con palabras.
            name={item.incidents > 0 ? `${formatDay(item.day)}, con caída` : undefined}
            marked={severityOf(item.day)}
            onClick={() => onChange(item.day)}
          />
        ))}
      </div>
    </motion.div>
  );
}
