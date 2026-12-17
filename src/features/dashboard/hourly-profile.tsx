"use client";

import { dataset } from "@/data/availability";
import { formatDay, formatHour, formatNumber } from "@/lib/format";
import { ActivityRibbon } from "./activity-ribbon";

/** Pestaña "Ritmo": promedio de cada hora del día. Con un día filtrado, las horas de ese día. */
export function HourlyProfile({ day }: { day: string | null }) {
  const data = Array.from({ length: 24 }, (_, hour) => {
    const source = day
      ? dataset.heatmap.find((item) => item.day === day && item.hour === hour)
      : dataset.hours.find((item) => item.hour === hour);
    return { label: formatHour(hour), value: source?.avg };
  });
  // Al abrir, la cinta muestra la hora más fuerte.
  const strongest = data.reduce(
    (best, point, index) => ((point.value ?? 0) > (data[best].value ?? 0) ? index : best),
    0,
  );

  return (
    <div className="space-y-3">
      <p className="text-muted-foreground">
        {day
          ? `Promedio de cada hora del ${formatDay(day)}. Pasa por la cinta para ver cada hora.`
          : "Promedio de cada hora en los 11 días. Pasa por la cinta para ver cada hora."}
      </p>
      {/* La `key` reinicia la cinta en la hora más fuerte al cambiar el filtro. */}
      <ActivityRibbon
        key={day ?? "periodo"}
        label="Tiendas visibles"
        unit="tiendas"
        data={data}
        format={formatNumber}
        defaultIndex={strongest}
      />
    </div>
  );
}
