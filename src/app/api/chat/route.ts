import { chatRequestSchema, type ChatResult } from "@/contracts";
import { answerLocally } from "@/data/local-answer";
import { answerChat } from "@/server/chat";

// Límite de uso por IP, para que nadie gaste la clave de IA: 20 preguntas cada 10 minutos.
// Va en memoria: se reinicia con el servidor y cada instancia lleva su propia cuenta.
// Suficiente para una demo. Al pasarse no hay error: responde el motor local.
const WINDOW_MS = 10 * 60_000;
const MAX_QUESTIONS = 20;
const recentByIp = new Map<string, number[]>();

function overLimit(ip: string) {
  const now = Date.now();
  const recent = (recentByIp.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  const over = recent.length >= MAX_QUESTIONS;
  if (!over) recent.push(now);
  recentByIp.set(ip, recent);
  return over;
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = chatRequestSchema.safeParse(body, {
    error: () => "La solicitud no es válida. Revisa la pregunta e inténtalo de nuevo.",
  });
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "desconocida";
  if (overLimit(ip)) {
    const question = parsed.data.messages.at(-1)!.content;
    const result: ChatResult = {
      ...answerLocally(question, parsed.data.day),
      source: "local",
      reason: "rate_limit",
    };
    return Response.json(result);
  }
  return Response.json(await answerChat(parsed.data));
}
