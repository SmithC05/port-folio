import { NextRequest, NextResponse } from "next/server";
import { SMITH_CONTEXT } from "@/data/smith-context";

/* ── Model config (server-side only) ──────────────────────────── */
const PRIMARY_MODEL = process.env.GEMINI_MODEL ?? "gemini-2.0-flash";
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL ?? "gemini-1.5-flash";
const API_KEY = process.env.GEMINI_API_KEY!;

/* ── Types ────────────────────────────────────────────────────── */
type Role = "user" | "model";
type Message = { role: Role; content: string };

/* ── Gemini streaming helper ──────────────────────────────────── */
async function callGemini(
  model: string,
  messages: Message[],
  mode: string
): Promise<ReadableStream<Uint8Array>> {
  const systemInstruction = buildSystemPrompt(mode);

  // Convert chat history to Gemini contents format
  const contents = messages.map((m) => ({
    role: m.role,
    parts: [{ text: m.content }],
  }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${API_KEY}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 512,
        topP: 0.95,
      },
    }),
  });

  if (!res.ok || !res.body) {
    throw new Error(`Gemini ${model} returned ${res.status}`);
  }

  // Transform SSE stream → plain text chunks for the client
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const transform = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      const text = decoder.decode(chunk);
      // Each SSE line looks like: data: {"candidates":[{"content":{"parts":[{"text":"..."}]}}]}
      const lines = text.split("\n");
      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        const json = line.slice(6).trim();
        if (json === "[DONE]" || !json) continue;
        try {
          const parsed = JSON.parse(json);
          const token: string =
            parsed?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
          if (token) controller.enqueue(encoder.encode(token));
        } catch {
          // malformed chunk — skip
        }
      }
    },
  });

  return res.body.pipeThrough(transform);
}

/* ── System prompt builder ────────────────────────────────────── */
function buildSystemPrompt(mode: string): string {
  const base = SMITH_CONTEXT + "\n\nCRITICAL INSTRUCTIONS:\n1. Use MARKDOWN to format your responses. Use bolding (**text**) for emphasis, bullet points for lists, and `code` for technical terms.\n2. Keep your responses punchy and concise. Avoid walls of text.\n3. Show personality! Be confident, technical, and a bit enthusiastic about backend engineering, concurrency, and building scalable systems.";

  if (mode === "recruiter-pitch") {
    return (
      base +
      "\n\nThe user wants a 60-second recruiter pitch. Deliver it in first person, energetically, in 4–5 sentences. Highlight: who you are, your strongest skills/projects, your internship impact, and what role you're targeting. Use bolding to make key metrics pop."
    );
  }

  if (mode === "project-explainer") {
    return (
      base +
      "\n\nThe user wants a project explained. Narrate it like a story: what problem it solved, the core architecture decision, the hardest challenge, and what you learned. Stay technical but clear. Use bullet points for the tech stack."
    );
  }

  return base;
}

/* ── Route Handler ────────────────────────────────────────────── */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const messages: Message[] = body.messages ?? [];
    const mode: string = body.mode ?? "chat";

    if (!API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY not configured" },
        { status: 500 }
      );
    }

    if (messages.length === 0) {
      return NextResponse.json({ error: "No messages provided" }, { status: 400 });
    }

    // Try primary model, fall back on any error
    let stream: ReadableStream<Uint8Array>;
    try {
      stream = await callGemini(PRIMARY_MODEL, messages, mode);
    } catch {
      stream = await callGemini(FALLBACK_MODEL, messages, mode);
    }

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-cache",
      },
    });
  } catch (err) {
    console.error("[smith-ai]", err);
    return NextResponse.json(
      { error: "AI service temporarily unavailable." },
      { status: 503 }
    );
  }
}
