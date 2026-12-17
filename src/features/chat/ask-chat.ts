import type { ChatRequest, ChatResult } from "@/contracts";
import { answerLocally } from "@/data/local-answer";

const TIMEOUT_MS = 30_000;

/**
 * Lanza un Error con texto para el usuario solo si el servidor rechaza la pregunta (400).
 * Si la red falla, se agota el tiempo o el servidor da otro error, responde con el motor de reglas.
 */
export async function askChat(request: ChatRequest): Promise<ChatResult> {
  const local = (reason: "error" | "timeout"): ChatResult => {
    const question = request.messages.at(-1)?.content ?? "";
    return { ...answerLocally(question, request.day), source: "local", reason };
  };

  let response: Response;
  try {
    response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.ok) return (await response.json()) as ChatResult;
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    return local(timedOut ? "timeout" : "error");
  }

  if (response.status === 400) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? "No pudimos enviar tu pregunta. Revísala y vuelve a intentarlo.");
  }
  return local("error");
}
