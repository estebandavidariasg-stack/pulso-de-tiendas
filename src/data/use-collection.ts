"use client";

import { useSyncExternalStore } from "react";
import type { Store } from "./store";

/** Lee un almacén y vuelve a pintar cuando cambia. */
export function useCollection<T extends { id: string }>(store: Store<T>): T[] {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}
