"use client";

import { animate, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef } from "react";

/** Curva de todas las animaciones: arranca rápido y frena suave, sin rebote. */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Duraciones en segundos. Todo el tablero usa solo estas tres. */
export const DURATION = { fast: 0.2, base: 0.3, slow: 0.4 } as const;

/** Entrada de lo que se ve al abrir la página: sube un poco y aparece, en orden. */
export const enter = (order: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: DURATION.slow, delay: order * 0.05, ease: EASE },
});

/** Dibujo de las gráficas de Recharts. Se apaga si el sistema pide menos movimiento. */
export function useChartDraw() {
  return {
    isAnimationActive: !useReducedMotion(),
    animationDuration: DURATION.slow * 1000,
    animationEasing: "ease-out",
  } as const;
}

type CountUpProps = {
  value: number;
  /** Convierte el número en el texto que se muestra. Debe ser una función fija, no una nueva en cada pintado. */
  format: (value: number) => string;
};

/**
 * Cifra que cuenta hasta su nuevo valor cuando cambia. El primer pintado ya trae el valor final,
 * y la cuenta siempre termina exactamente en `format(value)`.
 */
export function CountUp({ value, format }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);

  useLayoutEffect(() => {
    const node = ref.current;
    const from = previous.current;
    previous.current = value;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!node || from === value || reduced) return;

    node.textContent = format(from);
    const controls = animate(from, value, {
      duration: DURATION.slow,
      ease: EASE,
      onUpdate: (latest) => {
        node.textContent = format(Math.round(latest));
      },
    });
    return () => {
      controls.stop();
      node.textContent = format(value);
    };
  }, [value, format]);

  return <span ref={ref}>{format(value)}</span>;
}
