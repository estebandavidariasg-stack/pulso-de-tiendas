"use client";

import { useEffect, useRef, useState } from "react";

/** Lee un texto en voz alta con la voz en español del navegador. Si el navegador no puede, no hace nada. */
export function useSpeechOutput() {
  const [speaking, setSpeaking] = useState(false);
  // La lectura en curso. Sirve para ignorar el aviso de fin de una lectura que ya se cortó.
  const currentRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    // Chrome carga las voces la primera vez que se piden: se piden al entrar.
    window.speechSynthesis.getVoices();
    // Al salir de la pantalla se calla.
    return () => window.speechSynthesis.cancel();
  }, []);

  function speak(text: string) {
    if (!("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find(({ lang }) => lang.replace("_", "-") === "es-CO") ??
      voices.find(({ lang }) => lang.startsWith("es"));

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice?.lang ?? "es-CO";
    if (voice) utterance.voice = voice;

    const finish = () => {
      if (currentRef.current !== utterance) return;
      currentRef.current = null;
      setSpeaking(false);
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    currentRef.current = utterance;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  }

  function silence() {
    currentRef.current = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  return { speaking, speak, silence };
}
