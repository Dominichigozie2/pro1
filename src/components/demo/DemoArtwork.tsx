"use client";

import { useId } from "react";

export type ArtKind =
  | "editorial"
  | "minimal"
  | "product"
  | "architecture"
  | "magazine"
  | "culinary"
  | "mosaic"
  | "map";

interface DemoArtProps {
  kind: ArtKind;
  accent: string;
  variant?: number;
  label?: string;
  className?: string;
  aspect?: string;
}

const PALETTES: ReadonlyArray<[string, string, string, string]> = [
  ["#1E222B", "#313849", "#D8CBB3", "#0D1017"],
  ["#2D2520", "#6B4E3B", "#E6D2B5", "#191410"],
  ["#1B2B26", "#3E5D52", "#DCE6DC", "#101A17"],
  ["#2B2635", "#514568", "#E3DAF0", "#16131D"],
  ["#CFC2AA", "#A89678", "#1E1E1E", "#E6DCCA"],
  ["#26292E", "#484E5A", "#F0ECE4", "#14161A"],
];

export function DemoArt({
  kind,
  accent,
  variant = 0,
  label,
  className = "",
  aspect,
}: DemoArtProps) {
  const uid = useId().replace(/:/g, "");
  const pal = PALETTES[((variant % PALETTES.length) + PALETTES.length) % PALETTES.length];
  const [c0, c1, c2, c3] = pal;

  const style = aspect ? { aspectRatio: aspect } : undefined;

  return (
    <div className={`d-art ${className}`} style={style}>
      <svg
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid slice"
        className="d-art__svg"
        role="img"
        aria-label={label ?? "Editorial artwork"}
      >
        <defs>
          <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={c0} />
            <stop offset="100%" stopColor={c1} />
          </linearGradient>
          <radialGradient id={`rg-${uid}`} cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.85" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <pattern id={`ht-${uid}`} width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="2.1" fill={c2} opacity="0.65" />
          </pattern>
          <pattern id={`grid-${uid}`} width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke={c2} strokeOpacity="0.14" strokeWidth="1" />
          </pattern>
        </defs>

        <rect width="800" height="600" fill={`url(#g-${uid})`} />

        {kind === "editorial" && (
          <>
            <rect width="800" height="600" fill={`url(#grid-${uid})`} />
            <circle cx={430 + (variant % 3) * 40} cy={270 - (variant % 2) * 30} r="195" fill={`url(#ht-${uid})`} />
            <circle cx={290 + (variant % 2) * 60} cy={350} r="145" fill={`url(#rg-${uid})`} />
            <rect
              x="440"
              y="260"
              width="340"
              height="380"
              fill={c3}
              opacity="0.82"
              transform={`rotate(${-9 + (variant % 4) * 5} 610 450)`}
            />
            <line x1="48" y1="532" x2="752" y2="532" stroke={c2} strokeOpacity="0.3" />
            <rect x="48" y="48" width="96" height="6" fill={accent} />
          </>
        )}

        {kind === "minimal" && (
          <>
            <rect width="800" height="600" fill={variant % 2 === 0 ? "#E6E0D5" : "#DCD5C8"} />
            <rect x="110" y="75" width="580" height="450" fill={c0} opacity="0.92" />
            <circle cx="400" cy="300" r={120 + (variant % 3) * 24} fill={`url(#ht-${uid})`} />
            <path
              d={`M ${180 + (variant % 3) * 45} 525 L 400 ${160 + (variant % 2) * 55} L 620 525 Z`}
              fill={accent}
              opacity="0.72"
            />
            <rect x="110" y="465" width="580" height="60" fill={c3} opacity="0.35" />
          </>
        )}

        {kind === "product" && (
          <>
            <rect width="800" height="600" fill={variant % 2 === 0 ? "#181B22" : "#22252E"} />
            <circle cx="400" cy="295" r="210" fill={`url(#rg-${uid})`} opacity="0.38" />
            <rect x="80" y="420" width="640" height="180" fill={c3} opacity="0.65" />
            {variant % 4 === 0 && (
              <>
                <rect x="315" y="135" width="170" height="295" rx="85" fill={c2} />
                <rect x="355" y="95" width="90" height="52" rx="8" fill={accent} />
                <rect x="345" y="240" width="110" height="90" fill={c0} opacity="0.88" />
              </>
            )}
            {variant % 4 === 1 && (
              <>
                <ellipse cx="400" cy="410" rx="170" ry="38" fill={c0} />
                <path d="M275 405 C265 250 320 155 400 155 C480 155 535 250 525 405 Z" fill={c2} />
                <circle cx="400" cy="275" r="54" fill={accent} opacity="0.85" />
              </>
            )}
            {variant % 4 === 2 && (
              <>
                <rect x="240" y="160" width="320" height="250" fill={c1} />
                <rect x="275" y="195" width="250" height="180" fill={`url(#ht-${uid})`} />
                <rect x="330" y="130" width="140" height="30" fill={accent} />
              </>
            )}
            {variant % 4 === 3 && (
              <>
                <rect x="385" y="110" width="30" height="295" fill={c2} />
                <path d="M250 225 L550 225 L495 120 L305 120 Z" fill={accent} />
                <rect x="300" y="400" width="200" height="28" rx="6" fill={c2} />
              </>
            )}
          </>
        )}

        {kind === "architecture" && (
          <>
            <rect width="800" height="600" fill={`url(#g-${uid})`} />
            <rect width="800" height="600" fill={`url(#grid-${uid})`} />
            <circle cx={630 - (variant % 3) * 90} cy="150" r="88" fill={accent} opacity="0.6" />
            <polygon points="0,600 0,340 240,210 520,275 520,600" fill={c3} opacity="0.92" />
            <polygon points="360,600 360,180 760,255 760,600" fill={c0} opacity="0.95" />
            <rect x="415" y="250" width="95" height="130" fill={c2} opacity="0.22" />
            <rect x="540" y="275" width="95" height="130" fill={c2} opacity="0.22" />
            <rect x="415" y="410" width="220" height="120" fill={accent} opacity="0.28" />
            <rect x="0" y="530" width="800" height="70" fill={c1} opacity="0.65" />
          </>
        )}

        {kind === "magazine" && (
          <>
            <rect width="800" height="600" fill={c0} />
            <rect x="0" y="0" width="420" height="600" fill={`url(#ht-${uid})`} opacity="0.55" />
            <circle cx={470 + (variant % 3) * 40} cy="300" r="200" fill={accent} opacity="0.8" />
            <rect x="110" y="130" width="380" height="340" fill="none" stroke={c2} strokeWidth="2" />
            <line x1="110" y1="300" x2="690" y2="300" stroke={c2} strokeOpacity="0.45" />
          </>
        )}

        {kind === "culinary" && (
          <>
            <rect width="800" height="600" fill={c3} />
            <circle cx="400" cy="300" r="245" fill={c0} />
            <circle cx="400" cy="300" r="195" fill={`url(#ht-${uid})`} opacity="0.5" />
            <circle cx="400" cy="300" r="120" fill={accent} opacity="0.88" />
            <circle cx="445" cy="265" r="46" fill={c2} opacity="0.85" />
            <path d="M160 475 Q400 390 640 475" fill="none" stroke={c2} strokeOpacity="0.35" strokeWidth="2" />
          </>
        )}

        {kind === "mosaic" && (
          <>
            <rect width="800" height="600" fill={`url(#g-${uid})`} />
            <rect width="800" height="600" fill={`url(#ht-${uid})`} opacity="0.35" />
            <rect
              x={80 + (variant % 3) * 65}
              y={70 + (variant % 2) * 50}
              width="380"
              height="380"
              fill={c3}
              opacity="0.78"
            />
            <circle cx={535 - (variant % 3) * 55} cy={320 - (variant % 2) * 55} r="140" fill={accent} opacity="0.86" />
            <line x1="48" y1="540" x2="752" y2="540" stroke={c2} strokeOpacity="0.35" />
          </>
        )}

        {kind === "map" && (
          <>
            <rect width="800" height="600" fill={c0} />
            <rect width="800" height="600" fill={`url(#grid-${uid})`} />
            <path d="M0 190 L800 265 M0 420 L800 355 M240 0 L195 600 M550 0 L610 600" stroke={c2} strokeOpacity="0.28" strokeWidth="14" />
            <path d="M80 0 L720 600" stroke={c2} strokeOpacity="0.16" strokeWidth="6" />
            <circle cx="410" cy="295" r="76" fill={`url(#rg-${uid})`} />
            <circle cx="410" cy="295" r="18" fill={accent} stroke="#ffffff" strokeWidth="4" />
          </>
        )}
      </svg>

      {label ? <span className="d-art__label">{label}</span> : null}
    </div>
  );
}
