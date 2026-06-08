"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

const statuses = [
  "Currently Building at Orbitz IT Solutions →",
  "Backend Engineering Intern →",
  "Building Full Stack & AI Products →",
  "Open to Software Engineering Opportunities →"
];

export default function AnnouncementBadge() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % statuses.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.a
      href="#contact"
      id="hero-announcement-badge"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.375rem",
        padding: "6px 14px",
        borderRadius: "9999px",
        border: "1px solid #333333",
        background: "transparent",
        fontFamily: "var(--font-sans)",
        fontSize: "13px",
        fontWeight: 400,
        color: "#cccccc",
        textDecoration: "none",
        letterSpacing: "0.01em",
        boxShadow: "0 0 0 1px rgba(255,255,255,0.05)",
        transition: "border-color 0.2s ease",
        cursor: "pointer",
        position: "relative",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "#555555";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "#333333";
      }}
    >
      <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
        <AnimatePresence mode="wait">
          <motion.span
            key={index}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.3 }}
            style={{ position: "absolute", left: 0, right: 0, textAlign: "center", whiteSpace: "nowrap" }}
          >
            {statuses[index]}
          </motion.span>
        </AnimatePresence>
        {/* Invisible span to keep the button width stable based on the longest text */}
        <span style={{ opacity: 0, pointerEvents: "none", whiteSpace: "nowrap" }} aria-hidden="true">
          Open to Software Engineering Opportunities →
        </span>
      </div>
    </motion.a>
  );
}
