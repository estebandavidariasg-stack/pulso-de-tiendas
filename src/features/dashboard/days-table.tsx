import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { dataset } from "@/data/availability";
import { formatClock, formatDateTime, formatDay, formatNumber } from "@/lib/format";

type DaysTableProps = {
  day: string | null;
  onSelect: (day: string | null) => void;
};

/** Vista "Por día": los mismos datos de las gráficas, en tabla. Un renglón por día. */
export function DaysTable({ day, onSelect }: DaysTableProps) {
  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="min-h-0 flex-1 overflow-auto">
      <Table>
        <TableCaption className="sr-only">Tiendas visibles por día</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Día</TableHead>
            <TableHead className="text-right">Promedio</TableHead>
            <TableHead className="text-right">Pico</TableHead>
            <TableHead className="text-right">Hora del pico</TableHead>
            <TableHead className="text-right">Caídas</TableHead>
            <TableHead>
              <span className="sr-only">Filtrar</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {dataset.days.map((item) => {
            const selected = item.day === day;
            return (
              <TableRow key={item.day} data-state={selected ? "selected" : undefined}>
                <TableCell className={selected ? "font-semibold" : "font-medium"}>
                  {formatDay(item.day)}
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(item.avg)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(item.max)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatClock(item.maxAt)}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {item.incidents > 0 ? (
                    <Badge className="bg-foreground text-background">{item.incidents}</Badge>
                  ) : (
                    <span className="text-muted-foreground">0</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={
                      selected
                        ? `Quitar filtro del ${formatDay(item.day)}`
                        : `Ver ${formatDay(item.day)}`
                    }
                    onClick={() => onSelect(selected ? null : item.day)}
                  >
                    {selected ? "Quitar filtro" : "Ver"}
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      </div>
      {/* Fuera de la tabla: en celular la tabla se desliza y esta nota debe leerse completa. */}
      <p className="text-xs text-muted-foreground">
        Los datos terminan el {formatDateTime(dataset.meta.to)}: ese día está incompleto.
      </p>
    </div>
  );
}
