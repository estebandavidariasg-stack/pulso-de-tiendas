"use client";

import { XIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { ChatPanel } from "./chat-panel";

/** Un bigote dibujado a mano, en el color del texto. Guiño a Rappi; no es su ícono oficial. */
function Mustache({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 32" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        d="M32 12C27 5.5 18 5.5 13 11.5 10 15 6 16.5 2 14.5 3.5 22 12 25.5 19.5 22.5 24.5 20.5 28.5 17.5 32 16.5 35.5 17.5 39.5 20.5 44.5 22.5 52 25.5 60.5 22 62 14.5 58 16.5 54 15 51 11.5 46 5.5 37 5.5 32 12Z"
      />
    </svg>
  );
}

const SPRING = { type: "spring", stiffness: 380, damping: 30 } as const;

/**
 * El asistente vive detrás de un botón flotante para dejarle todo el espacio al tablero.
 * El panel se queda montado al cerrarlo: la conversación no se pierde.
 */
export function ChatLauncher({ day }: { day: string | null }) {
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const reduced = useReducedMotion();

  // La primera vez, una etiqueta junto al botón dice para qué sirve.
  useEffect(() => {
    const show = window.setTimeout(() => setHint(true), 1200);
    const hide = window.setTimeout(() => setHint(false), 6500);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  // Escape cierra el panel.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <motion.div
        id="asistente"
        inert={!open}
        aria-hidden={!open}
        className="fixed inset-x-2 bottom-24 z-50 h-[min(38rem,calc(100dvh-8rem))] origin-bottom-right sm:inset-x-auto sm:right-6 sm:w-[24rem] lg:right-auto lg:bottom-5 lg:left-[18.75rem] lg:h-[min(40rem,calc(100dvh-2.5rem))] lg:w-[26rem] lg:origin-bottom-left"
        initial={false}
        animate={
          open
            ? { opacity: 1, scale: 1, y: 0, visibility: "visible" }
            : { opacity: 0, scale: 0.9, y: 24, transitionEnd: { visibility: "hidden" } }
        }
        transition={SPRING}
      >
        <ChatPanel day={day} />
      </motion.div>

      <AnimatePresence>
        {hint && !open && (
          <motion.p
            aria-hidden="true"
            className="fixed right-4 bottom-23 z-50 rounded-full bg-ink px-3 py-1.5 text-sm whitespace-nowrap text-background shadow-lg sm:right-6 sm:bottom-25 lg:hidden"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={SPRING}
          >
            Pregúntale a los datos
          </motion.p>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        aria-label={open ? "Cerrar asistente" : "Abrir asistente"}
        aria-expanded={open}
        aria-controls="asistente"
        onClick={() => {
          setOpen((current) => !current);
          setHint(false);
        }}
        className="fixed right-4 bottom-4 z-50 flex size-16 items-center justify-center gap-3 rounded-full bg-brand text-brand-foreground shadow-xl outline-none focus-visible:ring-4 focus-visible:ring-ring/50 sm:right-6 sm:bottom-6 lg:right-auto lg:bottom-5 lg:left-5 lg:h-14 lg:w-[15rem] lg:justify-start lg:rounded-xl lg:px-4 lg:shadow-md"
        initial={{ scale: 0, rotate: -45 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.5 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.9 }}
      >
        {/* Al cambiar el filtro, un aro sale del botón: invita a preguntar por lo que se está viendo. */}
        {!open && (
          <motion.span
            key={day ?? "periodo"}
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-brand"
            initial={{ scale: 1, opacity: 0.8 }}
            animate={{ scale: 1.7, opacity: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        )}
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="cerrar"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <XIcon aria-hidden className="size-7" />
            </motion.span>
          ) : (
            <motion.span
              key="bigote"
              initial={{ scale: 0.4, opacity: 0 }}
              // Cada pocos segundos el bigote se mueve, como saludando.
              animate={{ scale: 1, opacity: 1, rotate: reduced ? 0 : [0, -10, 10, -6, 0] }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{
                scale: { duration: 0.2 },
                opacity: { duration: 0.2 },
                rotate: { duration: 0.9, repeat: Infinity, repeatDelay: 4, ease: "easeInOut" },
              }}
            >
              <Mustache className="w-10" />
            </motion.span>
          )}
        </AnimatePresence>
        <span className="hidden text-sm font-semibold lg:inline">
          {open ? "Cerrar el asistente" : "Pregúntale a los datos"}
        </span>
      </motion.button>
    </>
  );
}
