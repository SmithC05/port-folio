"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";

const HeroCube = dynamic(() => import("./HeroCube"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "380px",
      }}
    >
      {/* Skeleton placeholder while cube loads */}
      <div
        aria-hidden="true"
        style={{
          width: "220px",
          height: "220px",
          borderRadius: "12px",
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01))",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      />
    </div>
  ),
});

interface MousePos {
  x: number;
  y: number;
}

export default function CubeLoader({ mousePos }: { mousePos: MousePos }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      style={{ width: "100%", height: "100%", minHeight: "520px" }}
    >
      <HeroCube mousePos={mousePos} />
    </motion.div>
  );
}
