"use client";

import { InboxIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/states";
import { STATUS, StatusLabel } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Item, ItemStatus } from "@/contracts";
import { itemsStore } from "@/data/items";
import { useCollection } from "@/data/use-collection";
import { formatCurrency, formatDate, plural } from "@/lib/format";
import { ItemForm } from "./item-form";

type Filter = "all" | ItemStatus;

const statuses = Object.keys(STATUS) as ItemStatus[];
const statusItems = statuses.map((value) => ({ value, label: STATUS[value].label }));

export function ItemsPanel() {
  // Por fecha, para que "Deshacer" devuelva cada elemento a su lugar.
  const items = useCollection(itemsStore).toSorted((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  const [filter, setFilter] = useState<Filter>("all");
  const visible = filter === "all" ? items : items.filter((item) => item.status === filter);
  const active = items.filter((item) => item.status === "active").length;

  function remove(item: Item) {
    itemsStore.remove(item.id);
    toast("Elemento eliminado", {
      description: item.title,
      duration: 8000,
      action: { label: "Deshacer", onClick: () => itemsStore.add(item) },
    });
  }

  return (
    <section aria-labelledby="items-title" className="min-w-0 space-y-6">
      <div className="space-y-1">
        <h1 id="items-title" className="text-2xl font-bold tracking-tight">
          Elementos
        </h1>
        <p className="text-muted-foreground">
          {plural(items.length, "elemento", "elementos")}, {active} en curso.
        </p>
      </div>

      <ItemForm />

      <div className="space-y-3">
        <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
          <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <TabsList aria-label="Filtrar por estado">
              <TabsTrigger value="all">Todos</TabsTrigger>
              {statuses.map((status) => (
                <TabsTrigger key={status} value={status}>
                  {STATUS[status].label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </Tabs>

        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          {visible.length === 0 ? (
            <EmptyState
              icon={InboxIcon}
              title={filter === "all" ? "Todavía no hay elementos" : "Nada con este estado"}
              description={
                filter === "all"
                  ? "Escribe un título arriba y agrega el primero."
                  : "Cambia el filtro para ver los demás elementos."
              }
              action={
                filter === "all" ? (
                  <Button variant="outline" onClick={() => itemsStore.reset()}>
                    Cargar ejemplos
                  </Button>
                ) : (
                  <Button variant="outline" onClick={() => setFilter("all")}>
                    Ver todos
                  </Button>
                )
              }
            />
          ) : (
            <ul className="divide-y">
              {visible.map((item) => (
                <li
                  key={item.id}
                  className="grid gap-x-6 gap-y-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto]"
                >
                  <div className="min-w-0 space-y-1">
                    <h2 className="font-semibold wrap-anywhere">{item.title}</h2>
                    {item.description && (
                      <p className="max-w-prose text-sm text-muted-foreground wrap-anywhere">
                        {item.description}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground tabular-nums">
                      <span className="font-medium text-foreground">
                        {formatCurrency(item.value)}
                      </span>
                      <span aria-hidden> · </span>
                      <time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time>
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Select
                      items={statusItems}
                      value={item.status}
                      onValueChange={(status) =>
                        itemsStore.update(item.id, { status: status as ItemStatus })
                      }
                    >
                      <SelectTrigger aria-label={`Estado de ${item.title}`} className="w-40">
                        <SelectValue>{(status: ItemStatus) => <StatusLabel status={status} />}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {statuses.map((status) => (
                          <SelectItem key={status} value={status}>
                            <StatusLabel status={status} />
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Eliminar ${item.title}`}
                      onClick={() => remove(item)}
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
