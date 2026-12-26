import { ArrowUpRight } from "lucide-react";

// Branch the same strand motif as the interactive mark into alternate paths.
function RoutingArt() {
  return (
    <div className="art tone-1" aria-hidden="true">
      <svg
        viewBox="0 0 600 348"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <g>
          {Array.from({ length: 21 }, (_, i) => (
            <path
              key={i}
              d={`M 52 174 C 128 ${60 + 6 * i} 173 ${288 - 6 * i} 236 174`}
            />
          ))}
          {[-1, 0, 1].map((branch) => (
            <g key={branch} style={{ animation: "none" }}>
              {Array.from({ length: 21 }, (_, i) => {
                const offset = (i - 10) * 3;
                const end = 174 + branch * 106;
                return (
                  <path
                    key={i}
                    d={`M 236 174 C 299 ${174 + branch * 70 + offset * 2} 354 ${end + branch * offset * 2} 412 ${end + offset} S 510 ${end - offset * 2} 548 ${end}`}
                  />
                );
              })}
              <circle
                cx="548"
                cy={174 + branch * 106}
                r="6"
                fill="currentColor"
              />
            </g>
          ))}
          <circle cx="52" cy="174" r="6" fill="currentColor" />
          <circle cx="236" cy="174" r="8" fill="currentColor" />
        </g>
      </svg>
    </div>
  );
}

// Project identity stays stable across re-ranking. Folder count modulates
// the tilt and language count changes the spacing of the contour lines.
function Artwork({ project }) {
  if (project.id === "bgp") return <RoutingArt />;
  const id = project.id;
  const spread = (project.art?.languages || 2) % 8;
  const depth = (project.art?.branches || 3) % 9;
  const lobes = 2 + (id % 4);
  const phase = (id % 101) / 16;
  const paths = Array.from({ length: 56 }, (_, i) => {
    const t = i / 55;
    const angle = t * 2 * Math.PI;
    // Different path families keep the series coherent without repeating a silhouette.
    if (id % 11 >= 1 && id % 11 <= 4) {
      const offset = (t - 0.5) * (200 + spread * 6);
      const bend = 90 + depth * 6;
      const shift = 30 * Math.cos(phase + angle * 0.5);
      const d = [
        "M",
        36,
        198 + offset * 0.5,
        "C",
        130,
        146 - bend - offset * 0.55,
        197 + shift,
        264 - offset * 0.5,
        300,
        200 + offset * 0.19,
        "S",
        430 + shift,
        48 + offset * 0.38,
        564,
        178 + offset * 0.72,
      ]
        .map((n) => (typeof n === "number" ? n.toFixed(2) : n))
        .join(" ");
      return <path key={i} d={d} />;
    }
    if (id % 11 === 0) {
      const x = 300 + (115 + spread * 4) * Math.sin(angle);
      const y = 174 + 47 * Math.sin(2 * angle + phase);
      const size = 64 + (19 + depth) * Math.sin(angle + phase);
      return (
        <circle
          key={i}
          cx={x.toFixed(2)}
          cy={y.toFixed(2)}
          r={size.toFixed(2)}
        />
      );
    }
    const x = 300 + (103 + spread * 3) * Math.cos(angle);
    const y = 174 + 63 * Math.sin(angle);
    const rotation =
      180 * t + (28 + depth * 2) * Math.sin(angle * lobes + phase);
    const width = 96 + 28 * Math.sin(angle + phase);
    const height = 55 + (24 + depth) * Math.cos(angle * 2 + phase);
    return (
      <ellipse
        key={i}
        rx={width.toFixed(2)}
        ry={height.toFixed(2)}
        transform={
          "translate(" +
          x.toFixed(2) +
          " " +
          y.toFixed(2) +
          ") rotate(" +
          rotation.toFixed(2) +
          ")"
        }
      />
    );
  });
  return (
    <div className={"art tone-" + (id % 5)} aria-hidden="true">
      <svg
        viewBox="0 0 600 348"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <g>{paths}</g>
      </svg>
    </div>
  );
}

export default function Work({ projects, github }) {
  return (
    <section id="work" aria-labelledby="work-title">
      <div className="section-heading">
        <h2 id="work-title">Selected work</h2>
        <a
          className="out"
          href={github}
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub profile <ArrowUpRight size={17} />
        </a>
      </div>
      {projects.map((project, index) => (
        <article id={"work-" + project.id} key={project.id} className="project">
          <Artwork project={project} />
          <div className="project-copy">
            <div className="mono">
              0{index + 1} <i /> {project.category}
              {project.team && " · Team project"}
            </div>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            <ul>
              {project.tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            {project.href ? (
              <a
                className="out"
                target="_blank"
                rel="noopener noreferrer"
                href={project.href}
                aria-label={"View source for " + project.title}
              >
                View source <ArrowUpRight size={17} />
              </a>
            ) : (
              <a className="out interactive" href="#route-simulation">
                Try the route simulation <ArrowUpRight size={17} />
              </a>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
