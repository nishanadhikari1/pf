import { skillGroups } from "@/lib/data";
import { skillIcons, fallbackIcon } from "@/lib/skillIcons";
import Reveal from "./Reveal";

export default function Skills() {
  return (
    <div className="space-y-9">
      {skillGroups.map((group, gi) => (
        <Reveal
          key={group.title}
          delay={gi * 60}
          className="grid gap-3 sm:grid-cols-[8.5rem_1fr] sm:gap-6"
        >
          <h3 className="pt-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            {group.title}
          </h3>
          <ul className="flex flex-wrap gap-2">
            {group.items.map((name) => {
              const { Icon, color, adaptive } =
                skillIcons[name] || fallbackIcon;
              return (
                <li
                  key={name}
                  style={{ "--brand": adaptive ? "currentColor" : color }}
                  className="group inline-flex items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1.5 font-mono text-xs text-text transition-colors hover:border-border-strong"
                >
                  <Icon
                    aria-hidden="true"
                    className="size-3.5 text-[color:var(--brand)] opacity-75 transition-opacity group-hover:opacity-100"
                  />
                  {name}
                </li>
              );
            })}
          </ul>
        </Reveal>
      ))}
    </div>
  );
}
