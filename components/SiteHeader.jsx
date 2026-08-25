"use client";

import { useEffect, useState } from "react";
import { sections } from "@/lib/data";
import ThemeToggle from "./ThemeToggle";

export default function SiteHeader({ onOpenPalette }) {
  const [active, setActive] = useState(null);
  const [condensed, setCondensed] = useState(false);

  useEffect(() => {
    const onScroll = () => setCondensed(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const targets = sections
      .map((s) => document.getElementById(s.id))
      .filter(Boolean);
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Track the entry nearest the top of the viewport that is still visible.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-72px 0px -55% 0px", threshold: 0 }
    );

    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-200 ${
        condensed
          ? "border-b border-border bg-bg/85 backdrop-blur-md"
          : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex w-full max-w-4xl items-center gap-4 px-5 py-3 sm:px-8">
        <a
          href="#top"
          className="font-mono text-[13px] text-text transition-colors hover:text-accent"
        >
          nishan<span className="text-accent">@</span>dev
        </a>

        <nav aria-label="Sections" className="ml-auto hidden sm:block">
          <ul className="flex items-center gap-1">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={active === s.id ? "true" : undefined}
                  className={`rounded px-2 py-1 font-mono text-xs transition-colors ${
                    active === s.id
                      ? "text-accent"
                      : "text-muted hover:text-text"
                  }`}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:ml-2">
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open command palette"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-border-strong hover:text-text"
          >
            <span className="hidden sm:inline">Search</span>
            <kbd className="kbd border-none bg-transparent p-0 text-inherit">
              ⌘K
            </kbd>
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
