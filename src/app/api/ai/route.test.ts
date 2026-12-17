import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MAX_PROMPT_LENGTH } from "@/contracts";
import { getExample } from "@/data/ai-examples";
import { askAI } from "@/features/ai/ask";
import { POST } from "./route";

const post = (body: string) =>
  POST(new Request("http://localhost/api/ai", { method: "POST", body }));

beforeEach(() => {
  vi.stubEnv("ANTHROPIC_API_KEY", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/ai", () => {
  it("responde con un ejemplo cuando no hay clave", async () => {
    const response = await post(JSON.stringify({ prompt: "Hola" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      text: getExample(),
      source: "example",
      reason: "no_key",
    });
  });

  it("acepta un mensaje con el largo máximo exacto", async () => {
    const response = await post(JSON.stringify({ prompt: "a".repeat(MAX_PROMPT_LENGTH) }));
    expect(response.status).toBe(200);
  });

  it.each([
    ["vacío", JSON.stringify({ prompt: "" }), "Escribe un mensaje"],
    ["solo con espacios", JSON.stringify({ prompt: "   " }), "Escribe un mensaje"],
    ["demasiado largo", JSON.stringify({ prompt: "a".repeat(MAX_PROMPT_LENGTH + 1) }), "demasiado largo"],
    ["ausente", "{}", "no es válida"],
    ["de otro tipo", JSON.stringify({ prompt: 7 }), "no es válida"],
    ["en un cuerpo que no es JSON", "hola", "no es válida"],
    ["en un cuerpo sin contenido", "", "no es válida"],
  ])("rechaza un mensaje %s con 400 y texto en español", async (_, body, expected) => {
    const response = await post(body);
    expect(response.status).toBe(400);
    expect((await response.json()).error).toContain(expected);
  });
});

describe("askAI", () => {
  const stubFetch = (reply: () => Promise<Response>) => vi.stubGlobal("fetch", vi.fn(reply));

  it("devuelve la respuesta de la ruta", async () => {
    vi.stubGlobal("fetch", (url: string, init: RequestInit) =>
      POST(new Request(new URL(url, "http://localhost"), init)),
    );
    expect(await askAI({ prompt: "Hola", topic: "ideas" })).toMatchObject({
      text: getExample("ideas"),
      reason: "no_key",
    });
  });

  it("con un mensaje inválido lanza el texto en español", async () => {
    stubFetch(() => post(JSON.stringify({ prompt: "" })));
    await expect(askAI({ prompt: "" })).rejects.toThrow("Escribe un mensaje antes de enviar.");
  });

  it.each([
    ["no hay conexión", () => Promise.reject(new TypeError("Failed to fetch")), "error"],
    ["el servidor falla", async () => new Response("<html>", { status: 500 }), "error"],
    ["tarda demasiado", () => Promise.reject(new DOMException("", "TimeoutError")), "timeout"],
  ])("si %s devuelve un ejemplo marcado", async (_, reply, reason) => {
    stubFetch(reply);
    expect(await askAI({ prompt: "Hola" })).toEqual({
      text: getExample(),
      source: "example",
      reason,
    });
  });
});
