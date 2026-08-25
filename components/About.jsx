import { MapPin, Compass } from "lucide-react";
import { personal } from "@/lib/data";
import Reveal from "./Reveal";

export default function About() {
  const [intro, work, exploring] = personal.about;

  return (
    <div className="grid gap-10 md:grid-cols-[1fr_auto] md:gap-14">
      <div className="max-w-[62ch] space-y-5 text-[15px] leading-[1.75] text-muted sm:text-base">
        <Reveal as="p" delay={40}>
          {intro}
        </Reveal>
        <Reveal as="p" delay={90}>
          {work}
        </Reveal>
        <Reveal
          as="div"
          delay={140}
          className="flex gap-3 border-l-2 border-accent/40 pl-4"
        >
          <Compass
            size={15}
            aria-hidden="true"
            className="mt-1 shrink-0 text-accent"
          />
          <p className="text-[14px] sm:text-[15px]">{exploring}</p>
        </Reveal>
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
