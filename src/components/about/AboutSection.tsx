"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

/* ═══════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════ */
const FACTS = [
  { label: "Degree",     value: "B.E. Computer Science Engineering" },
  { label: "CGPA",       value: "8.56 / 10.0" },
  { label: "University", value: "Chennai Institute of Technology" },
  { label: "Batch",      value: "2024 – 2028" },
  { label: "Location",   value: "Chennai, Tamil Nadu" },
  { label: "Status",     value: "Available — SDE & Backend Roles" },
];

const PILLARS = [
  {
    icon: `<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
      stroke="currentColor" stroke-width="1.6"
      stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    title: "Backend-First",
    body: "I think in systems — concurrency, consistency, throughput. Thread-locking, idempotent APIs, and message queues aren't buzzwords; they're tools I've shipped to production.",
  },
  {
    icon: `<circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.6" fill="none"/>
      <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"
      stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/>`,
    title: "Full-Stack Range",
    body: "React and Next.js on the front, Node.js / Spring Boot / FastAPI on the back. I don't stop at APIs — I build the interface that consumes them too.",
  },
  {
    icon: `<path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
      stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    title: "AI in Practice",
    body: "I integrate LLMs into real products — not demos. Career roadmap generation, resume parsing, and interview evaluation, all wired into deployable microservice architectures.",
  },
];

function PillarCard({
  icon, title, body, index,
}: { icon: string; title: string; body: string; index: number }) {
  return (
    <motion.div
      className="ab-pillar"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-6% 0px" }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
    >
      <div className="ab-pillar-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: icon }} />
      </div>
      <h3 className="ab-pillar-title">{title}</h3>
      <p className="ab-pillar-body">{body}</p>
    </motion.div>
  );
}

export default function AboutSection() {
  const bioRef  = useRef<HTMLDivElement>(null);
  const bioView = useInView(bioRef, { once: true, margin: "-6% 0px" });

  return (
    <section id="about" className="ab-sec" aria-labelledby="ab-heading">


      <div className="ab-shell">

        {/* ── Header ── */}
        <motion.div
          className="ab-header"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-8% 0px" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="ab-header-l">
            <span className="ab-eyebrow">ABOUT · IDENTITY</span>
            <h2 id="ab-heading" className="ab-title">The Engineer Behind the Stack</h2>
          </div>
          <p className="ab-header-sub">
            A pre-final year CSE student who builds<br />
            production-grade systems, not just homework projects.
          </p>
        </motion.div>

        {/* ── Two-column body ── */}
        <div className="ab-body">

          {/* LEFT — Bio + Facts + CTAs */}
          <div className="ab-left">
            <motion.div
              ref={bioRef}
              className="ab-bio"
              initial={{ opacity: 0, x: -16 }}
              animate={bioView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            >
              <p>
                I&apos;m <strong>Smith C</strong> — a pre-final year Computer Science Engineering student at{" "}
                <em>Chennai Institute of Technology</em> (CGPA&nbsp;8.56/10), graduating in 2028.
                I started writing code because I wanted to build things that scale under pressure —
                not just things that work on a laptop.
              </p>
              <p>
                My internship at <strong>Znyck Technologies</strong> had me integrating 25+ REST APIs
                across a Spring Boot + Kotlin + PostgreSQL stack and shipping 15+ critical bug fixes
                before production release. At <strong>Zero2Site</strong>, I built a WebSocket chat
                server and an automated PDF generation service from scratch.
              </p>
              <p>
                Outside internships: competitive programming (500+ problems in C++),
                high-concurrency systems, and practical AI integrations. I&apos;m targeting{" "}
                <strong>SDE&nbsp;/&nbsp;Backend Engineer</strong> roles where I can ship systems
                that handle real load.
              </p>
            </motion.div>

            <motion.div
              className="ab-facts"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-4% 0px" }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              {FACTS.map(({ label, value }, i) => (
                <div key={i} className="ab-fact-row">
                  <span className="ab-fact-label">{label}</span>
                  <span className="ab-fact-value">{value}</span>
                </div>
              ))}
            </motion.div>

            <motion.div
              className="ab-cta-row"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-4% 0px" }}
              transition={{ duration: 0.5, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <a href="mailto:mrsmithcit@gmail.com" className="ab-cta ab-cta--primary"
                aria-label="Email Smith">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M22 6l-10 7L2 6" stroke="currentColor" strokeWidth="1.8"
                    strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                mrsmithcit@gmail.com
              </a>
              <a href="https://github.com/SmithC05" target="_blank" rel="noopener noreferrer"
                className="ab-cta ab-cta--ghost" aria-label="Smith's GitHub">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22"
                    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                github.com/SmithC05
              </a>
            </motion.div>
          </div>

          {/* RIGHT — Pillar cards */}
          <div className="ab-right">
            {PILLARS.map((p, i) => (
              <PillarCard key={p.title} {...p} index={i} />
            ))}

            <motion.div
              className="ab-currently"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-4% 0px" }}
              transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="ab-currently-head">
                <span className="ab-dot" aria-hidden="true" />
                <span className="ab-currently-label">Currently</span>
              </div>
              <ul className="ab-currently-list">
                <li>Pre-final year student @ Chennai Institute of Technology</li>
                <li>Building personal projects in distributed systems</li>
                <li>Open to SDE internship &amp; full-time offers</li>
              </ul>
            </motion.div>
          </div>

        </div>
      </div>

      <style>{`
        .ab-sec {
          position: relative;
          background:
            radial-gradient(ellipse 60% 55% at 15% 50%, rgba(255,255,255,0.038) 0%, #000000 62%);
          padding: clamp(5rem, 9vw, 8rem) clamp(1.25rem, 4vw, 4rem);
          overflow: hidden;
        }
        .ab-shell {
          position: relative; z-index: 1;
          width: min(100%, 1100px); margin: 0 auto;
          display: flex; flex-direction: column;
          gap: clamp(1.5rem, 3vw, 2.5rem);
        }
        .ab-header {
          display: flex; align-items: flex-end;
          justify-content: space-between; gap: 2rem;
          padding-bottom: 2rem;
          border-bottom: 1px solid rgba(255,255,255,0.07);
        }
        .ab-header-l { display: flex; flex-direction: column; gap: 10px; }
        .ab-eyebrow {
          font-family: var(--font-mono), monospace;
          font-size: 10px; letter-spacing: .15em; text-transform: uppercase;
          color: rgba(255,255,255,.28);
        }
        .ab-title {
          font-family: var(--font-display);
          font-size: clamp(1.75rem, 3.5vw, 2.5rem);
          font-weight: 400; letter-spacing: -.025em;
          color: #fff; margin: 0; line-height: 1.1;
        }
        .ab-header-sub {
          max-width: 320px; text-align: right;
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: clamp(.8rem, .95vw, .88rem);
          line-height: 1.65; color: rgba(255,255,255,.32); margin: 0;
        }
        .ab-body {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: clamp(2rem, 4vw, 4rem); align-items: start;
        }
        .ab-left { display: flex; flex-direction: column; gap: clamp(1.75rem, 3vw, 2.5rem); }
        .ab-bio  { display: flex; flex-direction: column; gap: 1rem; }
        .ab-bio p {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: clamp(.86rem, 1.05vw, .95rem);
          line-height: 1.78; color: rgba(255,255,255,.5); margin: 0;
        }
        .ab-bio strong { color: rgba(255,255,255,.9); font-weight: 600; }
        .ab-bio em     { color: rgba(255,255,255,.7); font-style: normal; font-weight: 500; }
        .ab-facts {
          display: flex; flex-direction: column;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 12px; overflow: hidden;
        }
        .ab-fact-row {
          display: flex; align-items: center;
          justify-content: space-between;
          padding: 11px 16px; gap: 12px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          transition: background .16s;
        }
        .ab-fact-row:last-child { border-bottom: none; }
        .ab-fact-row:hover { background: rgba(255,255,255,0.03); }
        .ab-fact-label {
          font-family: var(--font-mono), monospace;
          font-size: 10.5px; letter-spacing: .06em; text-transform: uppercase;
          color: rgba(255,255,255,.26); flex-shrink: 0;
        }
        .ab-fact-value {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 13px; color: rgba(255,255,255,.78);
          text-align: right; font-weight: 450;
        }
        .ab-cta-row { display: flex; flex-wrap: wrap; gap: 10px; }
        .ab-cta {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 9px 18px; border-radius: 9px;
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 13px; font-weight: 500; text-decoration: none;
          transition: background .2s, border-color .2s, color .2s, transform .18s;
          white-space: nowrap;
        }
        .ab-cta:hover { transform: translateY(-2px); }
        .ab-cta--primary {
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.15);
          color: rgba(255,255,255,.88);
        }
        .ab-cta--primary:hover {
          background: rgba(255,255,255,0.1);
          border-color: rgba(255,255,255,0.28); color: #fff;
        }
        .ab-cta--ghost {
          background: transparent;
          border: 1px solid rgba(255,255,255,0.08);
          color: rgba(255,255,255,.45);
        }
        .ab-cta--ghost:hover {
          background: rgba(255,255,255,0.05);
          border-color: rgba(255,255,255,0.15);
          color: rgba(255,255,255,.78);
        }
        .ab-right { display: flex; flex-direction: column; gap: 12px; }
        .ab-pillar {
          padding: clamp(1rem, 2vw, 1.4rem);
          border-radius: 12px;
          background: rgba(255,255,255,0.022);
          border: 1px solid rgba(255,255,255,0.07);
          display: flex; flex-direction: column; gap: 8px;
          transition: background .2s, border-color .2s, box-shadow .2s;
          cursor: default;
        }
        .ab-pillar:hover {
          background: rgba(255,255,255,0.038);
          border-color: rgba(255,255,255,0.13);
          box-shadow: 0 0 28px rgba(255,255,255,0.04);
        }
        .ab-pillar-icon {
          width: 34px; height: 34px;
          display: flex; align-items: center; justify-content: center;
          border-radius: 8px;
          background: rgba(255,255,255,0.05);
          color: rgba(255,255,255,0.55);
          transition: color .2s, background .2s;
        }
        .ab-pillar:hover .ab-pillar-icon {
          color: rgba(255,255,255,0.85);
          background: rgba(255,255,255,0.08);
        }
        .ab-pillar-title {
          font-family: var(--font-display);
          font-size: clamp(.9rem, 1.2vw, 1.05rem);
          font-weight: 400; letter-spacing: -.012em;
          color: rgba(255,255,255,.88); margin: 0;
        }
        .ab-pillar-body {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: clamp(.78rem, .92vw, .84rem);
          line-height: 1.65; color: rgba(255,255,255,.38); margin: 0;
        }
        .ab-currently {
          padding: clamp(1rem, 2vw, 1.3rem);
          border-radius: 12px;
          background: rgba(255,255,255,0.018);
          border: 1px solid rgba(255,255,255,0.07);
          display: flex; flex-direction: column; gap: 10px;
        }
        .ab-currently-head { display: flex; align-items: center; gap: 8px; }
        .ab-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: hsl(145,70%,55%);
          box-shadow: 0 0 6px hsl(145,70%,55%), 0 0 14px hsla(145,70%,55%,.35);
          animation: ab-pulse 2.2s ease-in-out infinite; flex-shrink: 0;
        }
        @keyframes ab-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: .6; transform: scale(.85); }
        }
        .ab-currently-label {
          font-family: var(--font-mono), monospace;
          font-size: 10px; letter-spacing: .12em; text-transform: uppercase;
          color: rgba(255,255,255,.32);
        }
        .ab-currently-list {
          list-style: none; padding: 0; margin: 0;
          display: flex; flex-direction: column; gap: 6px;
        }
        .ab-currently-list li {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 13px; color: rgba(255,255,255,.52);
          padding-left: 14px; position: relative; line-height: 1.5;
        }
        .ab-currently-list li::before {
          content: '—'; position: absolute; left: 0;
          color: rgba(255,255,255,.2); font-size: 11px;
        }
        @media (max-width: 820px) {
          .ab-body { grid-template-columns: 1fr; }
        }
        @media (max-width: 580px) {
          .ab-header { flex-direction: column; align-items: flex-start; gap: 1.25rem; }
          .ab-header-sub { text-align: left; max-width: 100%; }
        }
      `}</style>
    </section>
  );
}
