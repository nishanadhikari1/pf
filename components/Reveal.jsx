"use client";

import { useEffect, useRef } from "react";

/**
 * Fades + lifts its children into place the first time they scroll into view.
 *
 * Deliberately CSS-driven rather than framer-motion: the markup stays plain
 * HTML, so server-rendered content is fully present in the document and the
 * <noscript> override in app/layout.js can un-hide it without React.
 */
export default function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Already in view on load (or IO unsupported) — show immediately.
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("is-visible");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // `top < 0` catches elements a fast scroll (or a hash jump) blew
          // past before the observer got a chance to report them.
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}
