import { ArrowRightIcon, InboxIcon, InfoIcon, PlusIcon, Trash2Icon } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState, ListSkeleton } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { SampleChart } from "./sample-chart";
import { SampleError, SampleMessages, SampleSelect } from "./samples";

export const metadata: Metadata = { title: "Estilo" };

const colors = [
  ["Fondo", "bg-background"],
  ["Superficie", "bg-card"],
  ["Marca", "bg-primary"],
  ["Acento suave", "bg-accent"],
  ["Apagado", "bg-muted"],
  ["Éxito", "bg-success"],
  ["Atención", "bg-warning"],
  ["Error", "bg-destructive"],
] as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t py-8 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-8">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

const panel = "rounded-xl bg-card ring-1 ring-foreground/10";

export default function StylePage() {
  return (
    <>
      <div className="max-w-prose space-y-2 pb-8">
        <h1 className="text-3xl font-bold tracking-tight">Estilo</h1>
        <p className="text-muted-foreground">
          Todas las piezas de la base en una sola página. El color de marca se cambia con dos
          números en <code className="font-mono text-sm text-foreground">src/app/globals.css</code>.
        </p>
      </div>

      <Section title="Color">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {colors.map(([name, className]) => (
            <li key={name} className="space-y-1.5 text-sm">
              <div className={`h-14 rounded-lg ring-1 ring-foreground/10 ring-inset ${className}`} />
              <p>{name}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Texto">
        <div className="space-y-4">
          <p className="text-3xl font-bold tracking-tight">Título de página</p>
          <p className="text-2xl font-bold tracking-tight">Título de pantalla</p>
          <p className="text-lg font-semibold tracking-tight">Título de sección</p>
          <p className="max-w-prose">
            Texto normal. Las líneas se mantienen cortas para que leer sea cómodo, incluso cuando
            el párrafo necesita explicar algo con más detalle.
          </p>
          <p className="max-w-prose text-sm text-muted-foreground">
            Texto secundario, para fechas, ayudas y detalles.
          </p>
        </div>
      </Section>

      <Section title="Botones">
        <div className="flex flex-wrap items-center gap-3">
          <Button>
            <PlusIcon />
            Acción principal
          </Button>
          <Button variant="outline">Secundaria</Button>
          <Button variant="secondary">Suave</Button>
          <Button variant="ghost">Discreta</Button>
          <Button variant="destructive">
            <Trash2Icon />
            Eliminar
          </Button>
          <Button disabled>Desactivada</Button>
          <Button size="lg">
            Grande
            <ArrowRightIcon />
          </Button>
        </div>
      </Section>

      <Section title="Formulario">
        <div className="grid max-w-xl gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="sample-name">Nombre</Label>
            <Input id="sample-name" placeholder="Ana Torres" autoComplete="off" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sample-priority">Prioridad</Label>
            <SampleSelect id="sample-priority" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="sample-email">Correo</Label>
            <Input
              id="sample-email"
              type="email"
              defaultValue="ana@"
              autoComplete="off"
              aria-invalid
              aria-describedby="sample-email-error"
            />
            <p id="sample-email-error" className="text-sm text-destructive">
              Falta lo que va después de la arroba.
            </p>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="sample-notes">Notas</Label>
            <Textarea id="sample-notes" placeholder="Algo que debamos tener en cuenta" />
          </div>
          <div className="flex items-center gap-3 sm:col-span-2">
            <Switch id="sample-notify" defaultChecked />
            <Label htmlFor="sample-notify">Avisarme cuando haya cambios</Label>
          </div>
        </div>
      </Section>

      <Section title="Avisos">
        <div className="space-y-5">
          <Alert>
            <InfoIcon />
            <AlertTitle>La revisión termina el viernes</AlertTitle>
            <AlertDescription>Después de esa fecha no se aceptan cambios.</AlertDescription>
          </Alert>
          <SampleMessages />
        </div>
      </Section>

      <Section title="Estados">
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <StatusBadge status="pending" />
            <StatusBadge status="active" />
            <StatusBadge status="done" />
          </div>
          <Progress value={64} aria-label="Avance" />
          <div className="grid gap-5 md:grid-cols-2">
            <div className={panel}>
              <EmptyState
                icon={InboxIcon}
                title="Todavía no hay mensajes"
                description="Cuando alguien te escriba, lo verás aquí."
                action={<Button variant="outline">Escribir el primero</Button>}
              />
            </div>
            <div className={panel}>
              <SampleError />
            </div>
          </div>
          <div className={panel}>
            <ListSkeleton rows={2} />
          </div>
        </div>
      </Section>

      <Section title="Gráfica y tabla">
        <SampleChart />
      </Section>
    </>
  );
}
