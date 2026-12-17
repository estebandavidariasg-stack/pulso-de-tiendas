"use client";

import { animate, stagger } from "motion/react";
import { useEffect, useLayoutEffect, useRef } from "react";

/** Curva de todas las animaciones: arranca rápido y frena suave, sin rebote. */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Entrada de lo que se ve al abrir la página: sube un poco y aparece, en orden. */
export const enter = (order: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay: order * 0.07, ease: EASE },
});

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Ejecuta `play` la primera vez que el elemento entra en la pantalla. */
function onFirstView(node: Element, play: () => void) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    play();
  });
  observer.observe(node);
  return () => observer.disconnect();
}

/**
 * Aparición al hacer scroll. El contenido sale visible en el HTML y solo se anima al entrar
 * en la pantalla: así nada queda oculto si no se hace scroll (capturas, pruebas).
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion()) return;
    // Lo que ya está a la vista al cargar no se anima: se vería un parpadeo.
    if (node.getBoundingClientRect().top < window.innerHeight) return;
    return onFirstView(node, () => {
      animate(node, { opacity: [0, 1], y: [24, 0] }, { duration: 0.45, ease: EASE });
    });
  }, []);
  return ref;
}

/** Cascada rápida: los hijos que cumplen `selector` crecen uno tras otro al entrar en la pantalla. */
export function useCascade<T extends HTMLElement>(selector: string) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion()) return;
    return onFirstView(node, () => {
      animate(
        node.querySelectorAll(selector),
        { scale: [0.3, 1] },
        { duration: 0.3, delay: stagger(0.002), ease: EASE },
      );
    });
  }, [selector]);
  return ref;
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
    if (!node || from === value || prefersReducedMotion()) return;

    node.textContent = format(from);
    const controls = animate(from, value, {
      duration: 0.5,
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
