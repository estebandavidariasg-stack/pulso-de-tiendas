import { describe, expect, it } from "vitest";
import { nextIndex, parseHash } from "./navigation";

const TOTAL = 6;

describe("nextIndex", () => {
  it.each(["ArrowRight", " ", "PageDown"])("avanza con %j", (key) => {
    expect(nextIndex(2, key, TOTAL)).toBe(3);
  });

  it.each(["ArrowLeft", "PageUp"])("retrocede con %j", (key) => {
    expect(nextIndex(2, key, TOTAL)).toBe(1);
  });

  it("salta a los extremos con Inicio y Fin", () => {
    expect(nextIndex(2, "Home", TOTAL)).toBe(0);
    expect(nextIndex(2, "End", TOTAL)).toBe(5);
  });

  it.each(["a", "Enter", "Tab", "Escape", "ArrowUp", "ArrowDown", ""])(
    "no hace nada con %j",
    (key) => {
      expect(nextIndex(2, key, TOTAL)).toBe(2);
    },
  );

  it.each(["ArrowRight", " ", "PageDown", "End"])(
    "en la última no avanza con %j",
    (key) => {
      expect(nextIndex(5, key, TOTAL)).toBe(5);
    },
  );

  it.each(["ArrowLeft", "PageUp", "Home"])(
    "en la primera no retrocede con %j",
    (key) => {
      expect(nextIndex(0, key, TOTAL)).toBe(0);
    },
  );

  it("nunca devuelve un índice negativo si no hay diapositivas", () => {
    expect(nextIndex(0, "End", 0)).toBe(0);
    expect(nextIndex(0, "ArrowRight", 0)).toBe(0);
  });
});

describe("parseHash", () => {
  it("convierte el número de la dirección en índice", () => {
    expect(parseHash("#1", TOTAL)).toBe(0);
    expect(parseHash("#3", TOTAL)).toBe(2);
    expect(parseHash("#6", TOTAL)).toBe(5);
  });

  it.each(["", "#", "#abc", "#0", "#7", "#99", "#-1", "#2.5", "#3abc"])(
    "vuelve a la primera con %j",
    (hash) => {
      expect(parseHash(hash, TOTAL)).toBe(0);
    },
  );
});
