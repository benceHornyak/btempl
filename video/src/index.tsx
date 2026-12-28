import {
  AbsoluteFill,
  Composition,
  registerRoot,
  Sequence,
  Still,
  useCurrentFrame,
} from "remotion";
import { black, Grain, red, slide, white } from "./design";
import { Compile, Hero, Safety, Tools } from "./Scenes";
import { Benchmarks } from "./Benchmarks";
import { SocialPreview } from "./SocialPreview";

function Cuts() {
  const f = useCurrentFrame();
  const cut = [120, 270, 435, 705, 795].find((n) => Math.abs(n - f) < 8);
  if (!cut) return null;
  const x = slide(f, cut - 8, 16);
  return (
    <AbsoluteFill
      style={{
        background: red,
        transform: `translateX(${(x * 2 - 1) * 117}%) skewX(-14deg)`,
        width: "116%",
        left: "-8%",
      }}
    />
  );
}

function Promo() {
  return (
    <AbsoluteFill
      style={{
        background: black,
        color: white,
        fontFamily: "OpenMono",
        whiteSpace: "pre",
        fontVariantLigatures: "none",
      }}
    >
      <Sequence name="Hook" durationInFrames={120}>
        <Hero />
      </Sequence>
      <Sequence name="Static HTML" from={120} durationInFrames={150}>
        <Compile />
      </Sequence>
      <Sequence
        name="Effects and URL escaping"
        from={270}
        durationInFrames={165}
      >
        <Safety />
      </Sequence>
      <Sequence name="M4 comparison" from={435} durationInFrames={270}>
        <Benchmarks />
      </Sequence>
      <Sequence name="Toolchain" from={705} durationInFrames={90}>
        <Tools />
      </Sequence>
      <Sequence name="Repository" from={795} durationInFrames={90}>
        <Hero outro />
      </Sequence>
      <Cuts />
      <Grain />
    </AbsoluteFill>
  );
}

function Root() {
  return (
    <>
      <Composition
        id="BtemplPromo"
        component={Promo}
        width={1920}
        height={1080}
        durationInFrames={885}
        fps={30}
      />
      <Still
        id="SocialPreview"
        component={SocialPreview}
        width={1280}
        height={640}
      />
    </>
  );
}
registerRoot(Root);
