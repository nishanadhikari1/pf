import { MapPin, Compass } from "lucide-react";
import { personal } from "@/lib/data";
import Reveal from "./Reveal";

export default function About() {
  // The last paragraph is pulled out into a callout; any earlier ones render as
  // plain prose. Written against the array length so editing `about` down to a
  // single paragraph cannot leave an empty callout behind.
  const paragraphs = personal.about.slice(0, -1);
  const closing = personal.about.at(-1);

  return (
    <div className="grid gap-10 md:grid-cols-[1fr_auto] md:gap-14">
      <div className="max-w-[62ch] space-y-5 text-[15px] leading-[1.75] text-muted sm:text-base">
        {paragraphs.map((text, i) => (
          <Reveal as="p" key={i} delay={40 + i * 50}>
            {text}
          </Reveal>
        ))}
        {closing && (
          <Reveal
            as="div"
            delay={40 + paragraphs.length * 50}
            className="flex gap-3 border-l-2 border-accent/40 pl-4"
          >
            <Compass
              size={15}
              aria-hidden="true"
              className="mt-1 shrink-0 text-accent"
            />
            <p className="text-[14px] sm:text-[15px]">{closing}</p>
          </Reveal>
        )}
      </div>

      <Reveal
        as="dl"
        delay={180}
        className="flex h-fit flex-row gap-8 font-mono text-xs md:flex-col md:gap-5 md:border-l md:border-border md:pl-8"
      >
        <div>
          <dt className="text-[10px] uppercase tracking-[0.14em] text-muted">
            Location
          </dt>
          <dd className="mt-1.5 flex items-center gap-1.5 text-text">
            <MapPin size={12} aria-hidden="true" className="text-accent" />
            {personal.location}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-[0.14em] text-muted">
            Status
          </dt>
          <dd className="mt-1.5 flex items-center gap-1.5 text-text">
            <span
              aria-hidden="true"
              className="inline-block size-1.5 rounded-full bg-accent"
            />
            {personal.status}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-[0.14em] text-muted">
            Role
          </dt>
          <dd className="mt-1.5 text-text">{personal.role}</dd>
        </div>
      </Reveal>
    </div>
  );
}
