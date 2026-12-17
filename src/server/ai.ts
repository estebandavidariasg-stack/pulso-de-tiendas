import Anthropic from "@anthropic-ai/sdk";
import type { AskRequest, AskResult } from "@/contracts";
import { getExample } from "@/data/ai-examples";

const DEFAULT_MODEL = "claude-opus-5-5";
const DEFAULT_TIMEOUT_MS = 20_000;
const BASE_SYSTEM =
  "Responde en español, de forma clara y breve, en texto plano y sin formato Markdown.";

/** Lo único que usamos del SDK, para poder cambiarlo por uno falso en las pruebas. */
export type ClaudeClient = {
  messages: {
    create(
      body: Anthropic.MessageCreateParamsNonStreaming,
      options?: { signal?: AbortSignal },
    ): PromiseLike<Pick<Anthropic.Message, "content" | "stop_reason">>;
  };
};

/** Pregunta a Claude. Nunca lanza: si algo falla, devuelve una respuesta de ejemplo. */
export async function generateAnswer(
  request: AskRequest,
  options: { client?: ClaudeClient; timeoutMs?: number } = {},
): Promise<AskResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  const example = (reason: "no_key" | "error" | "timeout"): AskResult => ({
    text: request.fallback ?? getExample(request.topic),
    source: "example",
    reason,
  });

  if (!options.client && !apiKey) return example("no_key");

  // Un solo límite para toda la espera, incluidos los reintentos del SDK.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  const timeout = new Promise<never>((_, reject) => {
    controller.signal.addEventListener("abort", () => reject(new Error("timeout")));
  });

  try {
    const client = options.client ?? new Anthropic({ apiKey });
    const message = await Promise.race([
      client.messages.create(
        {
          model: process.env.ANTHROPIC_MODEL?.trim() || DEFAULT_MODEL,
          // Incluye el razonamiento. Suficiente para respuestas cortas, y limita el gasto.
          max_tokens: 4_000,
          output_config: { effort: "low" },
          system: [BASE_SYSTEM, request.system].filter(Boolean).join("\n\n"),
          messages: [{ role: "user", content: request.prompt }],
        },
        { signal: controller.signal },
      ),
      timeout,
    ]);

    const text = message.content
      .map((block) => (block.type === "text" ? block.text : ""))
      .join("")
      .trim();
    if (!text || message.stop_reason === "refusal") {
      console.error("[ai]", { reason: "error", stopReason: message.stop_reason });
      return example("error");
    }
    return { text, source: "claude" };
  } catch (error) {
    const reason = controller.signal.aborted ? "timeout" : "error";
    // Sin error.message: puede traer la clave o el mensaje del usuario.
    const details =
      error instanceof Anthropic.APIError
        ? { status: error.status, type: error.type, code: error.errorCode }
        : {};
    console.error("[ai]", { reason, ...details });
    return example(reason);
  } finally {
    clearTimeout(timer);
  }
}
