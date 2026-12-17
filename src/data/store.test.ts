import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { createStore } from "./store";

const noteSchema = z.object({ id: z.string(), text: z.string() });
type Note = z.infer<typeof noteSchema>;

const KEY = "notes";
const seed: Note[] = [
  { id: "a", text: "Primera" },
  { id: "b", text: "Segunda" },
];

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, value),
  };
}

function brokenStorage(): Storage {
  const fail = () => {
    throw new Error("Almacenamiento bloqueado");
  };
  return { ...memoryStorage(), getItem: fail, setItem: fail, removeItem: fail };
}

let storage: Storage;
const newStore = (from: Storage = storage) =>
  createStore<Note>({ key: KEY, seed, schema: noteSchema, storage: from });

beforeEach(() => {
  storage = memoryStorage();
});

describe("createStore", () => {
  it("empieza con los datos de ejemplo", () => {
    expect(newStore().getSnapshot()).toEqual(seed);
  });

  it("agrega al principio y conserva el cambio al recargar", () => {
    newStore().add({ id: "c", text: "Tercera" });
    expect(newStore().getSnapshot().map((note) => note.id)).toEqual(["c", "a", "b"]);
  });

  it("actualiza solo el elemento indicado y conserva el cambio al recargar", () => {
    newStore().update("a", { text: "Cambiada" });
    expect(newStore().getSnapshot()).toEqual([{ id: "a", text: "Cambiada" }, seed[1]]);
  });

  it("borra y conserva el cambio al recargar, incluso si queda vacío", () => {
    const store = newStore();
    store.remove("a");
    expect(newStore().getSnapshot()).toEqual([seed[1]]);
    store.remove("b");
    expect(newStore().getSnapshot()).toEqual([]);
  });

  it("reinicia a los datos de ejemplo y limpia lo guardado", () => {
    const store = newStore();
    store.remove("a");
    store.reset();
    expect(store.getSnapshot()).toEqual(seed);
    expect(storage.getItem(KEY)).toBeNull();
  });

  it("no modifica los datos de ejemplo originales", () => {
    const store = newStore();
    store.update("a", { text: "Cambiada" });
    store.remove("b");
    expect(seed).toEqual([
      { id: "a", text: "Primera" },
      { id: "b", text: "Segunda" },
    ]);
  });

  it("avisa a los suscriptores hasta que se dan de baja", () => {
    const store = newStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.add({ id: "c", text: "Tercera" });
    store.update("c", { text: "Otra" });
    store.remove("c");
    store.reset();
    expect(listener).toHaveBeenCalledTimes(4);
    unsubscribe();
    store.remove("a");
    expect(listener).toHaveBeenCalledTimes(4);
  });

  it("devuelve la misma referencia mientras nada cambia", () => {
    const store = newStore();
    store.add({ id: "c", text: "Tercera" });
    const before = store.getSnapshot();
    expect(store.getSnapshot()).toBe(before);
    store.update("no-existe", { text: "Nada" });
    store.remove("no-existe");
    expect(store.getSnapshot()).toBe(before);
    store.remove("c");
    expect(store.getSnapshot()).not.toBe(before);
  });

  it("en el servidor siempre da los de ejemplo, con la misma referencia", () => {
    const store = newStore();
    const before = store.getServerSnapshot();
    store.remove("a");
    expect(store.getServerSnapshot()).toBe(before);
    expect(store.getServerSnapshot()).toEqual(seed);
  });

  it.each([
    ["JSON inválido", "{esto no es json"],
    ["algo que no es una lista", '{"id":"a","text":"Primera"}'],
    ["null", "null"],
    ["una lista con otra forma", '[{"id":"a","name":"Bien"},{"id":"b","text":7}]'],
  ])("vuelve a los de ejemplo si lo guardado es %s", (_, saved) => {
    storage.setItem(KEY, saved);
    expect(newStore().getSnapshot()).toEqual(seed);
  });

  it("descarta solo los elementos dañados y conserva los demás", () => {
    const own = { id: "c", text: "Creada por la persona" };
    storage.setItem(KEY, JSON.stringify([own, { id: "roto", text: 7 }, seed[1]]));
    expect(newStore().getSnapshot()).toEqual([own, seed[1]]);
  });

  it("los datos que dependen del día solo se usan en el navegador", () => {
    const fresh = [{ id: "hoy", text: "Vence mañana" }];
    const store = createStore<Note>({
      key: KEY,
      seed,
      browserSeed: () => fresh,
      schema: noteSchema,
      storage,
    });
    expect(store.getServerSnapshot()).toEqual(seed);
    expect(store.getSnapshot()).toEqual(fresh);
    store.remove("hoy");
    store.reset();
    expect(store.getSnapshot()).toEqual(fresh);
  });

  it("sigue funcionando en memoria si el almacenamiento lanza error", () => {
    const store = newStore(brokenStorage());
    expect(store.getSnapshot()).toEqual(seed);
    store.add({ id: "c", text: "Tercera" });
    expect(store.getSnapshot()).toHaveLength(3);
    store.reset();
    expect(store.getSnapshot()).toEqual(seed);
  });
});
