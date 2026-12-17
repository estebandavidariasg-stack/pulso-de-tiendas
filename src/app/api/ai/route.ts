import { askRequestSchema } from "@/contracts";
import { generateAnswer } from "@/server/ai";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  // Los textos del esquema tienen prioridad; este cubre el resto, que Zod daría en inglés.
  const parsed = askRequestSchema.safeParse(body, {
    error: () => "La solicitud no es válida. Revisa el mensaje e inténtalo de nuevo.",
  });

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  return Response.json(await generateAnswer(parsed.data));
}
