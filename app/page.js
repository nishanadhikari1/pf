import Chrome from "@/components/Chrome";
import Hero from "@/components/Hero";
import Work from "@/components/Work";
import Contact from "@/components/Contact";
import { getPortfolio } from "@/lib/content";

export const revalidate = 3600;

function Timeline({ id, title, entries }) {
  if (!entries.length) return null;
  return (
    <section className="timeline" id={id} aria-label={title}>
      <h2>{title}</h2>
      <ol>
        {entries.map((item) => (
          <li key={item.title + item.start + item.organization}>
            <div>
              <h3>{item.title}</h3>
              <p>{item.organization}</p>
              {item.detail && <p className="achievement">{item.detail}</p>}
            </div>
            <span className="mono">
              {item.start} – {item.end}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default async function Home() {
  const site = await getPortfolio();
  const { profile, projects, career } = site;
  return (
    <div id="top">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Chrome sections={site.sections} projects={projects} profile={profile} />
      <main className="wrap" id="main">
        <Hero profile={profile} />
        <Work projects={projects} github={profile.socials.github} />
        <Timeline
          id="experience"
          title="Experience"
          entries={career.experience}
        />
        <Timeline id="education" title="Education" entries={career.education} />
      </main>
      <Contact profile={profile} />
    </div>
  );
}
