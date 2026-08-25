"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, FileText, Mail } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { CiLinkedin } from "react-icons/ci";

const TYPE_MS = 42;
const AFTER_CMD_MS = 260;
const AFTER_OUT_MS = 620;

// Layout effects warn when server-rendered; fall back to useEffect there.
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Types `script` out once, then stops.
 *
 * Initial state is the *finished* state, so the server sends every line as real
 * text (good for crawlers, and correct without JS). Rewinding happens in a
 * layout effect — before the browser paints — so there is no flash of the
 * completed script.
 */
function useTypedScript(script) {
  const [state, setState] = useState({
    step: script.length,
    typed: "",
    done: true,
  });
  const started = useRef(false);

  useIsomorphicLayoutEffect(() => {
    if (started.current) return;
    started.current = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let alive = true;
    const timers = new Set();
    const wait = (fn, ms) => {
      const t = setTimeout(() => {
        timers.delete(t);
        if (alive) fn();
      }, ms);
      timers.add(t);
    };

    const runStep = (i) => {
      if (i >= script.length) {
        setState({ step: script.length, typed: "", done: true });
        return;
      }
      const { cmd } = script[i];
      let n = 0;
      const tick = () => {
        n += 1;
        setState({ step: i, typed: cmd.slice(0, n), done: false });
        if (n < cmd.length) {
          wait(tick, TYPE_MS);
        } else {
          wait(() => {
            setState({ step: i + 1, typed: "", done: false });
            wait(() => runStep(i + 1), AFTER_OUT_MS);
          }, AFTER_CMD_MS);
        }
      };
      tick();
    };

    setState({ step: 0, typed: "", done: false });
    wait(() => runStep(0), 420);

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
  }, [script]);

  return state;
}

function Prompt() {
  return (
    <span aria-hidden="true" className="shrink-0 select-none text-accent">
      $
    </span>
  );
}

function Line({ cmd, out, headline = false }) {
  // The `whoami` output doubles as the document's h1 — same pixels, real
  // semantics, no duplicated hidden copy.
  const Out = headline ? "h1" : "p";
  return (
    <div className="space-y-1">
      <p className="flex gap-2">
        <Prompt />
        <span className="text-text">{cmd}</span>
      </p>
      <Out
        className={
          headline
            ? "pl-[1.3ch] text-[13px] font-normal text-text sm:text-sm"
            : "pl-[1.3ch] text-muted"
        }
      >
        {out}
      </Out>
    </div>
  );
}

export default function Hero({ profile, stats }) {
  const script = useMemo(
    () => [
      { cmd: "whoami", out: `${profile.name} · ${profile.role}` },
      { cmd: "cat tagline", out: profile.tagline },
      { cmd: "echo $STACK", out: (profile.stack || []).join(" · ") },
    ],
    [profile]
  );

  const { step, typed, done } = useTypedScript(script);

  return (
    <div className="py-14 sm:py-20">
      <div className="term line-in" style={{ animationDelay: "60ms" }}>
        <div className="term-bar">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="term-dot" />
            <span className="term-dot" />
            <span className="term-dot" />
          </span>
          <span className="ml-1 font-mono text-[11px] text-muted">
            nishan@dev — ~/portfolio
          </span>
        </div>

        <div className="space-y-3.5 px-4 py-5 font-mono text-[13px] leading-relaxed sm:px-6 sm:py-7 sm:text-sm">
          {script.slice(0, step).map((l, i) => (
            <Line key={l.cmd} cmd={l.cmd} out={l.out} headline={i === 0} />
          ))}

          <p className="flex gap-2">
            <Prompt />
            <span className="text-text">
              {done ? null : typed}
              <span aria-hidden="true" className="caret ml-0.5" />
            </span>
          </p>
        </div>
      </div>

      <div
        className="line-in mt-7 flex flex-wrap items-center gap-2.5"
        style={{ animationDelay: "180ms" }}
      >
        <a
          href={profile.resumeUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-2 rounded-md bg-accent px-3.5 py-2 font-mono text-xs text-accent-contrast transition-opacity hover:opacity-90"
        >
          <FileText size={13} aria-hidden="true" />
          Résumé
        </a>
        <a
          href={`mailto:${profile.email}`}
          className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3.5 py-2 font-mono text-xs text-text transition-colors hover:border-border-strong hover:text-accent"
        >
          <Mail size={13} aria-hidden="true" />
          Email
        </a>
        <a
          href={profile.socials.github}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3.5 py-2 font-mono text-xs text-text transition-colors hover:border-border-strong hover:text-accent"
        >
          <SiGithub size={13} aria-hidden="true" />
          GitHub
          <ArrowUpRight size={11} aria-hidden="true" className="text-muted" />
        </a>
        <a
          href={profile.socials.linkedin}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3.5 py-2 font-mono text-xs text-text transition-colors hover:border-border-strong hover:text-accent"
        >
          <CiLinkedin size={15} aria-hidden="true" />
          LinkedIn
          <ArrowUpRight size={11} aria-hidden="true" className="text-muted" />
        </a>
      </div>

      {stats?.length > 0 && (
        <dl
          className="line-in mt-10 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-border bg-border"
          style={{ animationDelay: "280ms" }}
        >
          {stats.map((s) => (
            <div
              key={s.label}
              className="bg-surface px-3 py-4 text-center sm:px-4"
            >
              <dd className="font-mono text-xl tabular-nums text-text sm:text-2xl">
                {s.value}
              </dd>
              <dt className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {s.label}
              </dt>
            </div>
          ))}
        </dl>
      )}

      {profile.focus?.length > 0 && (
        <p
          className="line-in mt-4 font-mono text-[11px] text-muted"
          style={{ animationDelay: "340ms" }}
        >
          <span className="text-accent">{"// "}</span>
          focus — {profile.focus.join(" · ")}
        </p>
      )}
    </div>
  );
}
