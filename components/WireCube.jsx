"use client";

// Pure CSS 3D wireframe cube. `size` in px, `spin` = seconds per rotation.
export default function WireCube({ size = 60, spin = 16, className = "", style }) {
  const h = size / 2;
  const faces = [
    `translateZ(${h}px)`,
    `rotateY(180deg) translateZ(${h}px)`,
    `rotateY(90deg) translateZ(${h}px)`,
    `rotateY(-90deg) translateZ(${h}px)`,
    `rotateX(90deg) translateZ(${h}px)`,
    `rotateX(-90deg) translateZ(${h}px)`,
  ];
  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        transformStyle: "preserve-3d",
        perspective: size * 6,
        ...style,
      }}
    >
      <div
        className="cube"
        style={{ width: size, height: size, animationDuration: `${spin}s` }}
      >
        {faces.map((t, i) => (
          <div key={i} className="cube__face" style={{ transform: t }} />
        ))}
      </div>
    </div>
  );
}
