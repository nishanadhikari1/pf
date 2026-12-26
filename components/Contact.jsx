import { ArrowUp, ArrowUpRight } from "lucide-react";

export default function Contact({ profile }) {
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="closing">
          <div>
            <h2>
              Get in touch<span>.</span>
            </h2>
            <a className="email out" href={"mailto:" + profile.email}>
              {profile.email} <ArrowUpRight />
            </a>
          </div>
          <p>
            I’m based in {profile.location}. I’m always happy to talk about
            systems programming, machine learning, or a project we could build
            together.
          </p>
        </div>
        <div className="foot">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <div>
            {[
              ["GitHub", profile.socials.github],
              ["LinkedIn", profile.socials.linkedin],
              ["Résumé", profile.resumeUrl],
            ].map(([label, url]) => (
              <a
                className="out"
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {label} <ArrowUpRight size={15} />
              </a>
            ))}
          </div>
          <a href="#top" aria-label="Back to top">
            <ArrowUp size={19} />
          </a>
        </div>
      </div>
    </footer>
  );
}
