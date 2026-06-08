"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import ChatBubble from "@/components/ai/ChatBubble";

/* ── Types ────────────────────────────────────────────────────── */
type Role = "user" | "model";
type Message = { id: string; role: Role; content: string };
type Mode = "chat" | "recruiter-pitch" | "project-explainer";

// Minimal interface for Web Speech API (not fully typed in TS DOM lib)
interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((e: { results: { [index: number]: { [index: number]: { transcript: string } } } }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

/* ── Quick prompts shown on open ──────────────────────────────── */
const QUICK_PROMPTS = [
  { label: "Why hire Smith?", prompt: "Why should I hire you?" },
  { label: "Strongest project", prompt: "What is your strongest project and why?" },
  { label: "🎙️ 60s Pitch", prompt: "RECRUITER_PITCH" },
  { label: "Tech stack", prompt: "What technologies do you know best?" },
  { label: "Your internship", prompt: "Tell me about your internship at Znyck." },
];

/* ── Speech synthesis helper ──────────────────────────────────── */
function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.rate = 0.93;
  utt.pitch = 1.0;
  utt.volume = 0.88;
  const preferred = window.speechSynthesis
    .getVoices()
    .find(
      (v) =>
        v.lang.startsWith("en") &&
        (v.name.toLowerCase().includes("google") ||
          v.name.toLowerCase().includes("natural") ||
          v.name.toLowerCase().includes("neural"))
    );
  if (preferred) utt.voice = preferred;
  window.speechSynthesis.speak(utt);
}

/* ── Unique ID ────────────────────────────────────────────────── */
let _id = 0;
const uid = () => `m${++_id}`;

/* ── Main Component ───────────────────────────────────────────── */
export default function SmithAI() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [listening, setListening] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const [hasSpeech, setHasSpeech] = useState(false); // false until client hydrates

  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  /* Detect speech support client-side only (avoids SSR hydration mismatch) */
  useEffect(() => {
    setHasSpeech(
      "SpeechRecognition" in window || "webkitSpeechRecognition" in window
    );
  }, []);

  /* Auto-scroll to latest message */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* Focus input on open */
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 120);
      if (!hasGreeted) {
        setHasGreeted(true);
        const greeting: Message = {
          id: uid(),
          role: "model",
          content:
            "Hey — I'm Smith's AI. Ask me anything about his work, skills, or projects. Or try one of the quick prompts below.",
        };
        setMessages([greeting]);
      }
    }
  }, [open, hasGreeted]);

  /* ── Send message ─────────────────────────────────────────── */
  const sendMessage = useCallback(
    async (text: string, mode: Mode = "chat") => {
      if (!text.trim() || streaming) return;

      const userMsg: Message = { id: uid(), role: "user", content: text };
      const aiMsgId = uid();
      const aiMsg: Message = { id: aiMsgId, role: "model", content: "" };

      setMessages((prev) => [...prev, userMsg, aiMsg]);
      setInput("");
      setStreaming(true);

      const history = [
        ...messages,
        userMsg,
      ].map((m) => ({ role: m.role, content: m.content }));

      abortRef.current = new AbortController();

      try {
        const res = await fetch("/api/smith-ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history, mode }),
          signal: abortRef.current.signal,
        });

        if (!res.ok || !res.body) throw new Error("API error");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          accumulated += chunk;

          setMessages((prev) =>
            prev.map((m) =>
              m.id === aiMsgId ? { ...m, content: accumulated } : m
            )
          );
        }

        // Auto-read first AI response in a session
        if (messages.length <= 1 && accumulated) {
          speak(accumulated);
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name !== "AbortError") {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === aiMsgId
                ? { ...m, content: "Something went wrong. Try again." }
                : m
            )
          );
        }
      } finally {
        setStreaming(false);
      }
    },
    [messages, streaming]
  );

  /* ── Recruiter pitch ──────────────────────────────────────── */
  const sendPitch = useCallback(() => {
    sendMessage(
      "Give me a 60-second recruiter pitch about yourself.",
      "recruiter-pitch"
    );
  }, [sendMessage]);

  /* ── Voice input ──────────────────────────────────────────── */
  const toggleMic = useCallback(() => {
    const win = window as unknown as Record<string, SpeechRecognitionCtor | undefined>;
    const SpeechRecognitionAPI: SpeechRecognitionCtor | undefined =
      win["SpeechRecognition"] || win["webkitSpeechRecognition"];

    if (!SpeechRecognitionAPI) return;

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }, [listening]);

  /* ── Keyboard submit ──────────────────────────────────────── */
  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <>
      {/* ── Floating trigger button ──────────────────────────── */}
      <button
        id="smith-ai-trigger"
        className={`ai-trigger ${open ? "ai-trigger--open" : ""}`}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close Smith AI" : "Open Smith AI"}
        aria-expanded={open}
      >
        <span className="ai-trigger-icon">
          {open ? (
            /* X */
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            /* Sparkle */
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l1.8 5.4L19.2 6l-3.6 4.2L17.4 16l-5.4-2.4L6.6 16l1.8-5.8L4.8 6l5.4 1.4z" />
            </svg>
          )}
        </span>
        <span className="ai-trigger-label">Smith AI</span>
      </button>

      {/* ── Chat Panel ───────────────────────────────────────── */}
      <div
        id="smith-ai-panel"
        className={`ai-panel ${open ? "ai-panel--open" : ""}`}
        role="dialog"
        aria-label="Smith AI Chat"
        aria-modal="false"
      >
        {/* Header */}
        <div className="ai-panel-header">
          <div className="ai-header-left">
            <div className="ai-status-dot" aria-hidden="true" />
            <span className="ai-header-title">Smith AI</span>
          </div>
          <button
            className="ai-clear-btn"
            onClick={() => { setMessages([]); setHasGreeted(false); }}
            title="Clear chat"
          >
            Clear
          </button>
        </div>

        {/* Messages */}
        <div className="ai-messages" role="log" aria-live="polite">
          {messages.map((m, i) => (
            <ChatBubble
              key={m.id}
              role={m.role}
              content={m.content}
              isStreaming={streaming && i === messages.length - 1 && m.role === "model"}
            />
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Quick prompts — show only when few messages */}
        {messages.length <= 1 && (
          <div className="ai-quick-prompts">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q.label}
                className="ai-quick-chip"
                onClick={() =>
                  q.prompt === "RECRUITER_PITCH"
                    ? sendPitch()
                    : sendMessage(q.prompt)
                }
                disabled={streaming}
              >
                {q.label}
              </button>
            ))}
          </div>
        )}

        {/* Input row */}
        <div className="ai-input-row">
          {hasSpeech && (
            <button
              className={`ai-mic-btn ${listening ? "mic-active" : ""}`}
              onClick={toggleMic}
              title={listening ? "Stop listening" : "Voice input"}
              aria-label={listening ? "Stop listening" : "Speak your question"}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" />
                <line x1="8" y1="23" x2="16" y2="23" />
              </svg>
            </button>
          )}

          <input
            ref={inputRef}
            id="smith-ai-input"
            type="text"
            className="ai-input"
            placeholder={listening ? "Listening..." : "Ask Smith anything..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            disabled={streaming || listening}
            autoComplete="off"
          />

          <button
            className="ai-send-btn"
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || streaming}
            aria-label="Send message"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>

      <style>{`
        /* ── Trigger Button ────────────────────────────────────── */
        .ai-trigger {
          position: fixed;
          bottom: 28px;
          right: 28px;
          z-index: 9999;
          display: flex;
          align-items: center;
          gap: 0;
          width: 42px;
          overflow: hidden;
          padding: 0 12px;
          height: 42px;
          border-radius: 21px;
          background: rgba(12, 12, 12, 0.92);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: rgba(255, 255, 255, 0.75);
          cursor: pointer;
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow:
            0 0 0 1px rgba(255,255,255,0.04),
            0 8px 32px rgba(0,0,0,0.6);
          transition:
            width 0.3s cubic-bezier(0.16, 1, 0.3, 1),
            background 0.2s,
            border-color 0.2s,
            color 0.2s;
        }

        .ai-trigger:hover,
        .ai-trigger--open {
          width: 128px;
          background: rgba(255, 255, 255, 0.07);
          border-color: rgba(255, 255, 255, 0.18);
          color: #ffffff;
        }

        .ai-trigger-icon {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 18px;
        }

        .ai-trigger-label {
          font-family: var(--font-mono), monospace;
          font-size: 11px;
          letter-spacing: 0.05em;
          white-space: nowrap;
          margin-left: 8px;
          opacity: 0;
          transform: translateX(-4px);
          transition: opacity 0.2s 0.08s, transform 0.2s 0.08s;
        }

        .ai-trigger:hover .ai-trigger-label,
        .ai-trigger--open .ai-trigger-label {
          opacity: 1;
          transform: translateX(0);
        }

        /* Idle pulse ring */
        .ai-trigger:not(.ai-trigger--open)::after {
          content: "";
          position: absolute;
          inset: -1px;
          border-radius: 22px;
          border: 1px solid rgba(255,255,255,0.12);
          animation: ai-idle-pulse 3s ease-in-out infinite;
          pointer-events: none;
        }
        @keyframes ai-idle-pulse {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0; transform: scale(1.15); }
        }

        /* ── Panel ─────────────────────────────────────────────── */
        .ai-panel {
          position: fixed;
          bottom: 82px;
          right: 28px;
          z-index: 9998;
          width: min(420px, calc(100vw - 32px));
          height: min(580px, calc(100svh - 120px));
          background: rgba(8, 8, 8, 0.96);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 20px;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          box-shadow:
            0 0 0 1px rgba(255,255,255,0.04),
            0 24px 80px rgba(0,0,0,0.8),
            inset 0 1px 0 rgba(255,255,255,0.06);
          opacity: 0;
          transform: translateY(16px) scale(0.97);
          pointer-events: none;
          transition:
            opacity 0.28s cubic-bezier(0.16, 1, 0.3, 1),
            transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .ai-panel--open {
          opacity: 1;
          transform: translateY(0) scale(1);
          pointer-events: all;
        }

        /* ── Panel Header ──────────────────────────────────────── */
        .ai-panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 18px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
          flex-shrink: 0;
        }

        .ai-header-left {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .ai-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #4ade80;
          box-shadow: 0 0 6px rgba(74, 222, 128, 0.6);
          animation: dot-pulse 2s ease-in-out infinite;
        }
        @keyframes dot-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }

        .ai-header-title {
          font-family: var(--font-mono), monospace;
          font-size: 11px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.5);
        }

        .ai-clear-btn {
          font-family: var(--font-mono), monospace;
          font-size: 10px;
          color: rgba(255, 255, 255, 0.25);
          background: none;
          border: none;
          cursor: pointer;
          transition: color 0.15s;
          padding: 4px 0;
        }
        .ai-clear-btn:hover { color: rgba(255,255,255,0.55); }

        /* ── Messages ──────────────────────────────────────────── */
        .ai-messages {
          flex: 1;
          overflow-y: auto;
          padding: 16px 14px 8px;
          scroll-behavior: smooth;
        }
        .ai-messages::-webkit-scrollbar { width: 4px; }
        .ai-messages::-webkit-scrollbar-track { background: transparent; }
        .ai-messages::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 4px; }

        /* ── Quick prompts ─────────────────────────────────────── */
        .ai-quick-prompts {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          padding: 6px 14px 10px;
          flex-shrink: 0;
        }

        .ai-quick-chip {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 11.5px;
          padding: 5px 11px;
          border-radius: 20px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.09);
          color: rgba(255,255,255,0.55);
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s, color 0.15s;
          white-space: nowrap;
        }
        .ai-quick-chip:hover:not(:disabled) {
          background: rgba(255,255,255,0.09);
          border-color: rgba(255,255,255,0.18);
          color: rgba(255,255,255,0.85);
        }
        .ai-quick-chip:disabled { opacity: 0.35; cursor: default; }

        /* ── Input Row ─────────────────────────────────────────── */
        .ai-input-row {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px 14px;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
          flex-shrink: 0;
        }

        .ai-input {
          flex: 1;
          height: 38px;
          padding: 0 12px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 10px;
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 13px;
          color: #ffffff;
          outline: none;
          transition: border-color 0.15s;
        }
        .ai-input::placeholder { color: rgba(255,255,255,0.2); }
        .ai-input:focus { border-color: rgba(255,255,255,0.2); }
        .ai-input:disabled { opacity: 0.5; }

        .ai-mic-btn,
        .ai-send-btn {
          flex-shrink: 0;
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          border: 1px solid rgba(255,255,255,0.08);
          transition: background 0.15s, color 0.15s, border-color 0.15s;
        }

        .ai-mic-btn {
          background: rgba(255,255,255,0.04);
          color: rgba(255,255,255,0.35);
        }
        .ai-mic-btn:hover { background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.7); }
        .ai-mic-btn.mic-active {
          background: rgba(239,68,68,0.15);
          border-color: rgba(239,68,68,0.3);
          color: #ef4444;
          animation: mic-pulse 1s ease-in-out infinite;
        }
        @keyframes mic-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.3); }
          50% { box-shadow: 0 0 0 6px rgba(239,68,68,0); }
        }

        .ai-send-btn {
          background: rgba(255,255,255,0.08);
          color: rgba(255,255,255,0.5);
        }
        .ai-send-btn:hover:not(:disabled) {
          background: rgba(255,255,255,0.14);
          color: #ffffff;
          border-color: rgba(255,255,255,0.18);
        }
        .ai-send-btn:disabled { opacity: 0.3; cursor: default; }
      `}</style>
    </>
  );
}
