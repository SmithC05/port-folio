"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { EXPERIENCE, type ExperienceEntry } from "@/data/experience";
import SectionNarrator from "@/components/ai/SectionNarrator";

/* ─── Constants ───────────────────────────────────────────────── */
const SCROLL_SPEED = 0.65;          // px per animation frame (~39px/s at 60fps)
const DOUBLED      = [...EXPERIENCE, ...EXPERIENCE]; // seamless infinite loop

/* ─── Type colours ────────────────────────────────────────────── */
const TYPE_COLOR: Record<ExperienceEntry["type"], string> = {
  school:     "rgba(168,85,247,0.22)",
  college:    "rgba(59,130,246,0.22)",
  course:     "rgba(234,179,8,0.20)",
  internship: "rgba(74,222,128,0.20)",
  freelance:  "rgba(251,146,60,0.20)",
  project:    "rgba(255,255,255,0.08)",
};
const TYPE_LABEL: Record<ExperienceEntry["type"], string> = {
  school:     "School",
  college:    "College",
  course:     "Training",
  internship: "Internship",
  freelance:  "Freelance",
  project:    "Project",
};

/* ─── Chip animation ──────────────────────────────────────────── */
const chipWrap = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.07, delayChildren: 0.2 } },
  exit:   { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
};
const chipItem = {
  hidden: { opacity: 0, y: 12, scale: 0.8 },
  show:   { opacity: 1, y: 0,  scale: 1,
            transition: { type: "spring" as const, stiffness: 340, damping: 22 } },
  exit:   { opacity: 0, y: -6, scale: 0.9,
            transition: { duration: 0.12 } },
};
const featWrap = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.065, delayChildren: 0.1 } },
};
const featItem = {
  hidden: { opacity: 0, x: -10 },
  show:   { opacity: 1, x: 0,
            transition: { type: "spring" as const, stiffness: 300, damping: 26 } },
};

/* ─── Card ────────────────────────────────────────────────────── */
function CareerCard({
  entry,
  isActive,
}: {
  entry: ExperienceEntry;
  isActive: boolean;
}) {
  return (
    <div className={`cc ${isActive ? "cc--active" : ""}`}>
      {/* Watermark version */}
      <span className="cc-watermark" aria-hidden="true">{entry.version}</span>

      {/* Top row */}
      <div className="cc-top">
        <span
          className="cc-badge"
          style={{ background: isActive ? TYPE_COLOR[entry.type] : undefined }}
        >
          {TYPE_LABEL[entry.type]}
        </span>
        {entry.current && (
          <span className="cc-live">
            <span className="cc-live-dot" />
            Live
          </span>
        )}
        <span className="cc-year">{entry.year}</span>
      </div>

      {/* Company + role */}
      <div className="cc-id">
        <h3 className="cc-company">{entry.company}</h3>
        <p  className="cc-role">{entry.role}</p>
      </div>

      {/* Tagline */}
      <p className="cc-tagline">&ldquo;{entry.tagline}&rdquo;</p>

      <div className="cc-rule" />

      {/* Changelog */}
      <div className="cc-block">
        <span className="cc-label">Changelog</span>
        <motion.ul
          className="cc-feats"
          variants={featWrap}
          initial="hidden"
          animate={isActive ? "show" : "hidden"}
        >
          {entry.features.map((f, i) => (
            <motion.li key={i} variants={featItem} className="cc-feat">
              <span className="cc-plus" aria-hidden="true">+</span>{f}
            </motion.li>
          ))}
        </motion.ul>
      </div>

      {/* Skill chips */}
      <div className="cc-block">
        <span className="cc-label">Stack</span>
        <div className="cc-chips-host" style={{ minHeight: 34 }}>
          <AnimatePresence mode="wait">
            {isActive ? (
              <motion.div
                key="lit"
                className="cc-chips"
                variants={chipWrap}
                initial="hidden"
                animate="show"
                exit="exit"
              >
                {entry.terminal.map((s) => (
                  <motion.span key={s} variants={chipItem} className="cc-chip cc-chip--lit">
                    {s}
                  </motion.span>
                ))}
              </motion.div>
            ) : (
              <div key="dim" className="cc-chips">
                {entry.terminal.map((s) => (
                  <span key={s} className="cc-chip cc-chip--dim">{s}</span>
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer */}
      <div className="cc-footer">
        <span className="cc-period">{entry.period}</span>
        {entry.current && <span className="cc-open-badge">Open for roles</span>}
      </div>
    </div>
  );
}

/* ─── Main section ────────────────────────────────────────────── */
export default function ExperienceSection() {
  const [active, setActive]   = useState(0);
  const [paused, setPaused]   = useState(false);

  const scrollRef   = useRef<HTMLDivElement>(null);
  const rafRef      = useRef<number>(0);
  const pausedRef   = useRef(false);      // ref so RAF closure reads current value
  const dragging    = useRef(false);
  const dragOrigin  = useRef({ x: 0, sl: 0 });

  /* keep ref in sync with state */
  useEffect(() => { pausedRef.current = paused; }, [paused]);

  /* ── Detect active card (card closest to center) ── */
  const updateActive = useCallback((el: HTMLDivElement) => {
    const cx = el.scrollLeft + el.clientWidth / 2;
    let best = 0, min = Infinity;
    el.querySelectorAll<HTMLElement>(".cc").forEach((card, i) => {
      const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - cx);
      if (d < min) { min = d; best = i; }
    });
    setActive(best % EXPERIENCE.length);
  }, []);

  /* ── RAF scroll loop ── */
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const tick = () => {
      if (!pausedRef.current && !dragging.current) {
        el.scrollLeft += SCROLL_SPEED;

        /* seamless reset at midpoint */
        const half = el.scrollWidth / 2;
        if (el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      updateActive(el);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [updateActive]);

  /* ── Mouse drag ── */
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    const el = scrollRef.current;
    if (!el) return;
    dragging.current    = true;
    dragOrigin.current  = { x: e.clientX, sl: el.scrollLeft };
    setPaused(true);
  }, []);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragging.current || !scrollRef.current) return;
    const dx = e.clientX - dragOrigin.current.x;
    scrollRef.current.scrollLeft = dragOrigin.current.sl - dx;
  }, []);

  const onMouseUp = useCallback(() => {
    dragging.current = false;
    setPaused(false);
  }, []);

  /* ── Touch drag ── */
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const el = scrollRef.current;
    if (!el) return;
    dragging.current   = true;
    dragOrigin.current = { x: e.touches[0].clientX, sl: el.scrollLeft };
    setPaused(true);
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (!dragging.current || !scrollRef.current) return;
    const dx = e.touches[0].clientX - dragOrigin.current.x;
    scrollRef.current.scrollLeft = dragOrigin.current.sl - dx;
  }, []);

  const onTouchEnd = useCallback(() => {
    dragging.current = false;
    setPaused(false);
  }, []);

  /* ── Hover pause (not drag — just hovering) ── */
  const onHoverEnter = useCallback(() => {
    if (!dragging.current) setPaused(true);
  }, []);
  const onHoverLeave = useCallback(() => {
    dragging.current = false;
    setPaused(false);
  }, []);

  const narrator = `Smith's journey: from school to college, web training at Zero2Site, Android development, backend work at Znyck Technologies, and current role at Orbitz IT Solutions.`;

  return (
    <section id="experience" className="exp" aria-labelledby="exp-heading">
      {/* ── Header ── */}
      <motion.div
        className="exp-head"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-6% 0px" }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="exp-head-l">
          <span className="exp-eyebrow">CAREER · CHANGELOG</span>
          <h2 id="exp-heading" className="exp-title">
            Career Updates
            <SectionNarrator text={narrator} label="Hear career summary" />
          </h2>
          <p className="exp-sub">
            Every experience added a new capability.{" "}
            <em className="exp-hint">
              {paused ? "Drag to explore" : "Hover or drag to interact"}
            </em>
          </p>
        </div>

        {/* Active card name in header */}
        <div className="exp-active-label" aria-live="polite" aria-atomic="true">
          <span className="exp-active-v">{EXPERIENCE[active]?.version}</span>
          <span className="exp-active-name">{EXPERIENCE[active]?.company}</span>
        </div>
      </motion.div>

      {/* ── Edge fade masks ── */}
      <div className="exp-fade-l" aria-hidden="true" />
      <div className="exp-fade-r" aria-hidden="true" />

      {/* ── Scrolling track ── */}
      <div
        ref={scrollRef}
        className="exp-track"
        aria-label="Career timeline — drag to scroll"
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseEnter={onHoverEnter}
        onMouseLeave={onHoverLeave}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {DOUBLED.map((entry, i) => (
          <CareerCard
            key={`${entry.version}-${i}`}
            entry={entry}
            isActive={active === i % EXPERIENCE.length}
          />
        ))}
      </div>

      <style>{`
        /* ── Section ──────────────────────────────────────── */
        .exp {
          position: relative;
          background: radial-gradient(ellipse 60% 50% at 70% 30%, rgba(255,255,255,0.036) 0%, #000000 62%);
          padding: clamp(5rem, 9vw, 8rem) 0 clamp(5rem, 9vw, 8rem);
        }
        /* ambient center glow */
        .exp::after {
          content: "";
          position: absolute;
          left:50%; top:50%;
          transform: translate(-50%,-50%);
          width: min(700px,80vw); height: min(300px,35vw);
          background: radial-gradient(ellipse,rgba(255,255,255,.04) 0%,transparent 70%);
          filter: blur(60px);
          pointer-events: none;
        }

        /* ── Header ──────────────────────────────────────── */
        .exp-head {
          position: relative; z-index: 2;
          display: flex; align-items: flex-end;
          justify-content: space-between; gap: 2rem;
          max-width: 1400px;
          margin: 0 auto clamp(2.5rem,5vw,3.5rem);
          padding: 0 clamp(1.25rem, 4vw, 4rem) 2rem;
          border-bottom: 1px solid rgba(255,255,255,.07);
        }
        .exp-head-l { display:flex; flex-direction:column; gap:10px; }
        .exp-eyebrow {
          font-family: var(--font-mono),monospace;
          font-size:10px; letter-spacing:.15em; text-transform:uppercase;
          color:rgba(255,255,255,.28);
        }
        .exp-title {
          display:flex; align-items:center;
          font-family:var(--font-display);
          font-size:clamp(1.8rem,3.5vw,2.6rem);
          font-weight:400; letter-spacing:-.025em;
          color:#fff; margin:0; line-height:1.1;
        }
        .exp-sub {
          font-family:var(--font-sans),system-ui,sans-serif;
          font-size:clamp(.8rem,.95vw,.88rem);
          color:rgba(255,255,255,.28); margin:0;
        }
        .exp-hint { font-style:italic; color:rgba(255,255,255,.16); }

        /* active card name in header */
        .exp-active-label {
          display:flex; flex-direction:column; align-items:flex-end; gap:5px;
        }
        .exp-active-v {
          font-family:var(--font-mono),monospace;
          font-size:10px; letter-spacing:.12em;
          color:rgba(255,255,255,.25);
          background:rgba(255,255,255,.05);
          border:1px solid rgba(255,255,255,.1);
          padding:2px 9px; border-radius:20px;
        }
        .exp-active-name {
          font-family:var(--font-display);
          font-size:clamp(1rem,1.6vw,1.25rem);
          font-weight:400; letter-spacing:-.02em;
          color:rgba(255,255,255,.6);
          transition: color .4s;
        }

        /* ── Edge fade masks ─────────────────────────────── */
        .exp-fade-l,
        .exp-fade-r {
          position:absolute; top:0; bottom:0; width:clamp(60px,8vw,120px);
          z-index:2; pointer-events:none;
        }
        .exp-fade-l {
          left:0;
          background:linear-gradient(to right,#000 0%,transparent 100%);
        }
        .exp-fade-r {
          right:0;
          background:linear-gradient(to left,#000 0%,transparent 100%);
        }

        /* ── Scrolling track ─────────────────────────────── */
        .exp-track {
          position:relative; z-index:1;
          display:flex; align-items:center;
          gap:clamp(14px,2vw,22px);
          overflow-x:scroll; overflow-y:visible;
          scrollbar-width:none;
          padding: 20px clamp(1.25rem, 4vw, 4rem) 36px;
          cursor:grab;
          /* no snap — continuous flow */
          user-select:none;
          -webkit-overflow-scrolling:touch;
        }
        .exp-track:active { cursor:grabbing; }
        .exp-track::-webkit-scrollbar { display:none; }

        /* ── Card shell ──────────────────────────────────── */
        .cc {
          flex-shrink:0;
          position:relative;
          width:clamp(300px,36vw,420px);
          min-height:430px;
          display:flex; flex-direction:column; gap:16px;
          padding:28px 26px 22px;
          background:rgba(255,255,255,.022);
          border:1px solid rgba(255,255,255,.07);
          border-radius:20px;
          overflow:hidden;
          pointer-events:none; /* drag handled on track */
          /* dimmed default */
          opacity:.28;
          filter:blur(1.2px);
          transform:scale(.955) translateY(6px);
          transition:
            opacity .5s cubic-bezier(.16,1,.3,1),
            filter  .5s cubic-bezier(.16,1,.3,1),
            transform .5s cubic-bezier(.16,1,.3,1),
            border-color .45s,
            box-shadow .45s,
            background .45s;
        }
        /* active spotlight */
        .cc--active {
          opacity:1; filter:none;
          transform:scale(1) translateY(0);
          background:rgba(255,255,255,.042);
          border-color:rgba(255,255,255,.16);
          box-shadow:
            0 0 0 1px rgba(255,255,255,.07),
            0 0 60px rgba(255,255,255,.07),
            0 24px 70px rgba(0,0,0,.65),
            inset 0 1px 0 rgba(255,255,255,.1);
        }
        /* top accent on active */
        .cc--active::after {
          content:"";
          position:absolute; top:0; left:8%; right:8%; height:1px;
          background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);
        }

        /* ── Watermark ───────────────────────────────────── */
        .cc-watermark {
          position:absolute; right:-10px; bottom:-6px;
          font-family:var(--font-display);
          font-size:clamp(5rem,10vw,8rem);
          font-weight:400; letter-spacing:-.04em;
          color:rgba(255,255,255,.026);
          pointer-events:none; line-height:1; user-select:none;
          transition:color .5s;
        }
        .cc--active .cc-watermark { color:rgba(255,255,255,.05); }

        /* ── Top row ─────────────────────────────────────── */
        .cc-top { display:flex; align-items:center; gap:10px; position:relative; z-index:1; }
        .cc-badge {
          font-family:var(--font-mono),monospace;
          font-size:9.5px; letter-spacing:.1em; text-transform:uppercase;
          padding:3px 10px; border-radius:20px;
          color:rgba(255,255,255,.6);
          border:1px solid rgba(255,255,255,.1);
          background:rgba(255,255,255,.04);
          transition:background .4s, color .4s;
        }
        .cc--active .cc-badge { color:rgba(255,255,255,.88); }

        .cc-live {
          display:flex; align-items:center; gap:5px;
          font-family:var(--font-mono),monospace;
          font-size:9px; letter-spacing:.1em; text-transform:uppercase;
          color:rgba(74,222,128,.8);
        }
        .cc-live-dot {
          width:6px; height:6px; border-radius:50%;
          background:#4ade80;
          box-shadow:0 0 6px rgba(74,222,128,.7);
          animation:live-blink 2s ease-in-out infinite;
        }
        @keyframes live-blink { 0%,100%{opacity:1} 50%{opacity:.35} }

        .cc-year {
          margin-left:auto;
          font-family:var(--font-mono),monospace;
          font-size:10.5px; letter-spacing:.08em;
          color:rgba(255,255,255,.2);
          transition:color .4s;
        }
        .cc--active .cc-year { color:rgba(255,255,255,.45); }

        /* ── Identity ────────────────────────────────────── */
        .cc-id { display:flex; flex-direction:column; gap:5px; position:relative; z-index:1; }
        .cc-company {
          font-family:var(--font-display);
          font-size:clamp(1.1rem,2vw,1.5rem);
          font-weight:400; letter-spacing:-.022em;
          color:#fff; margin:0; line-height:1.15;
        }
        .cc-role {
          font-family:var(--font-sans),system-ui,sans-serif;
          font-size:12.5px; color:rgba(255,255,255,.38); margin:0;
        }

        /* ── Tagline ─────────────────────────────────────── */
        .cc-tagline {
          font-family:var(--font-display);
          font-size:clamp(.82rem,1vw,.92rem);
          font-style:italic; line-height:1.55;
          color:rgba(255,255,255,.35); margin:0;
          position:relative; z-index:1;
          transition:color .4s;
        }
        .cc--active .cc-tagline { color:rgba(255,255,255,.56); }
        .cc-rule { height:1px; background:rgba(255,255,255,.07); position:relative; z-index:1; }

        /* ── Blocks ──────────────────────────────────────── */
        .cc-block { display:flex; flex-direction:column; position:relative; z-index:1; }
        .cc-label {
          font-family:var(--font-mono),monospace;
          font-size:9px; letter-spacing:.15em; text-transform:uppercase;
          color:rgba(255,255,255,.2); margin:0 0 10px;
        }

        /* ── Features ────────────────────────────────────── */
        .cc-feats { list-style:none; padding:0; margin:0; display:flex; flex-direction:column; gap:8px; }
        .cc-feat {
          display:flex; align-items:flex-start; gap:9px;
          font-family:var(--font-sans),system-ui,sans-serif;
          font-size:13px; color:rgba(255,255,255,.52); line-height:1.4;
        }
        .cc--active .cc-feat { color:rgba(255,255,255,.76); }
        .cc-plus {
          font-family:var(--font-mono),monospace;
          font-size:14px; line-height:1.35;
          color:rgba(255,255,255,.18); flex-shrink:0; transition:color .35s;
        }
        .cc--active .cc-plus { color:rgba(74,222,128,.7); }

        /* ── Chips ───────────────────────────────────────── */
        .cc-chips { display:flex; flex-wrap:wrap; gap:7px; }
        .cc-chip {
          font-family:var(--font-mono),monospace;
          font-size:10.5px; letter-spacing:.05em;
          padding:4px 12px; border-radius:20px; display:inline-block;
        }
        .cc-chip--lit {
          background:rgba(255,255,255,.09);
          border:1px solid rgba(255,255,255,.18);
          color:rgba(255,255,255,.88);
          box-shadow:0 0 10px rgba(255,255,255,.04);
        }
        .cc-chip--dim {
          background:rgba(255,255,255,.03);
          border:1px solid rgba(255,255,255,.07);
          color:rgba(255,255,255,.26);
        }

        /* ── Footer ──────────────────────────────────────── */
        .cc-footer {
          display:flex; align-items:center; justify-content:space-between;
          margin-top:auto; position:relative; z-index:1;
        }
        .cc-period {
          font-family:var(--font-mono),monospace;
          font-size:11px; color:rgba(255,255,255,.24); transition:color .4s;
        }
        .cc--active .cc-period { color:rgba(255,255,255,.45); }
        .cc-open-badge {
          font-family:var(--font-mono),monospace;
          font-size:9.5px; letter-spacing:.07em;
          color:rgba(74,222,128,.65);
          border:1px solid rgba(74,222,128,.22);
          padding:2px 9px; border-radius:20px;
        }

        /* ── Responsive ──────────────────────────────────── */
        @media (max-width:768px) {
          .exp-head { flex-direction:column; align-items:flex-start; gap:1.5rem; }
          .cc { width:clamp(280px,80vw,360px); min-height:380px; }
        }
      `}</style>
    </section>
  );
}
