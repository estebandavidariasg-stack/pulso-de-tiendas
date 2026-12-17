import { Badge } from "@/components/ui/badge";

const LABELS = {
  claude: "Respuesta de Claude",
  local: "Sin IA: calculada con reglas",
  example: "Respuesta de ejemplo",
};

/** Dice de dónde salió una respuesta. Toda respuesta que no sea de Claude se marca. */
export function SourceBadge({ source }: { source: keyof typeof LABELS }) {
  return <Badge variant={source === "claude" ? "secondary" : "outline"}>{LABELS[source]}</Badge>;
}
