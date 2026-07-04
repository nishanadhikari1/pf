"use client";

import { useEffect, useRef } from "react";

/**
 * 3D "flying through code" background. A volume of monospace glyphs is
 * perspective-projected and continuously streams toward the camera; the
 * vanishing point drifts with the pointer for a parallax depth effect.
 * Sits behind everything, with the grid + radial fade layered on top.
 */
const CHARS = "01{}<>/[]();=+*#$&|~".split("");
const pick = (a) => a[(Math.random() * a.length) | 0];

export default function Background() {
  const ref = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let w = 0,
      h = 0,
      dpr = 1,
      cx = 0,
      cy = 0,
      F = 320;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = window.innerWidth * dpr;
      h = canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      cx = w / 2;
      cy = h / 2;
      F = 340 * dpr;
    };
    resize();
    window.addEventListener("resize", resize);

    let mx = 0,
      my = 0;
    const onMove = (e) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove);

    // theme-aware glyph colour (deeper + fainter green on light)
    const themeInfo = () =>
      document.documentElement.classList.contains("dark")
        ? { color: "#34d399", alpha: 1 }
        : { color: "#0a7a45", alpha: 0.5 };
    let theme = themeInfo();
    const themeObs = new MutationObserver(() => {
      theme = themeInfo();
    });
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const DEPTH = () => 1700 * dpr;
    const make = () => ({
      x: (Math.random() - 0.5) * 2400 * dpr,
      y: (Math.random() - 0.5) * 2400 * dpr,
      z: Math.random() * DEPTH() + 60 * dpr,
      char: pick(CHARS),
    });
    const N = 190;
    let field = Array.from({ length: N }, make);

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const ox = mx * 300 * dpr;
      const oy = my * 300 * dpr;
      for (const s of field) {
        const k = F / s.z;
        const px = cx + (s.x - ox) * k;
        const py = cy + (s.y - oy) * k;
        if (px < -60 || px > w + 60 || py < -60 || py > h + 60) continue;
        const size = Math.max(1, 30 * dpr * k * 0.42);
        const a = Math.min(0.55, (1 - s.z / DEPTH()) * 0.6) * theme.alpha;
        if (a <= 0.02) continue;
        ctx.globalAlpha = a;
        ctx.fillStyle = theme.color;
        ctx.font = `${size}px ui-monospace, monospace`;
        ctx.fillText(s.char, px, py);
      }
      ctx.globalAlpha = 1;
    };

    if (reduce) {
      draw();
      return () => {
        themeObs.disconnect();
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onMove);
      };
    }

    let raf;
    const loop = () => {
      for (const s of field) {
        s.z -= 2.3 * dpr;
        if (s.z < 40 * dpr) {
          const n = make();
          n.z = DEPTH();
          Object.assign(s, n);
        }
      }
      draw();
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
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-bg"
    >
      <canvas ref={ref} className="absolute inset-0" />
      <div className="absolute inset-0 bg-grid opacity-40" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 38%, transparent 0%, var(--bg) 82%)",
        }}
      />
    </div>
  );
}
