"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useReveal } from "./motion";

type PanelProps = {
  /** Identificador del título: la sección se anuncia con ese nombre. */
  id: string;
  title: string;
  /** Etiqueta pequeña sobre el título, como la sección de una revista: "01 · Evolución". */
  kicker?: string;
  description?: React.ReactNode;
  children: React.ReactNode;
};

/** Etiqueta pequeña en mayúsculas y con las letras separadas. */
export const KICKER = "text-[0.6875rem] font-semibold tracking-[0.16em] uppercase";

/** Sección con título de revista. Todas las secciones del tablero usan la misma. */
export function Panel({ id, title, kicker, description, children }: PanelProps) {
  const ref = useReveal<HTMLElement>();
  return (
    <section ref={ref} aria-labelledby={id} className="min-w-0">
      <Card className="gap-5 rounded-lg border py-5 ring-0 transition-colors duration-200 [--card-spacing:--spacing(5)] hover:border-foreground/25">
        <CardHeader className="gap-1.5">
          {kicker && (
            <p className={`flex items-center gap-2 text-muted-foreground ${KICKER}`}>
              <span aria-hidden className="h-0.5 w-5 shrink-0 bg-brand" />
              {kicker}
            </p>
          )}
          <CardTitle className="font-display text-3xl leading-[0.95] font-normal tracking-wide sm:text-4xl">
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
  // Las caídas van en tinta: la serie es naranja y el rojo no se distinguiría.
  drop: "h-3 w-3.5 border-l-2 border-dashed border-foreground bg-foreground/15",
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
