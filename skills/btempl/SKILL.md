---
name: btempl
description: Write, format, compile, test, and debug .btempl HTML templates in Blood using btempl (transpiler, zero-GC pkg/btempl runtime, HTMX helpers, deterministic provide testing, and LSP/dev proxy).
---

# btempl

Ahead-of-time HTML templating compiler (`btempl` v0.1.0) and zero-GC streaming runtime (`pkg/btempl`, `caps: []`) for **Blood `v0.0.28`**. `.btempl` files compile to sibling `*_templ.blood` files with static HTML coalescing, context-aware XSS/URL escaping, and bidirectional `SourceMap` tracking.

- **Inner loop:** edit `.btempl` -> `btempl generate` (or `btempl generate --watch`) -> `blood test`.
- **CI / Finish gate:** `btempl fmt --check`, `btempl generate`, `blood check`, `blood test`.
- **Full grammar & codegen examples:** see [references/syntax.md](references/syntax.md).

## Write this

| Write | Not |
|---|---|
| `pub templ Card(title: str) needs { web.Csrf } fails { AppError } { ... }` | `fails` before `needs` or adding `mut w: btempl.Writer` manually |
| `pub templ DataList<T: btempl.Render>(rows: Vec<T>) { ... }` / `pub templ User.Card(u: User)` | duplicating templates per type |
| `{ count }` / `{ user.name }` / `{ is_ok }` (uses zero-alloc `btempl.Render`) | `{ std.text.show(count) }` (allocates a temp string) |
| `{ children... }` inside a layout template | declaring a `children` param manually (auto-injected) |
| `disabled?={ locked }`, `checked?={ todo.done }` | `disabled={ locked }` (renders `disabled="true"`) |
| `{ attrs... }` on an element tag | `...attrs` or `{...attrs}` |
| `@raw(trusted_html)` | `{ trusted_html }` (auto-escaped as HTML text) |
| `@Layout(title) { <p>Body</p> }` / `@Badge("ok")` | `Layout(mut w, title)` inside `.btempl` body |
| `let x = expr` (no trailing `;`, one statement per line) | `let x = expr;` or `let mut x = ...` |
| `if opt is .Some(v) { ... }` | `if let Some(v) = opt { ... }` |
| `match r { .Admin => { <b>A</b> } }` | `Role.Admin => ...` |
| Literal `$` in HTML text (`$0/mo`, `$49`) | `$$` manually (codegen auto-escapes `$` -> `$$` in static strings) |
| `href={ user.url }` (auto-sanitized via `write_escaped_url`) | manual `escape_url` inside `href={ ... }` |
| `btempl.Writer.into_str(move w)` / `w.clear()` to reuse buffer | allocating a fresh `Writer` per loop iteration |

## `pkg/btempl` Runtime API (`caps: []`)

```text
btempl.VERSION: str = "0.1.0"

btempl.Writer (zero-GC wrapper around std.bytes.Bytes; reuse via .clear() for 0 allocs/op):
  Writer.new() -> Writer | Writer.with_capacity(cap: u64) -> Writer
  .len() -> u64 | .is_empty() -> bool | mut .clear() | .as_bytes() -> [u8]
  .to_str() -> str | Writer.into_str(move w: Writer) -> str
  mut (all fails { std.sys.IoError }):
    .write_str(str) | .write_str_range(str, from: u64, count: u64)
    .write_bytes([u8]) | .write_byte(u8) | .write_u64(u64) | .write_i64(i64)
  Chunked O(1)-memory streaming:
    .flush_if_full(threshold: u64, sink: ([u8]) -> () fails E) fails E
    .flush_all(sink: ([u8]) -> () fails E) fails E

Zero-alloc Render trait & CSP nonces:
  trait Render { fn render_escaped(v: Self, mut w: Writer) fails { std.sys.IoError } }
  Impls: str, u8..u64, i8..i64, bool | write_rendered<T: Render>(mut w: Writer, v: T)
  service CspNonce { fn nonce() -> str } | layer CspNonce.Fixed | write_nonce_attr(mut w) needs { CspNonce }

Context-aware SIMD streaming escapers (0 allocs, find_stop_nibble; fails { std.sys.IoError }):
  write_escaped_html(mut w: Writer, s: str)  // escapes & < > " '
  write_escaped_attr(mut w: Writer, s: str)  // escapes & < > " ' ` \n \r \t \0
  write_escaped_url(mut w: Writer, s: str)   // allows relative, http/https/mailto/tel; else "about:invalid"
  write_escaped_js(mut w: Writer, s: str)    // escapes \ " ' < > & \n \r \t \0 U+2028/2029
  write_escaped_json_script(mut w, json: str)// safe JSON inside <script> (escapes < > & U+2028/2029)
  write_escaped_css(mut w: Writer, s: str)   // CSS hex-escapes < > " ' \ ( ) ; { } \n \r \0
  Allocating variants (-> str): escape_html, escape_attr, escape_url, escape_js, escape_json_script, escape_css

Safe attribute spreads (btempl.Attr / btempl.Attrs):
  Attrs.new() -> Attrs | mut .set(name: str, value: str) | mut .flag(name: str, enabled: bool)
  is_safe_attr_name(name: str) -> bool       // rejects <=0x20, 0x7f, = < > / " ' `
  write_bool_attr(mut w: Writer, name: str, cond: bool) fails { std.sys.IoError }
  write_attrs(mut w: Writer, attrs: Attrs) fails { std.sys.IoError }  // auto-sanitizes URL attrs

HTMX & SSE helpers:
  Constants: HX_REQUEST, HX_TARGET, HX_TRIGGER, HX_CURRENT_URL, HX_REDIRECT,
             HX_RETARGET, HX_RESWAP, HX_REFRESH, HX_PUSH_URL, HX_TRIGGER_AFTER_SWAP
  is_htmx_request(header_val: Option<str>) -> bool   // true iff .Some("true")
  htmx_attrs() -> Attrs
  mut (a: Attrs, ...): hx_get, hx_post, hx_put, hx_patch, hx_delete, hx_target, hx_swap,
                       hx_trigger, hx_vals, hx_indicator, hx_boost(bool), hx_ext,
                       sse_connect, sse_swap
```

## CLI Commands

```bash
# One-line install (or build from source)
curl -fsSL https://raw.githubusercontent.com/benceHornyak/btempl/main/install.sh | sh
blood build btempl_cli.main -o ./btempl

# Scaffold a new Blood + HTMX + btempl app
btempl init [dir] [--name=<pkg>]

# Compile .btempl -> *_templ.blood (path defaults to ".")
btempl generate [path]
btempl generate [path] --source-map
btempl generate [path] --watch                    # or -w
btempl generate [path] --watch --proxy=http://localhost:8080 --proxy-port=7331

# Format .btempl files
btempl fmt [path]                                 # in-place (only rewrites changed files)
btempl fmt [path] --check                         # CI check: prints unformatted paths, exits 1
btempl fmt [path] --stdout                        # print formatted output to stdout

# Bidirectional LSP proxy (translates .btempl <-> *_templ.blood via SourceMap)
btempl lsp [--blood-cmd=<cmd>]                    # default: blood

btempl version | --version | -V
btempl help | --help | -h
```

## Deterministic Testing with `provide`

Declare request-scoped services on `templ` components with `needs { ... }`, then inject fixed layers in tests with `provide { ... }` (zero mocks, deterministic output):

```blood
test "render page deterministically" {
    provide { web.Csrf.Fixed, std.sys.Clock.Fixed } {
        let w = btempl.Writer.with_capacity(512)
        IndexPage(mut w, "Home", ["Item 1"])?
        let html = btempl.Writer.into_str(move w)
        assert html.contains("csrf-demo-token-2026")
        assert html.contains("<time class=\"server-clock\">0</time>")
    }
}
```

## Common Pitfalls & Troubleshooting

- **Void elements (14 HTML5 tags):** `area`, `base`, `br`, `col`, `embed`, `hr`, `img`, `input`, `link`, `meta`, `param`, `source`, `track`, `wbr` emit without a closing tag (`<br>`, `<hr noshade>`). Never write `</br>` or `</input>` — the parser rejects mismatched/unexpected closing tags.
- **Raw `<script>` and `<style>` blocks:** The parser scans raw-text element bodies verbatim until `</script>` or `</style>`. `{ ... }` inside `<script>` or `<style>` is literal JS/CSS, **not** a Blood expression. To inject dynamic data, pass it via `data-*` attributes or `@raw(...)` with `btempl.escape_js` / `btempl.escape_css`.
- **Prose `if` / `for` / `match` / `let` disambiguation:** Control-flow keywords and `//` comments are only parsed as Blood statements when they appear at **statement start** (start of a line/block) and match valid Blood statement syntax (`if <cond> {`, `for <bind> in <iter> {`, `match <expr> {`, `let ...`). Inline prose like `<p>Click if you want for match let</p>` is safely parsed as plain HTML text.
- **Polymorphic `fails E` on `{ children... }` layouts:** Any `templ` containing `{ children... }` generates:
  `pub fn Layout(mut w: btempl.Writer, ..., children: (mut btempl.Writer) -> () fails E) fails { std.sys.IoError, E }`
  This allows child blocks inside `@Layout(...) { ... }` to call components that fail with additional error types without forcing `Layout` to hardcode them.
- **URL attribute sanitization:** The 8 URL attributes (`href`, `src`, `action`, `formaction`, `cite`, `poster`, `data`, `xlink:href`) use `write_escaped_url`. In mixed attributes (e.g. `href="{ base }/items/{ id }"`), `write_escaped_url` runs on the first expression part and `write_escaped_attr` on subsequent parts.
- **Generated files are checked by Blood:** Always run `btempl generate` before `blood check` / `blood test` after editing `.btempl` files; never hand-edit `*_templ.blood`.
