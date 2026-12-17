import { describe, expect, it } from "vitest";
import {
  compareQuery,
  dailyQuery,
  dataQualityQuery,
  hourlyQuery,
  incidentsQuery,
  knownDays,
  summaryQuery,
  valueAtQuery,
} from "./queries";

// Los números son los del recorrido de la demo: deben coincidir con el tablero.
describe("consultas sobre los datos", () => {
  it("la muestra va del 1 al 11 de febrero", () => {
    expect(knownDays).toHaveLength(11);
    expect(knownDays[0]).toBe("2026-02-01");
    expect(knownDays.at(-1)).toBe("2026-02-11");
  });

  it("resume todo el periodo", () => {
    const { label, data } = summaryQuery(null);
    expect(label).toBe("Resumen del periodo");
    expect(data.avg).toBe(3_208_767);
    expect(data.peak).toEqual({ value: 6_198_472, day: "vie 6 feb", time: "16:01" });
    expect(data.busiestHour).toEqual({ hour: "17:00", avg: 5_247_763 });
    expect(data.incidents).toHaveLength(3);
  });

  it("resume un día con su caída", () => {
    const { label, data } = summaryQuery("2026-02-10");
    expect(label).toBe("Resumen del mar 10 feb");
    expect(data.peak).toEqual({ value: 5_767_000, day: "mar 10 feb", time: "15:18" });
    expect(data.incidents).toEqual([
      expect.objectContaining({
        day: "mar 10 feb",
        start: "15:25",
        end: "16:41",
        duration: "1 h 16 min",
        baseline: 5_739_458,
        lowest: 1_600_223,
        dropPct: 72.1,
        severity: "alta",
      }),
    ]);
  });

  it("avisa de que el último día está incompleto", () => {
    expect(summaryQuery("2026-02-11").data.note).toContain("solo hay datos hasta las 15:00");
    expect(summaryQuery("2026-02-10").data.note).toBeNull();
  });

  it("compara los días por promedio y deja aparte el incompleto", () => {
    const { label, data } = dailyQuery();
    expect(label).toBe("Resumen por día");
    expect(data.days).toHaveLength(11);
    expect(data.lowestAvgCompleteDay).toMatchObject({ day: "lun 2 feb", avg: 2_620_567 });
    expect(data.highestAvgCompleteDay).toMatchObject({ day: "vie 6 feb", avg: 3_722_633 });
    expect(data.incompleteDay).toMatchObject({ day: "mié 11 feb", avg: 2_462_669, complete: false });
  });

  it("da el perfil por hora del periodo y de un día", () => {
    const period = hourlyQuery(null);
    expect(period.label).toBe("Perfil por hora del periodo");
    expect(period.data.busiest).toEqual({ hour: "17:00", avg: 5_247_763 });
    const day = hourlyQuery("2026-02-10");
    expect(day.label).toBe("Perfil por hora del mar 10 feb");
    expect(day.data.hours.length).toBeGreaterThan(15);
  });

  it("da el valor en un momento y dice si cae en una caída", () => {
    const { label, data } = valueAtQuery("2026-02-10", "15:30");
    expect(label).toBe("Valor el mar 10 feb a las 15:30");
    expect(data).toMatchObject({ found: true, interval: "15:30 a 15:35", avg: 1_830_805 });
    expect(data.found && data.incident?.start).toBe("15:25");
    const calm = valueAtQuery("2026-02-06", "16:01");
    expect(calm.data.found && calm.data.max).toBe(6_198_472);
    expect(calm.data.found && calm.data.incident).toBeNull();
  });

  it.each([
    ["2026-02-09", "03:00", "Cada noche no hay medición"],
    ["2026-02-08", "19:30", "hueco en los datos de 60 min"],
    ["2026-02-11", "18:00", "fuera del periodo medido"],
    ["2026-02-01", "05:00", "fuera del periodo medido"],
  ])("si no hay medición el %s a las %s explica por qué", (day, time, reason) => {
    const { data } = valueAtQuery(day, time);
    expect(data.found).toBe(false);
    expect(!data.found && data.reason).toContain(reason);
  });

  it("lista las caídas del periodo y de un día", () => {
    const all = incidentsQuery(null);
    expect(all.label).toBe("Caídas detectadas");
    expect(all.data.count).toBe(3);
    expect(
      all.data.incidents.map((item) => [item.day, item.start, item.dropPct, item.duration, item.severity]),
    ).toEqual([
      ["jue 5 feb", "21:09", 36.1, "7 min", "media"],
      ["dom 8 feb", "18:32", 46.1, "10 min", "alta"],
      ["mar 10 feb", "15:25", 72.1, "1 h 16 min", "alta"],
    ]);
    const quiet = incidentsQuery("2026-02-02");
    expect(quiet.label).toBe("Caídas del lun 2 feb");
    expect(quiet.data).toMatchObject({ count: 0, totalInPeriod: 3, costliest: null, lostStoreHours: 0 });
  });

  it("da las horas-tienda perdidas de cada caída y cuál fue la más cara", () => {
    const { data } = incidentsQuery(null);
    expect(data.incidents.map((item) => [item.lostStoreHoursText, item.shareOfPeriodPct])).toEqual([
      ["145 mil", 3],
      ["200 mil", 4],
      ["4,4 M", 93],
    ]);
    expect(data.costliest).toMatchObject({ day: "mar 10 feb", lostStoreHoursText: "4,4 M" });
    expect(data.lostStoreHoursText).toBe("4,7 M");
    expect(incidentsQuery("2026-02-10").data).toMatchObject({ lostStoreHoursText: "4,4 M", periodLostStoreHoursText: "4,7 M" });
  });

  it("compara dos días", () => {
    const { label, data } = compareQuery("2026-02-07", "2026-02-08");
    expect(label).toBe("Comparación del sáb 7 feb y el dom 8 feb");
    expect([data.a.avg, data.b.avg]).toEqual([3_480_623, 2_741_441]);
    expect([data.a.peak.value, data.b.peak.value]).toEqual([5_738_300, 4_969_210]);
    expect(data.a.incidents).toHaveLength(0);
    expect(data.b.incidents).toHaveLength(1);
    expect(data.avgDifference).toBe(739_182);
    expect(data.avgDifferencePct).toBe(27);
  });

  it("describe de dónde salen los datos", () => {
    const { label, data } = dataQualityQuery();
    expect(label).toBe("Calidad de los datos");
    expect(data).toMatchObject({
      metric: "synthetic_monitoring_visible_stores",
      from: "dom 1 feb, 06:11",
      to: "mié 11 feb, 15:00",
      measurements: 67_141,
    });
    expect(data.gaps).toHaveLength(5);
    expect(data.incidentRule).toContain("20 %");
  });
});
