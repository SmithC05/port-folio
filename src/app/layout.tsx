import type { Metadata } from "next";
import { Playfair_Display, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import SmithAI from "@/components/ai/SmithAI";
import VoiceWelcome from "@/components/ai/VoiceWelcome";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Portfolio — Backend Engineer & Systems Architect",
  description:
    "Backend-focused full-stack engineer specializing in scalable systems, AI-powered platforms, and high-performance applications.",
  keywords: [
    "backend engineer",
    "full stack developer",
    "scalable systems",
    "AI platforms",
    "distributed systems",
    "software architect",
  ],
  authors: [{ name: "Backend Engineer" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "Portfolio — Backend Engineer & Systems Architect",
    description:
      "Backend-focused engineer crafting high-performance platforms, modern interfaces, and intelligent products.",
    siteName: "Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Portfolio — Backend Engineer & Systems Architect",
    description:
      "Backend-focused engineer crafting high-performance platforms, modern interfaces, and intelligent products.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} ${ibmPlexMono.variable} h-full`}
    >
      <body
        className="min-h-full flex flex-col antialiased"
        style={{ background: "#000000" }}
      >
        {/* Subtle film-grain noise overlay */}
        <div className="noise-overlay" aria-hidden="true" />
        {children}
        {/* Smith AI digital twin — floating widget */}
        <SmithAI />
        {/* Cinematic voice welcome — fires once per session */}
        <VoiceWelcome />
      </body>
    </html>
  );
}
