import { AbsoluteFill } from "remotion";
import {
  black,
  dim,
  display,
  Field,
  gold,
  InkDrop,
  label,
  Mark,
  pos,
  red,
  white,
} from "./design";

export function SocialPreview() {
  return (
    <AbsoluteFill
      style={{
        background: black,
        color: white,
        fontFamily: "OpenMono",
        overflow: "hidden",
      }}
    >
      <Field strength={0.62} />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(95deg,#0a0a0a 18%,#0a0a0ad8 48%, #0a0a0a40 82%, transparent 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -120,
          top: -90,
          transform: "scale(0.68)",
          transformOrigin: "top right",
          opacity: 0.92,
        }}
      >
        <InkDrop />
      </div>

      {/* Top hairline bar */}
      <div
        style={{
          ...pos(72, 48),
          width: 1136,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingBottom: 18,
          borderBottom: "1px solid #2c2a29",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Mark width={30} />
          <span style={{ ...label, fontSize: 15, color: dim }}>
            PURE BLOOD · ZERO GC · CAPS: []
          </span>
        </div>
        <span style={{ fontSize: 15, color: dim }}>
          github.com/benceHornyak/btempl
        </span>
      </div>

      {/* Main wordmark + version badge */}
      <div style={{ ...pos(72, 118) }}>
        <div style={{ ...display, fontSize: 174, lineHeight: 0.96 }}>btempl</div>
        <div
          style={{
            ...pos(495, 16),
            fontSize: 30,
            background: red,
            color: black,
            fontWeight: 700,
            padding: "2px 14px 4px",
            transform: "rotate(-5deg)",
          }}
        >
          v0.1.0
        </div>
      </div>

      {/* Tagline */}
      <div style={{ ...pos(76, 326), fontSize: 31, lineHeight: 1.38 }}>
        Type-safe HTML templates for{" "}
        <span style={{ color: "#ff3852", fontWeight: 700 }}>Blood</span>.
        <div style={{ color: dim, fontSize: 23, marginTop: 6 }}>
          .btempl <span style={{ color: red }}>→</span> coalesced *_templ.blood{" "}
          <span style={{ color: gold }}>·</span> SIMD escaping{" "}
          <span style={{ color: gold }}>·</span> LSP &amp; SSE proxy
        </div>
      </div>

      {/* Bottom 3 metric pills */}
      <div
        style={{
          ...pos(72, 462),
          width: 1136,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 20,
          borderTop: "1px solid #2c2a29",
          paddingTop: 26,
        }}
      >
        <div>
          <div style={{ ...display, fontSize: 54, color: red }}>
            4.97×–7.48×
          </div>
          <div style={{ fontSize: 16, color: dim, marginTop: 4 }}>
            faster than Go a-h/templ (M4)
          </div>
        </div>
        <div>
          <div style={{ ...display, fontSize: 54, color: white }}>
            0 allocs/op
          </div>
          <div style={{ fontSize: 16, color: dim, marginTop: 4 }}>
            0 B heap · @budget verified
          </div>
        </div>
        <div>
          <div style={{ ...display, fontSize: 54, color: white }}>30.9 µs</div>
          <div style={{ fontSize: 16, color: dim, marginTop: 4 }}>
            full lex → parse → codegen
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
