import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Tarjeta del tablero: mismo borde y mismo espacio en todas. */
export const PANEL_CARD =
  "rounded-lg border ring-0 [--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(5)]";

type QuadrantProps = {
  /** Identificador del título: la sección se anuncia con ese nombre. */
  id: string;
  title: string;
  /** Una línea corta bajo el título. */
  caption?: string;
  /** Botón discreto a la derecha del título. */
  action?: React.ReactNode;
  /** "summary": fondo de resumen con degradado y texto claro, como los indicadores. */
  tone?: "summary";
  className?: string;
  children: React.ReactNode;
};

/** Una de las cuatro divisiones del tablero: título corto arriba y el contenido llenando el resto. */
export function Quadrant({ id, title, caption, action, tone, className, children }: QuadrantProps) {
  return (
    <section aria-labelledby={id} className={cn("flex min-h-0 min-w-0 flex-col", className)}>
      <Card className={cn(`h-full min-h-0 gap-2 py-4 ${PANEL_CARD}`, tone === "summary" && "border-transparent bg-summary text-white")}>
        <div className="flex min-h-8 items-start justify-between gap-3 px-(--card-spacing)">
          <div className="min-w-0">
            <h2 id={id} className="font-display text-xl leading-none tracking-wide">
              {title}
            </h2>
            {caption && <p className={cn("mt-1 text-xs", tone === "summary" ? "text-white/70" : "text-muted-foreground")}>{caption}</p>}
          </div>
          {action}
        </div>
        <div className="min-h-0 flex-1 px-(--card-spacing)">{children}</div>
      </Card>
    </section>
  );
}

type TooltipBoxProps = {
  title: string;
  rows: { label: string; value: string }[];
};

/** Caja que aparece al pasar por una gráfica: un título y filas de etiqueta y valor. */
export function TooltipBox({ title, rows }: TooltipBoxProps) {
  return (
    <div className="grid min-w-40 gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl">
      <p className="font-medium">{title}</p>
      {rows.map((row) => (
        <p key={row.label} className="flex justify-between gap-4">
          <span className="text-muted-foreground">{row.label}</span>
          <span className="font-medium tabular-nums">{row.value}</span>
        </p>
      ))}
    </div>
  );
}

// Formas de la leyenda: cada una imita la marca que explica.
export const SWATCH = {
  line: "h-0.5 w-4 rounded-full bg-chart-1",
  band: "h-2.5 w-4 rounded-[2px] bg-chart-1/25",
  // Las caídas van en tinta: la serie es naranja y el rojo no se distinguiría.
  drop: "h-3 w-3.5 border-l-2 border-dashed border-foreground bg-foreground/15",
  prev: "h-0 w-4 border-t-2 border-dashed border-muted-foreground",
  gap: "size-2.5 rounded-[2px] bg-muted-foreground/25",
} as const;

type LegendProps = {
  items: { label: string; swatch: keyof typeof SWATCH }[];
};

/** Leyenda de una gráfica, en texto. */
export function Legend({ items }: LegendProps) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span aria-hidden className={`shrink-0 ${SWATCH[item.swatch]}`} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
