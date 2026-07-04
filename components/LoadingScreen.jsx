"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import WireCube from "./WireCube";

/**
 * Cinematic 3D boot: a wireframe reactor cube spins up while a launch script
 * types itself and streams output, charge ramps to 100%, a countdown fires,
 * then the whole scene WARPS (scale + blur) into the site.
 */
export default function LoadingScreen({ onComplete }) {
  const [lines, setLines] = useState([]);
  const [typing, setTyping] = useState("");
  const [charge, setCharge] = useState(null);
  const [count, setCount] = useState(null);
  const [warp, setWarp] = useState(false);
  const doneRef = useRef(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onComplete?.();
  };

  const spun = charge !== null || count !== null || warp;

  useEffect(() => {
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduce) {
      finish();
      return;
    }

    let alive = true;
    const timers = new Set();
    const wait = (fn, ms) => {
      const t = setTimeout(() => {
        timers.delete(t);
        if (alive) fn();
      }, ms);
      timers.add(t);
    };

    const typeCmd = (text, next) => {
      let n = 0;
      const tick = () => {
        n += 1;
        setTyping(text.slice(0, n));
        if (n < text.length) wait(tick, 18);
        else {
          setLines((l) => [...l, { t: text, c: "cmd" }]);
          setTyping("");
          wait(next, 110);
        }
      };
      tick();
    };

    const stream = (arr, next, i = 0) => {
      setLines((l) => [...l, arr[i]]);
      if (i + 1 < arr.length) wait(() => stream(arr, next, i + 1), 85);
      else wait(next, 110);
    };

    const run = () =>
      typeCmd("./boot.sh --3d", () =>
        stream(
          [
            { t: "initializing render core…", c: "sys" },
            { t: "[ok] geometry buffers mapped", c: "ok" },
            { t: "[ok] projection matrix armed", c: "ok" },
            { t: "[ok] intrusion sensors online", c: "ok" },
          ],
          () =>
            typeCmd("reactor --charge", () => {
              setCharge(0);
              let p = 0;
              const burn = () => {
                p += 5;
                setCharge(Math.min(100, p));
                if (p < 100) wait(burn, 28);
                else
                  wait(() => {
                    setCharge(null);
                    setCount(3);
                    wait(() => setCount(2), 620);
                    wait(() => setCount(1), 1240);
                    wait(() => {
                      setCount(null);
                      setWarp(true);
                    }, 1860);
                    wait(finish, 2900);
                  }, 220);
              };
              burn();
            })
        )
      );

    wait(run, 200);
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
  }, []);

  const lineClass = (c) =>
    c === "ok"
      ? "text-accent"
      : c === "sys"
        ? "text-muted opacity-80"
        : "text-text";

  return (
    <motion.div
      className="scene fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-bg px-6"
      animate={warp ? { scale: 1.5, opacity: 0, filter: "blur(14px)" } : {}}
      transition={{ duration: 0.9, ease: [0.5, 0, 0.75, 0] }}
      onClick={() => {
        setWarp(true);
        setTimeout(finish, 500);
      }}
    >
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />

      <div className="d3 relative w-full max-w-md">
        {/* wireframe reactor cube */}
        <motion.div
          className="relative mx-auto mb-6 grid h-28 place-items-center"
          animate={
            warp
              ? { scale: 2.4, opacity: 0 }
              : spun
                ? { y: [0, -3, 0, 3, 0] }
                : { y: 0 }
          }
          transition={
            warp
              ? { duration: 0.8, ease: [0.5, 0, 0.75, 0] }
              : spun
                ? { duration: 0.5, repeat: Infinity }
                : { duration: 0.4 }
          }
        >
          <div
            className="absolute h-24 w-24 rounded-full blur-2xl"
            style={{ background: "var(--glow)" }}
          />
          <WireCube size={spun ? 82 : 70} spin={spun ? 3.5 : 11} />
        </motion.div>

        {/* terminal window */}
        <div className="glow-ring holo overflow-hidden rounded-xl border border-border bg-surface/70 backdrop-blur-sm">
          <div className="flex items-center gap-1.5 border-b border-border px-3 py-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-accent" />
            <span className="ml-1 font-mono text-[10px] text-muted">
              nishan@reactor: ~
            </span>
          </div>

          <div className="min-h-[168px] space-y-1 p-4 font-mono text-[13px] leading-relaxed">
            {lines.map((l, i) => (
              <p key={i} className={lineClass(l.c)}>
                {l.c === "cmd" ? (
                  <>
                    <span className="text-accent">$</span> {l.t}
                  </>
                ) : (
                  l.t
                )}
              </p>
            ))}

            {typing && (
              <p className="text-text">
                <span className="text-accent">$</span> {typing}
                <span className="caret h-4" />
              </p>
            )}

            {charge !== null && (
              <div className="pt-1">
                <div className="mb-1 flex justify-between text-[11px] uppercase tracking-widest text-muted">
                  <span>reactor charge</span>
                  <span className="text-accent">{charge}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-accent to-accent-2"
                    style={{ width: `${charge}%` }}
                  />
                </div>
              </div>
            )}

            {count !== null && (
              <div className="flex items-center gap-2 pt-1 text-text">
                <span className="text-accent">$</span> warp in
                <AnimatePresence mode="popLayout">
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0, rotateX: -90 }}
                    animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                    exit={{ scale: 1.8, opacity: 0, rotateX: 90 }}
                    transition={{ duration: 0.3 }}
                    className="text-gradient text-xl font-bold"
                  >
                    {count}
                  </motion.span>
                </AnimatePresence>
              </div>
            )}

            {warp && (
              <motion.p
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                className="accent-glow neon pt-1 text-lg font-bold tracking-[0.3em] text-accent"
              >
                &gt;&gt; ENGAGE
              </motion.p>
            )}
          </div>
        </div>

        <p className="mt-3 text-center text-[10px] uppercase tracking-widest text-muted/60">
          click to skip
        </p>
      </div>
    </motion.div>
  );
}
