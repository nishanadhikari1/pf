"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  CornerDownLeft,
  FileText,
  FolderOpen,
  Hash,
  Mail,
  Search,
} from "lucide-react";
import { SiGithub } from "react-icons/si";
import { CiLinkedin } from "react-icons/ci";

const goto = (id) => () => {
  // Assigning the hash lets the browser handle scrolling, so `scroll-mt-*` and
  // `prefers-reduced-motion` are both honoured for free.
  window.location.hash = id;
};
const openUrl = (url) => () => window.open(url, "_blank", "noopener");
const bareUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, "");

function buildCommands({ sections, projects, profile }) {
  return [
    ...sections.map((s) => ({
      id: `section-${s.id}`,
      label: s.label,
      hint: "Jump to section",
      group: "Navigate",
      Icon: Hash,
      run: goto(s.id),
    })),
    ...projects.map((p) => ({
      id: `project-${p.id}`,
      label: p.title,
      hint: p.category,
      group: "Projects",
      Icon: FolderOpen,
      run: p.href ? openUrl(p.href) : goto("work-" + p.id),
    })),
    {
      id: "resume",
      label: "Résumé",
      hint: "Open in a new tab",
      group: "Links",
      Icon: FileText,
      run: openUrl(profile.resumeUrl),
    },
    {
      id: "email",
      label: "Email",
      hint: profile.email,
      group: "Links",
      Icon: Mail,
      run: () => {
        window.location.href = `mailto:${profile.email}`;
      },
    },
    {
      id: "github",
      label: "GitHub",
      hint: bareUrl(profile.socials.github),
      group: "Links",
      Icon: SiGithub,
      run: openUrl(profile.socials.github),
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      hint: bareUrl(profile.socials.linkedin),
      group: "Links",
      Icon: CiLinkedin,
      run: openUrl(profile.socials.linkedin),
    },
  ];
}

/**
 * Mounts only while open, so query/cursor reset for free on each open instead
 * of needing an effect to clear them.
 */
export default function CommandPalette({
  open,
  onClose,
  sections,
  projects,
  profile,
}) {
  if (!open) return null;
  return (
    <Palette
      onClose={onClose}
      sections={sections}
      projects={projects}
      profile={profile}
    />
  );
}

function Palette({ onClose, sections, projects, profile }) {
  const [rawCursor, setRawCursor] = useState(0);
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const commands = useMemo(
    () => buildCommands({ sections, projects, profile }),
    [sections, projects, profile],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.hint.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q),
    );
  }, [query, commands]);

  // Clamped on read rather than corrected in an effect.
  const cursor = Math.min(rawCursor, Math.max(results.length - 1, 0));
  const selectedId = results[cursor]?.id;

  // Take over focus and scrolling for as long as the dialog is mounted, then
  // hand both back.
  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    inputRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, []);

  // Keep the highlighted row in view.
  useEffect(() => {
    listRef.current
      ?.querySelector('[data-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  const commit = (cmd) => {
    if (!cmd) return;
    onClose();
    cmd.run();
  };

  const onKeyDown = (e) => {
    const n = results.length;
    switch (e.key) {
      case "Escape":
        e.preventDefault();
        onClose();
        break;
      case "ArrowDown":
        e.preventDefault();
        setRawCursor(n ? (cursor + 1) % n : 0);
        break;
      case "ArrowUp":
        e.preventDefault();
        setRawCursor(n ? (cursor - 1 + n) % n : 0);
        break;
      case "Home":
        e.preventDefault();
        setRawCursor(0);
        break;
      case "End":
        e.preventDefault();
        setRawCursor(Math.max(n - 1, 0));
        break;
      case "Enter":
        e.preventDefault();
        commit(results[cursor]);
        break;
      case "Tab":
        // The dialog holds exactly one focusable control, so trapping focus is
        // just a matter of swallowing Tab.
        e.preventDefault();
        break;
      default:
        break;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-bg/70 px-4 pt-[12vh] backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-lg overflow-hidden rounded-xl border border-border bg-surface shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search
            size={15}
            aria-hidden="true"
            className="shrink-0 text-muted"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setRawCursor(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Jump to a section, project or link…"
            aria-label="Search commands"
            aria-controls="palette-results"
            aria-activedescendant={selectedId}
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-text outline-none placeholder:text-muted"
          />
          <kbd className="kbd shrink-0">esc</kbd>
        </div>

        <div ref={listRef} className="max-h-[min(24rem,50vh)] overflow-y-auto">
          {results.length === 0 ? (
            <p className="px-4 py-10 text-center font-mono text-xs text-muted">
              No matches for “{query}”
            </p>
          ) : (
            <ul id="palette-results" role="listbox" aria-label="Commands">
              {results.map((cmd, i) => {
                const selected = i === cursor;
                const startsGroup =
                  i === 0 || results[i - 1].group !== cmd.group;
                return (
                  <li key={cmd.id}>
                    {startsGroup && (
                      <p className="px-4 pt-3 pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                        {cmd.group}
                      </p>
                    )}
                    <div
                      id={cmd.id}
                      role="option"
                      aria-selected={selected}
                      data-selected={selected}
                      onMouseEnter={() => setRawCursor(i)}
                      onClick={() => commit(cmd)}
                      className={`flex cursor-pointer items-center gap-2.5 px-4 py-2 font-mono text-[13px] ${
                        selected ? "bg-surface-2 text-accent" : "text-text"
                      }`}
                    >
                      <cmd.Icon
                        aria-hidden="true"
                        className="size-3.5 shrink-0"
                      />
                      <span className="shrink-0">{cmd.label}</span>
                      <span className="min-w-0 flex-1 truncate text-[11px] text-muted">
                        {cmd.hint}
                      </span>
                      {selected && (
                        <ArrowUpRight
                          size={12}
                          aria-hidden="true"
                          className="shrink-0"
                        />
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center gap-3 border-t border-border bg-surface-2 px-4 py-2 font-mono text-[10px] text-muted">
          <span className="flex items-center gap-1">
            <kbd className="kbd">↑</kbd>
            <kbd className="kbd">↓</kbd>
            navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="kbd">
              <CornerDownLeft size={9} aria-hidden="true" className="inline" />
            </kbd>
            select
          </span>
          <span className="ml-auto">
            {results.length} result{results.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>
    </div>
  );
}
