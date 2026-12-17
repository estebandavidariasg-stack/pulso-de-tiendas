import Anthropic from "@anthropic-ai/sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getExample } from "@/data/ai-examples";
import { generateAnswer, type ClaudeClient } from "./ai";

type Reply = Awaited<ReturnType<ClaudeClient["messages"]["create"]>>;

const text = (value: string) => ({ type: "text", text: value, citations: null }) as const;
const thinking = { type: "thinking", thinking: "", signature: "firma" } as const;

function fakeClient(create: ClaudeClient["messages"]["create"]) {
  const spy = vi.fn(create);
  return { client: { messages: { create: spy } }, spy };
}

const replyWith = (reply: Reply) => fakeClient(async () => reply);

let log: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  // Vacía, como queda al copiar .env.example sin poner la clave.
  vi.stubEnv("ANTHROPIC_API_KEY", "");
  vi.stubEnv("ANTHROPIC_MODEL", "");
  log = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("generateAnswer", () => {
  it("sin clave responde con el ejemplo del tema", async () => {
    expect(await generateAnswer({ prompt: "Hola", topic: "ideas" })).toEqual({
      text: getExample("ideas"),
      source: "example",
      reason: "no_key",
    });
  });

  it("sin clave usa el texto de respaldo de la pantalla, si lo hay", async () => {
    expect(
      await generateAnswer({ prompt: "Hola", topic: "ideas", fallback: "Plato de hoy: ajiaco." }),
    ).toEqual({ text: "Plato de hoy: ajiaco.", source: "example", reason: "no_key" });
  });

  it("con una respuesta correcta devuelve solo el texto recibido", async () => {
    const { client } = replyWith({
      content: [thinking, text("Hola, "), text("Ana.")],
      stop_reason: "end_turn",
    });
    expect(await generateAnswer({ prompt: "Saluda" }, { client })).toEqual({
      text: "Hola, Ana.",
      source: "claude",
    });
  });

  it("envía el mensaje, las instrucciones y el modelo por defecto", async () => {
    const { client, spy } = replyWith({ content: [text("Listo")], stop_reason: "end_turn" });
    await generateAnswer({ prompt: "Resume esto", system: "Eres un contador." }, { client });
    const [body] = spy.mock.calls[0];
    expect(body.model).toBe("claude-opus-5-5");
    expect(body.messages).toEqual([{ role: "user", content: "Resume esto" }]);
    expect(body.system).toContain("Eres un contador.");
  });

  it("permite cambiar el modelo con ANTHROPIC_MODEL", async () => {
    vi.stubEnv("ANTHROPIC_MODEL", "claude-sonnet-5-5");
    const { client, spy } = replyWith({ content: [text("Listo")], stop_reason: "end_turn" });
    await generateAnswer({ prompt: "Hola" }, { client });
    expect(spy.mock.calls[0][0].model).toBe("claude-sonnet-5-5");
  });

  it("si el cliente falla responde con el ejemplo", async () => {
    const { client } = fakeClient(async () => {
      throw new Error("Sin conexión");
    });
    expect(await generateAnswer({ prompt: "Hola" }, { client })).toEqual({
      text: getExample(),
      source: "example",
      reason: "error",
    });
  });

  it.each<[string, Reply]>([
    ["sin texto", { content: [thinking], stop_reason: "max_tokens" }],
    ["rechazada", { content: [text("A medias")], stop_reason: "refusal" }],
  ])("una respuesta %s cuenta como error", async (_, reply) => {
    const { client } = replyWith(reply);
    expect(await generateAnswer({ prompt: "Hola" }, { client })).toMatchObject({
      source: "example",
      reason: "error",
    });
  });

  it("si supera timeoutMs responde con el ejemplo y cancela la petición", async () => {
    const { client, spy } = fakeClient(() => new Promise<Reply>(() => {}));
    expect(await generateAnswer({ prompt: "Hola" }, { client, timeoutMs: 10 })).toEqual({
      text: getExample(),
      source: "example",
      reason: "timeout",
    });
    expect(spy.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });

  it("registra el tipo de fallo sin la clave ni el mensaje del usuario", async () => {
    const { client } = fakeClient(async () => {
      const type = "authentication_error";
      const message = "Clave sk-ant-prueba inválida para: dato privado";
      throw Anthropic.APIError.generate(
        401,
        { type: "error", error: { type, message } },
        message,
        new Headers(),
      );
    });
    await generateAnswer({ prompt: "dato privado" }, { client });
    const logged = JSON.stringify(log.mock.calls);
    expect(logged).toContain("authentication_error");
    expect(logged).not.toContain("sk-ant-prueba");
    expect(logged).not.toContain("dato privado");
  });
});

describe("getExample", () => {
  it.each([undefined, "tema-que-no-existe", "constructor"])("con el tema %s da el general", (topic) => {
    expect(getExample(topic)).toBe(getExample("general"));
    expect(getExample(topic).length).toBeGreaterThan(0);
  });
});
