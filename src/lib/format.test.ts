import { describe, expect, it } from "vitest";
import {
  dayKey,
  formatClock,
  formatCompact,
  formatDate,
  formatDateTime,
  formatDay,
  formatDayLong,
  formatDuration,
  formatHour,
  formatPercent,
  hourOf,
  plural,
} from "./format";

describe("formatDate", () => {
  it("una fecha sin hora conserva su día", () => {
    expect(formatDate("2026-12-18")).toMatch(/^18 /);
  });

  it("una fecha con hora usa el día de Colombia", () => {
    expect(formatDate("2026-12-18T03:00:00.000Z")).toMatch(/^17 /);
  });
});

describe("plural", () => {
  it("distingue uno de varios", () => {
    expect(plural(1, "elemento", "elementos")).toBe("1 elemento");
    expect(plural(0, "elemento", "elementos")).toBe("0 elementos");
  });
});

describe("tiempo de los datos de disponibilidad", () => {
  // Pico del periodo: viernes 6 de febrero de 2026, 16:01:40 en Colombia.
  const peak = Date.parse("2026-02-06T16:01:40-05:00");

  it("escribe día y hora en Colombia", () => {
    expect(dayKey(peak)).toBe("2026-02-06");
    expect(hourOf(peak)).toBe(16);
    expect(formatClock(peak)).toBe("16:01");
    expect(formatDateTime(peak)).toBe("vie 6 feb, 16:01");
  });

  it("no se corre de día cerca de la medianoche", () => {
    const late = Date.parse("2026-02-10T23:59:50-05:00");
    expect(dayKey(late)).toBe("2026-02-10");
    expect(formatClock(late)).toBe("23:59");
  });

  it("escribe los días en corto y en largo", () => {
    expect(formatDay("2026-02-10")).toBe("mar 10 feb");
    expect(formatDayLong("2026-02-08")).toBe("domingo 8 de febrero");
    expect(formatHour(7)).toBe("07:00");
  });

  it("resume números, porcentajes y duraciones", () => {
    expect(formatCompact(6_198_472)).toBe("6,2 M");
    expect(formatCompact(49_512)).toBe("49,5 k");
    expect(formatCompact(361)).toBe("361");
    expect(formatPercent(72.1)).toBe("72,1 %");
    expect(formatDuration(76)).toBe("1 h 16 min");
    expect(formatDuration(7)).toBe("7 min");
    expect(formatDuration(60)).toBe("1 h");
  });
});
