import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import type { CSSProperties, ReactNode } from "react";
import { loadFont } from "@remotion/fonts";

for (const [family, file, weight, style] of [
  ["Anton", "anton", "400", "normal"],
  ["OpenMono", "openmono-kinky-400", "400", "normal"],
  ["OpenMono", "openmono-kinky-400i", "400", "italic"],
  ["OpenMono", "openmono-brand-700", "700", "normal"],
] as const) {
  void loadFont({
    family,
    url: staticFile("fonts/" + file + ".woff2"),
    weight,
    style,
  });
}

export const red = "#dc1f3a",
  black = "#0a0a0a",
  white = "#f6f4ee",
  gold = "#d1bc8c",
  dim = "#aaa69f";
export const display: CSSProperties = {
  fontFamily: "Anton",
  lineHeight: 1.13,
  letterSpacing: "-.015em",
};
export const label: CSSProperties = {
  fontSize: 26,
  textTransform: "uppercase",
  letterSpacing: 2.5,
};
export const pos = (left: number, top: number): CSSProperties => ({
  position: "absolute",
  left,
  top,
});
export const ramp = (f: number, start: number, duration = 10) =>
  interpolate(f, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
export const ease = (f: number, start: number, duration = 10) =>
  Easing.bezier(0.16, 0.88, 0.25, 1)(ramp(f, start, duration));
export const slide = (f: number, start = 0, duration = 12) =>
  Easing.bezier(0.76, 0, 0.18, 1)(ramp(f, start, duration));

export function Rise({
  children,
  at = 0,
  style,
}: {
  children: ReactNode;
  at?: number;
  style?: CSSProperties;
}) {
  const f = useCurrentFrame();
  return (
    <div style={{ overflow: "hidden", ...style }}>
      <div
        style={{
          transform: "translateY(" + (1 - ease(f, at, 13)) * 112 + "%)",
        }}
      >
        {children}
      </div>
    </div>
  );
}

const drop =
  "M-17.25 -203 A20 20 0 0 1 17.25 -203 L136.24 -.38 A158 158 0 1 1 -136.24 -.38 Z";
export function Mark({ width }: { width: number }) {
  return (
    <svg width={width} viewBox="-160 -218 320 460">
      <path d={drop} fill={red} />
    </svg>
  );
}

export function Header({ number, title }: { number: string; title: string }) {
  const frame = useCurrentFrame();
  return (
    <div style={{ ...pos(108, 70), width: 1704, ...label }}>
      <div style={{ display: "flex", alignItems: "center", gap: 19 }}>
        <Mark width={23} />
        <b style={{ textTransform: "none", fontSize: 32, letterSpacing: 0 }}>
          btempl
        </b>
        <span style={{ color: dim }}>v0.1.0</span>
        <span style={{ marginLeft: "auto", color: red }}>{number}</span>
        <span style={{ color: dim }}>/</span>
        {title}
      </div>
      <div
        style={{
          height: 2,
          background: "#484643",
          marginTop: 23,
          width: 1704 * ease(frame, -3, 20),
        }}
      />
    </div>
  );
}

// A moving field of engraved lines. Each curve shares two vanishing points.
export function Field({ strength = 1 }: { strength?: number }) {
  const f = useCurrentFrame();
  return (
    <svg style={pos(0, 0)} width="1920" height="1080" opacity={strength}>
      <g fill="none" stroke={red}>
        {Array.from({ length: 94 }, (_, i) => {
          const t = i / 93,
            a = t * 3.2 + f * 0.022;
          return (
            <path
              key={i}
              strokeOpacity={0.13 + 0.5 * t * t}
              strokeWidth={1 + t * 1.6}
              d={`M${-900 + 2200 * t} 1350 C${1600 + 540 * Math.cos(a)} ${910 - 540 * t} ${840 + 650 * Math.sin(a)} ${950 - 1760 * t} 2300 ${1000 - 1500 * t}`}
            />
          );
        })}
      </g>
    </svg>
  );
}

export function InkDrop() {
  const f = useCurrentFrame();
  return (
    <svg
      viewBox="-500 -500 1000 1000"
      width="990"
      style={{ ...pos(948, 37), overflow: "visible" }}
    >
      <defs>
        <pattern
          id="screen"
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(27)"
        >
          <circle cx="3.5" cy="3.5" r="2.55" fill="black" />
        </pattern>
        <radialGradient id="shade" cx=".28" cy=".35" r=".75">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".52" stopColor="white" stopOpacity=".08" />
          <stop offset="1" stopColor="white" />
        </radialGradient>
        <mask id="tone">
          <path fill="url(#shade)" d={drop} />
        </mask>
      </defs>
      <g transform={`rotate(${-16 + f * 0.14})`} stroke={red} fill="none">
        <circle r="374" strokeOpacity=".62" strokeWidth="1.5" />
        <circle r="418" strokeDasharray="1.5 9.45" strokeWidth="10" />
        <circle r="418" strokeWidth="27" strokeDasharray="2 107.43" />
        <circle
          r="390"
          strokeWidth="3"
          strokeDasharray={`${ease(f, 0, 45) * 760} 900`}
        />
      </g>
      {Array.from({ length: 190 }, (_, i) => {
        const a = random(i) * Math.PI * 2 + f * 0.002,
          r = 255 + random(i + 810) * 240;
        return (
          <circle
            key={i}
            cx={Math.cos(a) * r}
            cy={Math.sin(a) * r}
            r={0.8 + random(i + 700) ** 5 * 7}
            fill={red}
          />
        );
      })}
      <g
        transform={`translate(0 ${-22 + Math.sin(f * 0.042) * 9}) scale(${1.54 + 0.23 * Math.exp(-f * 0.09)})`}
      >
        <path d={drop} fill={black} transform="translate(-8 9)" stroke={red} />
        <path d={drop} fill={red} />
        <path d={drop} fill="url(#screen)" mask="url(#tone)" />
        <path
          d="M-55 27L-103 66L-55 105M55 27L103 66L55 105M24 -5L-24 137"
          stroke={black}
          strokeWidth="19"
          fill="none"
        />
      </g>
    </svg>
  );
}

export function Grain() {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: 0.15,
        mixBlendMode: "screen",
        backgroundImage: `url(${staticFile("grain.png")})`,
        backgroundPosition: `${(frame % 7) * 51}px ${(frame % 5) * 71}px`,
      }}
    />
  );
}
