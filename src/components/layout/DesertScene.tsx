"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Decorative golden-hour desert backdrop: day→night gradient, sun arc glow,
 * palm silhouettes and a slowly turning Ferris wheel. Purely cosmetic and
 * aria-hidden. Respects prefers-reduced-motion (wheel stops spinning).
 */
export function DesertScene({ variant = "night" }: { variant?: "night" | "golden" | "dawn" }) {
  const reduce = useReducedMotion();
  const gradient =
    variant === "golden"
      ? "bg-golden-hour"
      : variant === "dawn"
        ? "bg-dawn"
        : "bg-desert-night";

  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden">
      <div className={`absolute inset-0 ${gradient}`} />
      {/* Sun arc glow at horizon */}
      <div className="absolute inset-0 bg-sun-arc opacity-70" />

      {/* Stars (night only) */}
      {variant === "night" && (
        <div className="absolute inset-0 opacity-50">
          {STARS.map((s, i) => (
            <motion.span
              key={i}
              className="absolute rounded-full bg-sand-50"
              style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.r, height: s.r }}
              animate={reduce ? undefined : { opacity: [0.2, 0.9, 0.2] }}
              transition={{ duration: 3 + (i % 4), repeat: Infinity, delay: i * 0.3 }}
            />
          ))}
        </div>
      )}

      {/* Ferris wheel, bottom-right */}
      <div className="absolute bottom-[6%] right-[6%] opacity-30">
        <FerrisWheel spin={!reduce} />
      </div>

      {/* Palm silhouettes along the horizon */}
      <div className="absolute bottom-0 left-0 right-0 h-[28vh] text-night-950/80">
        <Palms />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-night-950 to-transparent" />
    </div>
  );
}

const STARS = Array.from({ length: 36 }, (_, i) => ({
  x: (i * 53) % 100,
  y: (i * 29) % 55,
  r: (i % 3) + 1,
}));

function FerrisWheel({ spin }: { spin: boolean }) {
  const spokes = Array.from({ length: 12 });
  return (
    <svg width="180" height="180" viewBox="0 0 200 200" fill="none">
      {/* legs */}
      <path d="M100 110 L60 190 M100 110 L140 190" stroke="currentColor" strokeWidth="3" />
      <motion.g
        style={{ originX: "100px", originY: "100px" }}
        animate={spin ? { rotate: 360 } : undefined}
        transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
      >
        <circle cx="100" cy="100" r="78" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="100" cy="100" r="58" stroke="currentColor" strokeWidth="1.5" />
        {spokes.map((_, i) => {
          const a = (i / spokes.length) * Math.PI * 2;
          const x = 100 + Math.cos(a) * 78;
          const y = 100 + Math.sin(a) * 78;
          return (
            <g key={i}>
              <line x1="100" y1="100" x2={x} y2={y} stroke="currentColor" strokeWidth="1.5" />
              <circle cx={x} cy={y} r="7" fill="currentColor" opacity="0.8" />
            </g>
          );
        })}
        <circle cx="100" cy="100" r="7" fill="currentColor" />
      </motion.g>
    </svg>
  );
}

function Palms() {
  return (
    <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
      <g fill="currentColor">
        <PalmTree x={120} scale={1.1} />
        <PalmTree x={300} scale={0.8} />
        <PalmTree x={980} scale={1.2} />
        <PalmTree x={1120} scale={0.9} />
      </g>
    </svg>
  );
}

function PalmTree({ x, scale }: { x: number; scale: number }) {
  return (
    <g transform={`translate(${x}, 300) scale(${scale})`}>
      <path d="M-6 0 C -4 -90 -2 -140 0 -170 C 2 -140 4 -90 6 0 Z" />
      {[-1, 1].map((dir) =>
        [0, 1, 2, 3].map((i) => (
          <path
            key={`${dir}-${i}`}
            d={`M0 -168 C ${dir * (20 + i * 20)} ${-180 - i * 8}, ${dir * (60 + i * 24)} ${-176 - i * 4}, ${dir * (95 + i * 26)} ${-150 + i * 14}`}
            stroke="currentColor"
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
          />
        ))
      )}
    </g>
  );
}
