"use client";

import { useState } from "react";
import { Shuffle, RotateCcw } from "lucide-react";

// Each path follows the same three bends. The interior strands twist in
// opposite directions so they cross at different points along the ribbon.
const paths = Array.from({ length: 54 }, (_, i) => {
  const t = i / 53,
    x = t * 99,
    wave = Math.sin(t * Math.PI) * 78;
  return [
    "M",
    40 + x,
    393 - 16 * t,
    "C",
    156 - wave + x * 0.48,
    284,
    6 + wave + x,
    95,
    108 + x,
    41 + 13 * t,
    "C",
    163 + x,
    12 + wave,
    250 + x - wave,
    432,
    319 + x,
    377 - 9 * t,
    "C",
    411 + wave,
    301,
    262 + x,
    138,
    371 + x,
    35 + 10 * t,
  ]
    .map((n) => (typeof n === "number" ? n.toFixed(2) : n))
    .join(" ");
});

export default function RouteMark() {
  const [alert, setAlert] = useState(false);
  function tilt(event) {
    if (event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = (event.clientX - rect.left) / rect.width - 0.5;
    const dy = (event.clientY - rect.top) / rect.height - 0.5;
    event.currentTarget.style.transform =
      "perspective(800px) rotateY(" +
      dx * 19 +
      "deg) rotateX(" +
      -dy * 17 +
      "deg)";
  }
  return (
    <figure
      id="route-simulation"
      className="simulation"
      data-alert={alert}
      aria-label="Interactive route simulation"
    >
      <div className="field">
        <svg
          viewBox="0 0 510 426"
          className="network"
          aria-hidden="true"
          fill="none"
          onPointerMove={tilt}
          onPointerLeave={(e) => {
            e.currentTarget.style.transform = "";
          }}
        >
          <defs>
            <linearGradient id="ink" x1="0" y1="0" x2=".9" y2=".6">
              <stop stopColor="var(--deep)" />
              <stop offset=".37" stopColor="var(--blue)" />
              <stop offset=".65" stopColor="var(--bright)" />
              <stop offset="1" stopColor="var(--deep)" />
            </linearGradient>
          </defs>
          <g className="bundle" stroke="url(#ink)" strokeWidth="1.25">
            {paths.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
          <g
            className="packets"
            stroke="var(--ink)"
            strokeLinecap="round"
            strokeWidth="3"
          >
            {[4, 12, 20, 26, 32, 38, 49].map((i, j) => (
              <path
                key={i}
                d={paths[i]}
                pathLength="1000"
                style={{ animationDelay: -j * 1.37 + "s" }}
              />
            ))}
          </g>
          <g className="detour" stroke="currentColor">
            {[-8, -4, 0, 4, 8].map((offset) => (
              <path
                key={offset}
                d={
                  "M 93 383 C 154 330 41 158 122 137 S 302 " +
                  (181 + offset * 8) +
                  " 459 99"
                }
              />
            ))}
            <circle cx="459" cy="99" r="17" fill="var(--paper)" />
            <circle cx="459" cy="99" r="7" fill="currentColor" />
          </g>
        </svg>
      </div>
      <figcaption className="interactive">
        <span className="signal mono" role="status">
          {alert ? "Route anomaly" : "Normal route"}
        </span>
        <button onClick={() => setAlert(!alert)} type="button">
          {alert ? <RotateCcw size={15} /> : <Shuffle size={15} />}
          {alert ? "Restore route" : "Change route"}
        </button>
      </figcaption>
    </figure>
  );
}
