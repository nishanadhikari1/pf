"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { useState } from "react";

export default function SiteHeader({ sections, profile }) {
  const [open, setOpen] = useState(false);
  return (
    <header
      className="wrap mast"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          e.currentTarget.querySelector(".menu-toggle").focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <a
        className="logo"
        href="#top"
        aria-label={profile.name + " home"}
        onClick={() => setOpen(false)}
      >
        na<span>.</span>
      </a>
      <button
        className="menu-toggle interactive"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-controls="sections"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav id="sections" aria-label="Main" data-open={open}>
        {sections.map((s) => (
          <a key={s.id} href={"#" + s.id} onClick={() => setOpen(false)}>
            {s.label}
          </a>
        ))}
      </nav>
      <div className="tools">
        <a
          href={profile.resumeUrl}
          className="out"
          target="_blank"
          rel="noopener noreferrer"
        >
          Résumé <ArrowUpRight size={16} />
        </a>
        <ThemeToggle />
      </div>
    </header>
  );
}
