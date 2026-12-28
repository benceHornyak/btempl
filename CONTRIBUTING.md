# Contributing to `btempl`

Thank you for your interest in contributing to **`btempl`**! This guide covers the local setup, workspace structure, pull request requirements, and benchmark workflow.

---

## Prerequisites

- **Blood `v0.0.23`** (required) — verify with `blood --version`.
- **Git** — for branching and Conventional Commit history.
- **Optional**:
  - **Go `1.26+`** if you want to run the head-to-head Go `a-h/templ` comparison benchmarks in `examples/templ-ports/`.
  - **Node.js / npm** if you are working on the VS Code extension in `editors/vscode/`.

---

## Workspace Layout

The Blood workspace (`workspace.blood`) and supporting directories are organized as follows:

| Path | Role |
|---|---|
| `pkg/btempl/` | Zero-GC, capability-free (`caps: []`) runtime library: `Writer`, context-aware escaping (`html`, `attr`, `url`, `js`, `css`), `Attrs`, and HTMX/SSE helpers. |
| `cli/` | `btempl` compiler and CLI (`btempl_cli`): lexer, parser, AST, source maps, static-coalescing codegen, `generate` (`--watch`, `--proxy`), `fmt`, and bidirectional `lsp` proxy. |
| `examples/htmx-app/` | End-to-end HTMX + SSE demo application using `btempl` layouts, `needs`/`provide`, and partial swaps. |
| `examples/templ-ports/` | 5 real-world Go `a-h/templ` repository ports and benchmark suite. |
| `docs/` | Static documentation site for `btempl`. |
| `editors/vscode/` | VS Code extension providing `.btempl` syntax highlighting, language configuration, and `btempl lsp` integration. |
| `skills/` | Agent Skill (`skills/btempl/SKILL.md`) for AI coding assistants. |

---

## Required PR Gate

Before opening or updating a pull request, run all four checks from the repository root and ensure they pass cleanly:

```bash
# 1. Type-check every workspace member
blood check

# 2. Run the full test suite
blood test

# 3. Run the Blood linter
blood lint

# 4. Verify all .btempl files are canonically formatted
blood build btempl_cli.main -o ./btempl && ./btempl fmt --check .
```

If you modify `.btempl` templates or codegen behavior, regenerate any affected `*_templ.blood` files with `./btempl generate .` and include updated tests.

---

## Commit Convention

`btempl` uses [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<optional scope>): <short imperative summary>
```

Common types:
- `feat`: new language, runtime, CLI, or editor capability
- `fix`: bug fix
- `perf`: performance improvement
- `docs`: documentation-only change
- `test`: adding or updating tests
- `refactor`: code restructuring without behavior change
- `chore`: build, CI, release, or maintenance tasks

Examples:
- `feat(codegen): coalesce adjacent static attributes`
- `fix(escape): neutralize uppercase JAVASCRIPT: schemes`
- `docs: add security model and contribution guide`

---

## Running Benchmarks

Run the full 12-benchmark suite with 10 samples from the repository root:

```bash
blood bench --samples=10
```

You can also target a single package:

```bash
# 5 Go `templ` repository ports
blood bench --samples=10 templ_ports

# Compiler, formatter, escaper, and source-map benchmarks
blood bench --samples=10 btempl_cli
```

See [BENCHMARKS.md](./BENCHMARKS.md) for reference measurements and methodology.
