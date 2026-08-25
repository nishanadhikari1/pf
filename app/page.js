import Chrome from "@/components/Chrome";
import Hero from "@/components/Hero";
import Section from "@/components/Section";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Work from "@/components/Work";
import Contact from "@/components/Contact";
import SiteFooter from "@/components/SiteFooter";
import { getSiteData } from "@/lib/content";

// Revalidate hourly; the DB and GitHub reads are cached beneath this.
export const revalidate = 3600;

export default async function Home() {
  const { profile, skills, projects, stats, sections } = await getSiteData();

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div aria-hidden="true" className="grid-backdrop" />

      <span id="top" />
      <Chrome sections={sections} projects={projects} profile={profile} />

      <main id="main" className="mx-auto w-full max-w-4xl px-5 sm:px-8">
        <Hero profile={profile} stats={stats} />

        {sections.map((section, i) => (
          <Section
            key={section.id}
            id={section.id}
            index={i + 1}
            label={section.label}
          >
            {section.id === "about" && <About profile={profile} />}
            {section.id === "skills" && <Skills groups={skills} />}
            {section.id === "work" && <Work projects={projects} />}
            {section.id === "contact" && <Contact profile={profile} />}
          </Section>
        ))}

        <SiteFooter profile={profile} />
      </main>
    </>
  );
}
