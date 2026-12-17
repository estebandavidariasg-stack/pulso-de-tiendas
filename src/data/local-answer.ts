// Provisional: el agente de lógica lo reemplaza. La firma no cambia.
export function answerLocally(question: string, day: string | null): { text: string; queries: string[] } {
  return { text: `Aún no sé responder "${question}"${day ? ` para ${day}` : ""}.`, queries: [] };
}
