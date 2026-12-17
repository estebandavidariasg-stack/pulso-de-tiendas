"use client";

import {
  ArrowUpRightIcon,
  CircleAlertIcon,
  MessagesSquareIcon,
  SendHorizontalIcon,
} from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Fragment, useEffect, useId, useRef, useState } from "react";
import { EmptyState } from "@/components/states";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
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

// Resorte corto: el mensaje queda quieto en unos 0,3 s.
const SPRING = { type: "spring", stiffness: 420, damping: 32 } as const;
const ENTER = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: SPRING };

/** Una pregunta ya respondida. La conversación siempre alterna pregunta y respuesta. */
type Exchange = { question: string; answer: ChatResult };

const toMessages = (exchanges: Exchange[]): ChatMessage[] =>
  exchanges.slice(-MAX_EXCHANGES_SENT).flatMap(({ question, answer }) => [
    { role: "user" as const, content: question },
    { role: "assistant" as const, content: answer.text.slice(0, MAX_PROMPT_LENGTH) },
  ]);

function Question({ text }: { text: string }) {
  return (
    <motion.div {...ENTER} className="flex max-w-[85%] flex-col self-end">
      <span className="sr-only">Tú:</span>
      <p className="rounded-2xl rounded-br-sm bg-ink px-3.5 py-2 text-sm/relaxed font-medium wrap-anywhere whitespace-pre-wrap text-background">
        {text}
      </p>
    </motion.div>
  );
}

function Answer({ answer }: { answer: ChatResult }) {
  return (
    <motion.div
      {...ENTER}
      className="flex max-w-[94%] flex-col self-start overflow-hidden rounded-2xl rounded-bl-sm border bg-card shadow-xs"
    >
      <span className="sr-only">Asistente:</span>
      <p className="px-3.5 py-2.5 text-sm/relaxed wrap-anywhere whitespace-pre-wrap tabular-nums">
        {answer.text}
      </p>
      {/* El argumento del proyecto: de dónde salió la respuesta y qué le pidió al código. */}
      <div className="flex flex-col items-start gap-2 border-t border-dashed bg-muted/50 px-3.5 py-2.5">
        <SourceBadge source={answer.source} />
        {answer.queries.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span className="text-[0.6875rem] font-semibold tracking-[0.14em] uppercase">
              Consultó:
            </span>
            {answer.queries.map((query, index) => (
              // Aparecen uno tras otro, y todos antes de 1 s.
              <motion.span
                key={index}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ ...SPRING, delay: 0.15 + Math.min(index, 6) * 0.08 }}
                className="inline-flex max-w-full"
              >
                <Badge
                  variant="outline"
                  className="h-auto max-w-full shrink justify-start border-primary/30 bg-card font-normal whitespace-normal text-foreground tabular-nums"
                >
                  {query}
                </Badge>
              </motion.span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

/** Tres puntos que laten mientras llega la respuesta. */
function Thinking() {
  return (
    <motion.p
      {...ENTER}
      className="flex items-center gap-2.5 self-start rounded-2xl rounded-bl-sm border bg-card px-3.5 py-2 text-sm text-muted-foreground shadow-xs"
    >
      <span aria-hidden className="flex items-center gap-1">
        {[0, 1, 2].map((dot) => (
          <motion.span
            key={dot}
            className="size-1.5 rounded-full bg-brand"
            animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: dot * 0.15, ease: "easeInOut" }}
          />
        ))}
      </span>
      Consultando los datos…
    </motion.p>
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

  // La pregunta en curso va en la misma lista: así su burbuja no parpadea al llegar la respuesta.
  const turns: { question: string; answer: ChatResult | null }[] =
    pending === null ? exchanges : [...exchanges, { question: pending, answer: null }];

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
    // `reducedMotion="user"`: quien pide menos movimiento solo ve cambios de opacidad.
    <MotionConfig reducedMotion="user">
      <Card
        role="region"
        aria-label="Asistente"
        className="h-136 gap-0 py-0 lg:h-[calc(100dvh-7rem)] lg:min-h-96"
      >
        <header className="border-b">
          <div className="flex items-end justify-between gap-3 bg-brand px-4 pt-3.5 pb-2.5 text-brand-foreground">
            <h2 className="font-display text-[2rem] leading-[0.9] tracking-wide">
              Pregúntale a los datos
            </h2>
            <MessagesSquareIcon aria-hidden className="mb-0.5 size-5 shrink-0" />
          </div>
          {/* Alto mínimo fijo: el encabezado no salta cuando aparece el botón. */}
          <div className="flex min-h-9 items-center justify-between gap-2 px-4">
            <p className="flex min-w-0 items-center gap-2 text-sm font-medium">
              <motion.span
                aria-hidden
                className="size-2 shrink-0 rounded-full bg-brand"
                animate={{ opacity: [1, 0.35, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              />
              {`Viendo: ${day ? formatDay(day) : "todo el periodo"}`}
            </p>
            <AnimatePresence>
              {exchanges.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.15 }}
                >
                  <Button
                    variant="ghost"
                    size="xs"
                    className="-mr-2 text-muted-foreground pointer-coarse:h-9"
                    onClick={reset}
                    disabled={busy}
                  >
                    Nueva conversación
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <div
          ref={listRef}
          role="log"
          aria-label="Conversación"
          aria-live="polite"
          tabIndex={0}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto scroll-smooth bg-background/60 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
        >
          {turns.length === 0 ? (
            <EmptyState
              icon={MessagesSquareIcon}
              title="Pregunta lo que quieras saber"
              description="Respondo con los datos del tablero."
              action={
                <div className="flex w-full flex-col gap-2">
                  {SUGGESTIONS.map((suggestion, index) => (
                    // Entran en cascada y se mueven un poco con el cursor.
                    <motion.div
                      key={suggestion}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ ...SPRING, delay: 0.06 * index }}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <Button
                        variant="outline"
                        className="group h-auto min-h-9 w-full justify-between gap-2 py-1.5 text-left whitespace-normal hover:border-primary/50 pointer-coarse:min-h-11"
                        onClick={() => void send(suggestion)}
                      >
                        {suggestion}
                        <ArrowUpRightIcon
                          aria-hidden
                          className="shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                        />
                      </Button>
                    </motion.div>
                  ))}
                </div>
              }
            />
          ) : (
            <div className="flex flex-col gap-3 p-4">
              {turns.map(({ question, answer }, index) => (
                <Fragment key={index}>
                  <Question text={question} />
                  {answer ? <Answer answer={answer} /> : <Thinking />}
                </Fragment>
              ))}
            </div>
          )}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="px-4 pb-4"
              >
                <Alert variant="destructive">
                  <CircleAlertIcon />
                  <AlertTitle>No pudimos enviar tu pregunta</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              </motion.div>
            )}
          </AnimatePresence>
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
            {/* El botón se encoge al pulsarlo y crece un poco con el cursor. */}
            <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.9 }} transition={SPRING}>
              <Button
                type="submit"
                size="icon"
                aria-label="Enviar"
                className="size-10"
                disabled={!draft.trim() || busy}
              >
                <SendHorizontalIcon />
              </Button>
            </motion.div>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground pointer-coarse:hidden">
            Enter envía · Shift+Enter hace un salto de línea
          </p>
        </form>
      </Card>
    </MotionConfig>
  );
}
