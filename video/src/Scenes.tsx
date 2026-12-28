import { AbsoluteFill, Interactive, useCurrentFrame } from "remotion";
import {
  black,
  dim,
  display,
  ease,
  Field,
  gold,
  Header,
  InkDrop,
  label,
  Mark,
  pos,
  ramp,
  red,
  Rise,
  slide,
  white,
} from "./design";

function Wordmark() {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        ...pos(108, 235),
        transform: `scale(${1 + 0.05 * ease(f, 0, 100)})`,
        transformOrigin: "left center",
      }}
    >
      <div
        style={{
          ...display,
          fontSize: 291,
          display: "flex",
          overflow: "hidden",
          paddingBottom: 30,
        }}
      >
        {Array.from("btempl", (letter, i) => (
          <div
            key={i}
            style={{
              transform: `translateY(${(1 - ease(f, i * 0.95 - 11, 14)) * 65}%)`,
            }}
          >
            {letter}
          </div>
        ))}
      </div>
      <div
        style={{
          ...pos(813, 36),
          fontSize: 52,
          background: red,
          color: black,
          fontWeight: 700,
          padding: "1px 18px 5px",
          transform: `rotate(-6deg) scale(${1 + 0.48 * (1 - ease(f, 12))})`,
          opacity: ramp(f, 12, 2),
        }}
      >
        v0.1.0
      </div>
    </div>
  );
}

export function Hero({ outro = false }: { outro?: boolean }) {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Field strength={0.72} />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg,#0a0a0a 14%,#0a0a0acd 38%, transparent 76%)",
        }}
      />
      <div
        style={{
          transform: `translateX(${(1 - ease(frame, -6, 25)) * 320}px)`,
        }}
      >
        <InkDrop />
      </div>
      <Wordmark />
      {outro ? (
        <Rise at={8} style={{ ...pos(116, 670), fontSize: 51 }}>
          <Interactive.Div name="Repository">
            github.com/benceHornyak/btempl
          </Interactive.Div>
          <div
            style={{
              width: 932 * ease(frame, 14, 24),
              height: 6,
              background: red,
              marginTop: 16,
            }}
          />
        </Rise>
      ) : (
        <>
          <Rise at={14} style={{ ...pos(116, 655), fontSize: 60 }}>
            Type-safe HTML templates.
          </Rise>
          <Rise at={26} style={{ ...pos(116, 742), fontSize: 60 }}>
            Written in Blood.{" "}
            <span
              style={{
                color: "#ff3852",
                fontWeight: 700,
                opacity: ramp(frame, 41, 4),
              }}
            >
              Zero GC.
            </span>
          </Rise>
        </>
      )}
    </AbsoluteFill>
  );
}

export function Compile() {
  const f = useCurrentFrame(),
    join = slide(f, 43, 17),
    merge = slide(f, 34, 14);
  return (
    <AbsoluteFill>
      <Header number="01" title="Compiler" />
      <Rise style={{ ...pos(106, 185), ...display, fontSize: 134 }}>
        Static HTML. <span style={{ color: red }}>One write.</span>
      </Rise>
      <div style={{ ...pos(112, 420), fontSize: 32, color: dim }}>
        banner
        <span style={{ color: white }}>
          {f < 49 ? ".btempl" : "_templ.blood"}
        </span>
      </div>
      <div
        style={{ ...pos(109, 494), fontSize: 43, opacity: 1 - ramp(f, 42, 6) }}
      >
        <b style={{ color: red }}>templ</b> Banner() {"{"}
      </div>
      <div style={{ ...pos(109, 495), fontSize: 39, opacity: ramp(f, 55, 7) }}>
        <b style={{ color: red }}>pub fn</b> Banner(
        <span style={{ color: gold }}>mut</span> w: btempl.Writer){" "}
        <b style={{ color: red }}>fails</b> {"{ std.sys.IoError } {"}
      </div>
      <div
        style={{
          ...pos(167, 557),
          fontSize: 54,
          display: "flex",
          alignItems: "center",
          height: 101,
        }}
      >
        <div
          style={{ width: 13 * join + "ch", overflow: "hidden", opacity: join }}
        >
          w.<b>write_str</b>(<span style={{ color: gold }}>"</span>
        </div>
        {["<header>", "<b>", "Hi", "</b>", "</header>"].map((part, i) => (
          <div
            key={part}
            style={{
              marginRight: 34 * (1 - merge),
              transform: `translateY(${(1 - ease(f, 4 + i * 3)) * 30}px)`,
              opacity: ramp(f, 3 + i * 3, 5),
              background: f < 50 ? red : "transparent",
              color: f < 50 ? black : gold,
            }}
          >
            {part}
          </div>
        ))}
        <div style={{ opacity: join }}>
          <span style={{ color: gold }}>"</span>)<b style={{ color: red }}>?</b>
        </div>
      </div>
      <div style={{ ...pos(109, 674), fontSize: 43 }}>{"}"}</div>
      <div
        style={{
          ...pos(109, 781),
          width: 1702,
          borderTop: "2px solid #494644",
          paddingTop: 29,
          display: "flex",
          gap: 110,
          alignItems: "center",
        }}
      >
        <Rise at={67} style={{ ...display, fontSize: 123, color: red }}>
          {(30.9 * ease(f, 67, 26)).toFixed(1)} µs
        </Rise>
        <Rise at={70} style={{ fontSize: 40, marginLeft: -69 }}>
          Full compile
        </Rise>
        <Rise at={83} style={{ fontSize: 40, marginLeft: "auto" }}>
          <span style={{ color: red }}>// </span>Zero-GC runtime
        </Rise>
      </div>
    </AbsoluteFill>
  );
}

export function Safety() {
  const f = useCurrentFrame(),
    block = ease(f, 107, 13);
  return (
    <AbsoluteFill>
      <Header number="02" title="Effects & safety" />
      <div
        style={{
          ...pos(108, 188),
          transform: `translateY(${-540 * slide(f, 66, 14)}px)`,
          opacity: 1 - ramp(f, 68, 9),
        }}
      >
        <Rise style={{ ...display, fontSize: 148 }}>Typed effects.</Rise>
        {["needs", "provide"].map((word, i) => (
          <Rise
            key={word}
            at={7 + i * 19}
            style={{ marginTop: 76, fontSize: 58 }}
          >
            <div style={{ ...label, color: dim, marginBottom: 15 }}>
              {i ? "In a test" : "On a component"}
            </div>
            <b style={{ color: red }}>{word}</b>
            {" { web.Csrf"}
            {i === 1 && <span style={{ color: gold }}>.Fixed</span>}
            {", std.sys.Clock"}
            {i === 1 && <span style={{ color: gold }}>.Fixed</span>}
            {" }"}
          </Rise>
        ))}
      </div>
      <div
        style={{
          ...pos(108, 188),
          width: 1704,
          transform: `translateY(${(1 - ease(f, 73, 15)) * 460}px)`,
          opacity: ramp(f, 73, 6),
        }}
      >
        <div style={{ ...display, fontSize: 148 }}>Block unsafe URLs.</div>
        <div style={{ fontSize: 52, marginTop: 56, color: dim }}>
          &lt;a <span style={{ color: gold }}>href</span>=
          <span style={{ color: white }}>{"{ url }"}</span>&gt;
        </div>
        <div
          style={{
            marginTop: 107,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 75,
          }}
        >
          <div
            style={{ position: "relative", color: block === 1 ? dim : white }}
          >
            javascript:alert(1)
            <div
              style={{
                ...pos(-8, 48),
                background: red,
                width: block * 103 + "%",
                height: 9,
                transform: "rotate(-3deg)",
              }}
            />
          </div>
          <svg width={130} height={80} style={{ opacity: block }}>
            <path
              d="M0 40H120M86 6L120 40L86 74"
              stroke={red}
              fill="none"
              strokeWidth="8"
            />
          </svg>
          <div
            style={{
              background: red,
              padding: "10px 24px",
              color: black,
              fontWeight: 700,
              clipPath: `inset(0 ${100 - 100 * ease(f, 114)}% 0 0)`,
            }}
          >
            about:invalid
          </div>
        </div>
        <Rise
          at={112}
          style={{
            fontSize: 34,
            marginTop: 75,
            fontStyle: "italic",
            color: dim,
          }}
        >
          // btempl.write_escaped_url(mut w, url)?
        </Rise>
      </div>
    </AbsoluteFill>
  );
}

export function Tools() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Field strength={0.25} />
      <Header number="04" title="Toolchain" />
      <Rise style={{ ...pos(108, 201), ...display, fontSize: 160 }}>
        Develop in <span style={{ color: red }}>Blood.</span>
      </Rise>
      {["generate --watch --proxy=http://localhost:8080", "fmt", "lsp"].map(
        (cmd, i) => {
          const at = 9 + i * 18;
          return (
            <Rise
              key={cmd}
              at={at}
              style={{ ...pos(111, 490 + i * 137), fontSize: 49 }}
            >
              <span style={{ color: red }}>$</span> <b>btempl</b> {cmd}
              <span
                style={{
                  background: red,
                  opacity: f >= at + 7 && f < at + 24 ? 1 : 0,
                  marginLeft: 13,
                }}
              >
                &nbsp;
              </span>
            </Rise>
          );
        },
      )}
      <div style={{ ...pos(1690, 778), opacity: ease(f, 47) }}>
        <Mark width={86} />
      </div>
    </AbsoluteFill>
  );
}
