"use client";

import { useEffect, useRef } from "react";

/**
 * ASCII code-rain cursor trail. As the pointer moves it emits streams of
 * monospace glyphs that fall + fade like decrypting code. Each glyph has a
 * pseudo-depth (z) driving its size, blur and alpha, and occasionally mutates
 * to a new character for a "scrambling" effect. Pure canvas for performance.
 */
const GREENS_DARK = ["#34d399", "#10b981", "#22c55e", "#4ade80", "#6ee7b7"];
const GREENS_LIGHT = ["#0a7a45", "#08894b", "#0f766e", "#15803d", "#047857"];
const CHARS =
  "01<>/\\[]{}()=+*#$%&|;:~^?!ABCDEFabcdef0123456789λΣ".split("");
const pick = (a) => a[(Math.random() * a.length) | 0];

export default function CursorTrail() {
  const ref = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduce) return;

    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let w = 0,
      h = 0,
      dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = window.innerWidth * dpr;
      h = canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
    };
    resize();
    window.addEventListener("resize", resize);

    // theme-aware palette (deeper greens on light so glyphs don't look neon)
    const greens = () =>
      document.documentElement.classList.contains("dark")
        ? GREENS_DARK
        : GREENS_LIGHT;
    let pal = greens();
    const themeObs = new MutationObserver(() => {
      pal = greens();
    });
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    let parts = [];
    let last = 0,
      lx = 0,
      ly = 0;

    const spawn = (cx, cy) => {
      const now = performance.now();
      const dx = cx - lx,
        dy = cy - ly;
      lx = cx;
      ly = cy;
      if (now - last < 11) return;
      last = now;
      const speed = Math.min(Math.hypot(dx, dy), 44);
      const n = 1 + Math.floor(speed / 7);
      for (let i = 0; i < n; i++) {
        const z = 0.5 + Math.random() * 1.7; // depth: smaller = closer
        parts.push({
          x: cx * dpr + (Math.random() - 0.5) * 12 * dpr,
          y: cy * dpr + (Math.random() - 0.5) * 12 * dpr,
          vx: (Math.random() - 0.5) * 0.4 * dpr - dx * 0.015 * dpr,
          vy: (0.5 + Math.random() * 1.3) * dpr,
          z,
          life: 1,
          decay: 0.005 + Math.random() * 0.012,
          size: ((11 + Math.random() * 8) / z) * dpr,
          color: pick(pal),
          char: pick(CHARS),
          mut: Math.random() * 0.18,
        });
      }
      if (parts.length > 460) parts = parts.slice(-460);
    };

    const onMove = (e) => spawn(e.clientX, e.clientY);
    window.addEventListener("pointermove", onMove);

    let raf;
    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      // far first so near glyphs draw on top
      parts.sort((a, b) => b.z - a.z);
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.02 * dpr;
        p.life -= p.decay;
        if (Math.random() < p.mut) p.char = pick(CHARS);
        const a = Math.max(0, p.life) * (1.25 - p.z * 0.42);
        if (a <= 0) continue;
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 9 / p.z;
        ctx.font = `${p.size}px ui-monospace, "JetBrains Mono", monospace`;
        ctx.fillText(p.char, p.x, p.y);
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      parts = parts.filter((p) => p.life > 0 && p.y < h + 40);
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      themeObs.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}
