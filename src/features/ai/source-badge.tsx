import { CalculatorIcon, FlaskConicalIcon, SparklesIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const LABELS = {
  claude: "Respuesta de Claude",
  local: "Sin IA: calculada con reglas",
  example: "Respuesta de ejemplo",
};

const ICONS = {
  claude: SparklesIcon,
  local: CalculatorIcon,
  example: FlaskConicalIcon,
};

/** Dice de dónde salió una respuesta. Toda respuesta que no sea de Claude se marca. */
export function SourceBadge({ source }: { source: keyof typeof LABELS }) {
  const Icon = ICONS[source];
  return (
    <Badge
      variant="outline"
      className={
        source === "claude"
          ? "border-transparent bg-ink font-semibold text-background"
          : "border-foreground/40 bg-card font-semibold text-foreground"
      }
    >
      <Icon aria-hidden />
      {LABELS[source]}
    </Badge>
  );
}
