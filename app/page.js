import Chrome from "@/components/Chrome";
import Hero from "@/components/Hero";
import Section from "@/components/Section";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Work from "@/components/Work";
import Writing from "@/components/Writing";
import Contact from "@/components/Contact";
import SiteFooter from "@/components/SiteFooter";

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div aria-hidden="true" className="grid-backdrop" />

      <span id="top" />
      <Chrome />

      <main id="main" className="mx-auto w-full max-w-4xl px-5 sm:px-8">
        <Hero />

        <Section id="about" index={1} label="about">
          <About />
        </Section>

        <Section id="skills" index={2} label="skills">
          <Skills />
        </Section>

        <Section id="work" index={3} label="work">
          <Work />
        </Section>

        <Section id="writing" index={4} label="writing">
          <Writing />
        </Section>

        <Section id="contact" index={5} label="contact">
          <Contact />
        </Section>

        <SiteFooter />
      </main>
    </>
  );
}
