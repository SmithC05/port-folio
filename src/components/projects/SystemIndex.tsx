"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

/* --- Types ---------------------------------------------------- */
type GitHubRepo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  created_at: string;
  readmeExcerpt?: string;
};

/* --- Repos to exclude (already in Bento Grid) ---------------- */
const FEATURED_SLUGS = new Set([
  "devcollab",
  "irctc",
  "ai-career",
  "linkedin-scrapper",
]);

/* --- Boilerplate sentences to skip --------------------------- */
const BOILERPLATE = [
  /bootstrapped with create react app/i,
  /getting started with create react app/i,
  /this project was generated/i,
  /table of contents/i,
  /available scripts/i,
  /learn more/i,
  /^in the project directory/i,
];

/* --- README excerpt extractor -------------------------------- */
function extractReadmeExcerpt(raw: string): string {
  const cleaned = raw
    // BOM
    .replace(/^\uFEFF/, "")
    // YAML frontmatter
    .replace(/^---[\s\S]*?---\n?/m, "")
    // Fenced code blocks
    .replace(/```[\s\S]*?```/g, "")
    // Inline code
    .replace(/`[^`]*`/g, "")
    // Badge images: [![alt](img)](url)
    .replace(/\[!\[.*?\]\(.*?\)\]\(.*?\)/g, "")
    // Plain images: ![alt](url)
    .replace(/!\[.*?\]\(.*?\)/g, "")
    // Links with text: [text](url) -> text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    // Empty/broken links: [](url)  or  []()
    .replace(/\[\]\([^)]*\)/g, "")
    // HTML comments
    .replace(/<!--[\s\S]*?-->/g, "")
    // HTML tags
    .replace(/<[^>]+>/g, "")
    // Markdown headings (allow BOM/whitespace before #)
    .replace(/^[\s\uFEFF]*#{1,6}\s+.+$/gm, "")
    // Horizontal rules
    .replace(/^[-*_]{3,}\s*$/gm, "")
    // Table rows
    .replace(/^\s*\|.*\|\s*$/gm, "")
    // List markers and blockquotes
    .replace(/^\s*[-*+>]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    // Bold/italic
    .replace(/\*{1,3}([^*\n]+)\*{1,3}/g, "$1")
    .replace(/_{1,3}([^_\n]+)_{1,3}/g, "$1")
    // Collapse whitespace
    .replace(/[ \t]+/g, " ")
    .replace(/\n{2,}/g, "\n")
    .trim();

  // Split into sentences and pick first meaningful, non-boilerplate one
  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter(
      (s) =>
        s.length >= 25 &&
        !BOILERPLATE.some((p) => p.test(s)) &&
        !s.startsWith("[") &&
        !s.startsWith("http") &&
        !/^\W+$/.test(s)
    );

  if (sentences.length > 0) {
    const best = sentences[0];
    return best.length > 160 ? best.slice(0, 157) + "\u2026" : best;
  }

  // Last resort: first 140 printable chars
  const flat = cleaned
    .replace(/\s+/g, " ")
    .replace(/[\[\]()]/g, "")
    .trim();
  if (flat.length === 0) return "";
  return flat.slice(0, 140) + (flat.length > 140 ? "\u2026" : "");
}

/* --- Proper UTF-8 decode (atob returns Latin-1) -------------- */
function base64ToUtf8(b64: string): string {
  const binary = atob(b64.replace(/\n/g, ""));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder("utf-8").decode(bytes);
}

/* --- Fetch README for a single repo -------------------------- */
const readmeCache = new Map<string, string>();

async function fetchReadmeExcerpt(repoName: string): Promise<string> {
  if (readmeCache.has(repoName)) return readmeCache.get(repoName)!;

  try {
    const res = await fetch(
      `https://api.github.com/repos/Smithc05/${repoName}/readme`,
      { headers: { Accept: "application/vnd.github+json" } }
    );
    if (!res.ok) {
      readmeCache.set(repoName, "");
      return "";
    }

    const data: { content?: string } = await res.json();
    if (!data.content) {
      readmeCache.set(repoName, "");
      return "";
    }

    const decoded = base64ToUtf8(data.content);
    const excerpt = extractReadmeExcerpt(decoded);
    readmeCache.set(repoName, excerpt);
    return excerpt;
  } catch {
    readmeCache.set(repoName, "");
    return "";
  }
}

/* --- Helpers -------------------------------------------------- */
function formatRepoName(name: string): string {
  return name
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/* --- Icons ---------------------------------------------------- */
function getIconForLanguage(lang: string | null) {
  const language = lang?.toLowerCase() || "unknown";

  if (language === "typescript" || language === "javascript") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
        <polyline points="14 2 14 8 20 8" />
        <path d="M10 13l-2 2 2 2" />
        <path d="M14 13l2 2-2 2" />
      </svg>
    );
  }

  if (language === "python") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
        <polyline points="14 2 14 8 20 8" />
        <circle cx="12" cy="15" r="2" />
        <path d="M12 17v2" />
      </svg>
    );
  }

  if (["java", "c++", "c", "go", "rust"].includes(language)) {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
        <polyline points="14 2 14 8 20 8" />
        <path d="M12 12v6" />
        <path d="M8 15h8" />
      </svg>
    );
  }

  if (language === "html" || language === "css") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <line x1="3" y1="9" x2="21" y2="9" />
        <line x1="9" y1="21" x2="9" y2="9" />
      </svg>
    );
  }

  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
      <line x1="12" y1="22.08" x2="12" y2="12"></line>
    </svg>
  );
}

/* --- Card ---------------------------------------------------- */
function ArchiveCard({ repo, index }: { repo: GitHubRepo; index: number }) {
  const desc = repo.readmeExcerpt || repo.description || "View source on GitHub";
  return (
    <motion.a
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
      className="archive-card"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-6% 0px" }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.05, 0.22),
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      <div className="acard-icon">
        {getIconForLanguage(repo.language)}
      </div>
      <div className="acard-content">
        <h3 className="acard-title">{formatRepoName(repo.name)}</h3>
        <p className="acard-desc">{desc}</p>
      </div>
    </motion.a>
  );
}

/* --- Skeleton ------------------------------------------------ */
function SkeletonCard({ index }: { index: number }) {
  return (
    <div className="archive-card skeleton-card" style={{ animationDelay: `${index * 80}ms` }}>
      <div className="acard-icon"><div className="skel-bar" style={{ width: 22, height: 22, borderRadius: 4 }} /></div>
      <div className="acard-content">
        <div className="skel-bar" style={{ width: "60%", height: 16, marginBottom: 8 }} />
        <div className="skel-bar" style={{ width: "90%", height: 12, marginBottom: 4 }} />
        <div className="skel-bar" style={{ width: "75%", height: 12 }} />
      </div>
    </div>
  );
}

/* --- Main ---------------------------------------------------- */
export default function SystemIndex() {
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchRepos() {
      try {
        const res = await fetch(
          "https://api.github.com/users/Smithc05/repos?sort=updated&per_page=12",
          { headers: { Accept: "application/vnd.github+json" }, cache: "force-cache" }
        );

        if (!res.ok) throw new Error(`GitHub API ${res.status}`);
        const data: GitHubRepo[] = await res.json();

        const filtered = data.filter(
          (r) => !FEATURED_SLUGS.has(r.name.toLowerCase())
        );

        if (!cancelled) setRepos(filtered);

        // Fetch README excerpts in parallel - update each card as it resolves
        await Promise.allSettled(
          filtered.map(async (repo) => {
            const excerpt = await fetchReadmeExcerpt(repo.name);
            if (!cancelled && excerpt) {
              setRepos((prev) =>
                prev.map((r) =>
                  r.id === repo.id ? { ...r, readmeExcerpt: excerpt } : r
                )
              );
            }
          })
        );
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchRepos();
    return () => { cancelled = true; };
  }, []);

  return (
    <section
      id="system-index"
      className="system-index"
      aria-labelledby="system-index-title"
    >
      {/* Header */}
      <motion.div
        className="system-index-header"
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="system-index-header-left">
          <p className="system-index-eyebrow">GitHub &middot; Smithc05</p>
          <h2 id="system-index-title" className="system-index-title">
            System Index
          </h2>
        </div>
        <p className="system-index-subtitle">
          An ongoing archive of APIs, CLIs, libraries, and smaller infrastructure projects.
        </p>
      </motion.div>

      {/* Grid */}
      <div className="system-index-grid">
        {loading &&
          Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} index={i} />
          ))}

        {!loading && !error && repos.length === 0 && (
          <div className="index-empty">
            No additional repositories found.
          </div>
        )}

        {!loading && error && (
          <div className="index-empty">
            Could not load repositories &mdash; GitHub API unavailable.
          </div>
        )}

        {!loading &&
          !error &&
          repos.map((repo, i) => (
            <ArchiveCard key={repo.id} repo={repo} index={i} />
          ))}
      </div>

      <style>{`
        .system-index {
          position: relative;
          padding: clamp(3.5rem, 7vw, 6rem) 0 clamp(4rem, 8vw, 7rem);
        }

        /* -- Header -- */
        .system-index-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 2rem;
          margin-bottom: clamp(2.5rem, 5vw, 4rem);
          padding-bottom: 2rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .system-index-header-left {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .system-index-eyebrow {
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 10px;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.35);
        }

        .system-index-title {
          font-family: var(--font-display);
          font-size: clamp(1.75rem, 3.5vw, 2.5rem);
          font-weight: 400;
          line-height: 1.1;
          letter-spacing: -0.02em;
          color: #ffffff;
        }

        .system-index-subtitle {
          max-width: 420px;
          font-family: var(--font-sans);
          font-size: clamp(0.85rem, 1vw, 0.95rem);
          line-height: 1.6;
          color: rgba(255, 255, 255, 0.4);
          text-align: right;
        }

        @media (max-width: 768px) {
          .system-index-header {
            flex-direction: column;
            align-items: flex-start;
            padding-bottom: 1.5rem;
            gap: 1.25rem;
          }
          .system-index-subtitle {
            text-align: left;
          }
        }

        /* -- Grid -- */
        .system-index-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 4rem 3rem;
        }

        @media (max-width: 1024px) {
          .system-index-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 3.5rem 2rem;
          }
        }

        @media (max-width: 640px) {
          .system-index-grid {
            grid-template-columns: 1fr;
            gap: 3rem;
          }
        }

        /* -- Archive Card -- */
        .archive-card {
          display: flex;
          flex-direction: column;
          gap: 14px;
          text-decoration: none;
        }

        .acard-icon {
          color: rgba(255, 255, 255, 0.4);
          transition: color 0.2s ease, transform 0.2s ease;
        }

        .archive-card:hover .acard-icon {
          color: #ffffff;
          transform: translateY(-2px);
        }

        .acard-content {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .acard-title {
          font-family: var(--font-sans);
          font-size: 0.95rem;
          font-weight: 500;
          color: #ffffff;
          letter-spacing: -0.01em;
        }

        .acard-desc {
          font-family: var(--font-sans);
          font-size: 0.85rem;
          line-height: 1.6;
          color: rgba(255, 255, 255, 0.4);
          transition: color 0.2s ease;
        }

        .archive-card:hover .acard-desc {
          color: rgba(255, 255, 255, 0.55);
        }

        /* -- Skeleton / Empty -- */
        .skeleton-card .skel-bar {
          background: rgba(255, 255, 255, 0.04);
          border-radius: 2px;
        }

        .skeleton-card {
          animation: skel-pulse 1.5s ease-in-out infinite alternate;
        }

        @keyframes skel-pulse {
          from { opacity: 0.4; }
          to { opacity: 1; }
        }

        .index-empty {
          grid-column: 1 / -1;
          font-family: var(--font-mono), 'Fira Code', monospace;
          font-size: 11px;
          color: rgba(255, 255, 255, 0.3);
          padding: 3rem 0;
          text-align: center;
          border: 1px dashed rgba(255, 255, 255, 0.1);
          border-radius: 8px;
        }
      `}</style>
    </section>
  );
}
