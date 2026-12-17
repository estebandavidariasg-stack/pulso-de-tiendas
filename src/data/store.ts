import type { z } from "zod";

export type Store<T> = {
  getSnapshot(): T[];
  getServerSnapshot(): T[];
  subscribe(fn: () => void): () => void;
  /** Agrega al principio de la lista. Valida antes con el esquema: un dato inválido se pierde al recargar. */
  add(item: T): void;
  update(id: string, patch: Partial<T>): void;
  remove(id: string): void;
  /** Vuelve a los datos de ejemplo y borra lo guardado. */
  reset(): void;
};

/** Lista guardada en el navegador. Descarta lo dañado; si nada sirve, vuelve a los datos de ejemplo. */
export function createStore<T extends { id: string }>(options: {
  key: string;
  seed: T[];
  /** Datos de ejemplo que cambian con el día. Reemplazan a `seed`, pero solo en el navegador. */
  browserSeed?: () => T[];
  schema: z.ZodType<T>;
  storage?: Storage;
}): Store<T> {
  const { key, seed, schema } = options;
  const listeners = new Set<() => void>();
  let items: T[] | undefined;

  // El navegador puede bloquear el almacenamiento o llenarse: la app sigue en memoria.
  function withStorage<R>(action: (storage: Storage) => R): R | undefined {
    try {
      const storage =
        options.storage ?? (typeof window === "undefined" ? undefined : window.localStorage);
      return storage && action(storage);
    } catch {
      return undefined;
    }
  }

  const initial = () => options.browserSeed?.() ?? seed;

  function load(): T[] {
    const saved = withStorage((storage) => JSON.parse(storage.getItem(key) ?? "null"));
    if (!Array.isArray(saved)) return initial();
    const valid = saved.flatMap((item) => {
      const parsed = schema.safeParse(item);
      return parsed.success ? [parsed.data] : [];
    });
    // Todo inválido: los datos tienen otra forma (cambió el esquema), así que empieza de nuevo.
    return saved.length > 0 && valid.length === 0 ? initial() : valid;
  }

  function getSnapshot(): T[] {
    items ??= load();
    return items;
  }

  function set(next: T[]) {
    items = next;
    listeners.forEach((listener) => listener());
  }

  function save(next: T[]) {
    withStorage((storage) => storage.setItem(key, JSON.stringify(next)));
    set(next);
  }

  const has = (id: string) => getSnapshot().some((item) => item.id === id);

  return {
    getSnapshot,
    getServerSnapshot: () => seed,
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    add(item) {
      save([item, ...getSnapshot()]);
    },
    update(id, patch) {
      if (!has(id)) return;
      save(getSnapshot().map((item) => (item.id === id ? { ...item, ...patch } : item)));
    },
    remove(id) {
      if (!has(id)) return;
      save(getSnapshot().filter((item) => item.id !== id));
    },
    reset() {
      withStorage((storage) => storage.removeItem(key));
      set(initial());
    },
  };
}
