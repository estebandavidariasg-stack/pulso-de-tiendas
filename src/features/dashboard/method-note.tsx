import { dataset } from "@/data/availability";
import { formatClock, formatDateTime, formatDuration, formatHour } from "@/lib/format";

/** Cómo se calcula: las reglas de detección, en palabras. */
export function MethodNote() {
  const { rules, bucketMinutes, rawStepSeconds } = dataset.meta;
  const [opens, closes] = rules.operatingHours;
  // La regla guarda cuánto debe bajar (20 %); en pantalla se dice hasta dónde baja (80 %).
  const dropLevel = Math.round(100 - rules.dropThresholdPct);
  const otherGaps = dataset.gaps.filter((gap) => !gap.nightly);

  return (
    <section
      aria-labelledby="method-title"
      className="space-y-3 border-t-2 border-foreground px-1 pt-4 text-sm text-muted-foreground"
    >
      <h2 id="method-title" className="font-display text-2xl leading-none tracking-wide text-foreground">
        Cómo se calcula
      </h2>
      <ul className="max-w-prose list-disc space-y-1.5 pl-5">
        <li>
          Las tiendas visibles se miden cada {rawStepSeconds} segundos. Las gráficas usan el
          promedio de cada {bucketMinutes} minutos.
        </li>
        <li>
          Una caída empieza cuando el valor baja a menos del {dropLevel} % de la mediana de los{" "}
          {rules.baselineWindowMinutes} minutos anteriores, entre las {formatHour(opens)} y las{" "}
          {formatHour(closes - 1).replace(":00", ":59")}. Termina cuando vuelve al{" "}
          {rules.recoveryThresholdPct} % de ese nivel.
        </li>
        <li>
          Cada noche, entre las {formatHour(closes)} y las 00:06, hay cierres programados: no
          cuentan como caída. De 00:06 a 06:11 no hay medición.
        </li>
        <li>
          Otros momentos sin medición:{" "}
          {otherGaps
            .map(
              (gap) =>
                // `formatDuration(60)` escribe "1 h 0 min": aquí se quitan los minutos en cero.
                `${formatDateTime(gap.start)} a ${formatClock(gap.end)} (${formatDuration(gap.minutes).replace(" 0 min", "")})`,
            )
            .join("; ")}
          .
        </li>
      </ul>
    </section>
  );
}
