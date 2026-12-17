"use client";

import { InfoIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { dataset } from "@/data/availability";
import { formatClock, formatDateTime, formatDuration, formatHour } from "@/lib/format";

/** Cómo se calcula: un botón discreto que abre las reglas de detección, en palabras. */
export function MethodNote() {
  const { rules, bucketMinutes, rawStepSeconds, metric } = dataset.meta;
  const [opens, closes] = rules.operatingHours;
  // La regla guarda cuánto debe bajar (20 %); en pantalla se dice hasta dónde baja (80 %).
  const dropLevel = Math.round(100 - rules.dropThresholdPct);
  const otherGaps = dataset.gaps.filter((gap) => !gap.nightly);

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground pointer-coarse:h-11"
          />
        }
      >
        <InfoIcon aria-hidden />
        Cómo se calcula
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-normal tracking-wide">
            Cómo se calcula
          </DialogTitle>
          <DialogDescription>
            Cuántas tiendas de Rappi se podían ver en la app, medido cada {rawStepSeconds} segundos
            (métrica <span className="wrap-anywhere">{metric}</span>).
          </DialogDescription>
        </DialogHeader>
        <ul className="list-disc space-y-2 pl-5 text-sm">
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
            Las horas-tienda perdidas de una caída suman, minuto a minuto, cuántas tiendas faltaron
            frente al nivel previo. Es una estimación: el nivel previo no sube con la tarde.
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
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cerrar</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
