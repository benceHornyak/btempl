# btempl v0.1.0

A 29.5-second launch film in 885 frames at 30 fps. The 1920 × 1080 master uses H.264 and AAC. A halftone Blood drop with a cutout closing tag anchors both ends of the film. Crimson wipes carry the eye between sections. Short mechanical clicks, impacts and sweeps follow the edits.

| Time (s) | Frames | Picture |
| --- | --- | --- |
| 0–4 | 0–119 | The wordmark rises beside a rotating scale and a field of engraved lines. The version stamp lands, then “Type-safe HTML templates. Written in Blood. Zero GC.” |
| 4–9 | 120–269 | The highlighted fragments of `banner.btempl` close up into one string inside `w.write_str("<header><b>Hi</b></header>")?`. The signature changes to the generated Blood function. The full compile counter lands at 41.2 µs. |
| 9–14.5 | 270–434 | The component declares CSRF and clock effects. The test supplies fixed providers. An unsafe URL gets struck through and replaced with `about:invalid` in the link context. |
| 14.5–23.5 | 435–704 | The shadcn-templ bars race to 244 ns and 1,551 ns. The view pulls back for todo, official templ and conduit. Red marks each zero-allocation result. |
| 23.5–29.5 | 705–884 | Watch and proxy, format, then start the language server. At 26.5 seconds the wordmark returns with `github.com/benceHornyak/btempl`. |

## Data and assets

The static example follows the code generator's coalescing test. The effects and CLI use the syntax in [README.md](../README.md). The proxy flag takes a URL, so the example points to a local server.

[BENCHMARKS.md](../BENCHMARKS.md) reports the full compiler pipeline separately from runtime measurements. These four rendering comparisons use Apple M4, ten samples, Blood 0.0.23 with -O3 and Go 1.26.0 with a-h/templ v0.3.1118. Each pair uses its own Go time as the full bar. Ratios use the original nanosecond means before display rounding.

The [Blood site](https://blood-lang.org) inspired the drop geometry, halftone ink, palette and typography. Anton and OpenMono are bundled with their OFL notices in `public/fonts`. The film uses local assets throughout. The scripts generate the sound effects from scratch before preview and render.

## Reproduce

From this directory with Node 24 and npm, run

```sh
npm ci
npm run check
npm run render
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration,size out/btempl-promo.mp4
```

Use `npm run dev` for the Remotion Studio timeline. Edit the chart in `src/Benchmarks.tsx` and the animated artwork in `src/design.tsx`. If you change the cut frames in `src/index.tsx`, update the corresponding cues in `foley.mjs`.
