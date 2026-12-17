"use client";

import { toast } from "sonner";
import { ErrorState } from "@/components/states";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const priorities = [
  { value: "low", label: "Baja" },
  { value: "medium", label: "Media" },
  { value: "high", label: "Alta" },
];

export function SampleSelect({ id }: { id: string }) {
  return (
    <Select items={priorities} defaultValue="medium">
      <SelectTrigger id={id} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {priorities.map(({ value, label }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function SampleMessages() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="outline" onClick={() => toast.success("Cambios guardados")}>
        Mostrar aviso
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.error("No se pudo guardar", {
            description: "Revisa tu conexión y vuelve a intentarlo.",
          })
        }
      >
        Mostrar error
      </Button>
      <Dialog>
        <DialogTrigger render={<Button variant="outline">Abrir ventana</Button>} />
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Publicar los cambios?</DialogTitle>
            <DialogDescription>
              Todas las personas con el enlace verán la versión nueva.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancelar</Button>} />
            <DialogClose render={<Button>Publicar</Button>} />
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline">Pasa el cursor</Button>} />
        <TooltipContent>Ayuda corta sobre un control</TooltipContent>
      </Tooltip>
    </div>
  );
}

export function SampleError() {
  return <ErrorState onRetry={() => toast("Aquí se volvería a cargar")} />;
}
