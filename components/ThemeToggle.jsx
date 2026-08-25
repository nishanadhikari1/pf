"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";

const ORDER = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // The stored theme is only knowable on the client, so the first client render
  // has to match the server's (icon-less) output before revealing the real
  // state. This is the one place a mount flag is unavoidable.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const current = ORDER.find((t) => t.value === theme) ?? ORDER[1];
  const Icon = current.Icon;

  const cycle = () => {
    const i = ORDER.findIndex((t) => t.value === current.value);
    setTheme(ORDER[(i + 1) % ORDER.length].value);
  };

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={
        mounted ? `Theme: ${current.label}. Activate to cycle.` : "Theme"
      }
      className="grid size-[30px] place-items-center rounded-md border border-border bg-surface text-muted transition-colors hover:border-border-strong hover:text-accent"
    >
      {mounted ? (
        <Icon size={14} aria-hidden="true" />
      ) : (
        <span aria-hidden="true" className="size-3.5" />
      )}
    </button>
  );
}
