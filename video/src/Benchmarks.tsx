import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  dim,
  display,
  ease,
  Header,
  label,
  pos,
  ramp,
  red,
  Rise,
  slide,
  white,
} from "./design";

// Mean ns/render from BENCHMARKS.md. Use unrounded values to size the bars.
const results = [
  { name: "conduit-go-htmx (20)", blood: 2572.2, go: 19239.9, allocs: 564 },
  { name: "shadcn-templ", blood: 209.3, go: 1550.9, allocs: 53 },
  { name: "todo-go-htmx (50)", blood: 1972.4, go: 13364.4, allocs: 555 },
  { name: "a-h/templ Official", blood: 704.2, go: 3567.4, allocs: 92 },
];

const format = (ns: number, _first: boolean) =>
  ns < 1000
    ? Math.round(ns).toLocaleString("en-US") + " ns"
    : (ns / 1000).toFixed(2) + " µs";

function Result({ index }: { index: number }) {
  const frame = useCurrentFrame(),
    f = frame - (index ? 81 + index * 14 : 0);
  const { name, blood, go, allocs } = results[index];
  const ratio = go / blood;
  const wide = index === 0 ? 1 - slide(frame, 79, 20) : 0;
  const race = slide(f, 3, index === 0 ? 30 : 18);
  const highlight = ease(frame, 187 + index * 6, 10);
  const top = 357 + 154 * index;
  return (
    <div
      style={{
        ...pos(108, top + wide * 9),
        width: 1704,
        height: 154 + wide * 420,
        opacity: ramp(f, -2, 7),
        borderTop: "2px solid #474542",
      }}
    >
      <div style={{ ...pos(0, 53 + wide * 2), fontSize: 32 + wide * 33 }}>
        {name}
      </div>
      {[blood, go].map((ns, i) => {
        const y = 25 + i * 54 + wide * (199 + 89 * i);
        const color = i ? "#b9b5ad" : red;
        const length = (552 + wide * 390) * Math.min(ns / go, race);
        return (
          <div
            key={i}
            style={{
              ...pos(429 * (1 - wide), y),
              height: 45 + wide * 45,
              fontSize: 33 + wide * 11,
              display: "flex",
              alignItems: "center",
            }}
          >
            <div style={{ width: 552 + wide * 390 }}>
              <div
                style={{
                  width: length,
                  height: 28 + wide * 27,
                  background: i
                    ? "repeating-linear-gradient(115deg,#c1bab0 0 5px,#635e57 5px 8px)"
                    : color,
                }}
              />
            </div>
            <div
              style={{
                width: 193 + 65 * wide,
                textAlign: "right",
                color: i ? dim : white,
              }}
            >
              {format(ns, index === 0)}
            </div>
            <div
              style={{
                width: 222 + 80 * wide,
                textAlign: "right",
                color: i ? dim : white,
              }}
            >
              <span
                style={{
                  padding: 4,
                  background: i
                    ? undefined
                    : `rgba(220,31,58,${highlight * 0.8})`,
                }}
              >
                {i ? allocs : 0} allocs
              </span>
            </div>
          </div>
        );
      })}
      <div
        style={{
          ...pos(0, 26 - wide * 16),
          right: 0,
          textAlign: "right",
          opacity: ease(f, 12),
          transform: `translateY(${(1 - ease(f, 12)) * 30}px)`,
        }}
      >
        <span style={{ ...display, color: red, fontSize: 81 + wide * 91 }}>
          {(ratio * ease(f, 12, index ? 17 : 28)).toFixed(2)}×
        </span>
        <div
          style={{
            ...label,
            display: wide > 0.3 ? "inline-block" : "block",
            marginLeft: 25,
            fontSize: 20 + wide * 25,
          }}
        >
          faster
        </div>
      </div>
    </div>
  );
}

export function Benchmarks() {
  return (
    <AbsoluteFill>
      <Header number="03" title="Apple M4  /  10 samples" />
      <Rise style={{ ...pos(105, 174), ...display, fontSize: 113 }}>
        Render time
      </Rise>
      <div
        style={{
          ...pos(763, 196),
          fontSize: 31,
          display: "flex",
          alignItems: "center",
          gap: 17,
        }}
      >
        <span style={{ width: 48, height: 23, background: red }} />
        btempl · Blood
        <span
          style={{
            marginLeft: 45,
            width: 48,
            height: 23,
            background:
              "repeating-linear-gradient(115deg,#c1bab0 0 5px,#635e57 5px 8px)",
          }}
        />
        a-h/templ v0.3.1118 · Go
      </div>
      <div
        style={{
          ...pos(763, 255),
          fontSize: 26,
          fontStyle: "italic",
          color: dim,
        }}
      >
        Lower is faster. Each pair scales to Go.
      </div>
      {results.map((r, index) => (
        <Result key={r.name} index={index} />
      ))}
    </AbsoluteFill>
  );
}
