# Benchmarks

## Blood 0.0.28 upgrade on Linux

We ran `blood bench --samples=10` three times per compiler on the same AMD EPYC 9V74 cloud machine (Linux x86_64, Clang 19, `-O3`). Both versions used the benchmark sources from `d59b16e`. Each cell shows the median of the three run medians in ns/iteration, with their range in parentheses. Negative changes mean less time per iteration. Small differences can reflect cloud host variability.

| Benchmark | Blood 0.0.23 | Blood 0.0.28 | Change |
|---|---:|---:|---:|
| `btempl_cli.bench.bench_codegen_template` | 20,836.0 (20,835.0–20,982.0) | 19,567.0 (19,524.0–19,797.0) | -6.1% |
| `btempl_cli.bench.bench_escape_html_streaming` | 390.6 (390.3–390.6) | 379.8 (379.6–391.4) | -2.8% |
| `btempl_cli.bench.bench_format_template` | 36,920.0 (36,663.0–38,082.0) | 35,223.0 (35,024.0–35,350.0) | -4.6% |
| `btempl_cli.bench.bench_full_compile_pipeline` | 46,386.0 (45,930.0–46,902.0) | 45,705.0 (45,091.0–45,847.0) | -1.5% |
| `btempl_cli.bench.bench_lex_template` | 17,805.0 (17,758.0–25,779.0) | 17,805.0 (17,638.0–18,810.0) | 0.0% |
| `btempl_cli.bench.bench_parse_template` | 24,756.0 (23,843.0–28,115.0) | 23,809.0 (23,767.0–24,221.0) | -3.8% |
| `btempl_cli.bench.bench_sourcemap_lookup` | 590.0 (580.3–594.0) | 564.8 (558.7–566.0) | -4.3% |
| `btempl_ui.bench_btempl_ui_kit` | 1,298.3 (1,292.4–1,299.1) | 1,356.7 (1,333.3–1,386.3) | +4.5% |
| `templ_ports.bench_port_ah_blog` | 1,847.5 (1,817.7–1,880.5) | 1,852.4 (1,802.4–1,890.1) | +0.3% |
| `templ_ports.bench_port_ah_templ_official` | 934.2 (912.4–951.6) | 1,199.4 (1,185.3–1,213.9) | +28.4% |
| `templ_ports.bench_port_conduit_feed_20` | 3,752.6 (3,717.6–3,764.0) | 3,768.7 (3,759.5–3,813.7) | +0.4% |
| `templ_ports.bench_port_shadcn_ui` | 344.2 (306.0–424.3) | 284.1 (279.9–332.8) | -17.5% |
| `templ_ports.bench_port_todo_htmx_50` | 3,124.8 (3,064.8–4,083.5) | 3,192.5 (3,116.3–3,308.1) | +2.2% |

The largest slowdown was the official `a-h/templ` port, whose median time rose 28.4%. Its slowest 0.0.23 run was still faster than its fastest 0.0.28 run. The full compile pipeline took 1.5% less time.

## Historical comparison with Go on Apple M4

The following measurements used Blood 0.0.23 on a different machine. The Linux rerun covers only the Blood workspace benchmarks.

`btempl` compiles `.btempl` templates ahead-of-time into native Blood code with static HTML coalescing, SIMD `find_stop_nibble` escaping, and a zero-GC streaming writer (`btempl.Writer`). Across five real-world Go `a-h/templ` repository ports, `btempl` renders **4.97×–7.48× faster** than Go `github.com/a-h/templ v0.3.1118` with **0 allocations and 0 heap bytes per iteration** (verified with Blood's `@budget(max_heap_allocs: 0)`).

---

### Test Environment

| Component | Configuration |
|---|---|
| **Hardware / OS** | Apple M4 (`darwin/arm64`) |
| **Blood / `btempl`** | Blood `0.0.23`, `-O3`, `--samples=10` |
| **Go / `templ`** | Go `1.26.0`, `github.com/a-h/templ v0.3.1118`, `go test -bench=. -benchmem -count=10` |

---

### Head-to-Head vs Go `a-h/templ v0.3.1118`

Each benchmark ports a real-world Go `templ` template from public GitHub repositories into [`examples/templ-ports/`](./examples/templ-ports/) and compares identical HTML output and data payloads.

| Benchmark (Source Repo) | `btempl` (Blood `0.0.23`) | `a-h/templ` (`v0.3.1118`, Go `1.26.0`) | Speedup |
|---|---:|---:|---:|
| **`shadcn-templ` UI** (`axadrn/shadcn-templ`) | **209.3 ns** (0 allocs, 0 B) | 1,550.9 ns (53 allocs, 1,786 B) | **7.41× faster** |
| **`a-h/templ` Official** (`a-h/templ/benchmarks/templ/template.templ`, 20 items) | **704.2 ns** (0 allocs, 0 B) | 3,567.4 ns (92 allocs, 4,163 B) | **5.07× faster** |
| **`a-h/templ` Blog** (`a-h/templ/examples/blog`, 15 posts + Layout) | **1,460.0 ns** (0 allocs, 0 B) | 7,263.2 ns (209 allocs, 5,693 B) | **4.97× faster** |
| **`todo-go-htmx`** (`kkoutsilis/todo-go-htmx` / `emarifer/go-echo-templ-htmx`, 50 rows) | **1,972.4 ns** (0 allocs, 0 B) | 13,364.4 ns (555 allocs, 12,901 B) | **6.78× faster** |
| **`conduit-go-htmx`** (`BerkeleyTrue/conduit-go-htmx`, 20 articles × 3 tags) | **2,572.2 ns** (0 allocs, 0 B) | 19,239.9 ns (564 allocs, 14,028 B) | **7.48× faster** |

---

### All 13 Benchmarks × 10 Samples

Complete `blood bench --samples=10` results covering runtime rendering, `pkg/btempl_ui` 10-component composition, SIMD HTML escaping, line-indexed binary-search source map lookup, and the full compiler/formatter pipeline (`ns/iter` for timing):

| Benchmark | Mean (ns) | Median (ns) | Min (ns) | p95 (ns) | Max (ns) | Stddev (ns) | Allocs/iter | Heap B/iter | Peak RSS |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `templ_ports.bench_port_shadcn_ui` | 209.3 | 208.9 | 208.6 | 210.7 | 210.7 | 0.8 | 0 | 0 B | 1.7 MiB |
| `btempl_cli.bench.bench_escape_html_streaming` | 286.3 | 286.2 | 283.6 | 292.5 | 292.5 | 2.4 | 0 | 0 B | 1.7 MiB |
| `btempl_cli.bench.bench_sourcemap_lookup` | 413.5 | 403.0 | 401.8 | 459.8 | 459.8 | 18.2 | 0 | 0 B | 2.1 MiB |
| `templ_ports.bench_port_ah_templ_official` | 704.2 | 701.5 | 699.7 | 720.0 | 720.0 | 5.9 | 0 | 0 B | 1.8 MiB |
| `btempl_ui.bench_btempl_ui_kit` | 1,123.6 | 1,124.0 | 1,119.1 | 1,127.5 | 1,127.5 | 2.8 | 0 | 0 B | 1.7 MiB |
| `templ_ports.bench_port_ah_blog` | 1,460.0 | 1,408.9 | 1,325.5 | 1,876.1 | 1,876.1 | 147.9 | 0 | 0 B | 1.8 MiB |
| `templ_ports.bench_port_todo_htmx_50` | 1,972.4 | 1,972.3 | 1,965.7 | 1,981.5 | 1,981.5 | 5.5 | 0 | 0 B | 1.8 MiB |
| `templ_ports.bench_port_conduit_feed_20` | 2,572.2 | 2,572.7 | 2,561.7 | 2,581.1 | 2,581.1 | 6.2 | 0 | 0 B | 1.8 MiB |
| `btempl_cli.bench.bench_lex_template` | 12,772.2 | 12,752.5 | 12,719.3 | 12,877.5 | 12,877.5 | 48.5 | 21 | 337,240 B | 2.1 MiB |
| `btempl_cli.bench.bench_parse_template` | 15,090.8 | 15,100.3 | 15,031.7 | 15,184.7 | 15,184.7 | 51.7 | 149 | 122,632 B | 2.1 MiB |
| `btempl_cli.bench.bench_codegen_template` | 22,692.1 | 21,982.4 | 18,892.9 | 29,041.7 | 29,041.7 | 3,177.2 | 211 | 47,816 B | 2.3 MiB |
| `btempl_cli.bench.bench_format_template` | 24,258.5 | 24,279.5 | 24,148.1 | 24,435.2 | 24,435.2 | 92.7 | 313 | 153,120 B | 2.2 MiB |
| `btempl_cli.bench.bench_full_compile_pipeline` | 30,882.1 | 30,886.2 | 30,802.2 | 30,986.5 | 30,986.5 | 59.6 | 360 | 170,448 B | 2.3 MiB |

---

### Why `btempl` Achieves 4.97×–7.48× Speedup & 0 Allocs/Iter

1. **SIMD Nibble-Mask Escaping (`std.bytes.find_stop_nibble`):**
   `write_escaped_html`, `write_escaped_attr`, and `write_escaped_json_script` scan input bytes with compile-time 16-byte SIMD nibble masks and flush contiguous safe spans in a single bulk `memcpy` — skipping straight to a single copy when no HTML-special bytes appear.
2. **Zero-Allocation Streaming & `btempl.Render` Trait:**
   Templates write directly into a caller-owned `mut w: btempl.Writer` backed by `std.bytes.Bytes` with no per-component interface boxing, no `context.Context` allocation, and no `sync.Pool` overhead. Numbers and booleans render directly via `btempl.Render` (`w.write_u64`/`w.write_i64`) without intermediate string allocations. In Go `templ`, every nested component constructs a `templ.ComponentFunc` closure and dispatches through `io.Writer`, causing 53–564 heap allocations per render.
3. **Direct Monomorphic Function Calls:**
   `@Component(args...)` compiles to a direct static Blood function call `Component(mut w, args...)?` and `{ children... }` passes a direct stack-friendly closure, allowing LLVM `-O3` to inline UI primitives completely.
4. **Aggressive Static HTML Coalescing & O(1) Line-Indexed SourceMaps:**
   Adjacent static markup folds into a single `w.write_str("...")?` at compile time, while `SourceMap` lookups use O(1) line-bucket slicing + O(log K) binary search (`413.5 ns` vs `6,129 ns` naive linear scan — **14.8× faster**).
5. **No Garbage Collector & Tiny Footprint:**
   Blood compiles to native code via LLVM `-O3` with deterministic memory management and no GC pause jitter, keeping peak RSS around **1.7–2.3 MiB** across the entire suite.

---

## Reproducing the Benchmarks

Run all 13 workspace benchmarks with 10 samples from the repository root:

```bash
blood bench --samples=10
```

Run individual suites:

```bash
blood bench --samples=10 templ_ports
blood bench --samples=10 btempl_ui
blood bench --samples=10 btempl_cli
```
