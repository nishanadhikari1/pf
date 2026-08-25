export const personal = {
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
  socials: {
    github: "https://github.com/nishanadhikari1",
    linkedin: "https://www.linkedin.com/in/nishanadhikari1",
  },
};

// Short, numeric stats — rendered as a row. Keep values terse so the grid
// stays even; longer facts belong in `focus` below.
export const stats = [
  { label: "Public Repos", value: "11+" },
  { label: "Core Languages", value: "5" },
  { label: "Years Coding", value: "5+" },
];

export const focus = ["Security", "Machine Learning", "Systems"];

// Lines typed out by the hero terminal.
export const heroScript = [
  { cmd: "whoami", out: `${personal.name} · ${personal.role}` },
  { cmd: "cat tagline", out: personal.tagline },
  { cmd: "echo $STACK", out: "C · C++ · Python · TypeScript · ML" },
];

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

export const projects = [
  {
    name: "NIDS",
    subtitle: "Network Intrusion Detection System",
    category: "Security · ML",
    description:
      "A multi-engine intrusion detection system that fuses three approaches: signature matching for known payloads (SQLi, XSS, command injection), a behavioral engine for port scans / DoS / SYN floods, and an XGBoost model trained on CIC-IDS2017 to catch subtler anomalies. Real-time packet capture with Scapy, a live React dashboard, and SQLite logging.",
    tags: ["Python", "FastAPI", "XGBoost", "Scapy", "React", "SQLite"],
    href: "https://github.com/nishanadhikari1/nids",
    featured: true,
  },
  {
    name: "Chat-Room",
    subtitle: "Real-time C++ chat server",
    category: "Systems · Networking",
    description:
      "A real-time chat application where multiple clients connect to a central server and message each other over TCP sockets. The server manages concurrent client connections and relays messages between them — a compact study in low-level networking.",
    tags: ["C++", "TCP Sockets", "Concurrency", "Networking", "epoll"],
    href: "https://github.com/nishanadhikari1/Chat-Room",
    featured: true,
  },
  {
    name: "AdaptiveFit",
    subtitle: "Inclusive fitness app",
    category: "Mobile · Full-Stack",
    description:
      "A fitness app designed for people with physical disabilities — personalized workout plans tuned to individual ability, progress tracking with streaks, Google auth, and community support. Accessibility-first design built with React Native and Appwrite.",
    tags: ["React Native", "Expo", "Appwrite", "TypeScript", "Accessibility"],
    href: "https://github.com/nishanadhikari1/adaptivefit",
    featured: true,
  },
  {
    name: "NeuralNet-C",
    subtitle: "Neural network from scratch in C",
    category: "ML · Systems",
    description:
      "A feedforward neural network implementation in pure C with backpropagation, supporting multiple activation functions, customizable architectures, and MNIST digit classification. No external ML libraries — just math and memory management.",
    tags: ["C", "Machine Learning", "Backpropagation", "MNIST", "Math"],
    href: "https://github.com/nishanadhikari1/NeuralNet-C",
    featured: true,
  },
  {
    name: "Packet-Analyzer",
    subtitle: "CLI network packet analyzer",
    category: "Systems · Security",
    description:
      "A terminal-based packet capture and analysis tool using libpcap. Supports protocol dissection (TCP, UDP, ICMP, HTTP, DNS), filtering with BPF syntax, and export to PCAP/JSON. Built to understand network internals.",
    tags: ["C", "libpcap", "Networking", "BPF", "Protocol Analysis"],
    href: "https://github.com/nishanadhikari1/Packet-Analyzer",
    featured: false,
  },
  {
    name: "Distributed-Task-Queue",
    subtitle: "Redis-backed job queue",
    category: "Backend · Systems",
    description:
      "A distributed task queue with priority scheduling, retries, dead-letter handling, and horizontal scaling. Workers written in Python, coordination via Redis streams. Includes a monitoring dashboard.",
    tags: ["Python", "Redis", "FastAPI", "Docker", "Observability"],
    href: "https://github.com/nishanadhikari1/Distributed-Task-Queue",
    featured: false,
  },
];

export const blogPosts = [
  {
    slug: "writing-neural-net-in-c",
    title: "Writing a Neural Network from Scratch in C",
    date: "2024-11-15",
    excerpt:
      "No frameworks, no automatic differentiation — just matrices, calculus, and memory management. What I learned implementing backprop by hand.",
    tags: ["C", "Machine Learning", "Math"],
    readTime: "12 min",
  },
  {
    slug: "building-nids",
    title: "Building a Multi-Engine Network IDS",
    date: "2024-09-22",
    excerpt:
      "Combining signature matching, behavioral analysis, and ML into a single detection pipeline. Lessons from processing 10Gbps+ traffic.",
    tags: ["Security", "Python", "XGBoost", "Scapy"],
    readTime: "15 min",
  },
  {
    slug: "tcp-chat-server-cpp",
    title: "A TCP Chat Server in Modern C++",
    date: "2024-07-08",
    excerpt:
      "Exploring epoll, non-blocking I/O, and coroutine-based concurrency for handling thousands of simultaneous connections.",
    tags: ["C++", "Networking", "Concurrency", "epoll"],
    readTime: "10 min",
  },
  {
    slug: "accessible-mobile-apps",
    title: "Designing for Accessibility in React Native",
    date: "2024-05-14",
    excerpt:
      "Lessons from building AdaptiveFit — screen readers, dynamic type, contrast, and motor impairment considerations.",
    tags: ["React Native", "Accessibility", "Expo", "Design"],
    readTime: "8 min",
  },
  {
    slug: "ebpf-observability",
    title: "Getting Started with eBPF for Observability",
    date: "2024-03-30",
    excerpt:
      "Running sandboxed programs in the Linux kernel to trace syscalls, network packets, and function calls without modifying application code.",
    tags: ["Linux", "eBPF", "Observability", "Systems"],
    readTime: "18 min",
  },
];

// Section order drives both the header nav and the section numbering.
export const sections = [
  { id: "about", label: "about" },
  { id: "skills", label: "skills" },
  { id: "work", label: "work" },
  { id: "writing", label: "writing" },
  { id: "contact", label: "contact" },
];
