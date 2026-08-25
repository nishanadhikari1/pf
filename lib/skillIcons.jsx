// Maps each skill name -> an official brand logo (Simple Icons via react-icons).
// `color` is the brand hex; `adaptive: true` means "use the theme text color"
// for logos that are pure black/near-black and would vanish in dark mode.
// Tools without an official mark fall back to a meaningful Lucide glyph.

import {
  SiC,
  SiCplusplus,
  SiPython,
  SiJavascript,
  SiTypescript,
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiTailwindcss,
  SiFastapi,
  SiFlask,
  SiDjango,
  SiMongodb,
  SiMysql,
  SiSqlite,
  SiPostgresql,
  SiRedis,
  SiDocker,
  SiKubernetes,
  SiScikitlearn,
  SiNumpy,
  SiMlflow,
  SiLinux,
  SiGit,
  SiExpo,
  SiAppwrite,
} from "react-icons/si";
import { Boxes, Radar, Workflow, Cpu, Activity } from "lucide-react";

export const skillIcons = {
  C: { Icon: SiC, adaptive: true },
  "C++": { Icon: SiCplusplus, color: "#00599C" },
  Python: { Icon: SiPython, color: "#3776AB" },
  JavaScript: { Icon: SiJavascript, color: "#F7DF1E" },
  TypeScript: { Icon: SiTypescript, color: "#3178C6" },

  React: { Icon: SiReact, color: "#61DAFB" },
  "Next.js": { Icon: SiNextdotjs, adaptive: true },
  "React Native": { Icon: SiReact, color: "#61DAFB" },
  "Node.js": { Icon: SiNodedotjs, color: "#5FA04E" },
  "Tailwind CSS": { Icon: SiTailwindcss, color: "#06B6D4" },
  Expo: { Icon: SiExpo, adaptive: true },
  Appwrite: { Icon: SiAppwrite, color: "#FD366E" },

  FastAPI: { Icon: SiFastapi, color: "#009688" },
  Flask: { Icon: SiFlask, adaptive: true },
  Django: { Icon: SiDjango, color: "#44B78B" },
  MongoDB: { Icon: SiMongodb, color: "#47A248" },
  MySQL: { Icon: SiMysql, color: "#4479A1" },
  SQLite: { Icon: SiSqlite, color: "#0F80CC" },
  PostgreSQL: { Icon: SiPostgresql, color: "#4169E1" },
  Redis: { Icon: SiRedis, color: "#FF4438" },

  XGBoost: { Icon: Boxes, color: "#22C55E" },
  "Scikit-learn": { Icon: SiScikitlearn, color: "#F7931E" },
  NumPy: { Icon: SiNumpy, color: "#4DABCF" },
  MLflow: { Icon: SiMlflow, color: "#0194E2" },
  ZenML: { Icon: Workflow, color: "#7A3EF7" },
  Scapy: { Icon: Radar, color: "#22C55E" },
  Linux: { Icon: SiLinux, color: "#FCC624" },
  Git: { Icon: SiGit, color: "#F05032" },
  Docker: { Icon: SiDocker, color: "#2496ED" },
  Kubernetes: { Icon: SiKubernetes, color: "#326CE5" },
  eBPF: { Icon: Activity, adaptive: true },
};

// Fallback for any skill name not present above.
export const fallbackIcon = { Icon: Cpu, adaptive: true };
