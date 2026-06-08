"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

type Props = {
  role: "user" | "model";
  content: string;
  isStreaming?: boolean;
};

export default function ChatBubble({ role, content, isStreaming }: Props) {
  const [speaking, setSpeaking] = useState(false);
  const isAI = role === "model";

  function handleSpeak() {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;

    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }

    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(content);
    utterance.rate = 0.94;
    utterance.pitch = 1.0;
    utterance.volume = 0.9;

    const voices = synth.getVoices();
    const preferred = voices.find(
      (v) =>
        v.lang.startsWith("en") &&
        (v.name.toLowerCase().includes("google") ||
          v.name.toLowerCase().includes("natural") ||
          v.name.toLowerCase().includes("neural"))
    );
    if (preferred) utterance.voice = preferred;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synth.speak(utterance);
  }

  return (
    <div className={`chat-bubble-row ${isAI ? "ai-row" : "user-row"}`}>
      {isAI && (
        <div className="ai-avatar" aria-hidden="true">
          S
        </div>
      )}

      <div className={`chat-bubble ${isAI ? "ai-bubble" : "user-bubble"}`}>
        <div className="bubble-text">
          <ReactMarkdown>{content}</ReactMarkdown>
          {isStreaming && <span className="stream-cursor" aria-hidden="true" />}
        </div>

        {isAI && !isStreaming && content && (
          <button
            className={`speak-btn ${speaking ? "speaking" : ""}`}
            onClick={handleSpeak}
            title={speaking ? "Stop speaking" : "Read aloud"}
            aria-label={speaking ? "Stop reading" : "Read aloud"}
          >
            {speaking ? (
              /* Stop icon */
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
            ) : (
              /* Speaker icon */
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            )}
          </button>
        )}
      </div>

      <style>{`
        .chat-bubble-row {
          display: flex;
          align-items: flex-end;
          gap: 8px;
          margin-bottom: 12px;
        }
        .ai-row { justify-content: flex-start; }
        .user-row { justify-content: flex-end; }

        .ai-avatar {
          flex-shrink: 0;
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.12);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-mono), monospace;
          font-size: 10px;
          color: rgba(255,255,255,0.5);
          letter-spacing: 0;
        }

        .chat-bubble {
          position: relative;
          max-width: 85%;
          padding: 10px 14px;
          border-radius: 14px;
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 13.5px;
          line-height: 1.6;
        }

        .ai-bubble {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          border-bottom-left-radius: 4px;
          color: rgba(255,255,255,0.85);
        }

        .user-bubble {
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.14);
          border-bottom-right-radius: 4px;
          color: #ffffff;
        }

        .bubble-text {
          margin: 0;
          word-break: break-word;
        }

        .bubble-text p {
          margin: 0 0 8px 0;
        }
        .bubble-text p:last-child {
          margin-bottom: 0;
        }
        
        .bubble-text ul, .bubble-text ol {
          margin: 6px 0 6px 20px;
          padding: 0;
        }
        .bubble-text li {
          margin-bottom: 4px;
        }
        
        .bubble-text strong {
          font-weight: 600;
          color: inherit;
        }
        
        .bubble-text a {
          color: #60a5fa;
          text-decoration: none;
        }
        .bubble-text a:hover {
          text-decoration: underline;
        }
        
        .bubble-text code {
          background: rgba(0,0,0,0.2);
          padding: 2px 4px;
          border-radius: 4px;
          font-family: var(--font-mono), monospace;
          font-size: 0.9em;
        }

        /* Blinking cursor during streaming */
        .stream-cursor {
          display: inline-block;
          width: 2px;
          height: 13px;
          background: rgba(255,255,255,0.6);
          margin-left: 2px;
          vertical-align: text-bottom;
          animation: blink 0.8s step-end infinite;
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }

        /* Speaker button */
        .speak-btn {
          position: absolute;
          bottom: -8px;
          right: 8px;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          color: rgba(255,255,255,0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.15s, color 0.15s;
          padding: 0;
        }
        .speak-btn:hover {
          background: rgba(255,255,255,0.12);
          color: rgba(255,255,255,0.8);
        }
        .speak-btn.speaking {
          color: #ffffff;
          background: rgba(255,255,255,0.15);
          animation: pulse-ring 1.2s ease-in-out infinite;
        }
        @keyframes pulse-ring {
          0%, 100% { box-shadow: 0 0 0 0 rgba(255,255,255,0.15); }
          50% { box-shadow: 0 0 0 4px rgba(255,255,255,0); }
        }
      `}</style>
    </div>
  );
}
