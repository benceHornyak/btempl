# Benchmarks

`btempl` compiles `.btempl` templates ahead-of-time into native Blood code with static HTML coalescing and a zero-GC streaming writer (`btempl.Writer`). Across five real-world Go `a-h/templ` repository ports, `btempl` renders **2.41×–6.35× faster** than Go `github.com/a-h/templ v0.3.1118` with **0 allocations and 0 heap bytes per iteration**.

---

## Test Environment

| Component | Configuration |
|---|---|
| **Hardware / OS** | Apple M4 (`darwin/arm64`) |
| **Blood / `btempl`** | Blood `0.0.23`, `-O3`, `--samples=10` |
| **Go / `templ`** | Go `1.26.0`, `github.com/a-h/templ v0.3.1118`, `go test -bench=. -benchmem -count=10` |

---

## Head-to-Head vs Go `a-h/templ v0.3.1118`

Each benchmark ports a real-world Go `templ` template from public GitHub repositories into [`examples/templ-ports/`](./examples/templ-ports/) and compares identical HTML output and data payloads.

| Benchmark (Source Repo) | `btempl` (Blood `0.0.23`) | `a-h/templ` (`v0.3.1118`, Go `1.26.0`) | Speedup |
|---|---:|---:|---:|
| **`shadcn-templ` UI** (`axadrn/shadcn-templ`) | **244.4 ns** (0 allocs, 0 B) | 1,550.9 ns (53 allocs, 1,786 B) | **6.35× faster** |
| **`a-h/templ` Official** (`a-h/templ/benchmarks/templ/template.templ`, 20 items) | **1,039.8 ns** (0 allocs, 0 B) | 3,567.4 ns (92 allocs, 4,163 B) | **3.43× faster** |
| **`a-h/templ` Blog** (`a-h/templ/examples/blog`, 15 posts + Layout) | **3,016.6 ns** (0 allocs, 0 B) | 7,263.2 ns (209 allocs, 5,693 B) | **2.41× faster** |
| **`todo-go-htmx`** (`kkoutsilis/todo-go-htmx` / `emarifer/go-echo-templ-htmx`, 50 rows) | **3,492.0 ns** (0 allocs, 0 B) | 13,364.4 ns (555 allocs, 12,901 B) | **3.83× faster** |
| **`conduit-go-htmx`** (`BerkeleyTrue/conduit-go-htmx`, 20 articles × 3 tags) | **6,021.0 ns** (0 allocs, 0 B) | 19,239.9 ns (564 allocs, 14,028 B) | **3.20× faster** |

---

## All 12 Benchmarks × 10 Samples

Complete `blood bench --samples=10` results covering runtime rendering, HTML escaping, source map lookup, and the full compiler/formatter pipeline (`ns/iter` for timing):

| Benchmark | Mean (ns) | Median (ns) | Min (ns) | p95 (ns) | Max (ns) | Stddev (ns) | Allocs/iter | Heap B/iter | Peak RSS |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `templ_ports.bench_port_shadcn_ui` | 244.4 | 244.2 | 243.0 | 246.8 | 246.8 | 1.4 | 0 | 0 B | 1.7 MiB |
| `btempl_cli.bench.bench_escape_html_streaming` | 522.5 | 522.8 | 518.1 | 523.7 | 523.7 | 1.6 | 0 | 0 B | 1.7 MiB |
| `templ_ports.bench_port_ah_templ_official` | 1,039.8 | 1,038.9 | 1,038.7 | 1,046.4 | 1,046.4 | 2.2 | 0 | 0 B | 1.7 MiB |
| `templ_ports.bench_port_ah_blog` | 3,016.6 | 3,024.0 | 2,918.1 | 3,061.9 | 3,061.9 | 41.7 | 0 | 0 B | 1.8 MiB |
| `templ_ports.bench_port_todo_htmx_50` | 3,492.0 | 3,489.9 | 3,480.5 | 3,502.5 | 3,502.5 | 7.5 | 0 | 0 B | 1.9 MiB |
| `templ_ports.bench_port_conduit_feed_20` | 6,021.0 | 6,006.0 | 5,967.1 | 6,120.9 | 6,120.9 | 44.6 | 0 | 0 B | 1.8 MiB |
| `btempl_cli.bench.bench_sourcemap_lookup` | 6,129.1 | 6,135.1 | 6,029.3 | 6,162.8 | 6,162.8 | 34.7 | 0 | 0 B | 2.1 MiB |
| `btempl_cli.bench.bench_codegen_template` | 17,199.7 | 16,674.7 | 14,824.2 | 20,948.4 | 20,948.4 | 1,956.9 | 262 | 45,736 B | 2.2 MiB |
| `btempl_cli.bench.bench_lex_template` | 17,909.7 | 17,907.0 | 17,855.5 | 17,981.9 | 17,981.9 | 31.1 | 21 | 337,240 B | 2.1 MiB |
| `btempl_cli.bench.bench_parse_template` | 26,579.6 | 26,575.4 | 26,512.0 | 26,645.0 | 26,645.0 | 46.5 | 480 | 797,048 B | 2.1 MiB |
| `btempl_cli.bench.bench_format_template` | 34,435.1 | 34,487.5 | 34,146.3 | 34,581.2 | 34,581.2 | 124.2 | 649 | 826,328 B | 2.2 MiB |
| `btempl_cli.bench.bench_full_compile_pipeline` | 41,194.9 | 41,202.6 | 40,986.3 | 41,331.7 | 41,331.7 | 109.9 | 742 | 842,784 B | 2.2 MiB |

---

## Why `btempl` Achieves 2.4×–6.35× Speedup & 0 Allocs/Iter

1. **Zero-Allocation Streaming & Reusable `btempl.Writer`:**
   Templates write directly into a caller-owned `mut w: btempl.Writer` backed by `std.bytes.Bytes` with no per-component interface boxing, no `context.Context` allocation or lookup, and no `sync.Pool` overhead. In Go `templ`, every nested component call constructs a `templ.ComponentFunc` closure and passes through `io.Writer` interface dispatch, causing 53–564 heap allocations per render across these workloads.
2. **Direct Monomorphic Function Calls:**
   `@Component(args...)` compiles to a direct static Blood function call `Component(mut w, args...)?` and `{ children... }` passes a direct stack-friendly closure, allowing LLVM `-O3` to inline small UI primitives (such as `shadcn-templ` badges, buttons, and cards) completely.
3. **Aggressive Static HTML Coalescing:**
   Adjacent static tags, attributes, whitespace, and text nodes are merged at compile time into a single `w.write_str("...")?` bulk `memcpy`, minimizing write calls in tight loops.
4. **Bulk-Span Escaping (`write_escaped_html`, `write_escaped_attr`, `write_escaped_url`):**
   Escapers scan byte slices and flush contiguous safe spans in a single bulk copy rather than writing byte-by-byte or allocating intermediate escaped strings (e.g., Go's `html.EscapeString` returns a newly allocated `string`).
5. **No Garbage Collector & Tiny Footprint:**
   Blood compiles to native code via LLVM `-O3` with deterministic memory management and no GC write barriers or pause jitter, keeping peak RSS around **1.7–2.2 MiB** across the entire benchmark suite.

---

## Reproducing the Benchmarks

Run all 12 workspace benchmarks with 10 samples from the repository root:

```bash
blood bench --samples=10
```

Run only the 5 Go `templ` port benchmarks:

```bash
blood bench --samples=10 templ_ports
```

Run only the compiler, formatter, escaper, and source-map benchmarks:

```bash
blood bench --samples=10 btempl_cli
```
