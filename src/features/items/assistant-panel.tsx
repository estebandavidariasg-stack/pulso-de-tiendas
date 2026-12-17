"use client";

import { useId, useState } from "react";
import { ErrorState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { type AskResult, MAX_PROMPT_LENGTH } from "@/contracts";
import { itemsStore } from "@/data/items";
import { askAI } from "@/features/ai/ask";
import { SourceBadge } from "@/features/ai/source-badge";

// Para que las instrucciones no superen el límite y la IA no reciba una lista cortada a la mitad.
const MAX_ITEMS_IN_CONTEXT = 20;

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; result: AskResult };

function describeItems() {
  const items = itemsStore.getSnapshot();
  const list = items.slice(0, MAX_ITEMS_IN_CONTEXT).map(({ title, status, value }) => ({
    title: title.slice(0, 80),
    status,
    value,
  }));
  return [
    "Responde en máximo tres frases.",
    `Hay ${items.length} elementos en total. Estos son los ${list.length} más recientes:`,
    JSON.stringify(list),
  ].join("\n");
}

export function AssistantPanel() {
  const id = useId();
  const [prompt, setPrompt] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const loading = state.status === "loading";

  async function ask() {
    if (!prompt.trim() || loading) return;
    setState({ status: "loading" });
    try {
      const result = await askAI({
        prompt,
        system: describeItems(),
      });
      setState({ status: "ready", result });
    } catch (error) {
      setState({
        status: "error",
        message: error instanceof Error ? error.message : "Vuelve a intentarlo.",
      });
    }
  }

  return (
    <aside
      aria-labelledby={`${id}-title`}
      className="rounded-xl bg-card p-5 ring-1 ring-foreground/10 lg:sticky lg:top-22"
    >
      <h2 id={`${id}-title`} className="text-lg font-semibold tracking-tight">
        Pregunta sobre tus elementos
      </h2>
      <form
        className="mt-4 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          void ask();
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-prompt`}>Tu pregunta</Label>
          <Textarea
            id={`${id}-prompt`}
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="¿Qué debería atender primero?"
            maxLength={MAX_PROMPT_LENGTH}
            className="max-h-48"
          />
        </div>
        <Button type="submit" className="w-full" disabled={!prompt.trim() || loading}>
          {loading && <Spinner />}
          {loading ? "Pensando…" : "Preguntar"}
        </Button>
      </form>

      <div aria-live="polite">
        {loading && (
          <div className="mt-5 space-y-2 border-t pt-5">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-3/5" />
          </div>
        )}
        {state.status === "ready" && (
          <div className="mt-5 space-y-3 border-t pt-5">
            <p className="text-sm/relaxed whitespace-pre-line wrap-anywhere">
              {state.result.text}
            </p>
            <SourceBadge source={state.result.source} />
          </div>
        )}
        {state.status === "error" && (
          <div className="mt-5 border-t">
            <ErrorState
              title="No pudimos responder"
              description={state.message}
              onRetry={() => void ask()}
            />
          </div>
        )}
      </div>
    </aside>
  );
}
