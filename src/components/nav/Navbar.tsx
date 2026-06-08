"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

/* ═══════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════ */
type DropdownLink = { label: string; desc: string; href: string };
type FeatureCard  = { badge: string; title: string; desc: string; icon: string };
type NavItem = {
  label: string;
  href: string;
  dropdown?: { links: DropdownLink[]; feature: FeatureCard };
};

const NAV_ITEMS: NavItem[] = [
  {
    label: "Projects",
    href: "#system-blueprint",
    dropdown: {
      links: [
        { label: "Ticket Booking System", desc: "High-concurrency reservation engine in C++ + Node.js", href: "#system-blueprint" },
        { label: "AI Career Platform",     desc: "Docker microservices + LLM roadmap generation",       href: "#system-blueprint" },
        { label: "Competition Dashboard",  desc: "Live event management for 1,000+ students",            href: "#system-blueprint" },
        { label: "DevCollab",              desc: "Real-time collaborative coding workspace",              href: "#system-blueprint" },
      ],
      feature: {
        badge: "High Concurrency",
        title: "NammaRail",
        desc: "IRCTC-architecture booking engine simulating Tatkal windows",
        icon: "🚂",
      },
    },
  },
  {
    label: "Skills",
    href: "#skills",
    dropdown: {
      links: [
        { label: "Languages",        desc: "C++, Java, Python, JavaScript, TypeScript", href: "#skills" },
        { label: "Backend",          desc: "Node.js, Spring Boot, FastAPI, REST, WebSockets", href: "#skills" },
        { label: "Frontend",         desc: "React, Next.js, HTML5, CSS3",              href: "#skills" },
        { label: "Databases & Infra",desc: "PostgreSQL, Redis, MongoDB, Docker",        href: "#skills" },
      ],
      feature: {
        badge: "500+ problems",
        title: "DSA in C++",
        desc: "Algorithms, data structures & system design patterns",
        icon: "⚡",
      },
    },
  },
  {
    label: "Achievements",
    href: "#achievements",
    dropdown: {
      links: [
        { label: "Code Slayer Hackathon", desc: "Top 50 / 10,000+ teams · NIT Delhi",  href: "#achievements" },
        { label: "HackCBS 8.0",           desc: "Top-tier national finalist",           href: "#achievements" },
        { label: "Nxtgen Hackathon",       desc: "Regional finalist",                   href: "#achievements" },
        { label: "LeetCode",              desc: "500+ problems solved in C++",          href: "#achievements" },
      ],
      feature: {
        badge: "National · Top 50",
        title: "Code Slayer",
        desc: "Ranked in the top 50 of 10,000+ competing teams at NIT Delhi",
        icon: "🏆",
      },
    },
  },
  {
    label: "Experience",
    href: "#experience",
    dropdown: {
      links: [
        { label: "Znyck Technologies", desc: "Full Stack Intern · Aug 2025 – Feb 2026",         href: "#experience" },
        { label: "Zero2Site",          desc: "Backend Developer Trainee · May – Jun 2025",      href: "#experience" },
      ],
      feature: {
        badge: "Most Recent",
        title: "Znyck Technologies",
        desc: "25+ REST APIs · Spring Boot + PostgreSQL · 15+ bug fixes",
        icon: "💼",
      },
    },
  },
  { label: "About",   href: "#about" },
  { label: "Contact", href: "#contact" },
];

/* ═══════════════════════════════════════════════════
   DROPDOWN PANEL
═══════════════════════════════════════════════════ */
function DropdownPanel({ item }: { item: NavItem }) {
  if (!item.dropdown) return null;
  const { links, feature } = item.dropdown;

  return (
    <motion.div
      className="nav-dropdown"
      role="menu"
      aria-label={`${item.label} submenu`}
      initial={{ opacity: 0, y: -6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0,  scale: 1 }}
      exit={{    opacity: 0, y: -6, scale: 0.98 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Left — text links */}
      <div className="nav-dd-links">
        {links.map((link) => (
          <a key={link.label} href={link.href} className="nav-dd-link" role="menuitem">
            <span className="nav-dd-link-label">{link.label}</span>
            <span className="nav-dd-link-desc">{link.desc}</span>
          </a>
        ))}
      </div>

      {/* Right — feature card */}
      <div className="nav-dd-feature">
        <div className="nav-dd-feature-icon" aria-hidden="true">
          {feature.icon}
        </div>
        <div className="nav-dd-feature-body">
          <span className="nav-dd-feature-badge">{feature.badge}</span>
          <span className="nav-dd-feature-title">{feature.title}</span>
          <span className="nav-dd-feature-desc">{feature.desc}</span>
        </div>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════
   MAIN NAVBAR
═══════════════════════════════════════════════════ */
export default function Navbar() {
  const [scrolled, setScrolled]           = useState(false);
  const [activeItem, setActiveItem]       = useState<string | null>(null);
  const [mobileOpen, setMobileOpen]       = useState(false);
  const closeTimer                         = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const open  = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveItem(label);
  };
  const close = () => {
    closeTimer.current = setTimeout(() => setActiveItem(null), 90);
  };

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        role="banner"
        id="main-navbar"
        className="nb-root"
        style={{
          background: scrolled ? "rgba(0,0,0,0.88)" : "#000000",
          backdropFilter: scrolled ? "blur(20px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(20px)" : "none",
        }}
      >
        {/* Logo */}
        <Link href="/" id="nav-logo" aria-label="Home" className="nb-logo">
          Smith.dev
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Primary navigation" className="nb-nav">
          <ul className="nb-list">
            {NAV_ITEMS.map((item) => (
              <li
                key={item.label}
                className="nb-item"
                onMouseEnter={() => item.dropdown && open(item.label)}
                onMouseLeave={close}
              >
                <a
                  href={item.href}
                  id={`nav-${item.label.toLowerCase()}`}
                  className={`nb-link${activeItem === item.label ? " nb-link--active" : ""}`}
                  aria-haspopup={!!item.dropdown}
                  aria-expanded={activeItem === item.label}
                >
                  {item.label}
                  {item.dropdown && (
                    <svg
                      className={`nb-chevron${activeItem === item.label ? " nb-chevron--open" : ""}`}
                      width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true"
                    >
                      <path d="M2.5 3.75L5 6.25L7.5 3.75"
                        stroke="currentColor" strokeWidth="1.3"
                        strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </a>

                {/* Dropdown */}
                <AnimatePresence>
                  {activeItem === item.label && item.dropdown && (
                    <div
                      className="nb-dropdown-anchor"
                      onMouseEnter={() => open(item.label)}
                      onMouseLeave={close}
                    >
                      <DropdownPanel item={item} />
                    </div>
                  )}
                </AnimatePresence>
              </li>
            ))}
          </ul>
        </nav>

        {/* Actions */}
        <div className="nb-actions">
          <a href="/resume.pdf" id="nav-resume" className="nb-resume nb-desktop-only"
            target="_blank" rel="noopener noreferrer">
            Resume
          </a>
          <a href="#contact" id="nav-cta" className="nb-cta">
            Get In Touch
          </a>
          <button
            className="nb-hamburger"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            id="nav-mobile-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path d="M2 2L16 16M16 2L2 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path d="M2 5H16M2 9H16M2 13H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            )}
          </button>
        </div>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="nb-mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{    opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label="Mobile navigation"
          >
            {NAV_ITEMS.map((item) => (
              <a key={item.label} href={item.href}
                className="nb-mobile-link"
                onClick={() => setMobileOpen(false)}>
                {item.label}
              </a>
            ))}
            <a href="#contact" className="nb-mobile-cta" onClick={() => setMobileOpen(false)}>
              Get In Touch
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ════════════ STYLES ════════════ */}
      <style>{`
        /* ── Root header ───────────────────────────── */
        .nb-root {
          position: sticky; top: 0; left: 0; right: 0;
          z-index: 100; height: 64px;
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 clamp(1.25rem, 4vw, 4rem);
          border-bottom: 1px solid rgba(255,255,255,0.05);
          transition: background .4s ease;
        }

        /* ── Logo ──────────────────────────────────── */
        .nb-logo {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 17px; font-weight: 600;
          color: #fff; text-decoration: none;
          letter-spacing: -.015em; flex-shrink: 0;
          transition: opacity .15s;
        }
        .nb-logo:hover { opacity: .75; }

        /* ── Desktop nav ───────────────────────────── */
        .nb-nav  { display: flex; align-items: center; }
        .nb-list {
          display: flex; align-items: center;
          gap: clamp(.5rem, 1.5vw, 1.25rem);
          list-style: none; margin: 0; padding: 0;
        }

        /* ── Nav item (position anchor for dropdown) ── */
        .nb-item { position: relative; }

        /* ── Nav link ──────────────────────────────── */
        .nb-link {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 14px; font-weight: 400;
          color: rgba(255,255,255,.55);
          text-decoration: none;
          display: inline-flex; align-items: center; gap: 3px;
          padding: 8px 10px;
          border-radius: 8px;
          transition: color .15s, background .15s;
          white-space: nowrap;
        }
        .nb-link:hover, .nb-link--active {
          color: rgba(255,255,255,.92);
          background: rgba(255,255,255,0.05);
        }
        .nb-chevron {
          opacity: .5;
          transition: transform .2s ease, opacity .15s;
          flex-shrink: 0;
        }
        .nb-chevron--open {
          transform: rotate(180deg);
          opacity: .8;
        }

        /* ── Dropdown anchor (bridge: trigger → panel) ─ */
        .nb-dropdown-anchor {
          position: absolute;
          top: calc(100% + 4px);
          left: 50%;
          transform: translateX(-50%);
          padding-top: 8px; /* hover bridge — no gap flicker */
          z-index: 200;
        }

        /* ── Dropdown panel ────────────────────────── */
        .nav-dropdown {
          display: flex; gap: 1px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 14px;
          overflow: hidden;
          box-shadow:
            0 24px 60px rgba(0,0,0,0.7),
            0 0 0 1px rgba(255,255,255,0.04);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          min-width: 520px;
        }

        /* Left — links column */
        .nav-dd-links {
          display: flex; flex-direction: column;
          background: rgba(6,6,6,0.96);
          padding: 8px;
          min-width: 280px; flex: 1;
        }
        .nav-dd-link {
          display: flex; flex-direction: column; gap: 2px;
          padding: 10px 14px;
          border-radius: 9px;
          text-decoration: none;
          transition: background .14s;
        }
        .nav-dd-link:hover { background: rgba(255,255,255,0.06); }
        .nav-dd-link-label {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 13.5px; font-weight: 500;
          color: rgba(255,255,255,.85);
        }
        .nav-dd-link-desc {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 12px; color: rgba(255,255,255,.32);
          line-height: 1.4;
        }

        /* Right — feature card */
        .nav-dd-feature {
          width: 200px; flex-shrink: 0;
          background: rgba(14,14,14,0.98);
          padding: 16px;
          display: flex; flex-direction: column; gap: 12px;
          justify-content: flex-end;
        }
        .nav-dd-feature-icon {
          font-size: 28px; line-height: 1;
        }
        .nav-dd-feature-body {
          display: flex; flex-direction: column; gap: 4px;
        }
        .nav-dd-feature-badge {
          font-family: var(--font-mono), monospace;
          font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase;
          color: rgba(255,255,255,.3);
        }
        .nav-dd-feature-title {
          font-family: var(--font-display);
          font-size: 15px; font-weight: 400;
          letter-spacing: -.015em;
          color: rgba(255,255,255,.88);
        }
        .nav-dd-feature-desc {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 11.5px; line-height: 1.45;
          color: rgba(255,255,255,.28);
        }

        /* ── Actions ───────────────────────────────── */
        .nb-actions {
          display: flex; align-items: center; gap: 6px; flex-shrink: 0;
        }
        .nb-resume {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 14px; font-weight: 400;
          color: rgba(255,255,255,.5); text-decoration: none;
          padding: 8px 12px; border-radius: 8px;
          transition: color .15s, background .15s;
        }
        .nb-resume:hover {
          color: rgba(255,255,255,.9);
          background: rgba(255,255,255,0.05);
        }
        .nb-cta {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 14px; font-weight: 500;
          color: #fff; text-decoration: none;
          padding: 8px 18px; border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.18);
          background: rgba(255,255,255,0.07);
          transition: background .15s, border-color .15s;
          white-space: nowrap;
        }
        .nb-cta:hover {
          background: rgba(255,255,255,0.12);
          border-color: rgba(255,255,255,0.28);
        }
        .nb-hamburger {
          display: none;
          background: none; border: none; cursor: pointer;
          padding: 8px; color: rgba(255,255,255,.5);
          transition: color .15s;
        }
        .nb-hamburger:hover { color: #fff; }

        /* ── Mobile menu ───────────────────────────── */
        .nb-mobile-menu {
          position: fixed; top: 64px; left: 0; right: 0;
          z-index: 99;
          background: rgba(0,0,0,0.96);
          border-bottom: 1px solid rgba(255,255,255,0.07);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          display: flex; flex-direction: column;
          padding: 16px clamp(1.25rem, 4vw, 2.5rem) 24px;
          gap: 4px;
        }
        .nb-mobile-link {
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 15px; font-weight: 400;
          color: rgba(255,255,255,.6); text-decoration: none;
          padding: 11px 4px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          transition: color .15s;
        }
        .nb-mobile-link:hover { color: #fff; }
        .nb-mobile-cta {
          display: inline-flex; align-items: center; justify-content: center;
          margin-top: 12px; padding: 12px;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.15);
          background: rgba(255,255,255,0.06);
          font-family: var(--font-sans), system-ui, sans-serif;
          font-size: 14px; font-weight: 500;
          color: #fff; text-decoration: none;
          transition: background .15s;
        }
        .nb-mobile-cta:hover { background: rgba(255,255,255,0.1); }

        /* ── Responsive ────────────────────────────── */
        @media (max-width: 767px) {
          .nb-nav, .nb-desktop-only { display: none !important; }
          .nb-hamburger { display: flex !important; }
        }
        @media (max-width: 480px) {
          .nav-dropdown { min-width: calc(100vw - 2rem); }
        }
      `}</style>
    </>
  );
}
