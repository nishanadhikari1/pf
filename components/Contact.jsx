import { ArrowUpRight, Mail } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { CiLinkedin } from "react-icons/ci";
import { personal } from "@/lib/data";
import Reveal from "./Reveal";

export default function Contact() {
  const channels = [
    {
      key: "email",
      value: personal.email,
      href: `mailto:${personal.email}`,
      Icon: Mail,
      external: false,
    },
    {
      key: "github",
      value: personal.socials.github.replace(/^https?:\/\/(www\.)?/, ""),
      href: personal.socials.github,
      Icon: SiGithub,
      external: true,
    },
    {
      key: "linkedin",
      value: personal.socials.linkedin.replace(/^https?:\/\/(www\.)?/, ""),
      href: personal.socials.linkedin,
      Icon: CiLinkedin,
      external: true,
    },
  ];

  return (
    <div className="grid gap-9 md:grid-cols-[1fr_1fr] md:gap-14">
      <Reveal className="max-w-[46ch]">
        <p className="text-[15px] leading-[1.75] text-muted sm:text-base">
          Currently{" "}
          <span className="text-accent">{personal.status.toLowerCase()}</span>{" "}
          and open to interesting problems — systems, ML, security, or anything
          that needs figuring out from first principles.
        </p>
        <p className="mt-4 font-mono text-xs text-muted">
          <span className="text-accent">$</span> ./contact.sh{" "}
          <span aria-hidden="true" className="caret" />
        </p>
      </Reveal>

      <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {channels.map(({ key, value, href, Icon, external }, i) => (
          <Reveal as="li" key={key} delay={60 + i * 50}>
            <a
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer noopener" : undefined}
              className="group flex items-center gap-3 bg-surface px-4 py-3.5 transition-colors hover:bg-surface-2"
            >
              <Icon
                aria-hidden="true"
                className="size-4 shrink-0 text-muted transition-colors group-hover:text-accent"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  {key}
                </span>
                <span className="mt-0.5 block truncate font-mono text-[13px] text-text transition-colors group-hover:text-accent">
                  {value}
                </span>
              </span>
              <ArrowUpRight
                size={13}
                aria-hidden="true"
                className="shrink-0 text-muted transition-all group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-accent"
              />
            </a>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}
