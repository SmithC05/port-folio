/**
 * experience.ts — Career changelog data
 * Edit entries below with your real details.
 */

export type ExperienceEntry = {
  version: string;
  company: string;
  role: string;
  period: string;
  year: string;
  type: "school" | "college" | "internship" | "course" | "freelance" | "project";
  tagline: string;
  features: string[];
  terminal: string[]; // skill chips
  current?: boolean;
};

export const EXPERIENCE: ExperienceEntry[] = [
  {
    version: "v0.1",
    company: "S S H N Hr Sec School",
    role: "Student Explorer",
    period: "Until 2024",
    year: "2024",
    type: "school",
    tagline: "A biology student who accidentally fell in love with technology.",
    features: [
      "First exposure to programming logic",
      "Scored 94.5% in Class XII boards",
      "Built first basic web pages",
      "Discovered a passion for technology",
    ],
    terminal: ["c++", "html", "basic algorithms", "math"],
  },
  {
    version: "v0.2",
    company: "Chennai Institute Of Technology",
    role: "B.E. Computer Science Engineering",
    period: "2024 — Present",
    year: "2028",
    type: "college",
    tagline: "Foundation in systems, data structures, and real engineering.",
    features: [
      "Data Structures & Algorithms",
      "Operating Systems & Networking",
      "Database Management Systems",
      "Object-Oriented Programming",
    ],
    terminal: ["java", "python", "sql", "c++", "dsa"],
  },
  {
    version: "v1.0",
    company: "Zero2Site",
    role: "Backend Developer Trainee",
    period: "May 2025 — Jun 2025",
    year: "2025",
    type: "internship",
    tagline: "Engineered real-time chat and automated document services.",
    features: [
      "Engineered real-time chat using Node.js & WebSockets",
      "Implemented robust bidirectional communication",
      "Developed automated PDF generation service",
      "Secured authentication & access with JWTs",
    ],
    terminal: ["node.js", "websockets", "jwt", "backend"],
  },
  {
    version: "v2.0",
    company: "Znyck Technologies",
    role: "Full Stack Intern",
    period: "Aug 2025 — Feb 2026",
    year: "2026",
    type: "internship",
    tagline: "Built scalable RESTful integrations and optimized databases.",
    features: [
      "Integrated 25+ APIs connecting React to Kotlin & Spring Boot",
      "Tested and debugged APIs to fix data bottlenecks",
      "Optimized PostgreSQL database performance",
      "Resolved 15+ critical bugs prior to production release",
    ],
    terminal: ["spring boot", "kotlin", "postgresql", "rest apis"],
  },
  {
    version: "v3.0",
    company: "Orbitz IT Solutions",
    role: "Software Engineer Intern",
    period: "2026 — Present",
    year: "2026",
    type: "internship",
    tagline: "AI-powered systems at production scale.",
    features: [
      "AI system integration",
      "Production backend engineering",
      "Full-stack collaboration",
      "System design & architecture",
    ],
    terminal: ["docker", "react", "postgresql", "gemini api"],
    current: true,
  },
];
