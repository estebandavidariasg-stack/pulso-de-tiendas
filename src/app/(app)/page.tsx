import { AssistantPanel } from "@/features/items/assistant-panel";
import { ItemsPanel } from "@/features/items/items-panel";

// Pantalla de ejemplo: muestra el patrón completo (datos, formulario, IA).
// Mañana se reemplaza por la pantalla principal de la idea.
export default function HomePage() {
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <ItemsPanel />
      <AssistantPanel />
    </div>
  );
}
