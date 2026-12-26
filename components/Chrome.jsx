"use client";

import { useCallback, useEffect, useState } from "react";
import SiteHeader from "./SiteHeader";
import CommandPalette from "./CommandPalette";

/**
 * Owns the one piece of shared client state on the page — whether the command
 * palette is open — so that app/page.js can stay a server component.
 */
export default function Chrome({ sections, projects, profile }) {
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries)
        entry.target.classList.toggle("paused", !entry.isIntersecting);
    });
    document
      .querySelectorAll(".art, .simulation")
      .forEach((el) => observer.observe(el));
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      observer.disconnect();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const close = useCallback(() => setPaletteOpen(false), []);

  return (
    <>
      <SiteHeader sections={sections} profile={profile} />
      <CommandPalette
        open={paletteOpen}
        onClose={close}
        sections={sections}
        projects={projects}
        profile={profile}
      />
    </>
  );
}
