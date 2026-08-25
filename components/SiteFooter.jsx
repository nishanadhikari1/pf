export default function SiteFooter({ profile }) {
  return (
    <footer className="border-t border-border py-8">
      <div className="flex flex-col gap-2 font-mono text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          <span className="text-accent">$</span> echo &quot;built by{" "}
          {profile.name}&quot;
        </p>
        <p className="flex items-center gap-3">
          <span>{profile.location}</span>
          <span aria-hidden="true" className="text-muted/70">
            ·
          </span>
          <a href={profile.socials.github} target="_blank" rel="noreferrer noopener" className="link">
            source
          </a>
        </p>
      </div>
    </footer>
  );
}
