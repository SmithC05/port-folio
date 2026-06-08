"use client";

import { useCallback, useRef, useState } from "react";
import HeroContent from "@/components/hero/HeroContent";
import CubeLoader from "@/components/hero/CubeLoader";

export default function HeroSection() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const sectionRef = useRef<HTMLElement>(null);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      setMousePos({ x, y });
    },
    []
  );

  const handleMouseLeave = useCallback(() => {
    setMousePos({ x: 0, y: 0 });
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Hero section"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        position: "relative",
        minHeight: "calc(100svh - 72px)",
        width: "100%",
        // Soft white/grey glow behind the cube, fading into pure black
        background: "radial-gradient(circle at 75% 50%, #151515 0%, #000000 50%)",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
      }}
    >
      {/* 2-column grid: left = text, right = cube */}
      <div className="hero-grid">
        {/* LEFT: Text content */}
        <div
          id="hero-left-col"
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "80px 0",
          }}
          className="hero-content-col"
        >
          <HeroContent />
        </div>

        {/* RIGHT: 3D cube — must have explicit height for Canvas to render */}
        <div
          id="hero-right-col"
          aria-hidden="true"
          className="hero-cube-col"
          style={{ minHeight: '520px', height: '100%' }}
        >
          <CubeLoader mousePos={mousePos} />
        </div>
      </div>

      {/* Inline responsive grid */}
      <style>{`
        .hero-grid {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: 1fr;
          width: 100%;
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 clamp(1.5rem, 4vw, 4rem);
          gap: 3rem;
          align-items: center;
          min-height: calc(100svh - 72px);
        }

        .hero-content-col {
          order: 1;
        }

        .hero-cube-col {
          order: 2;
          width: 100%;
          height: clamp(300px, 50vw, 460px);
          overflow: hidden;
        }

        @media (min-width: 900px) {
          .hero-grid {
            grid-template-columns: 45fr 55fr;
            gap: 2rem;
          }
          .hero-content-col {
            order: 1;
          }
          .hero-cube-col {
            order: 2;
            height: clamp(500px, 65vh, 760px);
            overflow: visible;
          }
        }
      `}</style>
    </section>
  );
}
