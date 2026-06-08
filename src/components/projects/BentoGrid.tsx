"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

/* ═══════════════════════════════════════════════════════════════
   TYPES & DATA
═══════════════════════════════════════════════════════════════ */
type LineType = "cmd" | "req" | "res" | "info" | "ok" | "dim";
type LogEntry = { text: string; type: LineType };

type Project = {
  id: "devcollab" | "nammarail" | "ai-career-navigator" | "leadscout";
  title: string;
  description: string;
  termTitle?: string;
  tags: string[];
  githubUrl: string;
  liveUrl?: string;
  sequence?: LogEntry[];
  accent: string;
  accentRgb: string;
};

const PROJECTS: Project[] = [
  {
    id: "devcollab",
    title: "DevCollab",
    description:
      "Horizontally scalable collaboration workspace. Redis pub/sub keeps Socket.IO state synchronized across every distributed backend node.",
    termTitle: "socket.io · room:synapse-42",
    tags: ["React 18", "Fastify", "Redis", "Socket.IO", "PostgreSQL"],
    githubUrl: "https://github.com/TeamThunderr/devcollab",
    liveUrl: "https://devcollab-gamma.vercel.app/",
    accent: "#f59e0b",
    accentRgb: "245,158,11",
    sequence: [
      { text: "socket.on('connect')  —  room:synapse-42", type: "cmd" },
      { text: "", type: "dim" },
      { text: "socket.on('doc:change')  { user: 'SK',  ops: 3,  rev: 142 }", type: "info" },
      { text: "redis.publish  'room:42'  →  { delivered: 2 }", type: "res" },
      { text: "peer:AK  ack  1ms  ·  peer:PL  ack  2ms", type: "ok" },
      { text: "", type: "dim" },
      { text: "socket.on('cursor:move')  { user: 'AK',  line: 7,  col: 12 }", type: "info" },
      { text: "redis.publish  'room:42'  →  { delivered: 2 }", type: "res" },
      { text: "peer:SK  ack  1ms", type: "ok" },
      { text: "", type: "dim" },
      { text: "socket.on('doc:change')  { user: 'PL',  ops: 1,  rev: 143 }", type: "info" },
      { text: "redis.publish  'room:42'  →  { delivered: 2 }", type: "res" },
      { text: "3 peers synced  ·  <2ms  ·  0 conflicts", type: "ok" },
    ],
  },
  {
    id: "nammarail",
    title: "NammaRail",
    description:
      "IRCTC-architecture booking engine simulating Tatkal windows. DB transaction locks prevent race conditions under concurrent reservation requests.",
    tags: ["Node.js", "Express", "SQLite", "React"],
    githubUrl: "https://github.com/SmithC05/Irctc",
    liveUrl: "https://irctc-wheat.vercel.app",
    accent: "#06b6d4",
    accentRgb: "6,182,212",
  },
  {
    id: "ai-career-navigator",
    title: "AI Career Navigator",
    description:
      "Microservice architecture bridging Spring Boot with FastAPI inference. Graceful LLM fallback chains and containerized local orchestration.",
    tags: ["Next.js", "Spring Boot", "FastAPI", "Docker"],
    githubUrl: "https://github.com/SmithC05/Ai-career",
    liveUrl: "https://ai-career-topaz.vercel.app",
    accent: "#8b5cf6",
    accentRgb: "139,92,246",
  },
  {
    id: "leadscout",
    title: "LeadScout",
    description:
      "LangChain ReAct agent for autonomous B2B lead extraction. Playwright traverses JS-heavy DOMs; WebSockets stream pipeline progress in real time.",
    tags: ["FastAPI", "LangChain", "Playwright", "WebSockets"],
    githubUrl: "https://github.com/codebaseorbitz/linkedin-scrapper",
    accent: "#10b981",
    accentRgb: "16,185,129",
  },
];

/* ═══════════════════════════════════════════════════════════════
   VIZ 1 — DEVCOLLAB: Resend-style terminal (typewriter log)
═══════════════════════════════════════════════════════════════ */
function DevCollabViz({
  project,
  active,
}: {
  project: Project;
  active: boolean;
}) {
  const [count, setCount] = useState(0);
  const [gen, setGen] = useState(0);
  const seq = project.sequence!;

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    let cur = 0;

    function step() {
      if (cancelled) return;
      cur++;
      if (cur > seq.length) {
        setTimeout(() => {
          if (cancelled) return;
          setCount(0);
          setGen((g) => g + 1);
          cur = 0;
          setTimeout(() => {
            if (!cancelled) step();
          }, 700);
        }, 3000);
        return;
      }
      setCount(cur);
      const line = seq[cur - 1];
      const delay = !line.text ? 130 : line.type === "cmd" ? 750 : 950;
      setTimeout(() => {
        if (!cancelled) step();
      }, delay);
    }

    const init = setTimeout(() => {
      if (!cancelled) step();
    }, 450);
    return () => {
      cancelled = true;
      clearTimeout(init);
    };
  }, [active, project.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const lines = seq.slice(0, count);
  const showCursor = active && count > 0 && count < seq.length;

  return (
    <div className="dc-wrap">
      {/* Whitish ambient light — Resend style */}
      <div className="dc-light" aria-hidden />

      {/* macOS terminal window */}
      <div className="dc-term">
        <div className="dc-bar">
          <div className="dc-dots">
            <span className="dc-dot dc-dot--r" />
            <span className="dc-dot dc-dot--y" />
            <span className="dc-dot dc-dot--g" />
          </div>
          <span className="dc-label">{project.termTitle}</span>
        </div>
        <div className="dc-body">
          {lines.map((line, i) => (
            <motion.div
              key={`${gen}-${i}`}
              className={`dc-line dc-line--${line.type}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {line.text || "\u00A0"}
            </motion.div>
          ))}
          {showCursor && <span className="dc-cursor" aria-hidden />}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   VIZ 2 — NAMMARAIL: Booking race / seat queue
═══════════════════════════════════════════════════════════════ */
const TOTAL_SEATS = 40;

function NammaRailViz({
  active,
  accent,
  accentRgb,
  hovered,
}: {
  active: boolean;
  accent: string;
  accentRgb: string;
  hovered: boolean;
}) {
  const [booked, setBooked] = useState<Set<number>>(new Set());
  const [lockedSeat, setLockedSeat] = useState<number | null>(null);
  const [reqCount, setReqCount] = useState(0);
  const [txLock, setTxLock] = useState(false);

  useEffect(() => {
    if (!active) return;

    const bookInterval = setInterval(() => {
      setBooked((prev) => {
        if (prev.size >= TOTAL_SEATS - 1) {
          setTimeout(() => setBooked(new Set()), 1800);
          return prev;
        }
        const available = Array.from({ length: TOTAL_SEATS }, (_, i) => i).filter(
          (i) => !prev.has(i)
        );
        const next = new Set(prev);
        const idx = available[Math.floor(Math.random() * available.length)];
        next.add(idx);
        return next;
      });
      setReqCount((r) => r + Math.floor(Math.random() * 847 + 400));
    }, hovered ? 180 : 320);

    const lockInterval = setInterval(() => {
      const idx = Math.floor(Math.random() * TOTAL_SEATS);
      setLockedSeat(idx);
      setTxLock(true);
      setTimeout(() => {
        setLockedSeat(null);
        setTxLock(false);
      }, 450);
    }, 2400);

    return () => {
      clearInterval(bookInterval);
      clearInterval(lockInterval);
    };
  }, [active, hovered]);

  const fillPct = Math.round((booked.size / TOTAL_SEATS) * 100);

  return (
    <div className="nm-wrap">
      <div className="nm-light" aria-hidden />
      <div className="nm-inner">
        {/* Header */}
        <div className="nm-header">
          <span
            className="nm-label"
            style={{ color: accent, letterSpacing: "0.14em" }}
          >
            TATKAL WINDOW
          </span>
          <span
            className="nm-label"
            style={{ color: txLock ? "#ef4444" : "rgba(255,255,255,0.3)" }}
          >
            {txLock ? "⚠ TX LOCK" : `${booked.size} / ${TOTAL_SEATS} booked`}
          </span>
        </div>

        {/* Progress bar */}
        <div className="nm-track">
          <div
            className="nm-fill"
            style={{
              width: `${fillPct}%`,
              background: accent,
              boxShadow: `0 0 8px rgba(${accentRgb},0.4)`,
            }}
          />
        </div>

        {/* Seat grid */}
        <div className="nm-seats">
          {Array.from({ length: TOTAL_SEATS }, (_, i) => {
            const isBooked = booked.has(i);
            const isLocked = lockedSeat === i;
            return (
              <div
                key={i}
                className="nm-seat"
                style={{
                  borderColor: isLocked
                    ? "#ef4444"
                    : isBooked
                    ? accent
                    : "rgba(255,255,255,0.06)",
                  background: isLocked
                    ? "rgba(239,68,68,0.22)"
                    : isBooked
                    ? `rgba(${accentRgb},0.18)`
                    : "rgba(255,255,255,0.015)",
                  boxShadow: isBooked
                    ? `0 0 4px rgba(${accentRgb},0.25)`
                    : "none",
                }}
              />
            );
          })}
        </div>

        {/* Footer */}
        <div className="nm-footer">
          <span
            className="nm-label"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {reqCount.toLocaleString()} req processed
          </span>
          <span className="nm-label" style={{ color: "#22c55e" }}>
            DB locks resolved
          </span>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   VIZ 3 — LEADSCOUT: Crawl pipeline + extraction stream
═══════════════════════════════════════════════════════════════ */
const PIPELINE_STAGES = ["CRAWL", "FETCH", "PARSE", "EXTRACT", "STORE"];
const LOG_POOL = [
  "→ linkedin.com/in/john-doe-eng",
  "✓ Resolved: john@acmecorp.io",
  "✓ Title: Senior Platform Engineer",
  "→ Processing batch #2847",
  "✓ DOM traversal complete (JS)",
  "✓ Saved: 4 contacts from page",
  "→ github.com/jdoe-systems",
  "✓ LangChain agent step 3/5",
];

function LeadScoutViz({
  active,
  accent,
  accentRgb,
  hovered,
}: {
  active: boolean;
  accent: string;
  accentRgb: string;
  hovered: boolean;
}) {
  const [stageIdx, setStageIdx] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [records, setRecords] = useState(1823456);

  useEffect(() => {
    if (!active) return;
    const stageInterval = setInterval(
      () => setStageIdx((s) => (s + 1) % PIPELINE_STAGES.length),
      hovered ? 700 : 1100
    );
    const logInterval = setInterval(() => {
      setLogs((prev) => [
        ...prev.slice(-5),
        LOG_POOL[Math.floor(Math.random() * LOG_POOL.length)],
      ]);
      setRecords((c) => c + Math.floor(Math.random() * 28 + 8));
    }, hovered ? 450 : 700);
    return () => {
      clearInterval(stageInterval);
      clearInterval(logInterval);
    };
  }, [active, hovered]);

  return (
    <div className="ls-wrap">
      <div className="ls-light" aria-hidden />
      <div className="ls-inner">
        {/* Pipeline stages */}
        <div className="ls-pipeline">
          {PIPELINE_STAGES.map((stage, i) => (
            <div key={stage} className="ls-segment">
              <div
                className="ls-stage"
                style={{
                  borderColor:
                    i === stageIdx ? accent : "rgba(255,255,255,0.06)",
                  background:
                    i < stageIdx
                      ? `rgba(${accentRgb},0.06)`
                      : i === stageIdx
                      ? `rgba(${accentRgb},0.1)`
                      : "transparent",
                  color:
                    i < stageIdx
                      ? `rgba(${accentRgb},0.55)`
                      : i === stageIdx
                      ? accent
                      : "rgba(255,255,255,0.2)",
                  boxShadow:
                    i === stageIdx
                      ? `0 0 10px rgba(${accentRgb},0.2)`
                      : "none",
                }}
              >
                {i < stageIdx ? "✓" : stage}
              </div>
              {i < PIPELINE_STAGES.length - 1 && (
                <div className="ls-arrow">
                  <div
                    className="ls-arrow-fill"
                    style={{
                      width:
                        i < stageIdx
                          ? "100%"
                          : i === stageIdx
                          ? "60%"
                          : "0%",
                      background: accent,
                    }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Terminal output */}
        <div className="ls-terminal">
          <div className="ls-term-header">
            <span style={{ color: accent }}>●</span>
            <span>leadscout agent</span>
            <span className="ls-badge">ACTIVE</span>
          </div>
          <div className="ls-term-body">
            {logs.length === 0 && (
              <span
                className="ls-log"
                style={{ color: "rgba(255,255,255,0.18)" }}
              >
                $ initializing agent...
              </span>
            )}
            {logs.map((line, i) => (
              <span
                key={i}
                className="ls-log"
                style={{
                  color: line.startsWith("✓")
                    ? accent
                    : "rgba(255,255,255,0.38)",
                  opacity: 0.35 + (i / (logs.length || 1)) * 0.65,
                }}
              >
                {line}
              </span>
            ))}
          </div>
        </div>

        {/* Record counter */}
        <div className="ls-counter">
          <span className="ls-counter-label">total records extracted</span>
          <span className="ls-counter-value" style={{ color: accent }}>
            {records.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   VIZ 4 — AI CAREER NAVIGATOR: Service orchestration
═══════════════════════════════════════════════════════════════ */
const SERVICES = [
  { label: "Spring Boot", port: ":8080", desc: "Domain API" },
  { label: "FastAPI", port: ":8000", desc: "Inference" },
  { label: "LLM Router", port: "GPT-4", desc: "AI Layer" },
];
const JOB_RECS = [
  "Senior Backend Engineer",
  "Platform Engineering Lead",
  "ML Infrastructure Engineer",
  "Distributed Systems Architect",
];

function AICareerViz({
  active,
  accent,
  accentRgb,
  hovered,
}: {
  active: boolean;
  accent: string;
  accentRgb: string;
  hovered: boolean;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [recommendation, setRecommendation] = useState<string | null>(null);
  const [requestId, setRequestId] = useState("req_x2f8a9");
  const [latency, setLatency] = useState(142);

  useEffect(() => {
    if (!active) return;
    const svcInterval = setInterval(
      () => {
        setActiveIdx((i) => {
          const next = (i + 1) % SERVICES.length;
          if (next === 0) {
            setRequestId("req_" + Math.random().toString(36).slice(2, 8));
            setLatency(Math.floor(Math.random() * 80 + 110));
          }
          return next;
        });
      },
      hovered ? 600 : 900
    );
    const recInterval = setInterval(() => {
      setRecommendation(JOB_RECS[Math.floor(Math.random() * JOB_RECS.length)]);
      setTimeout(() => setRecommendation(null), 2200);
    }, 3400);
    return () => {
      clearInterval(svcInterval);
      clearInterval(recInterval);
    };
  }, [active, hovered]);

  return (
    <div className="ac-wrap">
      <div className="ac-light" aria-hidden />
      <div className="ac-inner">
        {/* Request trace */}
        <div className="ac-trace">
          <span className="ac-mono" style={{ color: accent }}>REQUEST</span>
          <span className="ac-mono" style={{ color: "rgba(255,255,255,0.3)" }}>
            {requestId}
          </span>
          <span className="ac-mono" style={{ marginLeft: "auto", color: "rgba(255,255,255,0.2)" }}>
            {latency}ms
          </span>
        </div>

        {/* Services pipeline */}
        <div className="ac-services">
          {SERVICES.map((svc, i) => {
            const isPast = i < activeIdx;
            const isCurrent = i === activeIdx;
            return (
              <div key={svc.label} className="ac-segment">
                <div
                  className="ac-box"
                  style={{
                    borderColor: isCurrent
                      ? accent
                      : isPast
                      ? `rgba(${accentRgb},0.3)`
                      : "rgba(255,255,255,0.06)",
                    background: isCurrent
                      ? `rgba(${accentRgb},0.1)`
                      : isPast
                      ? `rgba(${accentRgb},0.04)`
                      : "rgba(255,255,255,0.01)",
                    boxShadow: isCurrent
                      ? `0 0 14px rgba(${accentRgb},0.25)`
                      : "none",
                  }}
                >
                  <div className="ac-dot-row">
                    <div
                      className="ac-dot"
                      style={{
                        background:
                          isCurrent || isPast
                            ? "#22c55e"
                            : "rgba(255,255,255,0.15)",
                      }}
                    />
                    <span
                      className="ac-port"
                      style={{
                        color: isCurrent
                          ? accent
                          : "rgba(255,255,255,0.25)",
                      }}
                    >
                      {svc.port}
                    </span>
                  </div>
                  <div
                    className="ac-svc-label"
                    style={{
                      color: isCurrent
                        ? "rgba(255,255,255,0.85)"
                        : "rgba(255,255,255,0.35)",
                    }}
                  >
                    {svc.label}
                  </div>
                  <div className="ac-svc-desc">{svc.desc}</div>
                </div>
                {i < SERVICES.length - 1 && (
                  <div className="ac-connector">
                    <div
                      className="ac-conn-fill"
                      style={{
                        width: isPast ? "100%" : isCurrent ? "50%" : "0%",
                        background: accent,
                      }}
                    />
                    {isCurrent && (
                      <div
                        className="ac-packet"
                        style={{ background: accent }}
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Recommendation card */}
        <div
          className="ac-rec"
          style={{
            borderColor: recommendation
              ? `rgba(${accentRgb},0.4)`
              : "rgba(255,255,255,0.04)",
            background: recommendation
              ? `rgba(${accentRgb},0.07)`
              : "rgba(255,255,255,0.01)",
            boxShadow: recommendation
              ? `0 0 20px rgba(${accentRgb},0.12)`
              : "none",
          }}
        >
          <span className="ac-rec-label">AI MATCH</span>
          <span
            className="ac-rec-value"
            style={{
              color: recommendation
                ? "rgba(255,255,255,0.82)"
                : "rgba(255,255,255,0.18)",
            }}
          >
            {recommendation ?? "Analyzing profile..."}
          </span>
        </div>

        {/* Stats */}
        <div className="ac-stats">
          {[["SERVICES", "3"], ["FALLBACKS", "3"], ["LLM UPTIME", "95%"]].map(
            ([label, val]) => (
              <div key={label} className="ac-stat">
                <div className="ac-stat-label">{label}</div>
                <div className="ac-stat-value" style={{ color: accent }}>
                  {val}
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   CARD
═══════════════════════════════════════════════════════════════ */
function BentoCard({ project, index }: { project: Project; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: false, margin: "-10% 0px" });
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      ref={ref}
      className="rsnd-card"
      id={`bento-card-${project.id}`}
      style={
        {
          "--accent": project.accent,
          "--accent-rgb": project.accentRgb,
        } as React.CSSProperties
      }
      initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{
        duration: 0.6,
        delay: index * 0.07,
        ease: [0.16, 1, 0.3, 1],
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* ── Visualization zone ── */}
      <div className="rsnd-viz">
        {project.id === "devcollab" && (
          <DevCollabViz project={project} active={isInView} />
        )}
        {project.id === "nammarail" && (
          <NammaRailViz
            active={isInView}
            accent={project.accent}
            accentRgb={project.accentRgb}
            hovered={hovered}
          />
        )}
        {project.id === "ai-career-navigator" && (
          <AICareerViz
            active={isInView}
            accent={project.accent}
            accentRgb={project.accentRgb}
            hovered={hovered}
          />
        )}
        {project.id === "leadscout" && (
          <LeadScoutViz
            active={isInView}
            accent={project.accent}
            accentRgb={project.accentRgb}
            hovered={hovered}
          />
        )}
      </div>

      {/* ── Content zone ── */}
      <div className="rsnd-content">
        <div className="rsnd-content-inner">
          <h3 className="rsnd-title">{project.title}</h3>
          <p className="rsnd-desc">{project.description}</p>
        </div>

        <div className="rsnd-footer">
          <ul className="rsnd-tags" aria-label={`${project.title} stack`}>
            {project.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className="rsnd-actions">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rsnd-action"
              aria-label={`${project.title} on GitHub`}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden
              >
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.21.09 1.85 1.24 1.85 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 013.01-.4c1.02.005 2.05.14 3.01.4 2.28-1.55 3.29-1.23 3.29-1.23.66 1.65.25 2.87.12 3.17.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58C20.57 21.8 24 17.3 24 12 24 5.37 18.63 0 12 0z" />
              </svg>
              GitHub
            </a>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rsnd-action rsnd-action--demo"
                aria-label={`${project.title} live demo`}
              >
                <span className="rsnd-demo-dot" />
                Live
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   GRID
═══════════════════════════════════════════════════════════════ */
export default function BentoGrid() {
  return (
    <div className="rsnd-grid" role="list" aria-label="Featured projects">
      {PROJECTS.map((p, i) => (
        <BentoCard key={p.id} project={p} index={i} />
      ))}

      <style>{`
        /* ════════════════════════════════════════
           GRID
        ════════════════════════════════════════ */
        .rsnd-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
        }

        /* ════════════════════════════════════════
           CARD SHELL
        ════════════════════════════════════════ */
        .rsnd-card {
          position: relative;
          background: #070707;
          display: flex;
          flex-direction: column;
          min-height: 520px;
          overflow: hidden;
          transition: background 0.22s ease, border-color 0.22s ease;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 14px;
        }

        .rsnd-card:hover { 
          background: #0b0b0b;
          border-color: rgba(255, 255, 255, 0.12);
        }

        /* Top hairline accent */
        .rsnd-card::before {
          content: "";
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(255, 255, 255, 0.11) 25%,
            rgba(255, 255, 255, 0.11) 75%,
            transparent 100%
          );
          z-index: 10;
          pointer-events: none;
        }

        /* ════════════════════════════════════════
           VIZ ZONE  (all cards share this shell)
        ════════════════════════════════════════ */
        .rsnd-viz {
          position: relative;
          flex: 0 0 64%;
          min-height: 0;
          background: #030303;
          border-bottom: 1px solid rgba(255, 255, 255, 0.045);
          overflow: hidden;
        }

        /* ════════════════════════════════════════
           VIZ 1 — DEVCOLLAB  (Resend terminal)
        ════════════════════════════════════════ */
        .dc-wrap {
          position: absolute;
          inset: 0;
          padding: 22px;
          display: flex;
          flex-direction: column;
        }

        /* Whitish ambient light from above */
        .dc-light {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 55%;
          background: radial-gradient(
            ellipse 90% 100% at 50% 0%,
            rgba(255, 255, 255, 0.048),
            transparent 68%
          );
          pointer-events: none;
          z-index: 0;
        }

        .dc-term {
          position: relative;
          z-index: 1;
          flex: 1;
          background: rgba(0, 0, 0, 0.55);
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 9px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .dc-bar {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          background: rgba(255, 255, 255, 0.018);
          flex-shrink: 0;
        }

        .dc-dots { display: flex; gap: 5px; align-items: center; }
        .dc-dot { display: block; width: 8px; height: 8px; border-radius: 50%; }
        .dc-dot--r { background: #ff5f57; }
        .dc-dot--y { background: #febc2e; }
        .dc-dot--g { background: #28c840; }

        .dc-label {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 9.5px;
          color: rgba(255, 255, 255, 0.22);
          letter-spacing: 0.05em;
        }

        .dc-body {
          flex: 1;
          padding: 14px 18px 16px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .dc-line {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 11px;
          line-height: 1.8;
          white-space: pre;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .dc-line--cmd  { color: rgba(255, 255, 255, 0.80); }
        .dc-line--req  { color: rgba(255, 255, 255, 0.42); }
        .dc-line--res  { color: rgba(255, 255, 255, 0.52); }
        .dc-line--info { color: rgba(255, 255, 255, 0.42); }
        .dc-line--ok   { color: rgba(110, 225, 150, 0.82); }
        .dc-line--dim  { min-height: 1.8em; }

        .dc-cursor {
          display: inline-block;
          width: 7px; height: 12px;
          background: rgba(255, 255, 255, 0.5);
          border-radius: 1px;
          vertical-align: text-bottom;
          margin-top: 3px;
          animation: dc-blink 1.1s step-end infinite;
        }

        @keyframes dc-blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }

        /* ════════════════════════════════════════
           VIZ 2 — NAMMARAIL
        ════════════════════════════════════════ */
        .nm-wrap {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
        }

        .nm-light {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 55%;
          background: radial-gradient(
            ellipse 90% 100% at 50% 0%,
            rgba(6, 182, 212, 0.06),
            transparent 68%
          );
          pointer-events: none;
          z-index: 0;
        }

        .nm-inner {
          position: relative;
          z-index: 1;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 16px 18px;
        }

        .nm-header, .nm-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .nm-label {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 9px;
          letter-spacing: 0.1em;
          color: rgba(255, 255, 255, 0.25);
        }

        .nm-track {
          height: 2px;
          background: rgba(255, 255, 255, 0.06);
          border-radius: 1px;
          overflow: hidden;
        }

        .nm-fill {
          height: 100%;
          border-radius: 1px;
          transition: width 0.25s ease;
        }

        .nm-seats {
          display: grid;
          grid-template-columns: repeat(8, 1fr);
          gap: 3px;
          flex: 1;
        }

        .nm-seat {
          border-radius: 2px;
          border: 1px solid;
          transition: background 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
          aspect-ratio: 1.4 / 1;
        }

        /* ════════════════════════════════════════
           VIZ 3 — LEADSCOUT
        ════════════════════════════════════════ */
        .ls-wrap {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
        }

        .ls-light {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 55%;
          background: radial-gradient(
            ellipse 90% 100% at 50% 0%,
            rgba(16, 185, 129, 0.06),
            transparent 68%
          );
          pointer-events: none;
          z-index: 0;
        }

        .ls-inner {
          position: relative;
          z-index: 1;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 16px 18px;
        }

        .ls-pipeline {
          display: flex;
          align-items: center;
          gap: 0;
        }

        .ls-segment {
          display: flex;
          align-items: center;
          flex: 1;
        }

        .ls-stage {
          flex: 1;
          padding: 5px 0;
          border-radius: 3px;
          border: 1px solid;
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 7.5px;
          letter-spacing: 0.08em;
          text-align: center;
          transition: all 0.3s ease;
        }

        .ls-arrow {
          width: 12px; height: 1px;
          background: rgba(255, 255, 255, 0.06);
          flex-shrink: 0;
          overflow: hidden;
        }

        .ls-arrow-fill {
          height: 100%;
          transition: width 0.3s ease;
        }

        .ls-terminal {
          flex: 1;
          background: rgba(0, 0, 0, 0.55);
          border-radius: 5px;
          border: 1px solid rgba(255, 255, 255, 0.04);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          min-height: 0;
        }

        .ls-term-header {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 5px 10px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.04);
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 8px;
          color: rgba(255, 255, 255, 0.25);
          letter-spacing: 0.06em;
        }

        .ls-badge {
          margin-left: auto;
          font-size: 7px;
          letter-spacing: 0.1em;
          color: #22c55e;
        }

        .ls-term-body {
          flex: 1;
          padding: 8px 10px;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          gap: 3px;
          overflow: hidden;
        }

        .ls-log {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 8.5px;
          line-height: 1.5;
          transition: opacity 0.2s ease;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .ls-counter {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-top: 2px;
        }

        .ls-counter-label {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 9px;
          color: rgba(255, 255, 255, 0.2);
        }

        .ls-counter-value {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 14px;
          font-variant-numeric: tabular-nums;
        }

        /* ════════════════════════════════════════
           VIZ 4 — AI CAREER NAVIGATOR
        ════════════════════════════════════════ */
        .ac-wrap {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
        }

        .ac-light {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 55%;
          background: radial-gradient(
            ellipse 90% 100% at 50% 0%,
            rgba(139, 92, 246, 0.07),
            transparent 68%
          );
          pointer-events: none;
          z-index: 0;
        }

        .ac-inner {
          position: relative;
          z-index: 1;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 16px 18px;
          justify-content: center;
        }

        .ac-mono {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 9px;
          letter-spacing: 0.08em;
        }

        .ac-trace {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .ac-services { display: flex; align-items: center; gap: 0; }

        .ac-segment { display: flex; align-items: center; flex: 1; }

        .ac-box {
          flex: 1;
          padding: 8px 6px;
          border-radius: 5px;
          border: 1px solid;
          transition: all 0.4s ease;
        }

        .ac-dot-row {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-bottom: 4px;
        }

        .ac-dot {
          width: 5px; height: 5px;
          border-radius: 50%;
          transition: background 0.3s ease;
        }

        .ac-port {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 7.5px;
          letter-spacing: 0.08em;
          transition: color 0.3s ease;
        }

        .ac-svc-label {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 9px;
          transition: color 0.3s ease;
          margin-bottom: 2px;
        }

        .ac-svc-desc {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 7.5px;
          color: rgba(255, 255, 255, 0.18);
        }

        .ac-connector {
          width: 18px; height: 1px;
          background: rgba(255, 255, 255, 0.06);
          flex-shrink: 0;
          position: relative;
          overflow: visible;
        }

        .ac-conn-fill {
          height: 100%;
          transition: width 0.4s ease;
        }

        .ac-packet {
          position: absolute;
          top: -2.5px; left: 0;
          width: 5px; height: 5px;
          border-radius: 50%;
          animation: ac-packet 0.6s ease-in-out infinite;
        }

        @keyframes ac-packet {
          0%   { transform: translateX(-5px); opacity: 0; }
          20%  { opacity: 1; }
          80%  { opacity: 1; }
          100% { transform: translateX(18px); opacity: 0; }
        }

        .ac-rec {
          padding: 8px 10px;
          border-radius: 5px;
          border: 1px solid;
          display: flex;
          align-items: center;
          gap: 10px;
          transition: all 0.4s ease;
          min-height: 34px;
        }

        .ac-rec-label {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 7.5px;
          letter-spacing: 0.12em;
          color: rgba(255, 255, 255, 0.2);
          white-space: nowrap;
          flex-shrink: 0;
        }

        .ac-rec-value {
          font-family: var(--font-sans);
          font-size: 10px;
          transition: color 0.35s ease;
        }

        .ac-stats {
          display: flex;
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 5px;
          overflow: hidden;
        }

        .ac-stat { flex: 1; padding: 6px 8px; border-right: 1px solid rgba(255, 255, 255, 0.05); }
        .ac-stat:last-child { border-right: none; }

        .ac-stat-label {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 7px;
          letter-spacing: 0.12em;
          color: rgba(255, 255, 255, 0.2);
          margin-bottom: 3px;
        }

        .ac-stat-value {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 12px;
        }

        /* ════════════════════════════════════════
           CONTENT ZONE (all cards)
        ════════════════════════════════════════ */
        .rsnd-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: clamp(18px, 2.6vw, 26px) clamp(20px, 3vw, 30px);
          gap: 14px;
        }

        .rsnd-content-inner {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .rsnd-title {
          font-family: var(--font-display);
          font-size: clamp(1.05rem, 1.5vw, 1.25rem);
          font-weight: 400;
          line-height: 1.2;
          color: #ffffff;
          letter-spacing: -0.01em;
        }

        .rsnd-desc {
          font-family: var(--font-sans);
          font-size: clamp(0.75rem, 1vw, 0.84rem);
          line-height: 1.72;
          color: rgba(255, 255, 255, 0.35);
          max-width: 420px;
        }

        .rsnd-footer {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }

        .rsnd-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          list-style: none;
        }

        .rsnd-tags li {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 9px;
          letter-spacing: 0.05em;
          color: rgba(255, 255, 255, 0.26);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 3px;
          padding: 2px 7px;
          background: rgba(255, 255, 255, 0.015);
        }

        .rsnd-actions {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-shrink: 0;
        }

        .rsnd-action {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 9.5px;
          letter-spacing: 0.09em;
          text-transform: uppercase;
          text-decoration: none;
          color: rgba(255, 255, 255, 0.24);
          transition: color 0.16s ease;
          white-space: nowrap;
        }

        .rsnd-action:hover { color: rgba(255, 255, 255, 0.68); }

        .rsnd-action--demo { color: rgba(255, 255, 255, 0.36); }

        .rsnd-demo-dot {
          display: inline-block;
          width: 5px; height: 5px;
          border-radius: 50%;
          background: #28c840;
          animation: rsnd-breath 2s ease-in-out infinite;
        }

        @keyframes rsnd-breath {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.45; }
        }

        /* ════════════════════════════════════════
           RESPONSIVE
        ════════════════════════════════════════ */
        @media (max-width: 860px) {
          .rsnd-grid { grid-template-columns: 1fr; }
          .rsnd-card { min-height: 480px; }
        }

        @media (max-width: 540px) {
          .rsnd-card { min-height: 440px; }
          .rsnd-footer { flex-direction: column; align-items: flex-start; }
          .ls-terminal, .ac-stats { display: none; }
        }
      `}</style>
    </div>
  );
}
