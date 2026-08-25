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
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const close = useCallback(() => setPaletteOpen(false), []);

  return (
    <>
      <SiteHeader sections={sections} onOpenPalette={() => setPaletteOpen(true)} />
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
