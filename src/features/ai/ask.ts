import type { AskRequest, AskResult } from "@/contracts";
import { getExample } from "@/data/ai-examples";

// Un poco más que el límite del servidor, por si la red se queda colgada.
const TIMEOUT_MS = 25_000;

/** Lanza un Error con texto para el usuario si el mensaje no es válido. Cualquier otro fallo da un ejemplo. */
export async function askAI(request: AskRequest): Promise<AskResult> {
  const example = (reason: "error" | "timeout"): AskResult => ({
    text: request.fallback ?? getExample(request.topic),
    source: "example",
    reason,
  });

  let response: Response;
  try {
    response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.ok) return (await response.json()) as AskResult;
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    return example(timedOut ? "timeout" : "error");
  }

  if (response.status === 400) {
    const { error } = (await response.json()) as { error: string };
    throw new Error(error);
  }
  return example("error");
}
