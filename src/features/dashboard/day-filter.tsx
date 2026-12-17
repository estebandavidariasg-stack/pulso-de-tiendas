import { Button } from "@/components/ui/button";
import { dataset } from "@/data/availability";
import { formatDay } from "@/lib/format";

type DayFilterProps = {
  day: string | null;
  onChange: (day: string | null) => void;
};

/** Filtro del tablero: todo el periodo o un solo día. El punto marca los días con caída. */
export function DayFilter({ day, onChange }: DayFilterProps) {
  return (
    // En celular la fila se desliza hacia los lados, sin desbordar la página.
    <div className="-mx-4 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0">
      <div role="group" aria-label="Filtrar por día" className="flex w-max gap-1.5 sm:w-auto sm:flex-wrap">
        <Button
          size="sm"
          variant={day === null ? "default" : "outline"}
          aria-pressed={day === null}
          className="pointer-coarse:h-10"
          onClick={() => onChange(null)}
        >
          Todo el periodo
        </Button>
        {dataset.days.map((item) => {
          const selected = item.day === day;
          return (
            <Button
              key={item.day}
              size="sm"
              variant={selected ? "default" : "outline"}
              aria-pressed={selected}
              // El punto solo se ve: el nombre del botón lo dice con palabras.
              aria-label={item.incidents > 0 ? `${formatDay(item.day)}, con caída` : undefined}
              className="pointer-coarse:h-10"
              onClick={() => onChange(item.day)}
            >
              {formatDay(item.day)}
              {item.incidents > 0 && (
                <span
                  aria-hidden
                  className={`size-1.5 rounded-full ${selected ? "bg-primary-foreground" : "bg-destructive"}`}
                />
              )}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
