import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MAX_PROMPT_LENGTH } from "@/contracts";
import { POST } from "./route";

const post = (body: string, ip = "10.0.0.1") =>
  POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      body,
      headers: { "x-forwarded-for": ip },
    }),
  );

const question = (content: string, day?: string | null) =>
  JSON.stringify({ messages: [{ role: "user", content }], day });

beforeEach(() => {
  vi.stubEnv("ANTHROPIC_API_KEY", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("POST /api/chat", () => {
  it("sin clave responde con el motor local y datos reales", async () => {
    const response = await post(question("¿Cuál fue el pico máximo?"));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      text: "El pico máximo del periodo fue de 6.198.472 tiendas visibles, el vie 6 feb a las 16:01.",
      source: "local",
      reason: "no_key",
      queries: ["Resumen del periodo"],
    });
  });

  it("usa el día filtrado en el tablero", async () => {
    const response = await post(question("¿Cuántas caídas hubo?", "2026-02-10"));
    expect((await response.json()).queries).toEqual(["Caídas del mar 10 feb"]);
  });

  it.each([
    ["sin mensajes", JSON.stringify({ messages: [] })],
    ["con un mensaje vacío", question("   ")],
    ["con un mensaje demasiado largo", question("a".repeat(MAX_PROMPT_LENGTH + 1))],
    ["con un día mal escrito", question("Hola", "10 de febrero")],
    ["con un rol desconocido", JSON.stringify({ messages: [{ role: "system", content: "Hola" }] })],
    ["vacío", "{}"],
    ["que no es JSON", "hola"],
    ["sin contenido", ""],
  ])("rechaza un cuerpo %s con 400 y texto en español", async (_, body) => {
    const response = await post(body);
    expect(response.status).toBe(400);
    expect((await response.json()).error).toContain("La solicitud no es válida");
  });

  it("al pasar de 20 preguntas en 10 minutos no da error: responde el motor local", async () => {
    const ip = "10.0.0.2";
    for (let i = 0; i < 20; i++) {
      expect((await (await post(question("¿Cuántas caídas hubo?"), ip)).json()).reason).toBe("no_key");
    }
    const response = await post(question("¿Cuántas caídas hubo?"), ip);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      source: "local",
      reason: "rate_limit",
      queries: ["Caídas detectadas"],
    });
    // El límite es por IP: otra dirección sigue con su cuenta.
    expect((await (await post(question("¿Cuántas caídas hubo?"), "10.0.0.3")).json()).reason).toBe("no_key");
  });
});
