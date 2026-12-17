"use client";

import { motion } from "motion/react";
import { dataset, severityOf } from "@/data/availability";
import { formatDay } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DURATION, EASE } from "./motion";

const WEEKDAYS = ["L", "M", "M", "J", "V", "S", "D"];
const MONTH_LABEL = "Febrero 2026";

const two = (value: number) => String(value).padStart(2, "0");

// El calendario es el mes de los datos. La semana empieza el lunes, como en Colombia.
const [year, month] = dataset.days[0].day.split("-").map(Number);
const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
const leadingBlanks = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
const byDay = new Map(dataset.days.map((item) => [item.day, item]));
const firstDataDay = dataset.days[0].day;
const lastDataDay = dataset.days[dataset.days.length - 1].day;

type Cell = { key: string; number: number; column: number } | null;

const cells: Cell[] = [
  ...Array.from({ length: leadingBlanks }, () => null),
  ...Array.from({ length: daysInMonth }, (_, index) => ({
    key: `${year}-${two(month)}-${two(index + 1)}`,
    number: index + 1,
    column: (leadingBlanks + index) % 7,
  })),
];

type DayCalendarProps = {
  day: string | null;
  onChange: (day: string | null) => void;
};

/**
 * Filtro por día en forma de calendario. Solo se pueden elegir los días con datos; el punto
 * marca los días con caída. Con "Todo el periodo", los 11 días se ven como un rango.
 */
export function DayCalendar({ day, onChange }: DayCalendarProps) {
  return (
    <div role="group" aria-label="Filtrar por día" className="space-y-3">
      <button
        type="button"
        aria-pressed={day === null}
        onClick={() => onChange(null)}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-lg border px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          day === null ? "border-transparent bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
        )}
      >
        Todo el periodo
        <span className={cn("text-xs tabular-nums", day === null ? "opacity-80" : "text-muted-foreground")}>
          1–11 feb
        </span>
      </button>

      <div>
        <p className="mb-2 font-display text-xl leading-none tracking-wide">{MONTH_LABEL}</p>
        <div className="grid grid-cols-7 text-center text-[0.6875rem] font-medium text-muted-foreground">
          {WEEKDAYS.map((label, index) => (
            <span key={index} aria-hidden className="pb-1.5">
              {label}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {cells.map((cell, index) => {
            if (!cell) return <span key={`vacío-${index}`} aria-hidden />;
            const stats = byDay.get(cell.key);
            const selected = cell.key === day;
            const hasDrop = (stats?.incidents ?? 0) > 0;
            // El rango del periodo completo: una banda continua con los extremos redondeados.
            const inRange = day === null && Boolean(stats);
            const roundStart = inRange && (cell.key === firstDataDay || cell.column === 0);
            const roundEnd = inRange && (cell.key === lastDataDay || cell.column === 6);

            if (!stats) {
              return (
                <button
                  key={cell.key}
                  type="button"
                  disabled
                  aria-label={`${formatDay(cell.key)}, sin datos`}
                  className="h-9 text-xs text-muted-foreground/50 tabular-nums"
                >
                  {cell.number}
                </button>
              );
            }

            return (
              <div
                key={cell.key}
                className={cn(
                  "transition-colors duration-300",
                  inRange && "bg-brand/12",
                  roundStart && "rounded-l-full",
                  roundEnd && "rounded-r-full",
                )}
              >
                <button
                  type="button"
                  aria-pressed={selected}
                  aria-label={hasDrop ? `${formatDay(cell.key)}, con caída` : formatDay(cell.key)}
                  onClick={() => onChange(cell.key)}
                  className={cn(
                    "relative mx-auto grid size-9 place-items-center rounded-full text-sm font-medium tabular-nums outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                    selected ? "text-primary-foreground" : "hover:bg-foreground/8",
                  )}
                >
                  {/* El círculo naranja es un solo elemento que se desliza de un día a otro. */}
                  {selected && (
                    <motion.span
                      layoutId="calendar-selected"
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-primary shadow-sm"
                      transition={{ duration: DURATION.base, ease: EASE }}
                    />
                  )}
                  <span className="relative">{cell.number}</span>
                  {hasDrop && (
                    <span
                      aria-hidden
                      className={cn(
                        "absolute bottom-1 size-1 rounded-full",
                        selected
                          ? "bg-primary-foreground"
                          : severityOf(cell.key) === "alta"
                            ? "bg-status-high"
                            : "bg-status-medium",
                      )}
                    />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-1.5 rounded-full bg-status-high" />
          Caída alta
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-1.5 rounded-full bg-status-medium" />
          Media
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="text-muted-foreground/50 tabular-nums">12</span>
          Sin datos
        </li>
      </ul>
    </div>
  );
}
