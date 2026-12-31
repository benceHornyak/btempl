# btempl

**`btempl` v0.1.0** is a Go `templ`-style HTML templating language, transpiler, zero-GC runtime library, formatter, SSE dev live-reload proxy, and bidirectional LSP proxy — written in pure [Blood](https://blood-lang.org) for Blood.

Templates live in `.btempl` files and compile ahead-of-time into idiomatic, type-checked `*_templ.blood` source files with static HTML coalescing, context-aware XSS escaping, and first-class Blood `needs` / `fails` / `provide` integration.

[Docs & Live Playground](https://bencehornyak.github.io/btempl/) · [Benchmarks](./BENCHMARKS.md) · [VS Code Extension](./editors/vscode/) · [Agent Skill](./skills/btempl/SKILL.md) · [Go `templ` Ports](./examples/templ-ports/) · [Changelog](./CHANGELOG.md) · [Contributing](./CONTRIBUTING.md) · [Security](./SECURITY.md) · [MIT License](./LICENSE)

---

## Quickstart

Install `btempl` in one line (downloads a verified release binary when available, or builds automatically with Blood `0.0.28`):

```sh
curl -fsSL https://raw.githubusercontent.com/benceHornyak/btempl/main/install.sh | sh
btempl version
btempl generate .
```

Options: `--version v0.1.0`, `--dir /usr/local/bin`, `--from-source`.

---

## Performance

[Blood 0.0.28 vs 0.0.23 on Linux](./BENCHMARKS.md#blood-0028-upgrade-on-linux) covers all 13 workspace benchmarks. Median time fell 6.1% for code generation and rose 28.4% for the official `a-h/templ` example.

### Earlier comparison with Go `templ`

On Apple M4 (`darwin/arm64`, Blood `0.0.23 -O3` vs Go `1.26.0` + `github.com/a-h/templ v0.3.1118`, 10 samples), `btempl` renders **4.97×–7.48× faster** with **0 allocations and 0 heap bytes per iteration** (verified via `@budget(max_heap_allocs: 0)`) across 5 real-world Go `templ` repository ports in [`examples/templ-ports/`](./examples/templ-ports/):

| Benchmark | `btempl` (Blood `0.0.23`) | Go `a-h/templ` (`v0.3.1118`) | Speedup |
|---|---:|---:|---:|
| **`shadcn-templ` UI** (`axadrn/shadcn-templ`) | **209.3 ns** (0 allocs, 0 B) | 1,550.9 ns (53 allocs, 1,786 B) | **7.41× faster** |
| **`a-h/templ` Official** (20 items) | **704.2 ns** (0 allocs, 0 B) | 3,567.4 ns (92 allocs, 4,163 B) | **5.07× faster** |
| **`a-h/templ` Blog** (15 posts + Layout) | **1,460.0 ns** (0 allocs, 0 B) | 7,263.2 ns (209 allocs, 5,693 B) | **4.97× faster** |
| **`todo-go-htmx`** (50 rows) | **1,972.4 ns** (0 allocs, 0 B) | 13,364.4 ns (555 allocs, 12,901 B) | **6.78× faster** |
| **`conduit-go-htmx`** (20 articles × 3 tags) | **2,572.2 ns** (0 allocs, 0 B) | 19,239.9 ns (564 allocs, 14,028 B) | **7.48× faster** |

See [BENCHMARKS.md](./BENCHMARKS.md) for full methodology, all 13 benchmarks × 10 samples (including the 10-component `pkg/btempl_ui` kit at **1,123.6 ns** / 0 allocs and full 4.5 KB template compilation in **30.9 µs**), and reproduction commands.

---

## How `btempl` Compares to Blood's `pkg/html`

Blood ships with a built-in `pkg/html` library designed for low-level HTML construction and parsing — `html"..."` string interpolators, WHATWG entity decoding, sealed HTML types, and programmatic `Buffer`/`Tag` builders.

`btempl` builds a full Go-`templ`-style component language and developer toolchain on top of Blood:

- **`.btempl` component files** with native HTML syntax, `@Component(...) { children... }` layout slots, and interleaved Blood `if`/`for`/`match`/`let` control flow.
- **Ahead-of-time static HTML coalescing** into zero-GC, type-checked `*_templ.blood` functions with automatic context-aware XSS/URL/JS/CSS escaping.
- **First-class developer tooling**: `btempl fmt` canonical formatting, `--watch --proxy` SSE live-reload dev server, and a bidirectional `btempl lsp` proxy over `blood lsp`.

Use `pkg/html` when you need low-level HTML parsing, entity decoding, or small inline snippets in `.blood` files; use `btempl` when building HTML views, layouts, and HTMX-driven web UIs.

---

## Features

- **Pure-Blood Compiler Pipeline**: Recursive-descent lexer (`lexer.blood`), parser (`parser.blood`), typed AST (`ast.blood`), and source-mapped Blood code generator (`codegen.blood`).
- **Static HTML Coalescing**: Adjacent static markup, tags, attributes, and text are folded into a single `w.write_str("...")?` call (with Blood `$` interpolation safely escaped to `$$`).
- **Zero-GC Runtime (`pkg/btempl`, `caps: []`)**: Pure capability-free streaming runtime built on `btempl.Writer` (`std.bytes.Bytes`) with bulk-copying, context-aware escaping (`write_escaped_html`, `write_escaped_attr`, `write_escaped_url`, `write_escaped_js`, `write_escaped_css`), safe boolean/spread attribute helpers (`btempl.Attrs`), and HTMX/SSE helpers (`hx_get`, `hx_post`, `hx_target`, `hx_swap`, `sse_connect`, `sse_swap`, `is_htmx_request`, and `HX_*` header constants).
- **First-Class Blood Semantics**: Declare `needs { ... }` and `fails { ... }` directly on `templ` components (with automatic `std.sys.IoError` merging & deduplication), mix top-level Blood `namespace` / `struct` / `fn` declarations freely, and test templates deterministically with `provide { ... }`.
- **Full Developer Tooling CLI**:
  - `btempl generate` — compile `.btempl` files to `*_templ.blood` with `--watch` / `-w`, `--proxy=<url>` (SSE live-reload proxy at `/_btempl/reload`), `--proxy-port=<port>` (default `7331`), and `--source-map`.
  - `btempl fmt` — canonical `.btempl` formatter with `--check` and `--stdout`.
  - `btempl lsp` — bidirectional JSON-RPC 2.0 LSP proxy wrapping `blood lsp` (`--blood-cmd=<cmd>`) with `SourceMap` coordinate & URI translation for diagnostics, hover, completion, and go-to-definition.

---

## Template Syntax Quick Reference

### 1. Components, Top-Level Passthrough, `needs`, and `fails`

Top-level Blood code (`namespace`, `struct`, `enum`, `fn`, etc.) passes straight through to the generated file. Template declarations use `templ` (or `pub templ`) and automatically receive `mut w: btempl.Writer` as their first parameter and `std.sys.IoError` in their `fails` clause:

```blood
// views/page.btempl
namespace app.views

pub struct User {
    pub name: str,
    pub profile_url: str,
}

pub templ Layout(title: str) {
    <!DOCTYPE html>
    <html lang="en">
        <head>
            <meta charset="utf-8">
            <title>{ title }</title>
        </head>
        <body>
            <main>{ children... }</main>
        </body>
    </html>
}

pub templ ProfileCard(user: User, is_admin: bool, extra: btempl.Attrs, badge_html: str)
    needs { web.Csrf, std.sys.Clock }
    fails { AppError }
{
    <section class="card { if is_admin { "card--admin" } else { "card--std" } }" { extra... }>
        <a href={ user.profile_url }>{ user.name }</a>
        <br>
        <input type="hidden" name="csrf" value={ web.Csrf.token() }>
        <button type="submit" disabled?={ !is_admin }>Save</button>
        <div class="badge">@raw(badge_html)</div>
    </section>
}
```

### 2. Control Flow & Component Composition

Interleave Blood `let`, `if`/`else if`/`else`, `for`, and `match` directly inside HTML bodies, and invoke other templates with `@Component(...)` (with or without a `{ ... }` children block):

```blood
pub templ Dashboard(title: str, items: Vec<str>, banner: Option<str>) {
    @Layout(title) {
        let count = items.len()
        if count == 0 {
            <p>No items yet.</p>
        } else {
            <ul>
                for item in items {
                    <li>{ item }</li>
                }
            </ul>
        }
        match banner {
            .Some(msg) => {
                <aside>{ msg }</aside>
            }
            .None => {
                <aside>All systems operational</aside>
            }
        }
    }
}
```

### 3. Syntax Summary

| Feature | `.btempl` Syntax | Generated Blood |
|---|---|---|
| Static HTML & void elements | `<meta charset="utf-8"><br>` | Coalesced into `w.write_str("...")?` |
| Escaped text expression | `{ user.name }` | `btempl.write_escaped_html(mut w, user.name)?` |
| Dynamic attribute | `class={ cls }` | `btempl.write_escaped_attr(mut w, cls)?` |
| Mixed attribute | `class="btn { size }"` | Static segments + `btempl.write_escaped_attr(mut w, size)?` |
| URL attribute (`href`, `src`, `action`, `formaction`, `cite`, `poster`, `data`, `xlink:href`) | `href={ url }` | `btempl.write_escaped_url(mut w, url)?` (blocks `javascript:`, `vbscript:`, `data:` → `about:invalid`) |
| Boolean / conditional attribute | `autofocus`, `disabled?={ locked }` | Static `" autofocus"` / `if locked { w.write_str(" disabled")? }` |
| Attribute spread | `{ attrs... }` | `btempl.write_attrs(mut w, attrs)?` |
| Trusted raw HTML | `@raw(snippet)` | `w.write_str(snippet)?` |
| Component call | `@Badge("ok")` | `Badge(mut w, "ok")?` |
| Component with children | `@Layout("Home") { <p>Hi</p> }` | `Layout(mut w, "Home", { mut w => ... })?` |
| Children slot | `{ children... }` | Adds `children: (mut btempl.Writer) -> () fails { std.sys.IoError }` param and emits `children(mut w)?` |

### 4. Example Generated Blood Output

Given:

```blood
templ Greeting(name: str, url: str) {
    <a href={ url }>Hello, { name }!</a>
}
```

`btempl generate` emits `greeting_templ.blood`:

```blood
// Code generated by btempl v0.1.0. DO NOT EDIT.

pub fn Greeting(mut w: btempl.Writer, name: str, url: str) fails { std.sys.IoError } {
    w.write_str("<a href=\"")?
    btempl.write_escaped_url(mut w, url)?
    w.write_str("\">Hello, ")?
    btempl.write_escaped_html(mut w, name)?
    w.write_str("!</a>")?
}
```

### 5. Deterministic Testing with `provide`

Because `btempl` components use Blood's native `needs { ... }` effect system, tests can inject deterministic layers without mocks or global state:

```blood
test "render secure form deterministically" {
    provide { Csrf.Fixed, Clock.Fixed } {
        let w = btempl.Writer.with_capacity(256)
        SecureForm(mut w, "/submit?a=1&b=2")?
        let html = btempl.Writer.into_str(move w)
        assert html.contains("fixed-csrf-token-42")
    }
}
```

---

## CLI Usage

```text
Usage:
  btempl generate [path] [--watch] [--proxy=<url>] [--proxy-port=<port>] [--source-map]
  btempl fmt [path] [--check] [--stdout]
  btempl lsp [--blood-cmd=<cmd>]
  btempl version | --version | -V
  btempl help | --help | -h
```

### Subcommands & Flags

- **`btempl generate [path]`** (defaults to `.`)
  - `--watch`, `-w` — Watch `path` for `.btempl` changes and recompile incrementally.
  - `--proxy=<url>` (or `--proxy <url>`) — With `--watch`, start a reverse HTTP proxy targeting `<url>` (e.g. `http://localhost:8080`) that injects an SSE reload script into HTML responses and broadcasts reload events on `/_btempl/reload`.
  - `--proxy-port=<port>` (or `--proxy-port <port>`) — Port for the dev proxy server (default: `7331`).
  - `--source-map` — Write bidirectional source map sidecar files alongside `*_templ.blood`.
- **`btempl fmt [path]`** (defaults to `.`)
  - Formats `.btempl` files in-place (only rewriting files whose contents changed).
  - `--check` — Print paths of unformatted files and exit with status `1` if any differ.
  - `--stdout` — Write formatted output to stdout without modifying files.
- **`btempl lsp`**
  - Starts the bidirectional JSON-RPC 2.0 LSP proxy over stdio, translating `.btempl` URIs and cursor positions to/from `*_templ.blood` via `SourceMap`.
  - `--blood-cmd=<cmd>` (or `--blood-cmd <cmd>`) — Path/name of the Blood toolchain binary to invoke for `lsp` (default: `blood`).
- **`btempl version` / `--version` / `-V`** — Print `btempl 0.1.0`.
- **`btempl help` / `--help` / `-h`** — Print usage information.

---

## Architecture & Workspace Layout

`btempl` is organized as a Blood workspace (`workspace.blood`) with a zero-capability runtime library, the compiler/CLI/LSP package, and an HTMX example application:

```text
btempl/
├── workspace.blood              # Workspace manifest (members: pkg/btempl, cli)
├── pkg/
│   └── btempl/                  # Zero-GC runtime library (Package "btempl", caps: [])
│       ├── package.blood
│       ├── btempl.blood         # VERSION constant ("0.1.0")
│       ├── writer.blood         # btempl.Writer streaming byte buffer
│       ├── escape.blood         # HTML, attr, URL, JS, and CSS escaping
│       ├── attrs.blood          # Attr / Attrs spread & safe attribute validation
│       ├── htmx.blood           # HX_* constants, is_htmx_request, hx_* / sse_* builders
│       ├── escape_tests.blood   # Runtime escaping & attribute unit tests
│       └── provide_tests.blood  # Deterministic `provide { ... }` rendering tests
├── cli/                         # Compiler, CLI, formatter, proxy & LSP (Package "btempl_cli")
│   ├── package.blood
│   ├── main.blood               # Entry point (btempl_cli.main)
│   ├── cli.blood                # Argument parser & subcommand dispatch
│   ├── lexer.blood              # Context-aware `.btempl` lexer
│   ├── ast.blood                # Source-spanned AST definitions
│   ├── parser.blood             # Recursive-descent `.btempl` parser
│   ├── sourcemap.blood          # Bidirectional SourceMap (src_to_gen / gen_to_src)
│   ├── codegen.blood            # Static-coalescing Blood code generator
│   ├── generate.blood           # File discovery, incremental generation & watch loop
│   ├── fmt.blood                # Canonical `.btempl` formatter
│   ├── proxy.blood              # HTTP reverse proxy with SSE live-reload injection
│   ├── lsp.blood                # Bidirectional JSON-RPC 2.0 LSP proxy
│   └── *_tests.blood            # Unit, golden, integration, proxy, and LSP tests
└── examples/
    ├── htmx-app/                # End-to-end HTMX + SSE demo application
    └── templ-ports/             # Real-world Go `templ` ports & head-to-head benchmarks
```

---

## Development, Testing & Benchmarks

Run all checks, tests, builds, and benchmarks from the repository root:

```bash
# Type-check all workspace packages
blood check

# Run the full test suite (runtime, lexer, parser, AST, sourcemap, codegen, fmt, proxy, LSP, CLI)
blood test

# Build the standalone `btempl` CLI binary
blood build btempl_cli.main -o ./btempl

# Run benchmarks
blood bench
```

---

## HTMX Demo App (`examples/htmx-app`)

The `examples/htmx-app` demo showcases idiomatic `btempl` + HTMX architecture in Blood:

- **Layout Wrappers**: Shared HTML5 document shell (`@Layout(title) { ... }`) using `{ children... }` so full-page requests render the complete page while `btempl.is_htmx_request(...)` requests return only the targeted HTML fragment.
- **Typed Effects via `needs`**: Form and timestamp components declare `needs { web.Csrf, std.sys.Clock }`, enabling clean request-scoped CSRF token injection, consistent server timestamps, and deterministic `provide { ... }` unit tests.
- **HTMX Partial Form Validation**: Uses `btempl.htmx_attrs()` with `hx_post`, `hx_target`, and `hx_swap` to submit forms and swap server-rendered validation errors or updated rows in place without full page reloads.
- **SSE Live Feed**: Connects live status/event streams using `hx_ext("sse")`, `sse_connect(...)`, and `sse_swap(...)` to push real-time server-rendered HTML fragments to connected browsers.

---

## Documentation, Resources & License

- **Docs Site**: [`docs/`](./docs/)
- **Benchmarks**: [`BENCHMARKS.md`](./BENCHMARKS.md)
- **VS Code Extension**: [`editors/vscode/`](./editors/vscode/)
- **Agent Skill**: [`skills/btempl/SKILL.md`](./skills/btempl/SKILL.md)
- **Go `templ` Benchmark Ports**: [`examples/templ-ports/`](./examples/templ-ports/)
- **Changelog**: [`CHANGELOG.md`](./CHANGELOG.md)
- **Contributing**: [`CONTRIBUTING.md`](./CONTRIBUTING.md)
- **Security Policy**: [`SECURITY.md`](./SECURITY.md)
- **License**: MIT — see [`LICENSE`](./LICENSE)
