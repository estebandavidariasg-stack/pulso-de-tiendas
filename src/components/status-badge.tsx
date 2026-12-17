import { CircleCheckIcon, CircleDashedIcon, CircleDotIcon, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type StatusStyle = {
  label: string;
  icon: LucideIcon;
  className: string;
  iconClassName: string;
};

/** Estado con icono y texto: nunca depende solo del color. Cambia o agrega los que necesites. */
export const STATUS = {
  pending: {
    label: "Pendiente",
    icon: CircleDashedIcon,
    className: "bg-muted text-muted-foreground",
    iconClassName: "text-muted-foreground",
  },
  active: {
    label: "En curso",
    icon: CircleDotIcon,
    className: "bg-warning/12 text-warning",
    iconClassName: "text-warning",
  },
  done: {
    label: "Terminado",
    icon: CircleCheckIcon,
    className: "bg-success/12 text-success",
    iconClassName: "text-success",
  },
} satisfies Record<string, StatusStyle>;

export type Status = keyof typeof STATUS;

export function StatusBadge({ status }: { status: Status }) {
  const { label, icon: Icon, className } = STATUS[status];
  return (
    <Badge className={className}>
      <Icon aria-hidden />
      {label}
    </Badge>
  );
}

/** El mismo estado sin fondo, para usar dentro de un selector o una tabla. */
export function StatusLabel({ status }: { status: Status }) {
  const { label, icon: Icon, iconClassName } = STATUS[status];
  return (
    <span className="flex items-center gap-1.5">
      <Icon aria-hidden className={`size-4 ${iconClassName}`} />
      {label}
    </span>
  );
}
