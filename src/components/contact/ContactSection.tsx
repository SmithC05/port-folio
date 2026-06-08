"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useState } from "react";

/* ═══════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════ */
const SOCIAL_LINKS = [
  {
    id: "github",
    label: "GitHub",
    handle: "/Smithc05",
    href: "https://github.com/SmithC05",
    desc: "Repositories & open source",
    icon: `<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "Smith C",
    href: "https://www.linkedin.com/in/mrsmithc",
    desc: "Professional network",
    icon: `<path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><rect x="2" y="9" width="4" height="12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="4" cy="4" r="2" stroke="currentColor" stroke-width="1.8" fill="none"/>`,
  },
  {
    id: "location",
    label: "Based in",
    handle: "Chennai, India",
    href: null,
    desc: "Open to remote & relocation",
    icon: `<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="12" cy="10" r="3" stroke="currentColor" stroke-width="1.8" fill="none"/>`,
  },
];

/* ═══════════════════════════════════════════════════
   SOCIAL CARD
═══════════════════════════════════════════════════ */
function SocialCard({
  link,
  index,
}: {
  link: typeof SOCIAL_LINKS[number];
  index: number;
}) {
  const isLink = !!link.href;

  const inner = (
    <>
      <div className="sc-top">
        <div className="sc-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: link.icon }} />
        </div>
        {isLink && (
          <svg className="sc-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M7 17L17 7M7 7h10v10" stroke="currentColor" strokeWidth="1.8"
              strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </div>
      <div className="sc-info">
        <span className="sc-label">{link.label}</span>
        <span className="sc-handle">{link.handle}</span>
        <span className="sc-desc">{link.desc}</span>
      </div>
    </>
  );

  return (
    <motion.div
      className={`sc-card${isLink ? " sc-card--link" : ""}`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-5% 0px" }}
      transition={{ duration: 0.45, delay: 0.12 + index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      whileHover={isLink ? { y: -3, transition: { duration: 0.2 } } : {}}
    >
      {isLink ? (
        <a href={link.href!} target={link.id !== "location" ? "_blank" : undefined}
          rel="noopener noreferrer" className="sc-inner"
          aria-label={`${link.label}: ${link.handle}`}>
          {inner}
        </a>
      ) : (
        <div className="sc-inner">{inner}</div>
      )}
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════
   EMAIL BLOCK
═══════════════════════════════════════════════════ */
function EmailBlock() {
  const [copied, setCopied] = useState(false);
  const email = "mrsmithcit@gmail.com";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* unavailable */ }
  };

  return (
    <motion.div
      className="ct-email-wrap"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-5% 0px" }}
      transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.a
        href={`mailto:${email}`}
        className="ct-email-cta"
        aria-label={`Send email to ${email}`}
        whileHover={{ scale: 1.012 }}
        whileTap={{ scale: 0.985 }}
      >
        <span className="ct-email-addr">{email}</span>
        <span className="ct-email-arrow" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor"
              strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </span>
      </motion.a>
      <button className="ct-copy-btn" onClick={handleCopy}
        aria-label={copied ? "Email copied!" : "Copy email address"}>
        {copied ? (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <path d="M20 6L9 17l-5-5" stroke="hsl(145,70%,60%)"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        ) : (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <rect x="9" y="9" width="13" height="13" rx="2"
              stroke="currentColor" strokeWidth="1.8" fill="none"/>
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"
              stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
        )}
        <span>{copied ? "Copied!" : "Copy"}</span>
      </button>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════
   MAIN SECTION
═══════════════════════════════════════════════════ */
export default function ContactSection() {
  return (
    <section id="contact" className="ct-sec" aria-labelledby="ct-heading">


      {/* ── Full-width two-column shell ── */}
      <div className="ct-outer">

        {/* LEFT — Content */}
        <div className="ct-content">

          {/* Header */}
          <motion.div
            className="ct-header"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-8% 0px" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="ct-eyebrow">CONTACT · LET&apos;S TALK</span>
            <h2 id="ct-heading" className="ct-title">Let&apos;s Build<br />Something.</h2>
          </motion.div>

          {/* Availability */}
          <motion.div
            className="ct-avail"
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.06 }}
          >
            <span className="ct-avail-dot" aria-hidden="true" />
            <span>Available for opportunities · Chennai</span>
          </motion.div>

          {/* Tagline */}
          <motion.div
            className="ct-taglines"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.09, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="ct-tagline">
              Backend-focused engineer who ships systems that handle real load.
              If you need someone who understands concurrency, builds full-stack,
              and integrates AI into practical products —
            </p>
            <p className="ct-tagline ct-tagline--em">reach out. I respond quickly.</p>
          </motion.div>

          {/* Email */}
          <EmailBlock />

          {/* Social cards */}
          <div className="ct-cards">
            {SOCIAL_LINKS.map((link, i) => (
              <SocialCard key={link.id} link={link} index={i} />
            ))}
          </div>
        </div>

        {/* RIGHT — Cinematic photo */}
        <motion.div
          className="ct-photo-col"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-5% 0px" }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        >
          {/* Ambient glow — the "studio light" behind the subject */}
          <div className="ct-photo-glow" />

          {/* Photo itself */}
          <div className="ct-photo-wrap">
            <Image
              src="/smith.jpg"
              alt="Smith C — Backend Engineer"
              fill
              priority
              quality={100}
              sizes="(max-width: 900px) 100vw, 45vw"
              style={{ objectFit: "cover", objectPosition: "center top" }}
              className="ct-photo-img"
            />

            {/* Cinematic vignette — fades all edges into the dark background */}
            <div className="ct-photo-vignette" />
          </div>
        </motion.div>

      </div>

      {/* ── Footer strip ── */}
      <motion.div
        className="ct-footer-wrap"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="ct-footer">
          <span className="ct-footer-left">
            © {new Date().getFullYear()} Smith C. All rights reserved.
          </span>
          <div className="ct-footer-links">
            {["hero","about","experience","skills","achievements","contact"].map((id) => (
              <a key={id} href={`#${id}`} className="ct-footer-link">
                {id.charAt(0).toUpperCase() + id.slice(1)}
              </a>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ══════════════════ STYLES ══════════════════ */}
      <style>{`
        /* ── Section ──────────────────────────────── */
        .ct-sec {
          position: relative;
          background:
            radial-gradient(ellipse 55% 65% at 25% 40%, rgba(255,255,255,0.032) 0%, #000000 60%);
          overflow: hidden;
        }

        /* ── Outer two-column container (full-width bleed) ── */
        .ct-outer {
          position: relative; z-index: 1;
          display: grid;
          grid-template-columns: 55fr 45fr;
          min-height: clamp(520px, 80vh, 780px);
          align-items: stretch;
        }

        /* ── Left content ─────────────────────────── */
        .ct-content {
          display: flex; flex-direction: column;
          gap: clamp(1.5rem, 3vw, 2.4rem);
          padding: clamp(5rem, 9vw, 8rem) clamp(1.25rem, 4vw, 4rem)
                   clamp(3rem, 5vw, 5rem);
          max-width: 640px;
        }
        .ct-header { display: flex; flex-direction: column; gap: 10px; }
        .ct-eyebrow {
          font-family: var(--font-mono), monospace;
          font-size: 10px; letter-spacing: .15em; text-transform: uppercase;
          color: rgba(255,255,255,.28);
        }
        .ct-title {
          font-family: var(--font-display);
          font-size: clamp(2.2rem, 5vw, 3.8rem);
          font-weight: 300; letter-spacing: -.035em;
          color: #fff; margin: 0; line-height: 1.05;
        }

        /* Availability */
        .ct-avail {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 7px 16px; border-radius: 100px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.03);
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 12.5px; color: rgba(255,255,255,.45);
          align-self: flex-start;
        }
        .ct-avail-dot {
          width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0;
          background: hsl(145,70%,55%);
          box-shadow: 0 0 6px hsl(145,70%,55%), 0 0 14px hsla(145,70%,55%,.35);
          animation: ct-pulse 2.2s ease-in-out infinite;
        }
        @keyframes ct-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: .6; transform: scale(.82); }
        }

        /* Taglines */
        .ct-taglines { display: flex; flex-direction: column; gap: 4px; }
        .ct-tagline {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: clamp(.86rem, 1.1vw, .96rem);
          line-height: 1.75; color: rgba(255,255,255,.36); margin: 0;
        }
        .ct-tagline--em { color: rgba(255,255,255,.7); font-style: italic; }

        /* Email block */
        .ct-email-wrap { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .ct-email-cta {
          display: inline-flex; align-items: center; gap: 12px;
          padding: clamp(12px, 2vw, 18px) clamp(16px, 3vw, 28px);
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.13);
          background: rgba(255,255,255,0.04);
          text-decoration: none; flex: 1; min-width: 0;
          transition: background .22s, border-color .22s, box-shadow .22s;
        }
        .ct-email-cta:hover {
          background: rgba(255,255,255,0.07);
          border-color: rgba(255,255,255,0.22);
          box-shadow: 0 0 24px rgba(255,255,255,0.05);
        }
        .ct-email-addr {
          font-family: var(--font-display);
          font-size: clamp(.9rem, 1.8vw, 1.35rem);
          font-weight: 300; letter-spacing: -.01em;
          color: rgba(255,255,255,.88);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1;
        }
        .ct-email-arrow {
          color: rgba(255,255,255,.35); flex-shrink: 0;
          transition: color .2s, transform .2s;
        }
        .ct-email-cta:hover .ct-email-arrow {
          color: rgba(255,255,255,.8);
          transform: translate(3px,-3px);
        }
        .ct-copy-btn {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 10px 16px; border-radius: 9px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.03);
          color: rgba(255,255,255,.4);
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 12.5px; cursor: pointer; white-space: nowrap; flex-shrink: 0;
          transition: background .18s, border-color .18s, color .18s;
        }
        .ct-copy-btn:hover {
          background: rgba(255,255,255,0.07);
          border-color: rgba(255,255,255,0.15);
          color: rgba(255,255,255,.72);
        }

        /* Social cards */
        .ct-cards {
          display: grid; grid-template-columns: repeat(3, 1fr);
          gap: clamp(8px, 1.2vw, 14px);
        }
        .sc-card {
          border-radius: 11px;
          border: 1px solid rgba(255,255,255,0.07);
          background: rgba(255,255,255,0.02);
          overflow: hidden;
          transition: background .2s, border-color .2s, box-shadow .2s;
        }
        .sc-card--link { cursor: pointer; }
        .sc-card--link:hover {
          background: rgba(255,255,255,0.04);
          border-color: rgba(255,255,255,0.12);
          box-shadow: 0 0 20px rgba(255,255,255,0.03);
        }
        .sc-inner {
          display: flex; flex-direction: column; gap: 10px;
          padding: clamp(.85rem, 1.6vw, 1.2rem);
          text-decoration: none; color: inherit; height: 100%;
        }
        .sc-top {
          display: flex; align-items: flex-start; justify-content: space-between;
        }
        .sc-icon {
          width: 34px; height: 34px;
          display: flex; align-items: center; justify-content: center;
          border-radius: 8px;
          background: rgba(255,255,255,0.05);
          color: rgba(255,255,255,.48);
          transition: color .2s, background .2s;
        }
        .sc-card--link:hover .sc-icon { color: rgba(255,255,255,.85); background: rgba(255,255,255,0.08); }
        .sc-arrow { color: rgba(255,255,255,.2); transition: color .2s, transform .2s; }
        .sc-card--link:hover .sc-arrow { color: rgba(255,255,255,.55); transform: translate(3px,-3px); }
        .sc-info { display: flex; flex-direction: column; gap: 2px; }
        .sc-label {
          font-family: var(--font-mono), monospace;
          font-size: 10px; letter-spacing: .1em; text-transform: uppercase;
          color: rgba(255,255,255,.24);
        }
        .sc-handle {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 13px; font-weight: 500; color: rgba(255,255,255,.76);
        }
        .sc-desc {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 11px; color: rgba(255,255,255,.26); line-height: 1.5;
        }

        /* ── RIGHT — Cinematic photo column ───────── */
        .ct-photo-col {
          position: relative;
          overflow: hidden;
        }

        /* Studio-light glow: warm ambient orb behind the subject */
        .ct-photo-glow {
          position: absolute; z-index: 2; pointer-events: none;
          inset: -10% -5%;
          background:
            radial-gradient(
              ellipse 65% 55% at 48% 30%,
              rgba(255, 248, 230, 0.12) 0%,
              rgba(255, 255, 255, 0.05) 35%,
              transparent 65%
            );
          animation: ct-glow-breathe 6s ease-in-out infinite;
        }
        @keyframes ct-glow-breathe {
          0%, 100% { opacity: .8; transform: scale(1); }
          50%       { opacity: 1;  transform: scale(1.04); }
        }

        /* Photo container — fills the column */
        .ct-photo-wrap {
          position: relative; width: 100%; height: 100%;
          min-height: clamp(480px, 75vh, 760px);
        }

        /* The actual photo — edge-fading mask for seamless blending */
        .ct-photo-img {
          /*
           * mask-image fades:
           *   left  → into content column (strong)
           *   top   → gentle fade into dark
           *   bottom→ strong fade to black
           *   right → slight fade
           */
          mask-image:
            linear-gradient(to right,  transparent 0%,   black 22%, black 88%, rgba(0,0,0,0.5) 100%),
            linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, black 15%, black 62%, transparent 100%),
            linear-gradient(to top,    transparent 0%, black 8%);
          mask-composite: intersect;
          -webkit-mask-image:
            linear-gradient(to right,  transparent 0%,   black 22%, black 88%, rgba(0,0,0,0.5) 100%),
            linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, black 15%, black 62%, transparent 100%),
            linear-gradient(to top,    transparent 0%, black 8%);
          -webkit-mask-composite: destination-in;
        }

        /* Vignette: darkens the outer zones further + strong bottom fade */
        .ct-photo-vignette {
          position: absolute; inset: 0; z-index: 1; pointer-events: none;
          background:
            /* bottom fade — strong bleed into page bg */
            linear-gradient(to top,
              rgba(0,0,0,1) 0%,
              rgba(0,0,0,0.65) 18%,
              transparent 40%
            ),
            /* left edge — blends into content column */
            linear-gradient(to right,
              rgba(0,0,0,0.92) 0%,
              rgba(0,0,0,0.4)  16%,
              transparent 38%
            ),
            /* right edge */
            linear-gradient(to left,
              rgba(0,0,0,0.6) 0%,
              transparent 25%
            ),
            /* top edge */
            linear-gradient(to bottom,
              rgba(0,0,0,0.55) 0%,
              transparent 20%
            );
        }

        /* ── Footer ───────────────────────────────── */
        .ct-footer-wrap {
          position: relative; z-index: 2;
          padding: 0 clamp(1.25rem, 4vw, 4rem) clamp(2rem, 4vw, 3rem);
        }
        .ct-footer {
          display: flex; align-items: center;
          justify-content: space-between; gap: 1.5rem; flex-wrap: wrap;
          padding-top: clamp(1.5rem, 3vw, 2rem);
          border-top: 1px solid rgba(255,255,255,0.06);
        }
        .ct-footer-left {
          font-family: var(--font-mono), monospace;
          font-size: 11px; color: rgba(255,255,255,.2); letter-spacing: .04em;
        }
        .ct-footer-links { display: flex; flex-wrap: wrap; gap: 4px 16px; }
        .ct-footer-link {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 12px; color: rgba(255,255,255,.22);
          text-decoration: none; transition: color .18s; white-space: nowrap;
        }
        .ct-footer-link:hover { color: rgba(255,255,255,.55); }

        /* ── Responsive ───────────────────────────── */
        @media (max-width: 900px) {
          .ct-outer { grid-template-columns: 1fr; }
          .ct-photo-col {
            min-height: clamp(300px, 55vw, 480px);
            order: -1; /* photo above content on mobile */
          }
          .ct-photo-wrap { min-height: clamp(300px, 55vw, 480px); }
          .ct-content { max-width: 100%; }
          .ct-title { font-size: clamp(2rem, 6vw, 3rem); }
        }
        @media (max-width: 580px) {
          .ct-cards { grid-template-columns: 1fr; }
          .ct-email-addr { font-size: .9rem; }
          .ct-footer { flex-direction: column; align-items: flex-start; }
        }
        @media (max-width: 400px) {
          .ct-email-cta { padding: 11px 14px; }
        }
      `}</style>
    </section>
  );
}
