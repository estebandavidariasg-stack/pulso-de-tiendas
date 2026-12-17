"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { EASE } from "./motion";

/**
 * Rejilla de tarjetas "bento". Con ratón, el borde y una luz suave siguen al cursor, y el brillo
 * cruza a las tarjetas vecinas. Los estilos están en globals.css (.bento-grid, .bento-card).
 */
export function BentoGrid({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  // Cada tarjeta recibe la posición del cursor relativa a ella misma.
  const track = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    for (const card of ref.current?.querySelectorAll<HTMLElement>(".bento-card") ?? []) {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    }
  };

  return (
    <div ref={ref} onPointerMove={track} className={cn("bento-grid", className)}>
      {children}
    </div>
  );
}

type Wave = { id: number; x: number; y: number; size: number };

/**
 * Tarjeta de la rejilla: entra con un resorte corto, se hunde un poco al presionarla y lanza una
 * onda de luz desde el punto donde se toca. La onda es lo que se ve en el celular.
 */
export function BentoCard({ order, className, children }: { order: number; className?: string; children: ReactNode }) {
  const reduced = useReducedMotion();
  const [waves, setWaves] = useState<Wave[]>([]);
  const nextId = useRef(0);

  const ripple = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    const rect = event.currentTarget.getBoundingClientRect();
    // Del tamaño justo para cubrir la tarjeta desde cualquier punto.
    const size = 2 * Math.hypot(rect.width, rect.height);
    const wave = { id: nextId.current++, x: event.clientX - rect.left, y: event.clientY - rect.top, size };
    setWaves((current) => [...current, wave]);
  };

  return (
    <motion.div
      className={cn("bento-card relative isolate overflow-hidden rounded-lg", className)}
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 26, delay: order * 0.06 }}
      whileTap={{ scale: 0.98 }}
      onPointerDown={ripple}
    >
      {children}
      <AnimatePresence>
        {waves.map((wave) => (
          <motion.span
            key={wave.id}
            aria-hidden="true"
            className="bento-wave pointer-events-none absolute"
            style={{ left: wave.x - wave.size / 2, top: wave.y - wave.size / 2, width: wave.size, height: wave.size }}
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 1, opacity: 0 }}
            // La onda crece rápido y se apaga al final, para que se alcance a ver.
            transition={{ scale: { duration: 0.75, ease: EASE }, opacity: { duration: 0.75, ease: "easeIn" } }}
            onAnimationComplete={() => setWaves((current) => current.filter((item) => item.id !== wave.id))}
          />
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
