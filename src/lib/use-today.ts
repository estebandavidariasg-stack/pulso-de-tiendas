"use client";

import { useSyncExternalStore } from "react";
import { today } from "./format";

/** Día fijo con el que el servidor pinta la página. Úsalo también para el `seed` de fechas relativas. */
export const SEED_TODAY = "2026-12-17";

const subscribe = () => () => {};

/** El día de hoy para pintar, sin errores de hidratación. */
export const useToday = () => useSyncExternalStore(subscribe, today, () => SEED_TODAY);
