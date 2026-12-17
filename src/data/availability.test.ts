import { describe, expect, it } from "vitest";
import { formatAmount } from "@/lib/format";
import { dataset, lostStoreHours } from "./availability";

describe("horas-tienda perdidas", () => {
  it("suma las tiendas que faltaron minuto a minuto", () => {
    expect(dataset.incidents.map((incident) => Math.round(lostStoreHours(incident)))).toEqual([
      144_936, 199_541, 4_358_030,
    ]);
  });

  it("se escribe corto", () => {
    expect(formatAmount(4_358_030)).toBe("4,4 M");
    expect(formatAmount(144_936)).toBe("145 mil");
  });
});
