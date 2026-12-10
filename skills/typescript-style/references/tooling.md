# JavaScript and TypeScript tooling

Read this when adding missing tools or extending project configuration. Inspect the package manager,
Node/runtime versions, framework presets, and existing rules/ignores first. Preserve approved
alternatives such as Biome; ask before replacing them. Tailwind projects still need the official
Prettier sorter: integrate a scoped sorting step without competing formatting rules. If that cannot
coexist with the existing workflow, explain the conflict and ask before replacing the toolchain.

## Dependencies and versions

For a new Bun project, select compatible development dependency ranges before installing. This
example uses the repository's tested toolchain (including the React plugin's supported ESLint major):

```bash
bun add -D 'eslint@^9.39.5' '@eslint/js@^9.39.5' \
  'typescript@~6.0.3' 'typescript-eslint@^8.75.0' \
  '@stylistic/eslint-plugin@^6.1.0' 'prettier@^3.10.2' \
  'eslint-config-prettier@^10.2.0'
```

Use the project's existing manager elsewhere. These ranges are an example, not a requirement to
downgrade existing projects. Check package engine/peer ranges before selecting or updating versions;
do not assume the latest major works with the parser or framework plugins. The repository's lockfile
and validation command record the exact tested combination. The template uses flat config and ESM (`.mjs`), and
requires no type-aware parser service. Enable type-aware rules only after configuring the actual
project's TypeScript service/tsconfig.

## Merge the templates

Adapt [eslint.config.mjs](../assets/eslint.config.mjs) into the existing flat config. Keep framework
presets, source file globs, CommonJS handling, generated-file ignores, and approved overrides. Declare
runtime globals explicitly (for example via the `globals` package); do not allow browser/Node globals
everywhere by default. Apply TypeScript rules only to TS-family files and React rules only to applicable
React files. Configure framework processors for non-JS file types separately.

Copy or merge [prettier.config.json](../assets/prettier.config.json) into a supported Prettier config
filename, such as `.prettierrc.json`; the asset filename itself is not auto-discovered by Prettier.
Prettier handles layout; `eslint-config-prettier/flat` disables
competing rules. Keep the explicit statement-padding rules after it: Prettier preserves logical blank
lines but does not create them. Avoid adding stylistic rules for indentation, quotes, commas, or
semicolon layout on top of Prettier. Check convergence by formatting, lint-fixing, formatting again,
then confirming both tools pass without further edits.

For Tailwind projects, use [prettier.tailwind.config.json](../assets/prettier.tailwind.config.json)
instead of the generic starting template, merging existing options/plugins and keeping the official
Tailwind sorter last. Read [the Tailwind setup workflow](tailwind.md) for installed-version checks,
v3/v4 config paths, class-building functions, parser compatibility, and validation. Do not add the
Tailwind plugin to consuming projects without Tailwind CSS.

The ESLint template enforces types, arrows, imports, guards, braced loops, variable use, and common
padding boundaries. It cannot infer responsibilities, whether an abstraction is justified, which
function should be exported, or every runtime constraint. Review those decisions manually.

For functions that require traditional semantics or interface declarations required by a contract,
use a narrow ESLint disable with a concrete reason, or a targeted configuration override for the
relevant declaration files. Do not convert generators, methods, constructors, or hoisted APIs blindly.

## Package scripts

Add missing scripts without overwriting project commands; extend existing commands where appropriate:

```json
{
  "scripts": {
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  }
}
```

Retain the framework's type-check command. For a conventional TS application without one, add
`tsc --noEmit` using its existing tsconfig; do not apply it blindly to project-reference builds or
frameworks requiring generated types. For JavaScript-only projects use their configured JS checking
where available rather than inventing an unrelated TS build.

After editing code, run the project's lint, format check, type check, and relevant tests. For scoped
work use file-targeted ESLint/Prettier checks; type checking usually needs the enclosing project.
Run write/fix commands only on intended files, even though full-project scripts are provided.

## React extension

Retain framework-provided React, Hooks, and accessibility rules. If missing, install versions of
`eslint-plugin-react`, `eslint-plugin-react-hooks`, and `eslint-plugin-jsx-a11y` that support the
installed ESLint and React versions. Scope their flat recommended presets to JSX/TSX (and any JS/TS
files containing hooks), keep React version/runtime settings, and add:

```javascript
const reactRules = {
  'react/function-component-definition': [
    'error',
    { namedComponents: 'arrow-function', unnamedComponents: 'arrow-function' },
  ],
};
```

For typed props, disable `react/prop-types` only in TSX overrides. For the automatic JSX runtime,
apply the React plugin's JSX-runtime preset. Do not disable scope rules for the classic runtime.
The separate `react-style` skill covers component and hooks decisions; it is not installed by this
template.
