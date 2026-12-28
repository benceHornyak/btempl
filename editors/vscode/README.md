# btempl for Blood (VS Code Extension)

Official VS Code language support for `.btempl` Blood templates.

## Features

- **Syntax highlighting** via TextMate grammar (`source.btempl`) covering:
  - Blood comments (`//`, `///`), HTML comments (`<!-- ... -->`), and `<!DOCTYPE ...>`
  - `pub templ` / `templ` declarations, effect clauses (`needs`, `fails`, `provide`), and Blood keywords
  - Template directives & spreads: `@raw(...)`, `@Component(...)`, `@mod.Component(...)`, `{ children... }`, `{ attrs... }`
  - HTML tags, standard attributes, `hx-*` / `sse-*` attributes, conditional boolean attributes (`disabled?=`), quoted strings, and `{ expr }` interpolations
- **Language configuration** with line/block comments, bracket matching, auto-closing pairs, and surrounding pairs
- **Language Server Protocol (LSP)** integration launching `btempl lsp --blood-cmd=<bloodCmd>` over stdio for diagnostics, hover, completion, and go-to-definition
- **Document formatting** out of the box using `btempl fmt --stdout`

## Settings

| Setting | Type | Default | Description |
| --- | --- | --- | --- |
| `btempl.path` | `string` | `"btempl"` | Path to the `btempl` binary. |
| `btempl.bloodCmd` | `string` | `"blood"` | Path to the `blood` binary passed to `--blood-cmd`. |
| `btempl.lsp.enable` | `boolean` | `true` | Enable the `btempl` language server. |

## Build & Install

From `editors/vscode/`:

```bash
npm install && npm run compile
```

To package a `.vsix` extension for local installation:

```bash
npx @vscode/vsce package
code --install-extension btempl-vscode-1.0.0.vsix
```

Or run `vsce package` directly if `@vscode/vsce` is installed globally.
