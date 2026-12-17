import Anthropic from "@anthropic-ai/sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ChatRequest } from "@/contracts";
import { answerLocally } from "@/data/local-answer";
import { answerChat, toPlainText, type ClaudeClient } from "./chat";
import { runTool, tools } from "./chat-tools";

type Reply = Awaited<ReturnType<ClaudeClient["messages"]["create"]>>;

const text = (value: string) => ({ type: "text", text: value, citations: null }) as const;
const thinking = { type: "thinking", thinking: "", signature: "firma" } as const;
const toolUse = (id: string, name: string, input: unknown) =>
  ({ type: "tool_use", id, name, input, caller: { type: "direct" } }) as const;

/** Cliente falso: responde con cada respuesta de la lista, en orden. */
function fakeClient(...replies: Reply[]) {
  const spy = vi.fn<ClaudeClient["messages"]["create"]>();
  // Se copia el cuerpo porque `messages` es el mismo arreglo en todas las vueltas.
  const bodies: Anthropic.MessageCreateParamsNonStreaming[] = [];
  for (const reply of replies) {
    spy.mockImplementationOnce(async (body) => {
      bodies.push(structuredClone(body));
      return reply;
    });
  }
  return { client: { messages: { create: spy } }, spy, bodies };
}

const ask = (question: string, day: string | null = null): ChatRequest => ({
  messages: [{ role: "user", content: question }],
  day,
});

let log: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.stubEnv("ANTHROPIC_API_KEY", "");
  vi.stubEnv("ANTHROPIC_MODEL", "");
  log = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("answerChat sin Claude", () => {
  it("sin clave responde el motor local con datos reales", async () => {
    expect(await answerChat(ask("¿Cuál fue el pico máximo?"))).toEqual({
      ...answerLocally("¿Cuál fue el pico máximo?", null),
      source: "local",
      reason: "no_key",
    });
  });

  it("el motor local usa el filtro del tablero y la última pregunta", async () => {
    const result = await answerChat({
      messages: [
        { role: "user", content: "¿Cuál fue el pico máximo?" },
        { role: "assistant", content: "6.198.472" },
        { role: "user", content: "¿Cuántas caídas hubo?" },
      ],
      day: "2026-02-10",
    });
    expect(result.queries).toEqual(["Caídas del mar 10 feb"]);
  });
});

describe("answerChat con Claude", () => {
  it("ejecuta la consulta que pide Claude y devuelve su respuesta con las consultas hechas", async () => {
    const { client, spy, bodies } = fakeClient(
      {
        content: [thinking, toolUse("consulta_1", "get_incidents", { day: "2026-02-10" })],
        stop_reason: "tool_use",
      },
      { content: [text("Hubo una caída de 15:25 a 16:41.")], stop_reason: "end_turn" },
    );

    const result = await answerChat(ask("¿Qué pasó el 10 de febrero?", "2026-02-10"), { client });

    expect(result).toEqual({
      text: "Hubo una caída de 15:25 a 16:41.",
      source: "claude",
      queries: ["Caídas del mar 10 feb"],
    });
    expect(spy).toHaveBeenCalledTimes(2);

    // Primera vuelta: la pregunta, las herramientas y el filtro del tablero.
    const [first, second] = bodies;
    expect(first.model).toBe("claude-sonnet-5-5");
    expect(first.messages).toEqual([{ role: "user", content: "¿Qué pasó el 10 de febrero?" }]);
    expect(first.tools).toEqual(tools);
    expect(first.system).toContain("martes 10 de febrero de 2026 (2026-02-10)");

    // Segunda vuelta: la respuesta de Claude sin tocar y el resultado de la consulta, con datos reales.
    expect(second.messages).toHaveLength(3);
    expect(second.messages[1]).toEqual({
      role: "assistant",
      content: [thinking, toolUse("consulta_1", "get_incidents", { day: "2026-02-10" })],
    });
    const [toolResult] = second.messages[2].content as Anthropic.ToolResultBlockParam[];
    expect(toolResult).toMatchObject({ type: "tool_result", tool_use_id: "consulta_1", is_error: false });
    expect(JSON.parse(toolResult.content as string).incidents[0]).toMatchObject({
      start: "15:25",
      end: "16:41",
      baseline: 5_739_458,
      lowest: 1_600_223,
      dropPct: 72.1,
    });
  });

  it("responde varias consultas de una vuelta en un solo mensaje y no repite etiquetas", async () => {
    const { client, bodies } = fakeClient(
      {
        content: [
          toolUse("a", "get_summary", {}),
          toolUse("b", "get_incidents", {}),
          toolUse("c", "get_summary", { day: null }),
        ],
        stop_reason: "tool_use",
      },
      { content: [text("Listo.")], stop_reason: "end_turn" },
    );
    const result = await answerChat(ask("Resume el periodo"), { client });
    expect(result.queries).toEqual(["Resumen del periodo", "Caídas detectadas"]);
    const results = bodies[1].messages[2].content as Anthropic.ToolResultBlockParam[];
    expect(results.map((item) => item.tool_use_id)).toEqual(["a", "b", "c"]);
  });

  it("si Claude manda una entrada inválida recibe el error y puede corregir", async () => {
    const { client, bodies } = fakeClient(
      { content: [toolUse("a", "get_summary", { day: "10 de febrero" })], stop_reason: "tool_use" },
      { content: [toolUse("b", "get_summary", { day: "2026-02-10" })], stop_reason: "tool_use" },
      { content: [text("El pico fue de 5.767.000.")], stop_reason: "end_turn" },
    );
    const result = await answerChat(ask("¿Pico del 10?"), { client });
    expect(result).toMatchObject({ source: "claude", queries: ["Resumen del mar 10 feb"] });
    const [failed] = bodies[1].messages[2].content as Anthropic.ToolResultBlockParam[];
    expect(failed).toMatchObject({ tool_use_id: "a", is_error: true });
    expect(failed.content).toContain("AAAA-MM-DD");
  });

  it("sin filtro lo dice en las instrucciones, y permite cambiar el modelo", async () => {
    vi.stubEnv("ANTHROPIC_MODEL", "claude-opus-5-5");
    const { client, bodies } = fakeClient({ content: [text("Hola.")], stop_reason: "end_turn" });
    await answerChat(ask("Hola"), { client });
    expect(bodies[0].model).toBe("claude-opus-5-5");
    expect(bodies[0].system).toContain("todo el periodo, sin filtro de día");
  });

  it("quita el saludo inicial del asistente: la conversación debe empezar por el usuario", async () => {
    const { client, bodies } = fakeClient({ content: [text("Hola.")], stop_reason: "end_turn" });
    await answerChat(
      {
        messages: [
          { role: "assistant", content: "Hola, pregúntame por los datos." },
          { role: "user", content: "Hola" },
        ],
        day: null,
      },
      { client },
    );
    expect(bodies[0].messages).toEqual([{ role: "user", content: "Hola" }]);
  });
});

describe("answerChat cuando Claude falla", () => {
  const localAnswer = (reason: string) => ({
    ...answerLocally("¿Cuántas caídas hubo?", null),
    source: "local",
    reason,
  });

  it("si el cliente falla responde el motor local", async () => {
    const spy = vi.fn<ClaudeClient["messages"]["create"]>(async () => {
      throw new Error("Sin conexión");
    });
    const result = await answerChat(ask("¿Cuántas caídas hubo?"), { client: { messages: { create: spy } } });
    expect(result).toEqual(localAnswer("error"));
  });

  it.each<[string, Reply]>([
    ["sin texto", { content: [thinking], stop_reason: "max_tokens" }],
    ["rechazada", { content: [text("A medias")], stop_reason: "refusal" }],
  ])("una respuesta %s cuenta como error", async (_, reply) => {
    const { client } = fakeClient(reply);
    expect(await answerChat(ask("¿Cuántas caídas hubo?"), { client })).toEqual(localAnswer("error"));
  });

  it("si Claude no deja de pedir consultas, corta a las 5 vueltas", async () => {
    const spy = vi.fn<ClaudeClient["messages"]["create"]>(async () => ({
      content: [toolUse("a", "get_incidents", {})],
      stop_reason: "tool_use",
    }));
    const result = await answerChat(ask("¿Cuántas caídas hubo?"), { client: { messages: { create: spy } } });
    expect(spy).toHaveBeenCalledTimes(5);
    expect(result).toEqual(localAnswer("error"));
  });

  it("si supera timeoutMs responde el motor local y cancela la petición", async () => {
    const spy = vi.fn<ClaudeClient["messages"]["create"]>(() => new Promise<Reply>(() => {}));
    const result = await answerChat(ask("¿Cuántas caídas hubo?"), {
      client: { messages: { create: spy } },
      timeoutMs: 10,
    });
    expect(result).toEqual(localAnswer("timeout"));
    expect(spy.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });

  it("registra el tipo de fallo sin la clave ni el mensaje del usuario", async () => {
    const spy = vi.fn<ClaudeClient["messages"]["create"]>(async () => {
      const type = "authentication_error";
      const message = "Clave sk-ant-prueba inválida para: dato privado";
      throw Anthropic.APIError.generate(401, { type: "error", error: { type, message } }, message, new Headers());
    });
    await answerChat(ask("dato privado"), { client: { messages: { create: spy } } });
    const logged = JSON.stringify(log.mock.calls);
    expect(logged).toContain("authentication_error");
    expect(logged).not.toContain("sk-ant-prueba");
    expect(logged).not.toContain("dato privado");
  });
});

describe("runTool", () => {
  it("cada herramienta declarada hace su consulta", () => {
    const inputs: Record<string, unknown> = {
      get_value_at: { day: "2026-02-10", time: "15:30" },
      compare_days: { day_a: "2026-02-07", day_b: "2026-02-08" },
    };
    for (const tool of tools) {
      const result = runTool(tool.name, inputs[tool.name] ?? {});
      expect(result.isError, tool.name).toBe(false);
      expect(result.label, tool.name).toBeTruthy();
      expect(() => JSON.parse(result.content)).not.toThrow();
    }
  });

  it.each([
    ["get_value_at", { day: "2026-02-10", time: "25:00" }, "HH:MM"],
    ["get_value_at", { day: "2026-02-10" }, "Falta la hora"],
    ["get_summary", { day: "2026-03-10" }, "entre 2026-02-01 y 2026-02-11"],
    ["compare_days", { day_a: "2026-02-07" }, "El día no es válido"],
    ["get_summary", null, "no son válidos"],
    ["constructor", {}, "No existe la herramienta"],
  ])("%s con %j devuelve un error en español, sin lanzar", (name, input, expected) => {
    const result = runTool(name, input);
    expect(result).toMatchObject({ label: null, isError: true });
    expect(result.content).toContain(expected);
  });
});

describe("toPlainText", () => {
  it("quita el Markdown y deja el porcentaje pegado a su número", () => {
    expect(toPlainText("- **Pico:** 5.767.000\n- bajó 72,1 %")).toBe("• Pico: 5.767.000\n• bajó 72,1\u00A0%");
    expect(toPlainText("## Resumen\nTexto normal.")).toBe("Resumen\nTexto normal.");
  });
});
