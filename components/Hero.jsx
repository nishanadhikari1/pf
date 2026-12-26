import { ArrowDown, ArrowUpRight } from "lucide-react";
import RouteMark from "./RouteMark";

export default function Hero({ profile }) {
  const [first, ...last] = profile.name.split(" ");
  return (
    <section className="hero" aria-labelledby="name">
      <div className="intro">
        <div className="kicker mono">{profile.role}</div>
        <h1 id="name">
          {first}
          <br />
          {last.join(" ")}
          <span>.</span>
        </h1>
        <p>
          I build real-time systems, network security tools, and neural networks
          from scratch.
        </p>
        <div className="actions">
          <a className="primary" href="#work">
            View work <ArrowDown size={18} />
          </a>
          <a className="out" href="#contact">
            Get in touch <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
      <RouteMark />
    </section>
  );
}
