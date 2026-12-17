"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/*
 * Dictado con la Web Speech API del navegador. Chrome, Edge y Safari la traen; Firefox no.
 * TypeScript no la declara completa: aquí va solo lo que usamos.
 */
type RecognitionEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> };

type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};

type RecognitionClass = new () => Recognition;

function recognitionClass(): RecognitionClass | undefined {
  const scope = window as unknown as {
    SpeechRecognition?: RecognitionClass;
    webkitSpeechRecognition?: RecognitionClass;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
}

const NOT_HEARD = "No se oyó nada. Vuelve a intentarlo o escribe tu pregunta.";
const NO_PERMISSION = "No diste permiso al micrófono. Actívalo en el navegador o escribe tu pregunta.";

/** El código de error del navegador, dicho en español y con la salida. */
const ERRORS: Record<string, string> = {
  "not-allowed": NO_PERMISSION,
  "service-not-allowed": NO_PERMISSION,
  "no-speech": NOT_HEARD,
  "audio-capture": "No encontramos un micrófono. Conéctalo o escribe tu pregunta.",
  network: "El dictado del navegador necesita internet. Escribe tu pregunta.",
};
const UNKNOWN_ERROR = "No pudimos escucharte. Vuelve a intentarlo o escribe tu pregunta.";

const noSubscription = () => () => {};
const isSupported = () => recognitionClass() !== undefined;
const notSupportedOnServer = () => false;

/**
 * Escucha una sola frase en español. Cuando la frase termina, llama a `onPhrase` con el texto.
 * Si no se entendió nada, no llama a nadie y deja el motivo en `error`.
 */
export function useVoiceInput(onPhrase: (text: string) => void) {
  // En el servidor y en el primer render es `false`: el botón aparece después, solo si hay soporte.
  const supported = useSyncExternalStore(noSubscription, isSupported, notSupportedOnServer);
  const [listening, setListening] = useState(false);
  // Lo que se va entendiendo mientras la persona habla.
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<Recognition | null>(null);
  // Si la persona pulsó el botón para terminar, el silencio no es un error.
  const stoppedByUserRef = useRef(false);

  // La función cambia en cada render: se guarda la última para llamarla al terminar la frase.
  const onPhraseRef = useRef(onPhrase);
  useEffect(() => {
    onPhraseRef.current = onPhrase;
  });

  // Al salir de la pantalla se deja de escuchar y no se envía nada.
  useEffect(
    () => () => {
      const recognition = recognitionRef.current;
      if (!recognition) return;
      recognition.onend = null;
      recognition.abort();
    },
    [],
  );

  function start() {
    const SpeechRecognition = recognitionClass();
    if (!SpeechRecognition || listening) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "es-CO";
    recognition.interimResults = true;
    recognition.continuous = false;

    let heard = "";
    let failed = false;

    recognition.onresult = (event) => {
      heard = Array.from(event.results, (result) => result[0].transcript)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      setTranscript(heard);
    };

    recognition.onerror = (event) => {
      failed = true;
      // "aborted" es que el navegador cortó el dictado: no hace falta explicarlo.
      if (event.error !== "aborted") setError(ERRORS[event.error] ?? UNKNOWN_ERROR);
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      setListening(false);
      setTranscript("");
      if (failed) return;
      if (heard) onPhraseRef.current(heard);
      else if (!stoppedByUserRef.current) setError(NOT_HEARD);
    };

    stoppedByUserRef.current = false;
    setError(null);
    setTranscript("");
    try {
      recognition.start();
      recognitionRef.current = recognition;
      setListening(true);
    } catch {
      setError(UNKNOWN_ERROR);
    }
  }

  /** Termina de escuchar. Lo que ya se entendió se envía igual que si la frase hubiera acabado sola. */
  function stop() {
    stoppedByUserRef.current = true;
    recognitionRef.current?.stop();
  }

  function clearError() {
    setError(null);
  }

  return { supported, listening, transcript, error, start, stop, clearError };
}
