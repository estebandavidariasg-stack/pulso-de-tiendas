import { Badge } from "@/components/ui/badge";
import type { AskResult } from "@/contracts";

export function SourceBadge({ source }: { source: AskResult["source"] }) {
  return source === "claude" ? (
    <Badge variant="secondary">Respuesta de Claude</Badge>
  ) : (
    <Badge variant="outline">Respuesta de ejemplo</Badge>
  );
}
