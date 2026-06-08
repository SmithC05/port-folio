"use client";

import { motion } from "framer-motion";
import BentoGrid from "@/components/projects/BentoGrid";
import SystemIndex from "@/components/projects/SystemIndex";

export default function SystemBlueprint() {
  return (
    <section
      id="system-blueprint"
      className="system-blueprint"
      aria-labelledby="system-blueprint-title"
    >
      {/* Faint blueprint masking grid overlay */}


      <div className="blueprint-shell">
        {/* Section header */}
        <motion.div
          className="blueprint-header"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="blueprint-header-left">
            <span className="blueprint-eyebrow">SYSTEMS · 2024–2026</span>
            <h2 id="system-blueprint-title" className="blueprint-title">
              Featured Work
            </h2>
          </div>
          <p className="blueprint-subtitle">
            A structured index of engineered platforms, intelligent pipelines,
            and infrastructure experiments.
          </p>
        </motion.div>

        {/* Bento Grid */}
        <BentoGrid />

        {/* System Index */}
        <SystemIndex />
      </div>

      <style>{`
        .system-blueprint {
          position: relative;
          background:
            radial-gradient(ellipse 70% 60% at 80% 55%, rgba(255,255,255,0.038) 0%, #000000 60%);
          padding: clamp(5rem, 9vw, 8rem) clamp(1.25rem, 4vw, 4rem);
          overflow: hidden;
        }

        /* Ambient depth glow */
        .system-blueprint::after {
          content: "";
          position: absolute;
          left: 50%;
          top: 30%;
          transform: translate(-50%, -50%);
          width: min(800px, 80vw);
          height: min(400px, 50vw);
          background: radial-gradient(ellipse at center, rgba(255,255,255,0.038), transparent 68%);
          filter: blur(80px);
          pointer-events: none;
          z-index: 0;
        }

        .blueprint-shell {
          position: relative;
          z-index: 1;
          width: min(100%, 1400px);
          margin: 0 auto;
          display: grid;
          gap: clamp(1.5rem, 3vw, 2.5rem);
        }

        /* ── Header ── */
        .blueprint-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 2rem;
          padding-bottom: 2rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .blueprint-header-left {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .blueprint-eyebrow {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 10px;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.35);
        }

        .blueprint-title {
          font-family: var(--font-display);
          font-size: clamp(1.75rem, 3.5vw, 2.5rem);
          font-weight: 400;
          line-height: 1.1;
          letter-spacing: -0.02em;
          color: #ffffff;
        }

        .blueprint-subtitle {
          max-width: 420px;
          font-family: var(--font-sans);
          font-size: clamp(0.85rem, 1vw, 0.95rem);
          line-height: 1.6;
          color: rgba(255, 255, 255, 0.4);
          text-align: right;
        }

        @media (max-width: 768px) {
          .blueprint-header {
            flex-direction: column;
            align-items: flex-start;
            padding-bottom: 1.5rem;
            gap: 1.25rem;
          }
          .blueprint-subtitle {
            text-align: left;
          }
        }

        @media (max-width: 640px) {
          .system-blueprint {
            padding-inline: clamp(1rem, 5vw, 1.5rem);
          }
        }
      `}</style>
    </section>
  );
}
