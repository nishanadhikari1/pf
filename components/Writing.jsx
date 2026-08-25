import { blogPosts } from "@/lib/data";
import Reveal from "./Reveal";

const DATE_FMT = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  timeZone: "UTC",
});

export default function Writing() {
  return (
    <ul className="border-b border-border">
      {blogPosts.map((post, i) => (
        <Reveal as="li" key={post.slug} delay={i * 45}>
          <article className="border-t border-border py-6">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="max-w-[46ch] font-mono text-[15px] leading-snug text-text sm:text-base">
                {post.title}
              </h3>
              <time
                dateTime={post.date}
                className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted tabular-nums"
              >
                {DATE_FMT.format(new Date(`${post.date}T00:00:00Z`))}
              </time>
            </div>

            <p className="mt-2.5 max-w-[70ch] text-[14px] leading-[1.7] text-muted sm:text-[15px]">
              {post.excerpt}
            </p>

            <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1.5">
              <ul className="flex flex-wrap gap-1.5">
                {post.tags.map((t) => (
                  <li
                    key={t}
                    className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[10.5px] text-muted"
                  >
                    {t}
                  </li>
                ))}
              </ul>
              <span className="ml-auto font-mono text-[11px] text-muted">
                {post.readTime} read
              </span>
            </div>
          </article>
        </Reveal>
      ))}
    </ul>
  );
}
