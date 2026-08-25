import { ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/data";
import Reveal from "./Reveal";

function ProjectRow({ project, index }) {
  const { name, subtitle, category, description, tags, href } = project;

  return (
    <Reveal as="li" delay={index * 50}>
      <a
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        className="group block border-t border-border py-6 transition-colors hover:border-border-strong sm:py-7"
      >
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-mono text-base text-text transition-colors group-hover:text-accent sm:text-lg">
            {name}
          </h3>
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {category}
          </span>
        </div>

        <p className="mt-1 text-[13px] text-muted sm:text-sm">{subtitle}</p>

        <p className="mt-3 max-w-[70ch] text-[14px] leading-[1.7] text-muted sm:text-[15px]">
          {description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <ul className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <li
                key={t}
                className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[10.5px] text-muted"
              >
                {t}
              </li>
            ))}
          </ul>
          <span className="ml-auto inline-flex items-center gap-1 font-mono text-[11px] text-muted transition-colors group-hover:text-accent">
            source
            <ArrowUpRight
              size={11}
              aria-hidden="true"
              className="transition-transform group-hover:-translate-y-px group-hover:translate-x-px"
            />
          </span>
        </div>
      </a>
    </Reveal>
  );
}

export default function Work() {
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <div>
      <ul className="border-b border-border">
        {featured.map((p, i) => (
          <ProjectRow key={p.name} project={p} index={i} />
        ))}
      </ul>

      {rest.length > 0 && (
        <>
          <Reveal
            as="p"
            className="mt-10 mb-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
          >
            {"// also"}
          </Reveal>
          <ul className="border-b border-border">
            {rest.map((p, i) => (
              <ProjectRow key={p.name} project={p} index={i} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
