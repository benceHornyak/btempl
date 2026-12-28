# Security Policy

## Security Model

`btempl` is designed to be safe by default against Cross-Site Scripting (XSS), attribute breakout, and unsafe URL injection while maintaining zero-capability runtime isolation.

### 1. Default Context-Aware Escaping

Every dynamic expression in a `.btempl` template is escaped automatically according to its syntactic context at code generation time:

- **HTML text (`{ expr }`)**: Escaped via `btempl.write_escaped_html`, encoding `&`, `<`, `>`, `"`, and `'`.
- **HTML attributes (`attr={ expr }`, `attr="prefix { expr }"`)**: Escaped via `btempl.write_escaped_attr`, additionally encoding `` ` ``, `\n`, `\r`, and `\t` to prevent attribute breakout.
- **URL attributes (`href`, `src`, `action`, `formaction`, `cite`, `poster`, `data`, `xlink:href`)**: Sanitized via `btempl.write_escaped_url`. Relative URLs and allowlisted schemes (`http:`, `https:`, `mailto:`, `tel:`) are permitted and attribute-escaped; dangerous or unknown schemes — including `javascript:`, `vbscript:`, and `data:` (case-insensitive, with leading whitespace/control characters stripped) — are neutralized to `about:invalid`.
- **JavaScript & CSS contexts**: Escaped via `btempl.write_escaped_js` and `btempl.write_escaped_css` for safe embedding inside script and style contexts.

### 2. Attribute Name Validation (`btempl.Attrs`)

When spreading dynamic attributes with `{ attrs... }` or emitting conditional attributes via `btempl.write_bool_attr`, `btempl.is_safe_attr_name` validates every attribute name before writing:

- Rejects empty names, ASCII control characters (`<= 0x20` and `0x7f`), and breakout characters (`=`, `>`, `<`, `/`, `"`, `'`, `` ` ``).
- Unsafe attribute names are silently skipped rather than emitted.
- Values of URL-bearing attributes inside `btempl.Attrs` are automatically routed through `btempl.write_escaped_url`.

### 3. Explicit `@raw(expr)` Escape Hatch

`@raw(expr)` writes `expr` directly to the output stream (`w.write_str(expr)?`) with **no escaping**.

- Treat `@raw(...)` as a security boundary in code review.
- Only pass compile-time constants or HTML that has been sanitized by a trusted HTML sanitizer. Never pass untrusted user input directly to `@raw(...)`.

### 4. Capability-Free Runtime (`caps: []`)

The `pkg/btempl` runtime package declares `caps: []` in `pkg/btempl/package.blood`. Blood's capability system statically guarantees that template rendering runtime functions cannot access the filesystem, network, environment variables, clock, or OS processes. Any side effects required by a template component must be explicitly declared in its `needs { ... }` clause.

---

## Supported Versions

| Version | Supported |
|---|---|
| `1.0.x` | Yes |

---

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues or pull requests.**

Instead, report vulnerabilities privately via **GitHub Security Advisories**:

- Open a private advisory at [github.com/benceHornyak/btempl/security/advisories/new](https://github.com/benceHornyak/btempl/security/advisories/new).

Please include:
1. A clear description of the vulnerability and affected context (e.g., parser, codegen, `pkg/btempl` escaping, `btempl proxy`, or `btempl lsp`).
2. A minimal `.btempl` snippet or test case reproducing the issue.
3. The expected safe output vs. the actual output, along with your `btempl version` and `blood --version`.

We aim to acknowledge reports within 48 hours and coordinate a fix and disclosure timeline with you.
