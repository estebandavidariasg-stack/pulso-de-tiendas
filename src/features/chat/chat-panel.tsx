"use client";

import { CircleAlertIcon, MessagesSquareIcon, SendHorizontalIcon } from "lucide-react";
import { Fragment, useEffect, useId, useRef, useState } from "react";
import { EmptyState } from "@/components/states";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { type ChatMessage, type ChatResult, MAX_PROMPT_LENGTH } from "@/contracts";
import { SourceBadge } from "@/features/ai/source-badge";
import { askChat } from "@/features/chat/ask-chat";
import { formatDay } from "@/lib/format";

const SUGGESTIONS = [
  "¿Qué pasó el 10 de febrero?",
  "¿A qué hora hay más tiendas visibles?",
  "¿Cuál fue el pico máximo?",
  "¿Cuántas caídas hubo?",
];

// El servidor recibe máximo 20 mensajes: 9 preguntas con su respuesta y la pregunta nueva.
const MAX_EXCHANGES_SENT = 9;

/** Una pregunta ya respondida. La conversación siempre alterna pregunta y respuesta. */
type Exchange = { question: string; answer: ChatResult };

const toMessages = (exchanges: Exchange[]): ChatMessage[] =>
  exchanges.slice(-MAX_EXCHANGES_SENT).flatMap(({ question, answer }) => [
    { role: "user" as const, content: question },
    { role: "assistant" as const, content: answer.text.slice(0, MAX_PROMPT_LENGTH) },
  ]);

function Question({ text }: { text: string }) {
  return (
    <div className="flex max-w-[85%] flex-col self-end">
      <span className="sr-only">Tú:</span>
      <p className="rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-sm/relaxed wrap-anywhere whitespace-pre-wrap text-primary-foreground">
        {text}
      </p>
    </div>
  );
}

function Answer({ answer }: { answer: ChatResult }) {
  return (
    <div className="flex max-w-[92%] animate-in flex-col items-start gap-1.5 self-start duration-300 ease-out fade-in slide-in-from-bottom-1">
      <span className="sr-only">Asistente:</span>
      <p className="rounded-2xl rounded-bl-sm bg-muted px-3 py-2 text-sm/relaxed wrap-anywhere whitespace-pre-wrap tabular-nums">
        {answer.text}
      </p>
      <SourceBadge source={answer.source} />
      {answer.queries.length > 0 && (
        <div className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
          <span>Consultó:</span>
          {answer.queries.map((query, index) => (
            <Badge
              key={index}
              variant="outline"
              className="h-auto max-w-full shrink justify-start font-normal whitespace-normal text-muted-foreground"
            >
              {query}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

/** `day` es el filtro actual del tablero (`null` = todo el periodo) y viaja con cada pregunta. */
export function ChatPanel({ day }: { day: string | null }) {
  const id = useId();
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  // La pregunta que se está respondiendo. Mientras exista, no se puede enviar otra.
  const [pending, setPending] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const busy = pending !== null;

  // Baja sola al último mensaje.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [exchanges, pending, error]);

  async function send(text: string) {
    const question = text.trim().slice(0, MAX_PROMPT_LENGTH);
    if (!question || busy) return;
    setPending(question);
    setDraft("");
    setError(null);
    try {
      const answer = await askChat({
        messages: [...toMessages(exchanges), { role: "user", content: question }],
        day,
      });
      setExchanges([...exchanges, { question, answer }]);
    } catch (cause) {
      // La pregunta vuelve al campo para corregirla; lo ya conversado se conserva.
      setDraft((current) => current || question);
      setError(cause instanceof Error ? cause.message : "Vuelve a intentarlo.");
    } finally {
      setPending(null);
    }
  }

  function reset() {
    setExchanges([]);
    setDraft("");
    setError(null);
    inputRef.current?.focus();
  }

  return (
    <Card
      role="region"
      aria-label="Asistente"
      className="h-136 gap-0 py-0 lg:h-[calc(100dvh-7rem)] lg:min-h-96"
    >
      <header className="border-b px-4 pt-3 pb-2">
        <h2 className="text-base font-semibold tracking-tight">Pregúntale a los datos</h2>
        {/* Alto mínimo fijo: el encabezado no salta cuando aparece el botón. */}
        <div className="flex min-h-6 items-center justify-between gap-2 pointer-coarse:min-h-9">
          <p className="min-w-0 text-sm text-muted-foreground">
            {`Viendo: ${day ? formatDay(day) : "todo el periodo"}`}
          </p>
          {exchanges.length > 0 && (
            <Button
              variant="ghost"
              size="xs"
              className="-mr-2 text-muted-foreground pointer-coarse:h-9"
              onClick={reset}
              disabled={busy}
            >
              Nueva conversación
            </Button>
          )}
        </div>
      </header>

      <div
        ref={listRef}
        role="log"
        aria-label="Conversación"
        aria-live="polite"
        tabIndex={0}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto scroll-smooth outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
      >
        {exchanges.length === 0 && !busy ? (
          <EmptyState
            icon={MessagesSquareIcon}
            title="Pregunta lo que quieras saber"
            description="Respondo con los datos del tablero."
            action={SUGGESTIONS.map((suggestion) => (
              <Button
                key={suggestion}
                variant="outline"
                className="h-auto min-h-9 w-full py-1.5 whitespace-normal pointer-coarse:min-h-11"
                onClick={() => void send(suggestion)}
              >
                {suggestion}
              </Button>
            ))}
          />
        ) : (
          <div className="flex flex-col gap-3 p-4">
            {exchanges.map(({ question, answer }, index) => (
              <Fragment key={index}>
                <Question text={question} />
                <Answer answer={answer} />
              </Fragment>
            ))}
            {pending !== null && (
              <>
                <Question text={pending} />
                <p className="flex items-center gap-2 self-start py-1 text-sm text-muted-foreground">
                  <Spinner aria-hidden />
                  Consultando los datos…
                </p>
              </>
            )}
          </div>
        )}
        {error && (
          <div className="px-4 pb-4">
            <Alert variant="destructive">
              <CircleAlertIcon />
              <AlertTitle>No pudimos enviar tu pregunta</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        )}
      </div>

      <form
        className="border-t p-3"
        onSubmit={(event) => {
          event.preventDefault();
          void send(draft);
        }}
      >
        <div className="flex items-end gap-2">
          <Label htmlFor={`${id}-question`} className="sr-only">
            Tu pregunta
          </Label>
          <Textarea
            ref={inputRef}
            id={`${id}-question`}
            rows={2}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              // Enter envía; Shift+Enter hace un salto de línea.
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                void send(draft);
              }
            }}
            placeholder="Escribe tu pregunta"
            maxLength={MAX_PROMPT_LENGTH}
            className="max-h-32 min-h-10 min-w-0 flex-1 resize-none pointer-coarse:min-h-11"
          />
          <Button
            type="submit"
            size="icon"
            aria-label="Enviar"
            className="size-10"
            disabled={!draft.trim() || busy}
          >
            <SendHorizontalIcon />
          </Button>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground pointer-coarse:hidden">
          Enter envía · Shift+Enter hace un salto de línea
        </p>
      </form>
    </Card>
  );
}
