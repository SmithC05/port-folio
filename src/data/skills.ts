/**
 * skills.ts — Technical skills data for the Skills section
 * Extracted from Smith C's resume.
 */

export type SkillLevel = "expert" | "advanced" | "proficient" | "learning";

export type MajorSkill = {
  name: string;
  icon: string;        // SVG path or emoji fallback
  level: SkillLevel;
  color: string;       // accent glow color (HSL)
  category: string;
};

export type SubSkill = {
  name: string;
  context: string;     // where/how used
  level: SkillLevel;
};

export type SkillCategory = {
  id: string;
  label: string;
  filename: string;    // fake editor filename
  comment: string;     // editor comment line
  skills: SubSkill[];
};

/* ── Major Skills (Top row icon cards) ─────────────────────────── */
export const MAJOR_SKILLS: MajorSkill[] = [
  {
    name: "C++",
    icon: "cpp",
    level: "expert",
    color: "hsl(220, 90%, 65%)",
    category: "Languages",
  },
  {
    name: "JavaScript",
    icon: "js",
    level: "expert",
    color: "hsl(48, 95%, 58%)",
    category: "Languages",
  },
  {
    name: "TypeScript",
    icon: "ts",
    level: "advanced",
    color: "hsl(211, 85%, 60%)",
    category: "Languages",
  },
  {
    name: "Node.js",
    icon: "node",
    level: "advanced",
    color: "hsl(120, 60%, 52%)",
    category: "Backend",
  },
  {
    name: "React",
    icon: "react",
    level: "advanced",
    color: "hsl(193, 95%, 65%)",
    category: "Frontend",
  },
  {
    name: "PostgreSQL",
    icon: "pg",
    level: "advanced",
    color: "hsl(207, 75%, 60%)",
    category: "Databases",
  },
  {
    name: "Docker",
    icon: "docker",
    level: "proficient",
    color: "hsl(204, 85%, 58%)",
    category: "DevOps",
  },
  {
    name: "Python",
    icon: "python",
    level: "proficient",
    color: "hsl(45, 90%, 55%)",
    category: "Languages",
  },
];

/* ── Skill Categories (Editor tabs) ───────────────────────────── */
export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "languages",
    label: "Languages",
    filename: "languages.ts",
    comment: "// Core programming languages",
    skills: [
      { name: "C++",        context: "DSA, high-concurrency engine, competitive programming",  level: "expert" },
      { name: "JavaScript", context: "Full-stack apps, REST APIs, WebSocket servers",           level: "expert" },
      { name: "TypeScript", context: "Next.js apps, type-safe API clients, portfolio",          level: "advanced" },
      { name: "Java/Kotlin",context: "Spring Boot & Kotlin backend (Znyck internship)",         level: "advanced" },
      { name: "Python",     context: "FastAPI services, scripting, AI integrations",            level: "proficient" },
      { name: "Rust",       context: "Systems-level exploration, memory safety learning",       level: "learning" },
    ],
  },
  {
    id: "backend",
    label: "Backend & APIs",
    filename: "backend.ts",
    comment: "// Server-side & API engineering",
    skills: [
      { name: "Node.js",       context: "REST APIs, WebSocket servers, microservices",            level: "advanced" },
      { name: "Express.js",    context: "API routing, middleware, auth pipelines",                level: "advanced" },
      { name: "Spring Boot",   context: "Microservices at Znyck & AI Career Platform",           level: "proficient" },
      { name: "FastAPI",       context: "AI Career Platform — Python ML service layer",          level: "proficient" },
      { name: "WebSockets",    context: "Real-time chat app — bidirectional comm",               level: "proficient" },
      { name: "JWT Auth",      context: "PDF generation service, secure API access",             level: "proficient" },
      { name: "RESTful APIs",  context: "25+ endpoints integrated at Znyck Technologies",       level: "expert" },
      { name: "Microservices", context: "Docker-based multi-service architecture",               level: "proficient" },
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    filename: "frontend.ts",
    comment: "// UI engineering & frameworks",
    skills: [
      { name: "React.js",  context: "Competition Dashboard (1,000+ students), Znyck UI",  level: "advanced" },
      { name: "Next.js",   context: "AI Career Platform, this portfolio",                 level: "advanced" },
      { name: "HTML5",     context: "Semantic markup, accessibility-first structure",     level: "expert" },
      { name: "CSS3",      context: "Glassmorphism, animations, responsive layouts",      level: "advanced" },
    ],
  },
  {
    id: "databases",
    label: "Databases",
    filename: "databases.ts",
    comment: "// Data storage & caching",
    skills: [
      { name: "PostgreSQL", context: "Ticket system, AI Career Platform, Znyck internship",  level: "advanced" },
      { name: "Redis",      context: "Seat-hold TTL, session cache in Ticket Booking System", level: "proficient" },
      { name: "MongoDB",    context: "Document storage, flexible schema use cases",           level: "proficient" },
      { name: "Supabase",   context: "Competition Dashboard — Auth + real-time DB",          level: "proficient" },
    ],
  },
  {
    id: "devops",
    label: "DevOps & Tools",
    filename: "devops.ts",
    comment: "// Infrastructure & tooling",
    skills: [
      { name: "Docker",          context: "Multi-service orchestration, AI Career Platform deploy", level: "proficient" },
      { name: "Git",             context: "Version control across all projects & internships",      level: "advanced" },
      { name: "Message Queues",  context: "Async cancellations in Ticket Booking System",          level: "proficient" },
      { name: "Gmail API",       context: "Automated OD approval pipeline — Competition Dashboard", level: "proficient" },
    ],
  },
  {
    id: "concepts",
    label: "Core Concepts",
    filename: "concepts.ts",
    comment: "// CS fundamentals & problem solving",
    skills: [
      { name: "DSA",             context: "500+ problems solved on LeetCode in C++",             level: "expert" },
      { name: "System Design",   context: "High-concurrency ticket system, microservices arch",  level: "advanced" },
      { name: "OOP",             context: "Applied across Java, C++, Python projects",           level: "expert" },
      { name: "High Concurrency",context: "Thread-locking, idempotent APIs, race prevention",   level: "advanced" },
    ],
  },
];
