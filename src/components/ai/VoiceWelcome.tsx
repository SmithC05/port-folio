"use client";

import { useEffect } from "react";

const WELCOME_KEY = "smith_welcomed";

const WELCOME_LINES = [
  "Initializing Smith.dev...",
  "Hello. I'm Smith's AI — your guide through his work.",
  "Ask me anything, or explore on your own.",
];

export default function VoiceWelcome() {
  useEffect(() => {
    // Only fire once per session, and only if TTS is available
    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      sessionStorage.getItem(WELCOME_KEY)
    ) {
      return;
    }

    // Small delay — let the page paint first
    const timer = setTimeout(() => {
      sessionStorage.setItem(WELCOME_KEY, "1");
      speakSequence(WELCOME_LINES);
    }, 900);

    return () => clearTimeout(timer);
  }, []);

  return null; // No visible UI — pure audio
}

/* Speak multiple lines with a short pause between them */
function speakSequence(lines: string[]) {
  const synth = window.speechSynthesis;

  // Cancel any ongoing speech first
  synth.cancel();

  const speak = (text: string, pause = 0) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.92;
    utterance.pitch = 1.0;
    utterance.volume = 0.85;

    // Prefer a natural English voice if available
    const voices = synth.getVoices();
    const preferred = voices.find(
      (v) =>
        v.lang.startsWith("en") &&
        (v.name.toLowerCase().includes("google") ||
          v.name.toLowerCase().includes("natural") ||
          v.name.toLowerCase().includes("neural"))
    );
    if (preferred) utterance.voice = preferred;

    if (pause > 0) {
      setTimeout(() => synth.speak(utterance), pause);
    } else {
      synth.speak(utterance);
    }
  };

  lines.forEach((line, i) => speak(line, i * 1400));
}
