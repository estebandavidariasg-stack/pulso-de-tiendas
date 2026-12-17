import { describe, expect, it } from "vitest";
import { itemSchema } from "@/contracts";
import { itemsStore } from "./items";

describe("itemsStore", () => {
  it("trae 8 elementos válidos, con id único y todos los estados", () => {
    const items = itemsStore.getSnapshot();
    expect(items).toHaveLength(8);
    expect(() => items.forEach((item) => itemSchema.parse(item))).not.toThrow();
    expect(new Set(items.map((item) => item.id)).size).toBe(8);
    expect(new Set(items.map((item) => item.status)).size).toBe(3);
  });
});
