"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { DURATION, EASE } from "./motion";

type RibbonPoint = {
  label: string;
  /** Sin medición, la barra queda vacía. */
  value?: number;
};

type ActivityRibbonProps = {
  label: string;
  unit: string;
  data: RibbonPoint[];
  /** Convierte el número en texto. */
  format: (value: number) => string;
  /** Barra resaltada al abrir. */
  defaultIndex: number;
};

/**
 * Cinta de barras finas con una cifra grande arriba. La cifra muestra la barra activa, que cambia
 * al pasar el cursor, al arrastrar el dedo o con las flechas del teclado.
 */
export function ActivityRibbon({ label, unit, data, format, defaultIndex }: ActivityRibbonProps) {
  const [index, setIndex] = useState(defaultIndex);
  const active = data[index];
  const highest = Math.max(1, ...data.map((point) => point.value ?? 0));
  const move = (next: number) => setIndex(Math.min(data.length - 1, Math.max(0, next)));

  // La barra bajo el cursor o el dedo: la posición horizontal se reparte entre todas las barras.
  const pick = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    move(Math.floor(((event.clientX - box.left) / box.width) * data.length));
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const targets: Record<string, number | undefined> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: data.length - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    move(target);
  };

  return (
    <div className="space-y-3">
      {/* La cifra se anuncia al cambiar de barra. */}
      <p aria-live="polite" className="flex flex-wrap items-baseline justify-end gap-x-2 text-right tabular-nums">
        <span className="w-full text-xs text-muted-foreground">
          {label} · {active.label}
        </span>
        {active.value === undefined ? (
          <span className="font-display text-5xl leading-[0.9]">Sin medición</span>
        ) : (
          <>
            <span className="font-display text-5xl leading-[0.9] text-brand">
              {format(active.value)}
            </span>
            <span className="text-muted-foreground">{unit}</span>
          </>
        )}
      </p>

      <div
        role="slider"
        tabIndex={0}
        aria-label={`${label} por hora`}
        aria-valuemin={0}
        aria-valuemax={data.length - 1}
        aria-valuenow={index}
        aria-valuetext={
          active.value === undefined
            ? `${active.label}: sin medición`
            : `${active.label}: ${format(active.value)} ${unit}`
        }
        onKeyDown={onKeyDown}
        onPointerDown={pick}
        onPointerMove={pick}
        // Arrastrar hacia los lados recorre la cinta; hacia arriba o abajo desplaza la página.
        className="flex h-32 cursor-crosshair touch-pan-y items-end gap-0.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:gap-1"
      >
        {data.map((point, position) => (
          <div key={point.label} className="relative flex h-full flex-1 items-end">
            {/* El resaltado es un solo elemento que se desliza de una barra a otra. */}
            {position === index && (
              <motion.span
                layoutId="ribbon-active"
                aria-hidden
                className="absolute inset-0 rounded-sm bg-brand/10"
                transition={{ duration: DURATION.fast, ease: EASE }}
              />
            )}
            <span
              aria-hidden
              style={{ height: `${Math.max(2, ((point.value ?? 0) / highest) * 100)}%` }}
              className={cn(
                "relative w-full rounded-sm transition-colors duration-200",
                position === index ? "bg-brand" : "bg-foreground/20",
              )}
            />
          </div>
        ))}
      </div>

      <div aria-hidden className="flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>{data[0].label}</span>
        <span>{data[Math.floor(data.length / 2)].label}</span>
        <span>{data[data.length - 1].label}</span>
      </div>
    </div>
  );
}
