import { afterEach, describe, expect, it, vi } from "vitest";
import type { ChatRequest, ChatResult } from "@/contracts";
import { answerLocally } from "@/data/local-answer";
import { askChat } from "./ask-chat";

const QUESTION = "¿Cuál fue el pico máximo?";
const request: ChatRequest = {
  messages: [{ role: "user", content: QUESTION }],
  day: "2026-02-10",
};
const local = answerLocally(QUESTION, "2026-02-10");

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const stubFetch = (reply: () => Promise<Response>) => {
  const spy = vi.fn(reply);
  vi.stubGlobal("fetch", spy);
  return spy;
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("askChat", () => {
  it("envía la conversación y el día, y devuelve la respuesta del servidor", async () => {
    const answer: ChatResult = { text: "El pico fue…", source: "claude", queries: ["Pico del 10 de febrero"] };
    const spy = stubFetch(async () => json(answer));

    await expect(askChat(request)).resolves.toEqual(answer);
    const [url, init] = spy.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/chat");
    expect(JSON.parse(init.body as string)).toEqual(request);
  });

  it("lanza el texto del servidor si la pregunta no es válida (400)", async () => {
    stubFetch(async () => json({ error: "La pregunta es demasiado larga." }, 400));
    await expect(askChat(request)).rejects.toThrow("La pregunta es demasiado larga.");
  });

  it("responde con las reglas si la red falla", async () => {
    stubFetch(async () => {
      throw new TypeError("fetch failed");
    });
    await expect(askChat(request)).resolves.toEqual({ ...local, source: "local", reason: "error" });
  });

  it("responde con las reglas si se agota el tiempo", async () => {
    stubFetch(async () => {
      throw new DOMException("The operation timed out.", "TimeoutError");
    });
    await expect(askChat(request)).resolves.toEqual({ ...local, source: "local", reason: "timeout" });
  });

  it("responde con las reglas si el servidor falla", async () => {
    stubFetch(async () => json({ error: "interno" }, 500));
    await expect(askChat(request)).resolves.toEqual({ ...local, source: "local", reason: "error" });
  });
});
