# Changelog

All notable changes to **`btempl`** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-12-28

Initial stable release of `btempl` for Blood `v0.0.23`.

### Added

- **Compiler Frontend (`cli/`)**:
  - Context-aware recursive-descent lexer (`lexer.blood`), parser (`parser.blood`), and source-spanned typed AST (`ast.blood`) for `.btempl` files.
  - Top-level Blood passthrough (`namespace`, `struct`, `enum`, `fn`), `templ` / `pub templ` components, `needs { ... }` / `fails { ... }` clauses with automatic `std.sys.IoError` merging, interleaved `let` / `if` / `for` / `match` control flow, `@Component(...)` composition, `{ children... }` layout slots, boolean/conditional attributes (`disabled?={ cond }`), attribute spreads (`{ attrs... }`), and explicit `@raw(expr)` escape hatch.
- **Static-HTML Coalescing Codegen & Bidirectional Source Maps (`cli/codegen.blood`, `cli/sourcemap.blood`)**:
  - Ahead-of-time compilation to idiomatic, type-checked `*_templ.blood` files.
  - Compile-time folding of adjacent static markup, tags, attributes, and text into single `w.write_str("...")?` calls (with safe `$` → `$$` escaping).
  - Bidirectional `SourceMap` (`src_to_gen` / `gen_to_src`) with optional `--source-map` sidecar generation.
- **Zero-GC Runtime Library (`pkg/btempl`, `caps: []`)**:
  - Capability-free streaming `btempl.Writer` backed by `std.bytes.Bytes` with bulk-span writes and zero per-render allocations.
  - Context-aware escaping: `write_escaped_html`, `write_escaped_attr`, `write_escaped_url` (allowlisting `http`, `https`, `mailto`, `tel`, and relative URLs; neutralizing `javascript:`, `vbscript:`, `data:`, and unknown schemes to `about:invalid`), `write_escaped_js`, and `write_escaped_css`.
  - Safe attribute spread container (`btempl.Attrs`) with `is_safe_attr_name` validation and automatic URL sanitization.
  - HTMX & SSE helpers (`HX_*` constants, `is_htmx_request`, `htmx_attrs`, `hx_get`, `hx_post`, `hx_target`, `hx_swap`, `hx_ext`, `sse_connect`, `sse_swap`).
- **Developer Tooling CLI (`cli/`)**:
  - `btempl generate` with incremental `--watch` / `-w` mode and `--proxy=<url>` (`--proxy-port=<port>`, default `7331`) HTTP reverse proxy injecting an SSE live-reload script and broadcasting updates via `/_btempl/reload`.
  - `btempl fmt` canonical formatter with `--check` and `--stdout`.
  - `btempl lsp` bidirectional JSON-RPC 2.0 proxy wrapping `blood lsp` (`--blood-cmd=<cmd>`) with `SourceMap` URI and coordinate translation for diagnostics, hover, completion, and go-to-definition.
- **Distribution & Release Pipeline**:
  - One-line `install.sh` installer (`--version`, `--dir`, `--from-source`) with release binary verification and automatic source fallback.
  - GitHub Release CI pipeline for publishing prebuilt binaries and checksums.
- **Benchmarks & Real-World Ports (`examples/templ-ports/`, `BENCHMARKS.md`)**:
  - 5 ported Go `a-h/templ` repositories (`shadcn-templ`, `a-h/templ` Official, `a-h/templ` Blog, `todo-go-htmx`, `conduit-go-htmx`).
  - 12-benchmark workspace suite (`blood bench --samples=10`) demonstrating **2.41×–6.35× faster** rendering than Go `a-h/templ v0.3.1118` with **0 allocations and 0 heap bytes per iteration**.
- **Examples, Documentation & Editor Ecosystem**:
  - End-to-end HTMX + SSE demo application (`examples/htmx-app/`) showcasing layout wrappers, `needs`/`provide` deterministic testing, partial validation swaps, and SSE feeds.
  - Blood-aesthetic static documentation site (`docs/`).
  - Agent Skill (`skills/btempl/SKILL.md`).
  - VS Code extension (`editors/vscode/`) with TextMate grammar, language configuration, and `btempl lsp` client integration.
