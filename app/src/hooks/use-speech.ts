import { useState, useCallback, useRef } from "react";

export function vibrate(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && navigator.vibrate) {
    navigator.vibrate(pattern);
  }
}

// Type declarations for Web Speech API
interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent {
  error: string;
  message: string;
}

interface SpeechRecognitionStatic {
  new (): SpeechRecognitionInstance;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

declare global {
  interface Window {
    SpeechRecognition: SpeechRecognitionStatic;
    webkitSpeechRecognition: SpeechRecognitionStatic;
  }
}

interface SpeechState {
  supported: { tts: boolean; stt: boolean };
  speaking: boolean;
  listening: boolean;
}

export function useSpeech() {
  const [state, setState] = useState<SpeechState>({
    supported: {
      tts: typeof window !== "undefined" && "speechSynthesis" in window,
      stt: typeof window !== "undefined" && !!("SpeechRecognition" in window || "webkitSpeechRecognition" in window),
    },
    speaking: false,
    listening: false,
  });

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = useCallback((text: string, _lang?: string, rate?: number): Promise<void> => {
    return new Promise((resolve) => {
      if (!state.supported.tts) {
        resolve();
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = rate ?? 1;
      utteranceRef.current = utterance;
      setState((s) => ({ ...s, speaking: true }));
      utterance.onend = () => {
        setState((s) => ({ ...s, speaking: false }));
        resolve();
      };
      utterance.onerror = () => {
        setState((s) => ({ ...s, speaking: false }));
        resolve();
      };
      window.speechSynthesis.speak(utterance);
    });
  }, [state.supported.tts]);

  const stop = useCallback(() => {
    if (state.supported.tts) {
      window.speechSynthesis.cancel();
    }
    setState((s) => ({ ...s, speaking: false }));
  }, [state.supported.tts]);

  const listen = useCallback((lang?: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognitionAPI) {
        reject(new Error("Speech recognition not supported"));
        return;
      }
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = lang === "Pidgin" ? "en-NG" : lang === "Hausa" ? "ha" : lang === "Yoruba" ? "yo" : lang === "Igbo" ? "ig" : "en-NG";
      recognitionRef.current = recognition;
      setState((s) => ({ ...s, listening: true }));

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = event.results[0][0].transcript;
        setState((s) => ({ ...s, listening: false }));
        resolve(transcript);
      };
      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        setState((s) => ({ ...s, listening: false }));
        reject(new Error(event.error));
      };
      recognition.onend = () => {
        setState((s) => ({ ...s, listening: false }));
        resolve("");
      };

      recognition.start();
    });
  }, []);

  const cancelListen = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
    }
    setState((s) => ({ ...s, listening: false }));
  }, []);

  return {
    ...state,
    speak,
    stop,
    listen,
    cancelListen,
  };
}
