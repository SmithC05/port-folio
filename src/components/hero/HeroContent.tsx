"use client";

import { motion } from "framer-motion";
import AnnouncementBadge from "@/components/hero/AnnouncementBadge";
import SectionNarrator from "@/components/ai/SectionNarrator";

/* ─── Ease ───────────────────────────────────────────────────── */
const EASE = [0.16, 1, 0.3, 1] as [number, number, number, number];

/* ─── Main hero content (left column) ───────────────────────── */
export default function HeroContent() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        justifyContent: "center",
        height: "100%",
        gap: 0,
      }}
    >
      {/* Announcement Badge */}
      <div style={{ marginBottom: "28px" }}>
        <AnnouncementBadge />
      </div>

      {/* Headline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
        style={{ display: "flex", alignItems: "flex-start", gap: 0, marginBottom: "20px" }}
      >
        <h1
          id="hero-headline"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(1.75rem, 4vw, 4.5rem)",
            fontWeight: 400,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            color: "#ffffff",
          }}
        >
          Building Products,
          <br />
          Not Just Projects.
        </h1>
        <SectionNarrator
          text="Smith is a Computer Science student and backend engineer focused on building production-ready software. He specializes in scalable systems, full-stack applications, AI-integrated products, and cloud-native engineering. He's currently interning at Znyck Technologies and actively seeking Software Development Engineer roles."
          label="Hear about Smith"
        />
      </motion.div>

      {/* Subtitle */}
      <motion.p
        id="hero-subtext"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "16px",
          fontWeight: 400,
          lineHeight: 1.6,
          color: "#888888",
          marginBottom: "32px",
          maxWidth: "420px",
        }}
      >
        Computer Science student focused on backend systems, full-stack applications, AI solutions, and scalable engineering.
        <br />
        <br />
        Currently building production-ready software using modern development practices and cloud-native technologies.
      </motion.p>

      {/* CTA Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <PrimaryButton href="#system-blueprint" id="hero-cta-projects">
          View Projects
        </PrimaryButton>
        
        <GhostButton href="#contact" id="hero-cta-contact">
          Get In Touch
        </GhostButton>
      </motion.div>
    </div>
  );
}

/* ─── PrimaryButton ─────────────────────────────────────────── */
function PrimaryButton({
  href,
  id,
  target,
  children,
}: {
  href: string;
  id: string;
  target?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      id={id}
      target={target}
      rel={target === "_blank" ? "noopener noreferrer" : undefined}
      className="btn-shimmer"
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "10px 22px",
        borderRadius: "8px",
        fontFamily: "var(--font-sans)",
        fontSize: "15px",
        fontWeight: 500,
        color: "#ffffff",
        textDecoration: "none",
        background: "#1a1a1a",
        border: "1px solid #444444",
        transition: "background 0.15s ease",
        userSelect: "none",
        whiteSpace: "nowrap",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "#222222";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "#1a1a1a";
      }}
    >
      {children}
    </a>
  );
}

/* ─── GhostButton ───────────────────────────────────────────── */
function GhostButton({
  href,
  id,
  target,
  children,
}: {
  href: string;
  id: string;
  target?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      id={id}
      target={target}
      rel={target === "_blank" ? "noopener noreferrer" : undefined}
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "10px 22px",
        fontFamily: "var(--font-sans)",
        fontSize: "15px",
        fontWeight: 400,
        color: "#888888",
        textDecoration: "none",
        background: "transparent",
        border: "none",
        transition: "color 0.15s ease",
        userSelect: "none",
        whiteSpace: "nowrap",
        cursor: "pointer",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.color = "#ffffff";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.color = "#888888";
      }}
    >
      {children}
    </a>
  );
}
