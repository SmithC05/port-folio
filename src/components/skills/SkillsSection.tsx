"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ═══════════════════════════════════════════════════
   TYPES
═══════════════════════════════════════════════════ */
type LangKey = "cpp" | "js" | "ts" | "java" | "python" | "docker" | "pg" | "redis";

type Tok = { t: "kw" | "str" | "cm" | "num" | "ty" | "ann" | "plain"; v: string };

type SubTab = {
  id: string;
  name: string;
  icon: string;
  lines: string[];
  lang: LangKey;
};

type Language = {
  id: LangKey;
  name: string;
  color: string;
  subTabs: SubTab[];
};

/* ═══════════════════════════════════════════════════
   TOKENIZER  (line-by-line, no regex on HTML)
═══════════════════════════════════════════════════ */
const KW: Partial<Record<LangKey, string[]>> = {
  cpp: [
    "#include","using","namespace","int","bool","void","const","auto",
    "return","if","else","for","while","class","struct","public","private",
    "true","false","nullptr","std","string","size_t",
  ],
  js: [
    "import","export","from","const","let","var","function","async","await",
    "return","if","else","for","while","new","true","false","null","undefined",
    "class","extends","of","in","typeof",
  ],
  ts: [
    "import","export","from","const","let","var","function","async","await",
    "return","if","else","for","while","new","true","false","null","undefined",
    "class","extends","of","in","typeof","type","interface","readonly",
    "satisfies","string","number","boolean","Promise",
  ],
  java: [
    "public","private","protected","class","interface","return","void","int",
    "boolean","new","static","final","import","package","if","else","for",
    "while","try","catch","null","true","false","this","super","List",
  ],
  python: [
    "import","from","as","def","class","return","if","else","elif","for",
    "while","with","async","await","True","False","None","not","and","or","in",
  ],
};

const SQL_KW = new Set([
  "CREATE","TABLE","INDEX","PRIMARY","KEY","DEFAULT","NOT","NULL","UNIQUE",
  "REFERENCES","ON","SELECT","FROM","WHERE","ORDER","BY","WITH","AS","IN",
  "AND","OR","COUNT","OVER","PARTITION","ALTER","INSERT","UPDATE","DELETE",
  "TIMESTAMPTZ","VARCHAR","UUID","INTEGER","CURRENT_DATE",
]);

function tokenizeLine(line: string, lang: LangKey): Tok[] {
  const toks: Tok[] = [];
  const trimmed = line.trimStart();

  // Full-line comment
  if (
    trimmed.startsWith("//") ||
    trimmed.startsWith("#") ||
    (lang === "pg" && trimmed.startsWith("--"))
  ) {
    return [{ t: "cm", v: line }];
  }
  // Java annotation line
  if (lang === "java" && trimmed.startsWith("@")) {
    return [{ t: "ann", v: line }];
  }

  const kws = new Set(KW[lang] ?? []);
  let pos = 0;

  while (pos < line.length) {
    const ch = line[pos];

    // Double-quoted string
    if (ch === '"') {
      let e = pos + 1;
      while (e < line.length && line[e] !== '"') { if (line[e] === "\\") e++; e++; }
      e = Math.min(e + 1, line.length);
      toks.push({ t: "str", v: line.slice(pos, e) }); pos = e; continue;
    }
    // Single-quoted string
    if (ch === "'") {
      let e = pos + 1;
      while (e < line.length && line[e] !== "'") { if (line[e] === "\\") e++; e++; }
      e = Math.min(e + 1, line.length);
      toks.push({ t: "str", v: line.slice(pos, e) }); pos = e; continue;
    }
    // Template literal
    if (ch === "`") {
      let e = pos + 1;
      while (e < line.length && line[e] !== "`") { if (line[e] === "\\") e++; e++; }
      e = Math.min(e + 1, line.length);
      toks.push({ t: "str", v: line.slice(pos, e) }); pos = e; continue;
    }
    // Inline comment //
    if (ch === "/" && line[pos + 1] === "/") {
      toks.push({ t: "cm", v: line.slice(pos) }); pos = line.length; continue;
    }
    // Number
    if (ch >= "0" && ch <= "9") {
      let e = pos;
      while (e < line.length && ((line[e] >= "0" && line[e] <= "9") || line[e] === "_" || line[e] === ".")) e++;
      toks.push({ t: "num", v: line.slice(pos, e) }); pos = e; continue;
    }
    // SQL/YAML uppercase words
    if ((lang === "pg" || lang === "docker") && ch >= "A" && ch <= "Z") {
      let e = pos;
      while (e < line.length && ((line[e] >= "A" && line[e] <= "Z") || (line[e] >= "a" && line[e] <= "z") || line[e] === "_")) e++;
      const word = line.slice(pos, e);
      toks.push({ t: SQL_KW.has(word) ? "kw" : "ty", v: word }); pos = e; continue;
    }
    // Identifier / keyword / type
    if ((ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || ch === "_" || (ch === "#" && lang === "cpp")) {
      let e = pos;
      while (e < line.length) {
        const c = line[e];
        if ((c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || (c >= "0" && c <= "9") || c === "_") e++;
        else if (c === "#" && e === pos) e++;
        else break;
      }
      const word = line.slice(pos, e);
      if (kws.has(word)) toks.push({ t: "kw", v: word });
      else if (word[0] >= "A" && word[0] <= "Z") toks.push({ t: "ty", v: word });
      else toks.push({ t: "plain", v: word });
      pos = e; continue;
    }
    // Any other character
    toks.push({ t: "plain", v: ch }); pos++;
  }

  return toks;
}

function CodeView({ lines, lang }: { lines: string[]; lang: LangKey }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={lines[0] + lang}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="cv-wrap"
      >
        {lines.map((line, i) => {
          const toks = tokenizeLine(line, lang);
          return (
            <div key={i} className="cr">
              <span className="ln">{i + 1}</span>
              <span className="lc">
                {toks.map((tok, j) =>
                  tok.t === "plain"
                    ? <span key={j}>{tok.v}</span>
                    : <span key={j} className={`t-${tok.t}`}>{tok.v}</span>
                )}
              </span>
            </div>
          );
        })}
      </motion.div>
    </AnimatePresence>
  );
}

/* ═══════════════════════════════════════════════════
   LANGUAGE ICONS
═══════════════════════════════════════════════════ */
function LangIcon({ id, color, active }: { id: LangKey; color: string; active: boolean }) {
  const c = active ? color : "rgba(255,255,255,0.42)";

  switch (id) {
    case "cpp":
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
          <text x="16" y="21" textAnchor="middle"
            fontFamily="'Cascadia Code','Fira Code',ui-monospace,monospace"
            fontSize="11" fontWeight="800" fill={c} letterSpacing="-0.5">C++</text>
        </svg>
      );
    case "js":
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
          {active && <rect x="5" y="5" width="22" height="22" rx="5"
            fill="rgba(248,220,0,0.1)" stroke="rgba(248,220,0,0.2)" strokeWidth="1"/>}
          <text x="16" y="22" textAnchor="middle"
            fontFamily="ui-monospace,monospace" fontSize="14" fontWeight="800" fill={c}>JS</text>
        </svg>
      );
    case "ts":
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
          {active && <rect x="5" y="5" width="22" height="22" rx="5"
            fill="rgba(49,120,198,0.1)" stroke="rgba(49,120,198,0.2)" strokeWidth="1"/>}
          <text x="16" y="22" textAnchor="middle"
            fontFamily="ui-monospace,monospace" fontSize="14" fontWeight="800" fill={c}>TS</text>
        </svg>
      );
    case "java":
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M12 23s-2-1 2-2 9-1 9-3c0 0 1-2-6-1-4 0-7-1-7-4s4-5 8-5c3 0 5 1 6 2"
            stroke={c} strokeWidth="1.5" strokeLinecap="round"/>
          <path d="M20 7s2 2 0 4c-2 1-6 2-5 5"
            stroke={c} strokeWidth="1.5" strokeLinecap="round"/>
          <path d="M11 27s-1-1 4-2 9-1 9-3"
            stroke={c} strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      );
    case "python":
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 5C11 5 9 7 9 10v3h7v1H8C5 14 4 17 4 20c0 4 2 6 5 6h2v-3c0-2 2-3 5-3h4c2 0 3-1 3-3v-9c0-2-2-3-7-3z"
            stroke={c} strokeWidth="1.4"/>
          <circle cx="13" cy="9" r="1.3" fill={c}/>
          <path d="M16 27c5 0 7-2 7-5v-3h-7v-1h9c3 0 4-3 4-6 0-4-2-6-5-6h-2v3c0 2-2 3-5 3h-4c-2 0-3 1-3 3v9c0 2 2 3 6 3z"
            stroke={c} strokeWidth="1.4"/>
          <circle cx="19" cy="23" r="1.3" fill={c}/>
        </svg>
      );
    case "docker":
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="14" width="22" height="12" rx="3" stroke={c} strokeWidth="1.5"/>
          <rect x="6" y="17" width="4" height="3" rx="1" fill={c} opacity=".8"/>
          <rect x="12" y="17" width="4" height="3" rx="1" fill={c} opacity=".8"/>
          <rect x="18" y="17" width="4" height="3" rx="1" fill={c} opacity=".8"/>
          <rect x="12" y="11" width="4" height="3" rx="1" fill={c} opacity=".5"/>
          <path d="M25 15c3-1.5 3-5-1-5" stroke={c} strokeWidth="1.4" strokeLinecap="round"/>
        </svg>
      );
    case "pg":
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <ellipse cx="16" cy="10" rx="9" ry="4" stroke={c} strokeWidth="1.5"/>
          <path d="M7 10v10c0 2.2 4 4 9 4s9-1.8 9-4V10" stroke={c} strokeWidth="1.5"/>
          <path d="M7 15c0 2.2 4 4 9 4s9-1.8 9-4"
            stroke={c} strokeWidth="1.2" strokeDasharray="2 2"/>
        </svg>
      );
    case "redis":
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 7L28 13.5V20.5L16 27L4 20.5V13.5L16 7Z" stroke={c} strokeWidth="1.5"/>
          <path d="M4 13.5L16 20L28 13.5" stroke={c} strokeWidth="1.2"/>
          <path d="M16 20V27" stroke={c} strokeWidth="1.2"/>
          <text x="16" y="18" textAnchor="middle"
            fontFamily="ui-monospace,monospace" fontSize="6" fontWeight="700" fill={c} opacity=".75">DB</text>
        </svg>
      );
    default:
      return <svg width="32" height="32" aria-hidden="true"/>;
  }
}

/* ═══════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════ */
const LANGUAGES: Language[] = [
  /* ── C++ ─────────────────────────────────────── */
  {
    id: "cpp", name: "C++", color: "hsl(220,85%,70%)",
    subTabs: [
      {
        id: "cpp-dsa", name: "DSA", icon: "{ }", lang: "cpp",
        lines: [
          "// 500+ LeetCode problems solved in C++",
          "#include <bits/stdc++.h>",
          "using namespace std;",
          "",
          "// Task Scheduler — O(n) greedy, Top 50 @ Code Slayer",
          "int leastInterval(vector<int>& tasks, int n) {",
          "    int freq[26] = {};",
          "    for (int t : tasks) freq[t - 'A']++;",
          "    sort(freq, freq + 26, greater<int>());",
          "    int maxFreq  = freq[0];",
          "    int maxCount = count(freq, freq + 26, maxFreq);",
          "    return max((int)tasks.size(),",
          "               (maxFreq - 1) * (n + 1) + maxCount);",
          "}",
        ],
      },
      {
        id: "cpp-concurrency", name: "Concurrency", icon: "⚡", lang: "cpp",
        lines: [
          "// Ticket Booking System — race-free seat engine",
          "#include <mutex>",
          "#include <unordered_map>",
          "#include <string>",
          "",
          "class SeatEngine {",
          "    std::mutex mtx;",
          "    std::unordered_map<int, std::string> held;",
          "",
          "public:",
          "    bool reserve(int seatId, const std::string& uid) {",
          "        std::lock_guard<std::mutex> lock(mtx);",
          "        if (held.count(seatId)) return false; // taken",
          "        held[seatId] = uid;  // thread-safe write",
          "        return true;",
          "    }",
          "};",
        ],
      },
    ],
  },
  /* ── JavaScript ──────────────────────────────── */
  {
    id: "js", name: "JavaScript", color: "hsl(48,95%,58%)",
    subTabs: [
      {
        id: "js-express", name: "Express.js", icon: "◈", lang: "js",
        lines: [
          "// Ticket Booking API — idempotent booking",
          "import express from 'express';",
          "import { db } from '../db/client.js';",
          "",
          "const router = express.Router();",
          "",
          "router.post('/book', async (req, res) => {",
          "    const { seatId, userId } = req.body;",
          "",
          "    await db.transaction(async (trx) => {",
          "        const seat = await trx('seats')",
          "            .where({ id: seatId, status: 'AVAILABLE' })",
          "            .forUpdate()       // row-level lock",
          "            .first();",
          "",
          "        if (!seat) return res.status(409)",
          "            .json({ error: 'Seat unavailable' });",
          "",
          "        await trx('seats').where({ id: seatId })",
          "            .update({ status: 'CONFIRMED', userId });",
          "",
          "        res.json({ confirmed: true, seatId });",
          "    });",
          "});",
          "",
          "export default router;",
        ],
      },
      {
        id: "js-ws", name: "WebSockets", icon: "↔", lang: "js",
        lines: [
          "// Zero2Site internship — real-time chat server",
          "import { WebSocketServer } from 'ws';",
          "",
          "const wss = new WebSocketServer({ port: 8080 });",
          "const clients = new Map();",
          "",
          "wss.on('connection', (ws, req) => {",
          "    const url = new URL(req.url, 'http://x');",
          "    const id  = url.searchParams.get('id');",
          "    clients.set(id, ws);",
          "",
          "    ws.on('message', (raw) => {",
          "        const { to, msg } = JSON.parse(raw);",
          "        const peer = clients.get(to);",
          "        // Send only if peer connection is open",
          "        if (peer?.readyState === 1) {",
          "            peer.send(JSON.stringify({ from: id, msg }));",
          "        }",
          "    });",
          "",
          "    ws.on('close', () => clients.delete(id));",
          "});",
        ],
      },
    ],
  },
  /* ── TypeScript ──────────────────────────────── */
  {
    id: "ts", name: "TypeScript", color: "hsl(211,85%,62%)",
    subTabs: [
      {
        id: "ts-next", name: "Next.js", icon: "▲", lang: "ts",
        lines: [
          "// AI Career Platform — roadmap generation route",
          "import { NextRequest, NextResponse } from 'next/server';",
          "import { generateRoadmap } from '@/lib/gemini';",
          "import { db } from '@/lib/db';",
          "",
          "export async function POST(req: NextRequest) {",
          "    const { skills, targetRole } = await req.json();",
          "",
          "    const roadmap = await generateRoadmap({",
          "        skills,",
          "        target: targetRole,",
          "        model: 'gemini-1.5-flash',",
          "    });",
          "",
          "    await db.roadmaps.create({",
          "        data: { skills, targetRole, roadmap },",
          "    });",
          "",
          "    return NextResponse.json({ roadmap });",
          "}",
        ],
      },
      {
        id: "ts-react", name: "React", icon: "◎", lang: "ts",
        lines: [
          "// Competition Dashboard — 1,000+ students live",
          "import { useEffect, useState } from 'react';",
          "import { supabase } from '@/lib/supabase';",
          "",
          "type Registration = {",
          "    id: string; name: string;",
          "    event: string; status: string;",
          "};",
          "",
          "function ParticipantBoard() {",
          "    const [entries, setEntries] = useState<Registration[]>([]);",
          "",
          "    useEffect(() => {",
          "        const ch = supabase",
          "            .channel('registrations')",
          "            .on('postgres_changes', {",
          "                event: 'INSERT', schema: 'public',",
          "                table: 'registrations',",
          "            }, (payload) => {",
          "                setEntries(prev =>",
          "                    [payload.new as Registration, ...prev]);",
          "            })",
          "            .subscribe();",
          "        return () => { supabase.removeChannel(ch); };",
          "    }, []);",
          "",
          "    return <DataTable rows={entries} />;",
          "}",
        ],
      },
    ],
  },
  /* ── Java ────────────────────────────────────── */
  {
    id: "java", name: "Java", color: "hsl(20,90%,62%)",
    subTabs: [
      {
        id: "java-spring", name: "Spring Boot", icon: "🌱", lang: "java",
        lines: [
          "// AI Career Platform — job-matching controller",
          "@RestController",
          "@RequestMapping(\"/api/match\")",
          "public class MatchController {",
          "",
          "    @Autowired private ResumeParserService parser;",
          "    @Autowired private MatchingEngine engine;",
          "",
          "    @PostMapping(\"/jobs\")",
          "    public ResponseEntity<List<JobMatch>> matchJobs(",
          "            @RequestBody ResumeDTO resume) {",
          "",
          "        List<String> skills =",
          "            parser.extract(resume.getText());",
          "",
          "        List<JobMatch> matches = engine.rank(skills);",
          "        return ResponseEntity.ok(matches);",
          "    }",
          "}",
        ],
      },
      {
        id: "java-android", name: "Android", icon: "📱", lang: "java",
        lines: [
          "// Android — Retrofit REST client factory",
          "public class ApiClient {",
          "",
          "    private static final String BASE_URL =",
          "        \"https://api.myapp.com/v1/\";",
          "    private static Retrofit retrofit;",
          "",
          "    public static Retrofit getInstance() {",
          "        if (retrofit == null) {",
          "            retrofit = new Retrofit.Builder()",
          "                .baseUrl(BASE_URL)",
          "                .addConverterFactory(",
          "                    GsonConverterFactory.create())",
          "                .build();",
          "        }",
          "        return retrofit;",
          "    }",
          "",
          "    public static <T> T create(Class<T> svc) {",
          "        return getInstance().create(svc);",
          "    }",
          "}",
        ],
      },
    ],
  },
  /* ── Python ──────────────────────────────────── */
  {
    id: "python", name: "Python", color: "hsl(45,90%,58%)",
    subTabs: [
      {
        id: "python-fastapi", name: "FastAPI", icon: "⚡", lang: "python",
        lines: [
          "# AI Career Platform — LLM interview assistant",
          "from fastapi import FastAPI",
          "from pydantic import BaseModel",
          "import google.generativeai as genai",
          "",
          "app   = FastAPI()",
          "model = genai.GenerativeModel('gemini-1.5-flash')",
          "",
          "class EvalRequest(BaseModel):",
          "    role: str",
          "    question: str",
          "    answer: str",
          "",
          "@app.post('/interview/evaluate')",
          "async def evaluate(req: EvalRequest):",
          "    prompt = f\"\"\"",
          "        Role: {req.role}",
          "        Question: {req.question}",
          "        Candidate: {req.answer}",
          "        Rate accuracy 0-10 + brief feedback.",
          "    \"\"\"",
          "    resp = await model.generate_content_async(prompt)",
          "    return {'feedback': resp.text}",
        ],
      },
      {
        id: "python-parser", name: "Resume Parser", icon: "◈", lang: "python",
        lines: [
          "# AI Career Platform — skill extractor",
          "import re",
          "",
          "TECH_STACK = [",
          "    'python', 'javascript', 'typescript',",
          "    'react', 'node', 'postgresql',",
          "    'docker', 'fastapi', 'spring', 'redis',",
          "]",
          "",
          "def extract_skills(resume_text: str) -> list[str]:",
          "    text  = resume_text.lower()",
          "    found = []",
          "    for tech in TECH_STACK:",
          "        pattern = rf'\\b{re.escape(tech)}\\b'",
          "        if re.search(pattern, text):",
          "            found.append(tech)",
          "    return found",
        ],
      },
    ],
  },
  /* ── Docker ──────────────────────────────────── */
  {
    id: "docker", name: "Docker", color: "hsl(204,88%,58%)",
    subTabs: [
      {
        id: "docker-compose", name: "Compose", icon: "◫", lang: "docker",
        lines: [
          "# AI Career Platform — multi-service stack",
          "version: '3.8'",
          "",
          "services:",
          "  web:",
          "    build: ./apps/next",
          "    ports: ['3000:3000']",
          "    environment:",
          "      - DATABASE_URL=postgresql://db/careers",
          "      - ML_SERVICE=http://ml:8000",
          "",
          "  api:",
          "    build: ./apps/spring",
          "    ports: ['8080:8080']",
          "    depends_on: [db, redis]",
          "",
          "  ml:",
          "    build: ./apps/fastapi",
          "    ports: ['8000:8000']",
          "",
          "  db:",
          "    image: postgres:16-alpine",
          "    volumes: [pgdata:/var/lib/postgresql/data]",
          "",
          "  redis:",
          "    image: redis:7-alpine",
          "",
          "volumes:",
          "  pgdata:",
        ],
      },
    ],
  },
  /* ── PostgreSQL ──────────────────────────────── */
  {
    id: "pg", name: "PostgreSQL", color: "hsl(207,75%,62%)",
    subTabs: [
      {
        id: "pg-schema", name: "Schema", icon: "◧", lang: "pg",
        lines: [
          "-- Ticket Booking — idempotent reservation table",
          "CREATE TABLE seat_reservations (",
          "    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),",
          "    seat_id         INTEGER NOT NULL REFERENCES seats(id),",
          "    user_id         UUID    NOT NULL,",
          "    idempotency_key VARCHAR(64) UNIQUE NOT NULL,",
          "    status          VARCHAR(20) DEFAULT 'CONFIRMED',",
          "    reserved_at     TIMESTAMPTZ DEFAULT now(),",
          "    expires_at      TIMESTAMPTZ",
          ");",
          "",
          "-- Fast seat availability lookups",
          "CREATE INDEX idx_seat_status",
          "    ON seat_reservations(seat_id, status);",
          "",
          "CREATE INDEX idx_idem_key",
          "    ON seat_reservations(idempotency_key);",
        ],
      },
      {
        id: "pg-query", name: "Analytics", icon: "◈", lang: "pg",
        lines: [
          "-- Competition Dashboard — live event roster",
          "SELECT",
          "    r.student_id,",
          "    r.name,",
          "    r.event_name,",
          "    r.status,",
          "    COUNT(*) OVER (",
          "        PARTITION BY r.event_name",
          "    ) AS total_in_event",
          "FROM   registrations r",
          "WHERE  r.event_date >= CURRENT_DATE",
          "  AND  r.status IN ('CONFIRMED', 'WAITLIST')",
          "ORDER  BY r.event_name, r.registered_at;",
        ],
      },
    ],
  },
  /* ── Redis ───────────────────────────────────── */
  {
    id: "redis", name: "Redis", color: "hsl(5,85%,62%)",
    subTabs: [
      {
        id: "redis-ttl", name: "Seat Hold TTL", icon: "⏱", lang: "ts",
        lines: [
          "// Ticket Booking — atomic seat-hold via Redis TTL",
          "import { createClient } from 'redis';",
          "import { queue } from './queue.js';",
          "",
          "const redis = createClient({ url: process.env.REDIS_URL });",
          "",
          "async function holdSeat(",
          "    seatId: string,",
          "    userId: string,",
          "): Promise<boolean> {",
          "    const key = `seat:hold:${seatId}`;",
          "",
          "    // NX = set only if absent — atomic, no race condition",
          "    const result = await redis.set(key, userId, {",
          "        NX: true,",
          "        EX: 600,     // 10-minute TTL",
          "    });",
          "",
          "    if (result === 'OK') {",
          "        // Schedule waitlist promotion after TTL",
          "        await queue.add('release', { seatId }, {",
          "            delay: 600_000,",
          "        });",
          "    }",
          "    return result === 'OK';",
          "}",
        ],
      },
      {
        id: "redis-cache", name: "Caching", icon: "◎", lang: "ts",
        lines: [
          "// Generic cache-aside pattern",
          "import { createClient } from 'redis';",
          "",
          "const redis = createClient({ url: process.env.REDIS_URL });",
          "const TTL   = 300; // 5 minutes",
          "",
          "async function getCached<T>(",
          "    key: string,",
          "    fetchFn: () => Promise<T>,",
          "): Promise<T> {",
          "    const cached = await redis.get(key);",
          "    if (cached) return JSON.parse(cached) as T;",
          "",
          "    const fresh = await fetchFn();",
          "    await redis.setEx(key, TTL, JSON.stringify(fresh));",
          "    return fresh;",
          "}",
          "",
          "// Cache DB query results for 5 minutes",
          "const jobs = await getCached(",
          "    'jobs:active',",
          "    () => db.jobs.findMany({ where: { active: true } }),",
          ");",
        ],
      },
    ],
  },
];

/* ═══════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════ */
export default function SkillsSection() {
  const [activeLangId, setActiveLangId] = useState<LangKey>("cpp");
  const [activeTabId, setActiveTabId]   = useState<string>("cpp-dsa");
  const [copied, setCopied]             = useState(false);

  const activeLang = LANGUAGES.find((l) => l.id === activeLangId)!;
  const activeTab  = activeLang.subTabs.find((t) => t.id === activeTabId) ?? activeLang.subTabs[0];

  const selectLang = useCallback((lang: Language) => {
    setActiveLangId(lang.id);
    setActiveTabId(lang.subTabs[0].id);
  }, []);

  const copyCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(activeTab.lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard unavailable */ }
  }, [activeTab]);

  return (
    <section id="skills" className="sk-sec" aria-labelledby="sk-heading">


      <div className="sk-shell">

        {/* ── Header ── */}
        <motion.div
          className="sk-header"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-8% 0px" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="sk-header-l">
            <span className="sk-eyebrow">SKILLS · STACK</span>
            <h2 id="sk-heading" className="sk-title">Technical Arsenal</h2>
          </div>
          <p className="sk-sub">
            Languages, frameworks, and systems I use to build<br />
            production-grade software — backed by real projects.
          </p>
        </motion.div>

        {/* ── Language Icon Row ── */}
        <motion.div
          className="sk-lang-row"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-4% 0px" }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          {LANGUAGES.map((lang) => {
            const isActive = lang.id === activeLangId;
            return (
              <motion.button
                key={lang.id}
                className={`sk-lang-btn${isActive ? " sk-lang-btn--active" : ""}`}
                onClick={() => selectLang(lang)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                style={{ "--lc": lang.color } as React.CSSProperties}
                aria-pressed={isActive}
                aria-label={`Select ${lang.name}`}
              >
                <div className="sk-icon-box">
                  <LangIcon id={lang.id} color={lang.color} active={isActive} />
                </div>
                <span className="sk-lang-label">{lang.name}</span>
              </motion.button>
            );
          })}
        </motion.div>

        {/* ── Code Panel ── */}
        <motion.div
          className="sk-panel"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-3% 0px" }}
          transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Chrome bar — sub-tabs + copy */}
          <div className="sk-chrome">
            <div className="sk-tabs" role="tablist" aria-label="Framework tabs">
              <AnimatePresence mode="popLayout">
                {activeLang.subTabs.map((tab) => {
                  const isTabActive = tab.id === activeTabId;
                  return (
                    <motion.button
                      key={tab.id}
                      className={`sk-tab${isTabActive ? " sk-tab--active" : ""}`}
                      onClick={() => setActiveTabId(tab.id)}
                      layout
                      initial={{ opacity: 0, scale: 0.88 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.88 }}
                      transition={{ duration: 0.18 }}
                      role="tab"
                      aria-selected={isTabActive}
                    >
                      <span className="sk-tab-icon" aria-hidden="true">{tab.icon}</span>
                      <span className="sk-tab-name">{tab.name}</span>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>

            <button
              className="sk-copy"
              onClick={copyCode}
              aria-label={copied ? "Copied!" : "Copy code to clipboard"}
              title={copied ? "Copied!" : "Copy"}
            >
              <AnimatePresence mode="wait">
                {copied ? (
                  <motion.svg key="check" width="14" height="14" viewBox="0 0 16 16" fill="none"
                    initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}>
                    <path d="M2 8l4 4 8-8" stroke="hsl(145,70%,60%)" strokeWidth="2"
                      strokeLinecap="round" strokeLinejoin="round"/>
                  </motion.svg>
                ) : (
                  <motion.svg key="copy" width="14" height="14" viewBox="0 0 16 16" fill="none"
                    initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}>
                    <rect x="5" y="1" width="10" height="12" rx="2"
                      stroke="rgba(255,255,255,0.38)" strokeWidth="1.5"/>
                    <path d="M3 4H2a1 1 0 00-1 1v10a1 1 0 001 1h9a1 1 0 001-1v-1"
                      stroke="rgba(255,255,255,0.38)" strokeWidth="1.5" strokeLinecap="round"/>
                  </motion.svg>
                )}
              </AnimatePresence>
            </button>
          </div>

          {/* Code area */}
          <div className="sk-code" role="tabpanel" aria-live="polite">
            <CodeView lines={activeTab.lines} lang={activeTab.lang} />
          </div>
        </motion.div>

      </div>

      {/* ══════════════════ STYLES ══════════════════ */}
      <style>{`
        /* ── Section ──────────────────────────────── */
        .sk-sec {
          position: relative;
          background:
            radial-gradient(ellipse 65% 55% at 50% 10%, rgba(255,255,255,0.04) 0%, #000000 65%);
          padding: clamp(5rem, 9vw, 8rem) clamp(1.25rem, 4vw, 4rem);
          overflow: hidden;
        }
        .sk-shell {
          position: relative; z-index: 1;
          width: min(100%, 1100px);
          margin: 0 auto;
          display: flex; flex-direction: column;
          gap: clamp(1.5rem, 3vw, 2.5rem);
        }

        /* ── Header ───────────────────────────────── */
        .sk-header {
          display: flex; align-items: flex-end;
          justify-content: space-between; gap: 2rem;
          padding-bottom: 2rem;
          border-bottom: 1px solid rgba(255,255,255,0.07);
        }
        .sk-header-l { display: flex; flex-direction: column; gap: 10px; }
        .sk-eyebrow {
          font-family: var(--font-mono), monospace;
          font-size: 10px; letter-spacing: .15em; text-transform: uppercase;
          color: rgba(255,255,255,.28);
        }
        .sk-title {
          font-family: var(--font-display);
          font-size: clamp(1.75rem, 3.5vw, 2.5rem);
          font-weight: 400; letter-spacing: -.025em;
          color: #fff; margin: 0; line-height: 1.1;
        }
        .sk-sub {
          max-width: 360px; text-align: right;
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: clamp(.8rem, .95vw, .88rem);
          line-height: 1.65; color: rgba(255,255,255,.32); margin: 0;
        }

        /* ── Language icon row ────────────────────── */
        .sk-lang-row {
          display: flex; flex-wrap: wrap;
          gap: clamp(8px, 1.5vw, 16px);
        }
        .sk-lang-btn {
          display: flex; flex-direction: column; align-items: center;
          gap: 8px; background: none; border: none;
          cursor: pointer; padding: 0; flex-shrink: 0;
        }
        .sk-icon-box {
          width: 62px; height: 62px;
          display: flex; align-items: center; justify-content: center;
          border-radius: 15px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          transition: background .22s, border-color .22s, box-shadow .22s;
        }
        .sk-lang-btn:hover .sk-icon-box {
          background: rgba(255,255,255,0.07);
          border-color: rgba(255,255,255,0.14);
        }
        .sk-lang-btn--active .sk-icon-box {
          background: rgba(255,255,255,0.055);
          border-color: var(--lc);
          box-shadow:
            0 0 18px color-mix(in srgb, var(--lc) 22%, transparent),
            inset 0 0 8px color-mix(in srgb, var(--lc) 6%, transparent);
        }
        .sk-lang-label {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 11px; color: rgba(255,255,255,.32);
          transition: color .2s; white-space: nowrap;
          letter-spacing: .01em;
        }
        .sk-lang-btn:hover .sk-lang-label  { color: rgba(255,255,255,.6); }
        .sk-lang-btn--active .sk-lang-label { color: rgba(255,255,255,.88); }

        /* ── Code Panel ───────────────────────────── */
        .sk-panel {
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 14px; overflow: hidden;
          background: rgba(12,12,12,0.95);
          box-shadow:
            0 0 0 1px rgba(255,255,255,0.04),
            0 28px 70px rgba(0,0,0,0.55);
        }

        /* ── Chrome bar ───────────────────────────── */
        .sk-chrome {
          display: flex; align-items: center;
          padding: 0 12px;
          border-bottom: 1px solid rgba(255,255,255,0.07);
          background: rgba(255,255,255,0.022);
          min-height: 44px;
          gap: 6px;
          overflow-x: auto; scrollbar-width: none;
        }
        .sk-chrome::-webkit-scrollbar { display: none; }

        .sk-tabs {
          display: flex; gap: 2px; flex: 1;
          align-items: center;
          overflow-x: auto; scrollbar-width: none;
          padding: 5px 0;
        }
        .sk-tabs::-webkit-scrollbar { display: none; }

        .sk-tab {
          display: flex; align-items: center; gap: 6px;
          padding: 5px 13px; border-radius: 8px;
          background: none; border: none; cursor: pointer;
          color: rgba(255,255,255,.38);
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 12.5px; white-space: nowrap;
          transition: background .17s, color .17s;
          flex-shrink: 0;
        }
        .sk-tab:hover {
          background: rgba(255,255,255,0.05);
          color: rgba(255,255,255,.68);
        }
        .sk-tab--active {
          background: rgba(255,255,255,0.075);
          color: rgba(255,255,255,.92);
        }
        .sk-tab-icon { font-size: 12px; line-height: 1; opacity: .65; }
        .sk-tab--active .sk-tab-icon { opacity: 1; }
        .sk-tab-name { font-weight: 450; }

        .sk-copy {
          margin-left: auto; flex-shrink: 0;
          width: 30px; height: 30px;
          display: flex; align-items: center; justify-content: center;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 7px; cursor: pointer;
          transition: background .18s, border-color .18s;
        }
        .sk-copy:hover {
          background: rgba(255,255,255,0.08);
          border-color: rgba(255,255,255,0.2);
        }

        /* ── Code display ─────────────────────────── */
        .sk-code {
          padding: 18px 0 22px;
          min-height: 300px;
          overflow-x: auto;
          scrollbar-width: thin;
          scrollbar-color: rgba(255,255,255,.07) transparent;
        }
        .cv-wrap { display: flex; flex-direction: column; min-width: max-content; }
        .cr {
          display: flex; align-items: baseline;
          padding: 1.5px 24px;
          font-family: var(--font-mono), 'Fira Code', 'Cascadia Code', monospace;
          font-size: 13px; line-height: 1.85;
          transition: background .14s;
        }
        .cr:hover { background: rgba(255,255,255,0.022); }
        .ln {
          width: 36px; text-align: right;
          color: rgba(255,255,255,.18); margin-right: 22px;
          flex-shrink: 0; user-select: none; font-size: 12px;
        }
        .lc { color: #d4d4d4; }

        /* ── Token colors (VS Code Dark+ inspired) ── */
        .t-kw  { color: #569cd6; }
        .t-str { color: #ce9178; }
        .t-cm  { color: #6a9955; font-style: italic; }
        .t-num { color: #b5cea8; }
        .t-ty  { color: #4ec9b0; }
        .t-ann { color: #dcdcaa; }

        /* ── Responsive ───────────────────────────── */
        @media (max-width: 768px) {
          .sk-header { flex-direction: column; align-items: flex-start; gap: 1.25rem; }
          .sk-sub { text-align: left; max-width: 100%; }
          .sk-icon-box { width: 54px; height: 54px; border-radius: 12px; }
          .cr { font-size: 12px; line-height: 1.78; padding: 1px 16px; }
          .ln { margin-right: 16px; }
        }
        @media (max-width: 480px) {
          .sk-sec { padding-inline: clamp(1rem, 5vw, 1.5rem); }
          .sk-icon-box { width: 48px; height: 48px; border-radius: 11px; }
          .sk-lang-label { font-size: 10px; }
          .cr { font-size: 11.5px; }
        }
      `}</style>
    </section>
  );
}
