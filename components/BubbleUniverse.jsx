"use client";

import { useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowLeft, ArrowUpRight, Mail, MapPin } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { CiLinkedin } from "react-icons/ci";
import { personal, stats, skillGroups, projects } from "@/lib/data";
import { skillIcons, fallbackIcon } from "@/lib/skillIcons";

// nav nodes — code/terminal "data bubbles", each floating at its own 3D depth (z, px)
const TABS = [
  { id: "about", file: "about.md", cmd: "cat ~/about", hint: "who I am", pos: { x: 24, y: 32 }, depth: 30, scale: 0.92 },
  { id: "skills", file: "skills.json", cmd: "cat skills", hint: "languages & tools", pos: { x: 76, y: 28 }, depth: 46, scale: 1.06 },
  { id: "projects", file: "projects/", cmd: "ls projects", hint: "what I've built", pos: { x: 27, y: 72 }, depth: 24, scale: 0.9 },
  { id: "contact", file: "contact.sh", cmd: "./contact", hint: "get in touch", pos: { x: 74, y: 70 }, depth: 52, scale: 1.08 },
];
const CORE = { x: 50, y: 50 };

// faint drifting code tokens in the background
const AMBIENT = [
  { c: "{ }", x: 12, y: 20, s: 22, d: 0 },
  { c: "</>", x: 86, y: 14, s: 26, d: 1.6 },
  { c: "( )", x: 67, y: 84, s: 20, d: 3.1 },
  { c: "[ ]", x: 16, y: 82, s: 24, d: 2 },
  { c: "=>", x: 50, y: 9, s: 18, d: 4.2 },
  { c: "0x1F", x: 91, y: 52, s: 15, d: 0.8 },
  { c: "//", x: 7, y: 50, s: 22, d: 2.6 },
  { c: "::", x: 58, y: 91, s: 20, d: 1.2 },
  { c: "fn()", x: 40, y: 40, s: 15, d: 3.5 },
  { c: "&&", x: 82, y: 66, s: 18, d: 2.1 },
];

function Dots() {
  return (
    <span className="flex items-center gap-1">
      <span className="h-2 w-2 rounded-full bg-red-400/70" />
      <span className="h-2 w-2 rounded-full bg-yellow-400/70" />
      <span className="h-2 w-2 rounded-full bg-accent" />
    </span>
  );
}

/* ---------------------------------------------------------------- */
function useParallax() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 55, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 55, damping: 18, mass: 0.6 });
  useEffect(() => {
    const onMove = (e) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my]);
  return { sx, sy };
}

// Self-contained 3D tilt (single element, own perspective — no nested
// preserve-3d, so pointer hit-testing stays correct).
function Tilt({ children, className, max = 16, onClick }) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const s = useMotionValue(1);
  const srx = useSpring(rx, { stiffness: 220, damping: 15 });
  const sry = useSpring(ry, { stiffness: 220, damping: 15 });
  const ss = useSpring(s, { stiffness: 220, damping: 18 });
  const handle = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * max);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * max);
    s.set(1.04);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
    s.set(1);
  };
  return (
    <motion.div
      onMouseMove={handle}
      onMouseLeave={reset}
      onClick={onClick}
      style={{ rotateX: srx, rotateY: sry, scale: ss, transformPerspective: 900 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ---------------------------------------------------------------- */
export default function BubbleUniverse() {
  const [active, setActive] = useState(null);
  const { sx, sy } = useParallax();

  return (
    <div className="relative z-10 h-screen w-full overflow-hidden">
      <Field parallax={{ sx, sy }} active={active} onOpen={setActive} />
      <AnimatePresence>
        {active !== null && (
          <Detail key="detail" active={active} onSwitch={setActive} onBack={() => setActive(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

/* Live core terminal — types real commands on a loop so the centrepiece
   feels alive instead of static. */
const CORE_SCRIPT = [
  { cmd: "whoami", out: personal.name },
  { cmd: "cat role", out: personal.role },
  { cmd: "cat location", out: personal.location },
  { cmd: "echo $STACK", out: "C · C++ · Python · ML" },
  { cmd: "cat status", out: personal.status },
];
function LiveCore() {
  const [lines, setLines] = useState([]);
  const [typing, setTyping] = useState("");

  useEffect(() => {
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let alive = true;
    const timers = new Set();
    const wait = (fn, ms) => {
      const t = setTimeout(() => {
        timers.delete(t);
        if (alive) fn();
      }, ms);
      timers.add(t);
    };
    const push = (line) => setLines((l) => [...l, line].slice(-4));
    let idx = 0;
    const runOne = () => {
      const step = CORE_SCRIPT[idx % CORE_SCRIPT.length];
      idx += 1;
      if (reduce) {
        push({ t: step.cmd, c: "cmd" });
        push({ t: step.out, c: "out" });
        wait(runOne, 1500);
        return;
      }
      let n = 0;
      const tick = () => {
        n += 1;
        setTyping(step.cmd.slice(0, n));
        if (n < step.cmd.length) wait(tick, 55);
        else {
          setTyping("");
          push({ t: step.cmd, c: "cmd" });
          wait(() => {
            push({ t: step.out, c: "out" });
            wait(runOne, 1700);
          }, 240);
        }
      };
      tick();
    };
    wait(runOne, 500);
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="glow-ring holo w-56 overflow-hidden rounded-xl border border-accent/40 bg-surface/80 backdrop-blur-md sm:w-64">
      <div className="flex items-center gap-2 border-b border-border px-3 py-2">
        <Dots />
        <span className="ml-1 font-mono text-[10px] text-muted">nishan@dev: ~</span>
      </div>
      <div className="flex h-[128px] flex-col justify-end px-4 py-3 font-mono text-xs leading-relaxed">
        {lines.map((l, i) => (
          <p key={i} className={l.c === "cmd" ? "text-text" : "text-accent-2"}>
            {l.c === "cmd" ? (
              <>
                <span className="text-accent">$</span> {l.t}
              </>
            ) : (
              l.t
            )}
          </p>
        ))}
        <p className="text-text">
          <span className="text-accent">$</span> {typing}
          <span className="caret h-3.5" />
        </p>
      </div>
    </div>
  );
}

/* ---- FIELD ---- */
function Field({ parallax, active, onOpen }) {
  const { sx, sy } = parallax;
  const rotX = useTransform(sy, (v) => v * -18);
  const rotY = useTransform(sx, (v) => v * 18);

  return (
    <div className="scene absolute inset-0">
      <motion.div
        style={{ rotateX: rotX, rotateY: rotY }}
        animate={{
          scale: active ? 0.9 : 1,
          opacity: active ? 0.15 : 1,
          filter: active ? "blur(4px)" : "blur(0px)",
        }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0"
      >
      {/* ambient code tokens */}
      {AMBIENT.map((a, i) => (
        <span
          key={i}
          className="animate-float absolute -translate-x-1/2 -translate-y-1/2 select-none font-mono text-accent/10"
          style={{ left: `${a.x}%`, top: `${a.y}%`, fontSize: a.s, animationDelay: `${a.d}s` }}
        >
          {a.c}
        </span>
      ))}

      {/* connectors */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {TABS.map((t, i) => {
          const startX = CORE.x;
          const startY = CORE.y;
          const endX = t.pos.x;
          const endY = t.pos.y;
          const dx = endX - startX;
          const dy = endY - startY;
          const distance = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
          const anchorRadius = 8;
          const anchorX = startX + (dx / distance) * anchorRadius;
          const anchorY = startY + (dy / distance) * anchorRadius;
          const baseFactor = 0.26;
          const perpFactor = 0.24;
          const control1X = anchorX + dx * baseFactor - dy * perpFactor;
          const control1Y = anchorY + dy * baseFactor + dx * perpFactor;
          const control2X = anchorX + dx * (baseFactor * 2.5) + dy * perpFactor;
          const control2Y = anchorY + dy * (baseFactor * 2.5) - dx * perpFactor;
          const path = `M${anchorX},${anchorY} C${control1X},${control1Y} ${control2X},${control2Y} ${endX},${endY}`;
          return (
            <g key={t.id}>
              <motion.path
                id={`conn-${t.id}`}
                d={path}
                fill="none"
                stroke="var(--accent)"
                strokeOpacity="0.55"
                strokeWidth="0.26"
                strokeLinecap="round"
                strokeDasharray="3 2"
                vectorEffect="non-scaling-stroke"
                style={{ filter: "drop-shadow(0 0 8px var(--glow))" }}
                animate={{ strokeDashoffset: [0, -10] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
              />
              {/* data packet flowing core → node */}
              <circle
                r="0.7"
                fill="var(--accent)"
                style={{ filter: "drop-shadow(0 0 2px var(--accent))" }}
              >
                <animateMotion
                  dur="3s"
                  begin={`${i * 0.7}s`}
                  repeatCount="indefinite"
                >
                  <mpath href={`#conn-${t.id}`} />
                </animateMotion>
              </circle>
            </g>
          );
        })}
      </svg>

      {/* live core terminal */}
      <Node leftPct={CORE.x} topPct={CORE.y} depth={12} floatDelay={0} sx={sx} sy={sy}>
        <LiveCore />
      </Node>

      {/* tab terminals */}
      {TABS.map((t, i) => (
        <Node key={t.id} leftPct={t.pos.x} topPct={t.pos.y} depth={t.depth} scale={t.scale} floatDelay={0.6 * (i + 1)} sx={sx} sy={sy}>
          <Tilt onClick={() => onOpen(t.id)}>
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15 + i * 0.1, type: "spring", stiffness: 200, damping: 16 }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.96 }}
              className="group relative w-40 cursor-pointer overflow-hidden rounded-xl border border-border bg-surface/70 text-left backdrop-blur-md transition-colors hover:border-accent/70 sm:w-44"
            >
              <span className="pointer-events-none absolute inset-0 bg-accent/10 opacity-0 blur-md transition-opacity group-hover:opacity-100" />
              <div className="relative flex items-center gap-2 border-b border-border px-3 py-1.5">
                <Dots />
                <span className="ml-0.5 font-mono text-[9px] text-muted">{t.file}</span>
              </div>
              <div className="relative px-3 py-2.5 font-mono text-xs">
                <p>
                  <span className="text-accent">$</span>{" "}
                  <span className="text-text group-hover:text-accent">{t.cmd}</span>
                </p>
                <p className="mt-1 text-[10px] text-muted">// {t.hint}</p>
              </div>
            </motion.button>
          </Tilt>
        </Node>
      ))}

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: active ? 0 : 1 }}
        transition={{ delay: 0.6 }}
        className="pointer-events-none absolute inset-x-0 bottom-8 text-center font-mono text-xs text-muted"
      >
        <span className="text-accent">◉</span> online
      </motion.p>
      </motion.div>
    </div>
  );
}

function Node({ leftPct, topPct, depth = 24, scale = 1, floatDelay = 0, sx, sy, children }) {
  // Depth via 2D pointer-parallax + scale (no translateZ/preserve-3d, so the
  // clickable area stays where it's painted).
  const x = useTransform(sx, (v) => v * depth);
  const y = useTransform(sy, (v) => v * depth);
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${leftPct}%`, top: `${topPct}%` }}
    >
      <motion.div style={{ x, y }}>
        <motion.div style={{ scale }}>
          <motion.div
            animate={{ y: [0, -10, 0, 10, 0], rotateZ: [0, 1.2, 0, -1.2, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: floatDelay }}
            className="relative"
          >
            {children}
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ---- DETAIL OVERLAY ---- */
function Detail({ active, onSwitch, onBack }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="absolute inset-0 z-20 flex flex-col bg-bg/50 backdrop-blur-md"
    >
      <div className="flex items-center justify-center gap-3 px-4 pt-20 sm:pt-6">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface/70 px-3.5 py-2 font-mono text-xs text-text transition-colors hover:border-accent/60 hover:text-accent"
        >
          <ArrowLeft size={14} /> field
        </button>
        <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-lg border border-border bg-surface/70 p-1.5 backdrop-blur-md">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => onSwitch(t.id)}
              className={`rounded-md px-3.5 py-1.5 font-mono text-xs transition-colors ${
                active === t.id ? "bg-accent text-accent-contrast" : "text-muted hover:text-accent"
              }`}
            >
              {t.id}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-8 sm:px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-5xl"
          >
            {active === "about" && <AboutBubbles />}
            {active === "skills" && <SkillBubbles />}
            {active === "projects" && <ProjectCards />}
            {active === "contact" && <ContactBubbles />}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

const cluster = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const pop = {
  hidden: { opacity: 0, scale: 0.7, y: 24, rotateX: -40 },
  show: { opacity: 1, scale: 1, y: 0, rotateX: 0, transition: { type: "spring", stiffness: 220, damping: 20 } },
};

function Title({ file }) {
  return (
    <h2 className="mb-8 text-center font-mono text-xl font-bold sm:text-2xl">
      <span className="text-muted">$</span> cat{" "}
      <span className="text-accent">{file}</span>
    </h2>
  );
}

// small terminal card shell
function CodeCard({ title, className = "", children }) {
  return (
    <div className={`overflow-hidden rounded-xl border border-border bg-surface/70 backdrop-blur-md ${className}`}>
      <div className="flex items-center gap-2 border-b border-border px-3 py-2">
        <Dots />
        <span className="ml-0.5 font-mono text-[10px] text-muted">{title}</span>
      </div>
      {children}
    </div>
  );
}

function AboutBubbles() {
  const chips = [
    { k: "location", v: personal.location, icon: <MapPin size={13} /> },
    { k: "status", v: personal.status },
    ...stats.map((s) => ({ k: s.label.toLowerCase().replace(/\s+/g, "_"), v: s.value })),
  ];
  return (
    <motion.div variants={cluster} initial="hidden" animate="show">
      <Title file="about.md" />
      <div className="grid gap-5 [perspective:1200px] lg:grid-cols-[1.4fr_1fr]">
        <motion.div variants={pop}>
          <CodeCard title="about.md" className="glow-ring border-accent/30">
            <div className="p-6">
              <p className="font-mono text-sm text-accent">$ whoami</p>
              <div className="mt-3 space-y-4 text-base leading-relaxed text-muted">
                {personal.about.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          </CodeCard>
        </motion.div>

        <div className="flex flex-wrap content-start gap-3 [perspective:1000px]">
          {chips.map((c) => (
            <motion.div
              key={c.k}
              variants={pop}
              whileHover={{ scale: 1.05, y: -3 }}
              className="flex min-w-[8rem] flex-1 flex-col items-center justify-center rounded-lg border border-border bg-surface/70 p-4 text-center backdrop-blur-md"
            >
              <span className="flex items-center gap-1.5 text-lg font-bold text-gradient">
                {c.icon}
                {c.v}
              </span>
              <span className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted">{c.k}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function SkillBubbles() {
  return (
    <motion.div variants={cluster} initial="hidden" animate="show">
      <Title file="skills.json" />
      <div className="space-y-8">
        {skillGroups.map((group) => (
          <div key={group.title}>
            <p className="mb-3 text-center font-mono text-xs uppercase tracking-widest text-accent">
              // {group.title}
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 [perspective:1000px]">
              {group.items.map((name) => {
                const { Icon, color, adaptive } = skillIcons[name] || fallbackIcon;
                return (
                  <motion.span
                    key={name}
                    variants={pop}
                    whileHover={{ scale: 1.1, y: -3 }}
                    className="flex items-center gap-2 rounded-md border border-border bg-surface/70 px-3.5 py-2 font-mono text-sm text-text backdrop-blur-md"
                    style={{ "--brand": adaptive ? "var(--accent)" : color }}
                  >
                    <Icon aria-hidden className="text-[18px] text-[color:var(--brand)]" />
                    {name}
                  </motion.span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function ProjectCards() {
  return (
    <motion.div variants={cluster} initial="hidden" animate="show">
      <Title file="projects/" />
      <div className="grid gap-6 [perspective:1400px] md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <motion.div key={p.name} variants={pop}>
            <Tilt max={9} className="h-full">
              <a
                href={p.href}
                target="_blank"
                rel="noreferrer"
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface/70 backdrop-blur-md transition-colors hover:border-accent/60"
              >
                <div className="flex items-center gap-2 border-b border-border px-3 py-2">
                  <Dots />
                  <span className="ml-0.5 truncate font-mono text-[10px] text-muted">
                    {p.name.toLowerCase()}
                  </span>
                  <ArrowUpRight size={13} className="ml-auto text-muted group-hover:text-accent" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="w-fit rounded bg-accent/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                    {p.category}
                  </span>
                  <h3 className="mt-3 font-mono text-lg font-bold text-text">{p.name}</h3>
                  <p className="text-sm font-medium text-accent">{p.subtitle}</p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{p.description}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {p.tags.map((t) => (
                      <span key={t} className="rounded border border-border bg-surface-2 px-2 py-1 font-mono text-[10px] text-muted">
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="mt-5 inline-flex items-center gap-2 border-t border-border pt-4 font-mono text-xs text-muted transition-colors group-hover:text-accent">
                    <SiGithub size={14} /> view source
                  </span>
                </div>
              </a>
            </Tilt>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function ContactBubbles() {
  const nodes = [
    { k: "email", v: personal.email, href: `mailto:${personal.email}`, Icon: Mail },
    personal.socials.github && {
      k: "github",
      v: personal.socials.github.replace(/^https?:\/\//, ""),
      href: personal.socials.github,
      Icon: SiGithub,
    },
    personal.socials.linkedin && {
      k: "linkedin",
      v: personal.socials.linkedin.replace(/^https?:\/\//, ""),
      href: personal.socials.linkedin,
      Icon: CiLinkedin,
    },
  ].filter(Boolean);

  return (
    <motion.div variants={cluster} initial="hidden" animate="show">
      <Title file="contact.sh" />
      <motion.p variants={pop} className="mx-auto mb-8 max-w-md text-center text-base leading-relaxed text-muted">
        Currently <span className="text-accent">{personal.status.toLowerCase()}</span>. Open a channel — systems, ML, or just to say hi.
      </motion.p>

      {/* rectangular cards so long emails/links wrap and stay fully visible */}
      <div className="mx-auto grid max-w-md gap-3 [perspective:1200px]">
        {nodes.map(({ k, v, href, Icon }) => (
          <motion.a
            key={k}
            variants={pop}
            whileHover={{ scale: 1.02, x: 3 }}
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            className="group flex items-center gap-3 rounded-xl border border-border bg-surface/70 p-4 backdrop-blur-md transition-colors hover:border-accent/60"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
              <Icon size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-mono text-[10px] uppercase tracking-widest text-muted">{k}</span>
              <span className="block break-all font-mono text-sm text-text">{v}</span>
            </span>
            <ArrowUpRight size={16} className="shrink-0 text-muted transition-colors group-hover:text-accent" />
          </motion.a>
        ))}
      </div>
    </motion.div>
  );
}
