import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type PanelProps = {
  /** Identificador del título: la sección se anuncia con ese nombre. */
  id: string;
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
};

/** Tarjeta con título. Todas las secciones del tablero usan la misma. */
export function Panel({ id, title, description, children }: PanelProps) {
  return (
    <section aria-labelledby={id} className="min-w-0">
      <Card>
        <CardHeader>
          <CardTitle>
            <h2 id={id}>{title}</h2>
          </CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent className="space-y-3">{children}</CardContent>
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
  lineAlt: "h-0.5 w-4 rounded-full bg-chart-2",
  bar: "size-2.5 rounded-[2px] bg-chart-1",
  band: "h-2.5 w-4 rounded-[2px] bg-chart-1/25",
  drop: "size-2.5 rounded-[2px] bg-destructive/25 ring-1 ring-destructive",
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
