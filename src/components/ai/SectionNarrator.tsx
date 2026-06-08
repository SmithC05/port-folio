"use client";

import { useState } from "react";

type Props = {
  /** The text to speak when clicked */
  text: string;
  /** Optional label for accessibility */
  label?: string;
};

/**
 * A small 🔊 icon that speaks the provided text on click.
 * Drop it next to any section heading.
 */
export default function SectionNarrator({ text, label }: Props) {
  const [speaking, setSpeaking] = useState(false);

  if (typeof window !== "undefined" && !("speechSynthesis" in window)) {
    return null;
  }

  function toggle() {
    const synth = window.speechSynthesis;

    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }

    synth.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = 0.93;
    utt.pitch = 1.0;
    utt.volume = 0.88;

    const preferred = synth
      .getVoices()
      .find(
        (v) =>
          v.lang.startsWith("en") &&
          (v.name.toLowerCase().includes("google") ||
            v.name.toLowerCase().includes("natural") ||
            v.name.toLowerCase().includes("neural"))
      );
    if (preferred) utt.voice = preferred;

    utt.onstart = () => setSpeaking(true);
    utt.onend = () => setSpeaking(false);
    utt.onerror = () => setSpeaking(false);
    synth.speak(utt);
  }

  return (
    <>
      <button
        className={`section-narrator ${speaking ? "narrator-active" : ""}`}
        onClick={toggle}
        aria-label={speaking ? "Stop narration" : (label ?? "Read section aloud")}
        title={speaking ? "Stop" : "Listen"}
      >
        {speaking ? (
          /* stop bars */
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
            <rect x="5" y="4" width="4" height="16" rx="1" />
            <rect x="15" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          /* speaker */
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          </svg>
        )}
      </button>

      <style>{`
        .section-narrator {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          color: rgba(255,255,255,0.3);
          cursor: pointer;
          transition: background 0.15s, color 0.15s, border-color 0.15s;
          flex-shrink: 0;
          vertical-align: middle;
          margin-left: 10px;
        }
        .section-narrator:hover {
          background: rgba(255,255,255,0.09);
          color: rgba(255,255,255,0.7);
          border-color: rgba(255,255,255,0.2);
        }
        .narrator-active {
          color: #ffffff;
          background: rgba(255,255,255,0.1);
          border-color: rgba(255,255,255,0.25);
          animation: narrator-pulse 1.2s ease-in-out infinite;
        }
        @keyframes narrator-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(255,255,255,0.15); }
          50% { box-shadow: 0 0 0 5px rgba(255,255,255,0); }
        }
      `}</style>
    </>
  );
}
