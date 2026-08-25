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
    "I build things across the stack — from neural nets in C to real-time systems and ML pipelines.",
  about: [
    "I'm a software engineer who likes going low: sockets, C, machine-learning internals, and the security side of networks. I enjoy understanding how things actually work under the hood, then building tools on top of that knowledge.",
    "I'm always curious about learning new technologies, solving challenging problems, and creating software that's both practical and efficient. I enjoy turning complex ideas into real-world applications while continuously improving my skills as a developer.",
    "Currently exploring: eBPF for observability, differentiable programming, and formal verification of distributed systems.",
  ],
  location: "Nepal",
  status: "Online",
  email: "adhikarin537@gmail.com",
  resumeUrl:
    "https://docs.google.com/document/d/1yne7YEYRLudKmkAXe_5W7cNec7bgdOY4gwg4EQbNVtY/edit?usp=sharing",
  stack: ["C", "C++", "Python", "TypeScript", "ML"],
  focus: ["Security", "Machine Learning", "Systems"],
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
    title: "ML & Systems",
    items: [
      "XGBoost",
      "Scikit-learn",
      "NumPy",
      "MLflow",
      "ZenML",
      "Scapy",
      "Linux",
      "Git",
      "Docker",
      "Kubernetes",
      "eBPF",
    ],
  },
];

export const settings = {
  githubUsername: "nishanadhikari1",
  // How many repos to auto-feature, ranked by commits authored.
  projectCount: 5,
  // Repos kept out of the auto-picked list (scratch / learning / meta repos).
  // Edit this in the DB to change what's featured — no code change needed.
  excludeRepos: [
    "nishanadhikari1",
    "pf",
    "test-api",
    "nest",
    "test-api-backend-nest",
  ],
  // Drives the header nav + section numbering. No "writing" section.
  sections: [
    { id: "about", label: "about" },
    { id: "skills", label: "skills" },
    { id: "work", label: "work" },
    { id: "contact", label: "contact" },
  ],
};

// Used only if the GitHub API is unreachable at render time. Every entry maps
// to a real repository with a correct link.
export const fallbackProjects = [
  {
    name: "nids",
    subtitle: "Multi-engine Network Intrusion Detection System",
    category: "Python",
    description:
      "A multi-engine IDS that fuses signature matching, behavioral analysis, and an XGBoost model trained on CIC-IDS2017. Real-time packet capture with Scapy, a FastAPI backend, and a live React dashboard.",
    tags: ["Python", "FastAPI", "XGBoost", "Scapy", "React"],
    href: "https://github.com/nishanadhikari1/nids",
  },
  {
    name: "Chat-Room",
    subtitle: "Real-time C++ chat server",
    category: "C++",
    description:
      "A real-time chat room where multiple clients connect to a central server over TCP sockets. The server handles concurrent connections, message broadcasting, and thread safety, with a GTK client GUI.",
    tags: ["C++", "TCP Sockets", "Concurrency", "GTK"],
    href: "https://github.com/nishanadhikari1/Chat-Room",
  },
  {
    name: "adaptivefit",
    subtitle: "Inclusive fitness app",
    category: "TypeScript",
    description:
      "A fitness app designed for people with physical disabilities — personalized workout plans, progress tracking with streaks, and community support. Accessibility-first, built with React Native (Expo) and Appwrite.",
    tags: ["React Native", "Expo", "Appwrite", "TypeScript"],
    href: "https://github.com/nishanadhikari1/adaptivefit",
  },
  {
    name: "ANN_IN_C",
    subtitle: "Neural network from scratch in C",
    category: "C",
    description:
      "A feedforward neural network implemented in pure C with backpropagation, customizable layer sizes and activation functions, and MNIST handwritten-digit recognition — no external ML libraries.",
    tags: ["C", "Machine Learning", "Backpropagation", "MNIST"],
    href: "https://github.com/nishanadhikari1/ANN_IN_C",
  },
  {
    name: "sudoku-solver",
    subtitle: "Web-based Sudoku solver",
    category: "TypeScript",
    description:
      "A modern web Sudoku solver that visualizes a backtracking algorithm step by step, generates puzzles across difficulty levels, and validates input in real time. Built with React, TypeScript, and Tailwind.",
    tags: ["React", "TypeScript", "Tailwind CSS", "Algorithms"],
    href: "https://github.com/nishanadhikari1/sudoku-solver",
  },
];

export const fallbackStats = [
  { label: "Public Repos", value: "16" },
  { label: "Followers", value: "15" },
  { label: "On GitHub Since", value: "2022" },
];
