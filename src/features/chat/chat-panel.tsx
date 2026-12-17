"use client";

// Provisional: el agente de chat lo reemplaza. La firma no cambia.
export function ChatPanel({ day }: { day: string | null }) {
  return <aside data-day={day ?? "todo"} />;
}
