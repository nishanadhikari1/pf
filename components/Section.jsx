import Reveal from "./Reveal";

/**
 * The one section shell used by every section on the page: a numbered mono
 * eyebrow, the section label, and a hairline rule running to the edge.
 */
export default function Section({ id, index, label, children }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-label`}
      className="scroll-mt-20 border-t border-border py-14 sm:py-20"
    >
      <Reveal>
        <div className="mb-8 flex items-baseline gap-3 sm:mb-10">
          <span
            aria-hidden="true"
            className="font-mono text-[11px] tabular-nums text-accent"
          >
            {String(index).padStart(2, "0")}
          </span>
          <h2
            id={`${id}-label`}
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted"
          >
            {label}
          </h2>
          <span aria-hidden="true" className="rule flex-1" />
        </div>
      </Reveal>
      {children}
    </section>
  );
}
