// -----------------------------------------------------------------------------
// Central content file — edit everything about the site from here.
// -----------------------------------------------------------------------------

export const personal = {
  name: "Nishan Adhikari",
  role: "Software Engineer",
  // Short punchy line under the name
  tagline: "I build things across the stack — from neural nets in C to real-time systems and ML pipelines.",
  // Longer about paragraph(s)
  about: [
    "I'm a software engineer who likes going low: sockets, C, machine-learning internals, and the security side of networks. I enjoy understanding how things actually work under the hood, then building tools on top of that knowledge.",
    "I'm always curious about learning new technologies, solving challenging problems, and creating software that's both practical and efficient. I enjoy turning complex ideas into real-world applications while continuously improving my skills as a developer.",
  ],
  location: "Nepal",
  status: "Online",
  email: "adhikarin537@gmail.com",
  resumeUrl: "", // e.g. "/nishan-cv.pdf" — drop the PDF in /public
  socials: {
    github: "https://github.com/nishanadhikari1",
    linkedin: "https://www.linkedin.com/in/nishanadhikari1",
    twitter: "",  // optional
  },
};

export const stats = [
  { label: "Public Repos", value: "11+" },
  { label: "Core Languages", value: "5" },
  { label: "Domains", value: "Security · ML · Systems" },
];

// Grouped skills (shown as clusters) + a flat list feeds the marquee ticker
export const skillGroups = [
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
    items: ["FastAPI", "Flask", "Django", "MongoDB", "MySQL", "SQLite"],
  },
  {
    title: "ML & Systems",
    items: ["XGBoost", "Scikit-learn", "NumPy", "MLflow", "ZenML", "Scapy", "Linux", "Git"],
  },
];

export const projects = [
  {
    name: "NIDS",
    subtitle: "Network Intrusion Detection System",
    category: "Security · ML",
    description:
      "A multi-engine intrusion detection system that fuses three approaches: signature matching for known payloads (SQLi, XSS, command injection), a behavioral engine for port scans / DoS / SYN floods, and an XGBoost model trained on CIC-IDS2017 to catch subtler anomalies. Real-time packet capture with Scapy, a live React dashboard, and SQLite logging.",
    tags: ["Python", "FastAPI", "XGBoost", "Scapy", "React"],
    href: "https://github.com/nishanadhikari1/nids",
    featured: true,
  },
  {
    name: "Chat-Room",
    subtitle: "Real-time C++ chat server",
    category: "Systems · Networking",
    description:
      "A real-time chat application where multiple clients connect to a central server and message each other over TCP sockets. The server manages concurrent client connections and relays messages between them — a compact study in low-level networking.",
    tags: ["C++", "TCP Sockets", "Concurrency", "Networking"],
    href: "https://github.com/nishanadhikari1/Chat-Room",
    featured: true,
  },
  {
    name: "AdaptiveFit",
    subtitle: "Inclusive fitness app",
    category: "Mobile · Full-Stack",
    description:
      "A fitness app designed for people with physical disabilities — personalized workout plans tuned to individual ability, progress tracking with streaks, Google auth, and community support. Accessibility-first design built with React Native and Appwrite.",
    tags: ["React Native", "Expo", "Appwrite", "TypeScript"],
    href: "https://github.com/nishanadhikari1/adaptivefit",
    featured: true,
  },
];

export const nav = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];
