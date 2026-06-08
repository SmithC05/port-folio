"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

/* ═══════════════════════════════════════════════════
   TYPES
═══════════════════════════════════════════════════ */
type Tier = "gold" | "silver" | "platinum";

type Achievement = {
  id: string;
  rank: string;
  event: string;
  organizer: string;
  scope: string;
  description: string;
  tags: string[];
  tier: Tier;
  year: string;
  links?: { label: string; url: string }[];
};

type Stat = {
  value: number;
  prefix?: string;
  suffix: string;
  label: string;
  sublabel: string;
};

/* ═══════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════ */
const STATS: Stat[] = [
  {
    value: 500,
    suffix: "+",
    label: "DSA Problems",
    sublabel: "Solved in C++ on LeetCode",
  },
  {
    value: 10000,
    suffix: "+",
    label: "Competing Teams",
    sublabel: "Code Slayer Hackathon",
  },
  {
    value: 1,
    suffix: "st Place",
    label: "National Winner",
    sublabel: "DevFusion 2.0 @ IIT Bombay",
  },
  {
    value: 4,
    suffix: "×",
    label: "Hackathon Honours",
    sublabel: "Winner, Finalist & Top Ranker",
  },
];

const ACHIEVEMENTS: Achievement[] = [
  {
    id: "devfusion",
    rank: "Winner",
    event: "DevFusion 2.0",
    organizer: "IIT Bombay",
    scope: "National",
    description:
      "Secured 1st place at DevFusion 2.0, a premier national hackathon hosted by IIT Bombay. Developed an innovative, production-grade solution under intense time constraints.",
    tags: ["Innovation", "Full Stack", "Problem Solving"],
    tier: "gold",
    year: "2024",
  },
  {
    id: "codeslayer",
    rank: "Top 50",
    event: "Code Slayer Hackathon",
    organizer: "NIT Delhi",
    scope: "National",
    description:
      "Ranked in the Top 50 out of 10,000+ competing teams at a nationally recognized hackathon hosted at NIT Delhi — competing against the country's best engineering talent.",
    tags: ["National Level", "10,000+ Teams", "Competitive Programming"],
    tier: "gold",
    year: "2024",
  },
  {
    id: "hackcbs",
    rank: "Finalist",
    event: "HackCBS 8.0",
    organizer: "Shaheed Sukhdev College of Business Studies",
    scope: "National",
    description:
      "Selected as a top-tier finalist at HackCBS 8.0, one of India's largest student-run hackathons — recognized for innovative problem-solving and technical execution.",
    tags: ["Full Stack", "AI / ML", "Innovation"],
    tier: "silver",
    year: "2024",
  },
  {
    id: "cp-profiles",
    rank: "500+",
    event: "Competitive Programming",
    organizer: "LeetCode & CodeChef",
    scope: "Self-Driven",
    description:
      "Conquered 500+ Data Structures and Algorithms problems in C++ — building deep expertise in arrays, trees, graphs, dynamic programming, and system design patterns.",
    tags: ["C++", "DSA", "Dynamic Programming", "Graphs"],
    tier: "platinum",
    year: "Ongoing",
    links: [
      { label: "LeetCode Profile", url: "https://leetcode.com/smithc05/" },
      { label: "CodeChef Profile", url: "https://www.codechef.com/users/smithc0" }
    ],
  },
];

const TIER_CONFIG: Record<Tier, { color: string; glow: string; badge: string; label: string }> = {
  gold: {
    color: "hsl(45,90%,55%)",
    glow: "rgba(218,165,32,0.18)",
    badge: "hsl(45,85%,62%)",
    label: "Gold",
  },
  silver: {
    color: "hsl(220,18%,72%)",
    glow: "rgba(180,185,200,0.12)",
    badge: "hsl(220,15%,75%)",
    label: "Silver",
  },
  platinum: {
    color: "hsl(195,80%,68%)",
    glow: "rgba(56,189,248,0.14)",
    badge: "hsl(195,75%,70%)",
    label: "Platinum",
  },
};

/* ═══════════════════════════════════════════════════
   ANIMATED COUNTER
═══════════════════════════════════════════════════ */
function AnimatedCounter({
  value,
  prefix = "",
  suffix = "",
  duration = 1.9,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-5% 0px" });

  useEffect(() => {
    if (!inView) return;

    const startTime = performance.now();
    const endTime = startTime + duration * 1000;

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / (endTime - startTime), 1);
      // Ease-out quart
      const eased = 1 - Math.pow(1 - progress, 4);
      setCount(Math.round(eased * value));
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }, [inView, value, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ═══════════════════════════════════════════════════
   TROPHY ICON
═══════════════════════════════════════════════════ */
function TrophyIcon({ tier }: { tier: Tier }) {
  const { color } = TIER_CONFIG[tier];
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path
        d="M8 21h8M12 17v4M7 3H5C4 3 3 4 3 5c0 3 2 5 4 6M17 3h2c1 0 2 1 2 2 0 3-2 5-4 6"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 17c-3.866 0-7-3.134-7-7V3h14v7c0 3.866-3.134 7-7 7z"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════
   ACHIEVEMENT CARD
═══════════════════════════════════════════════════ */
function AchievementCard({
  item,
  index,
}: {
  item: Achievement;
  index: number;
}) {
  const { color, glow, badge } = TIER_CONFIG[item.tier];

  return (
    <motion.article
      className="ac-card"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-6% 0px" }}
      transition={{
        duration: 0.55,
        delay: index * 0.09,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{ y: -3, transition: { duration: 0.22 } }}
      style={
        {
          "--ac-color": color,
          "--ac-glow": glow,
          "--ac-badge": badge,
        } as React.CSSProperties
      }
      aria-label={`${item.rank} — ${item.event}`}
    >
      {/* Top accent line */}
      <div className="ac-accent" aria-hidden="true" />

      {/* Header row */}
      <div className="ac-head">
        <div className="ac-rank-wrap">
          <TrophyIcon tier={item.tier} />
          <span className="ac-rank">{item.rank}</span>
        </div>
        <div className="ac-meta-right">
          <span className="ac-scope">{item.scope}</span>
          <span className="ac-year">{item.year}</span>
        </div>
      </div>

      {/* Event name */}
      <h3 className="ac-event">{item.event}</h3>
      <span className="ac-organizer">{item.organizer}</span>

      {/* Description */}
      <p className="ac-desc">{item.description}</p>

      {/* Tags & Links */}
      <div className="ac-bottom-row">
        <div className="ac-tags" aria-label="Tags">
          {item.tags.map((tag) => (
            <span key={tag} className="ac-tag">
              {tag}
            </span>
          ))}
        </div>
        
        {item.links && item.links.length > 0 && (
          <div className="ac-links" aria-label="Profile Links">
            {item.links.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ac-link-btn"
              >
                {link.label}
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17l9.2-9.2M17 17V7H7" />
                </svg>
              </a>
            ))}
          </div>
        )}
      </div>
    </motion.article>
  );
}

/* ═══════════════════════════════════════════════════
   MAIN SECTION
═══════════════════════════════════════════════════ */
export default function AchievementsSection() {
  return (
    <section id="achievements" className="ach-sec" aria-labelledby="ach-heading">


      <div className="ach-shell">

        {/* ── Header ── */}
        <motion.div
          className="ach-header"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-8% 0px" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="ach-header-l">
            <span className="ach-eyebrow">ACHIEVEMENTS · RECORD</span>
            <h2 id="ach-heading" className="ach-title">Milestones</h2>
          </div>
          <p className="ach-sub">
            Competing nationally and sharpening skills daily —<br />
            every number here was earned, not given.
          </p>
        </motion.div>

        {/* ── Stats Row ── */}
        <motion.div
          className="ach-stats"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-5% 0px" }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          {STATS.map((stat, i) => (
            <div key={i} className="ach-stat">
              <div className="ach-stat-num">
                <AnimatedCounter
                  value={stat.value}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  duration={1.6 + i * 0.15}
                />
              </div>
              <div className="ach-stat-label">{stat.label}</div>
              <div className="ach-stat-sub">{stat.sublabel}</div>
            </div>
          ))}
        </motion.div>

        {/* ── Divider ── */}
        <div className="ach-divider" aria-hidden="true" />

        {/* ── Achievement Cards ── */}
        <div className="ach-cards" role="list">
          {ACHIEVEMENTS.map((item, i) => (
            <AchievementCard key={item.id} item={item} index={i} />
          ))}
        </div>

      </div>

      {/* ══════════════════ STYLES ══════════════════ */}
      <style>{`
        /* ── Section ──────────────────────────────── */
        .ach-sec {
          position: relative;
          background:
            radial-gradient(ellipse 55% 60% at 85% 45%, rgba(255,255,255,0.036) 0%, #000000 60%);
          padding: clamp(5rem, 9vw, 8rem) clamp(1.25rem, 4vw, 4rem);
          overflow: hidden;
        }
        .ach-shell {
          position: relative; z-index: 1;
          width: min(100%, 1100px);
          margin: 0 auto;
          display: flex; flex-direction: column;
          gap: clamp(1.5rem, 3vw, 2.5rem);
        }

        /* ── Header ───────────────────────────────── */
        .ach-header {
          display: flex; align-items: flex-end;
          justify-content: space-between; gap: 2rem;
          padding-bottom: 2rem;
          border-bottom: 1px solid rgba(255,255,255,0.07);
        }
        .ach-header-l { display: flex; flex-direction: column; gap: 10px; }
        .ach-eyebrow {
          font-family: var(--font-mono), monospace;
          font-size: 10px; letter-spacing: .15em; text-transform: uppercase;
          color: rgba(255,255,255,.28);
        }
        .ach-title {
          font-family: var(--font-display);
          font-size: clamp(1.75rem, 3.5vw, 2.5rem);
          font-weight: 400; letter-spacing: -.025em;
          color: #fff; margin: 0; line-height: 1.1;
        }
        .ach-sub {
          max-width: 360px; text-align: right;
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: clamp(.8rem, .95vw, .88rem);
          line-height: 1.65; color: rgba(255,255,255,.32); margin: 0;
        }

        /* ── Stats row ────────────────────────────── */
        .ach-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1px;
          background: rgba(255,255,255,0.06);
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.07);
        }
        .ach-stat {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; gap: 4px;
          padding: clamp(1.5rem, 3vw, 2.25rem) clamp(1rem, 2vw, 1.5rem);
          background: rgba(255,255,255,0.018);
          text-align: center;
          transition: background .2s;
        }
        .ach-stat:hover { background: rgba(255,255,255,0.035); }
        .ach-stat-num {
          font-family: var(--font-display);
          font-size: clamp(2.2rem, 4.5vw, 3.4rem);
          font-weight: 300; letter-spacing: -.03em;
          color: #fff; line-height: 1;
          /* subtle gradient shimmer on the number */
          background: linear-gradient(135deg, #fff 40%, rgba(255,255,255,0.55) 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .ach-stat-label {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: clamp(.78rem, 1vw, .88rem); font-weight: 500;
          color: rgba(255,255,255,.72); margin-top: 2px;
        }
        .ach-stat-sub {
          font-family: var(--font-mono), monospace;
          font-size: 10px; letter-spacing: .05em;
          color: rgba(255,255,255,.25);
        }

        /* ── Divider ──────────────────────────────── */
        .ach-divider {
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(255,255,255,0.08) 30%,
            rgba(255,255,255,0.08) 70%,
            transparent 100%
          );
        }

        /* ── Cards grid ───────────────────────────── */
        .ach-cards {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: clamp(14px, 2vw, 20px);
        }

        /* ── Individual Card ──────────────────────── */
        .ac-card {
          position: relative;
          display: flex; flex-direction: column; gap: 12px;
          padding: clamp(1.25rem, 2.5vw, 1.75rem);
          border-radius: 14px;
          background: rgba(255,255,255,0.022);
          border: 1px solid rgba(255,255,255,0.08);
          overflow: hidden;
          cursor: default;
          transition:
            background .22s,
            border-color .22s,
            box-shadow .22s;
        }
        .ac-card:hover {
          background: rgba(255,255,255,0.035);
          border-color: var(--ac-color, rgba(255,255,255,0.15));
          box-shadow:
            0 0 32px var(--ac-glow, rgba(255,255,255,0.06)),
            0 0 0 1px color-mix(in srgb, var(--ac-color) 18%, transparent);
        }

        /* Top accent bar */
        .ac-accent {
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: var(--ac-color, rgba(255,255,255,0.3));
          opacity: 0.7;
          transition: opacity .22s;
        }
        .ac-card:hover .ac-accent { opacity: 1; }

        /* Head row */
        .ac-head {
          display: flex; align-items: center;
          justify-content: space-between; gap: 8px;
          flex-wrap: wrap;
        }
        .ac-rank-wrap {
          display: flex; align-items: center; gap: 8px;
        }
        .ac-rank {
          font-family: var(--font-display);
          font-size: clamp(1.4rem, 2.5vw, 1.9rem);
          font-weight: 300; letter-spacing: -.02em;
          color: var(--ac-color);
          line-height: 1;
        }
        .ac-meta-right {
          display: flex; flex-direction: column; align-items: flex-end; gap: 2px;
        }
        .ac-scope {
          font-family: var(--font-mono), monospace;
          font-size: 10px; letter-spacing: .1em; text-transform: uppercase;
          color: rgba(255,255,255,.32);
        }
        .ac-year {
          font-family: var(--font-mono), monospace;
          font-size: 10px; color: rgba(255,255,255,.2);
        }

        /* Event & organizer */
        .ac-event {
          font-family: var(--font-display);
          font-size: clamp(.95rem, 1.5vw, 1.15rem);
          font-weight: 400; letter-spacing: -.01em;
          color: rgba(255,255,255,.9); margin: 0;
        }
        .ac-organizer {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 11.5px; color: rgba(255,255,255,.28);
          display: block; margin-top: -6px;
        }

        /* Description */
        .ac-desc {
          font-family: var(--font-sans);
          font-size: 0.95rem;
          line-height: 1.6;
          color: rgba(255,255,255,0.6);
          margin-bottom: 1.5rem;
        }

        /* Bottom Row (Tags & Links) */
        .ac-bottom-row {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          margin-top: auto;
        }

        /* Tags */
        .ac-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .ac-tag {
          font-family: var(--font-mono), monospace;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding: 4px 10px;
          border-radius: 4px;
          background: rgba(255,255,255,0.04);
          color: rgba(255,255,255,0.5);
          border: 1px solid rgba(255,255,255,0.08);
          transition: border-color 0.2s ease, color 0.2s ease;
        }
        .ac-card:hover .ac-tag {
          border-color: rgba(255,255,255,0.15);
          color: rgba(255,255,255,0.7);
        }

        /* Links */
        .ac-links {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }
        .ac-link-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: var(--font-sans);
          font-size: 0.85rem;
          font-weight: 500;
          color: var(--ac-color);
          text-decoration: none;
          padding: 6px 14px;
          border-radius: 6px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          transition: all 0.2s ease;
        }
        .ac-link-btn:hover {
          background: var(--ac-glow);
          border-color: var(--ac-color);
          color: #ffffff;
        }

        /* ── Responsive ───────────────────────────── */
        @media (max-width: 820px) {
          .ach-stats { grid-template-columns: repeat(2, 1fr); }
          .ach-cards  { grid-template-columns: 1fr; }
        }
        @media (max-width: 580px) {
          .ach-header { flex-direction: column; align-items: flex-start; gap: 1.25rem; }
          .ach-sub { text-align: left; max-width: 100%; }
          .ach-stats { grid-template-columns: repeat(2, 1fr); }
          .ac-rank { font-size: 1.3rem; }
        }
        @media (max-width: 380px) {
          .ach-stats { grid-template-columns: 1fr 1fr; }
          .ach-stat-num { font-size: 1.8rem; }
        }
      `}</style>
    </section>
  );
}
