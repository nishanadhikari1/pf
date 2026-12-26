// Canonical site content — the single source of truth.
//
// `scripts/seed.mjs` writes these documents into MongoDB, and `lib/content.js`
// falls back to them whenever Atlas is unreachable (e.g. before you've set
// MONGODB_URI). Edit content here, then run `npm run seed` to push it live.
// Projects and stats are pulled from GitHub at request time; the fallbacks
// below are only used if the GitHub API can't be reached.

export const profile = {
  name: "Nishan Adhikari",
  role: "Software Engineer",
  tagline:
    "I build backend services and developer tools for testing APIs and monitoring networks in real time.",
  about: [
    "I’m a software engineer based in Nepal. My work spans network monitoring, concurrent servers, and tools for testing APIs.",
  ],
  location: "Nepal",
  status: "Online",
  email: "adhikarin537@gmail.com",
  resumeUrl:
    "https://docs.google.com/document/d/1yne7YEYRLudKmkAXe_5W7cNec7bgdOY4gwg4EQbNVtY/edit?usp=sharing",
  stack: ["C", "C++", "Go", "Python", "TypeScript"],
  focus: ["Backend Engineering", "Networking", "Real-Time Systems"],
  socials: {
    github: "https://github.com/nishanadhikari1",
    linkedin: "https://www.linkedin.com/in/nishanadhikari1",
    website: "https://adhikarinishan.com.np",
  },
};

export const skills = [
  {
    title: "Languages",
    items: ["C", "C++", "Python", "JavaScript", "TypeScript"],
  },
  {
    title: "Web & Mobile",
    items: ["React", "Next.js", "React Native", "Node.js", "Tailwind CSS"],
  },
  {
    title: "Backend & Data",
    items: [
      "FastAPI",
      "Flask",
      "Django",
      "MongoDB",
      "MySQL",
      "SQLite",
      "PostgreSQL",
      "Redis",
    ],
  },
  {
    title: "Systems & Infrastructure",
    items: ["Go", "Scapy", "Linux", "Git", "Docker", "Kubernetes", "eBPF"],
  },
];

export const settings = {
  githubUsername: "nishanadhikari1",
  // Repos kept out of the auto-picked list (scratch / learning / meta repos).
  // Edit this in the DB to change what's featured — no code change needed.
  excludeRepos: ["nishanadhikari1", "pf", "nest", "test-api-backend-nest"],
};

// Public project copy doubles as the fallback when GitHub is unavailable.
export const fallbackProjects = [
  {
    id: 1129096667,
    team: true,
    name: "nids",
    title: "Real-time intrusion detection",
    category: "Network security",
    description:
      "A Python service inspects live network traffic for suspicious activity. A React dashboard shows alerts as they happen, and SQLite keeps a history for investigation.",
    tags: ["Python", "FastAPI", "Scapy", "React"],
    href: "https://github.com/nishanadhikari1/nids",
  },
  {
    id: 821370847,
    team: true,
    name: "Chat-Room",
    title: "Real-time chat in C++",
    category: "Systems programming",
    description:
      "A multithreaded TCP server broadcasts messages to connected desktop clients. Each client can join or leave without interrupting the conversation for everyone else.",
    tags: ["C++", "TCP sockets", "Concurrency", "GTK"],
    href: "https://github.com/nishanadhikari1/Chat-Room",
  },
  {
    id: 1290922329,
    team: false,
    name: "test-api",
    title: "API testing workspace",
    category: "Developer tools",
    description:
      "Developers can save HTTP requests in collections, run them again, and inspect response headers and bodies. A shared cookie jar keeps sessions intact across requests.",
    tags: ["TypeScript", "React", "Express", "Prisma"],
    href: "https://github.com/nishanadhikari1/test-api",
  },
  {
    id: 1199206810,
    team: false,
    name: "IMS",
    title: "Inventory management",
    category: "Full-stack development",
    description:
      "An inventory dashboard connects products, suppliers, and orders through an Express API backed by Supabase.",
    tags: ["TypeScript", "React", "Express", "Supabase"],
    href: "https://github.com/nishanadhikari1/IMS",
  },
];

// A public description only. No private repository identifiers or API reads.
export const routingProject = {
  id: "bgp",
  name: "bgp",
  team: true,
  title: "Real-time BGP prefix hijack detection",
  category: "Internet routing",
  description:
    "A Go service flags potential hijacks when an unexpected network announces an IP prefix. It follows the route until withdrawal and can replay recorded incidents for testing.",
  tags: ["Go", "BGP", "RIPE RIS Live", "TimescaleDB"],
};

export const fallbackStats = [
  { label: "Public Repos", value: "16" },
  { label: "Followers", value: "15" },
  { label: "On GitHub Since", value: "2022" },
];
