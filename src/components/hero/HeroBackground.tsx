export default function HeroBackground() {
  return (
    <div
      aria-hidden="true"
      id="hero-background"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      {/* ─── Layer 1: Pure near-black base ───────────────────────── */}
      {/* #050507 — almost no color, just depth */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#050507",
        }}
      />

      {/* ─── Layer 2: Vignette — darkness pushes from all edges ─── */}
      {/* Makes center slightly lighter (05 → 02) without adding color */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 75% 65% at 52% 45%, rgba(12,12,14,0) 0%, rgba(2,2,3,0.65) 100%)",
        }}
      />

      {/* ─── Layer 3: Edge crush — pure black at all 4 corners ─── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 90% 80% at 50% 50%, transparent 40%, rgba(2,2,3,0.85) 100%)",
        }}
      />

      {/* ─── Layer 4: Engineering grid — feel it, not see it ─────── */}
      <div className="engineering-grid" />

      {/* ─── Layer 5: Cube area — the ONLY light in the scene ────── */}
      {/* A single cool-neutral glow from where the cube sits.         */}
      {/* This is NOT blue — it's cool silver-grey, extremely dim.     */}
      <div
        style={{
          position: "absolute",
          top: "5%",
          right: "-8%",
          width: "60%",
          height: "90%",
          background:
            "radial-gradient(ellipse 60% 50% at 62% 45%, rgba(140,148,160,0.055) 0%, rgba(80,88,100,0.018) 50%, transparent 72%)",
          filter: "blur(48px)",
          pointerEvents: "none",
        }}
      />

      {/* ─── Layer 6: Top-right silver rim — catches cube's key light  */}
      {/* Mimics the way Resend's bg reflects the object's lighting.   */}
      <div
        style={{
          position: "absolute",
          top: "-15%",
          right: "-5%",
          width: "45%",
          height: "55%",
          background:
            "radial-gradient(ellipse at 70% 20%, rgba(180,188,200,0.032) 0%, transparent 60%)",
          filter: "blur(30px)",
          pointerEvents: "none",
        }}
      />

      {/* ─── Layer 7: Left-side darkness — text emerges from shadow ── */}
      {/* Slightly darker on the far left so typography has depth.     */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          bottom: 0,
          width: "30%",
          background:
            "linear-gradient(90deg, rgba(2,2,3,0.35) 0%, transparent 100%)",
          pointerEvents: "none",
        }}
      />

      {/* ─── Layer 8: Light sweeps — ultra-restrained silver ─────── */}
      <div className="light-sweep" />
      <div className="light-sweep light-sweep-2" />

      {/* ─── Layer 9: Bottom crush — heavy fade to black ─────────── */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "40%",
          background:
            "linear-gradient(to top, rgba(2,2,3,0.85) 0%, rgba(2,2,3,0.3) 50%, transparent 100%)",
        }}
      />

      {/* ─── Layer 10: Bottom hairline ────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: "clamp(1.5rem, 5vw, 4rem)",
          right: "clamp(1.5rem, 5vw, 4rem)",
          height: "1px",
          background:
            "linear-gradient(90deg, transparent, rgba(154,166,184,0.06) 30%, rgba(154,166,184,0.06) 70%, transparent)",
        }}
      />
    </div>
  );
}
