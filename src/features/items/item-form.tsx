"use client";

import { PlusIcon } from "lucide-react";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { itemsStore } from "@/data/items";

type Errors = { title?: string; value?: string };

export function ItemForm() {
  const id = useId();
  const titleRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Errors>({});

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = String(data.get("title")).trim();
    const value = Number(data.get("value") || 0);

    const next: Errors = {};
    if (!title) next.title = "Escribe un título.";
    if (!Number.isFinite(value) || value < 0) next.value = "Usa un número de 0 en adelante.";
    setErrors(next);
    if (next.title || next.value) return;

    itemsStore.add({
      id: crypto.randomUUID(),
      title,
      description: "",
      status: "pending",
      value,
      createdAt: new Date().toISOString(),
    });
    toast.success("Elemento agregado", { description: title });
    form.reset();
    titleRef.current?.focus();
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem_auto] sm:items-start"
    >
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-title`}>Título</Label>
        <Input
          ref={titleRef}
          id={`${id}-title`}
          name="title"
          autoComplete="off"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? `${id}-title-error` : undefined}
        />
        {errors.title && (
          <p id={`${id}-title-error`} role="alert" className="text-sm text-destructive">
            {errors.title}
          </p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-value`}>Valor en pesos</Label>
        <Input
          id={`${id}-value`}
          name="value"
          type="number"
          inputMode="numeric"
          min={0}
          autoComplete="off"
          aria-invalid={Boolean(errors.value)}
          aria-describedby={errors.value ? `${id}-value-error` : undefined}
        />
        {errors.value && (
          <p id={`${id}-value-error`} role="alert" className="text-sm text-destructive">
            {errors.value}
          </p>
        )}
      </div>
      <Button type="submit" className="sm:mt-5">
        <PlusIcon />
        Agregar
      </Button>
    </form>
  );
}
