---
name: typescript-style
description: Apply Pretty Slick's JavaScript and TypeScript conventions when writing, reviewing, or refactoring JS, TS, JSX, or TSX, and configure Prettier with automatic Tailwind CSS class sorting across frameworks.
---

# TypeScript Style

Respect explicit user instructions, project requirements, and runtime/framework compatibility before
these defaults. Framework-specific conventions take precedence. Keep changes scoped and preserve
behaviour during stylistic refactoring. Recommended companions: `clean-code` and, for React work,
`react-style`. Install companions separately; loading this skill does not load them. An agent may
select an installed companion independently when it matches the task.

## Functions and types

- Prefer arrow functions, `export const` for exported functions, and async arrows for async work.
  Use implicit returns for simple expressions and explicit returns for multi-statement bodies.
- Preserve traditional functions or method syntax when required for dynamic `this`, `arguments`,
  constructors, generators, overloads, hoisting, or framework contracts. Do not change runtime semantics
  just to satisfy a style rule; document a narrowly scoped rule exception where needed.
- Use PascalCase `type` aliases instead of interfaces. Allow interfaces only for external contracts,
  declaration merging, or framework compatibility; scope lint exceptions to those declarations.
- Use type-only imports for types. Prefer obvious inference; avoid `any` and unnecessary assertions.
  Narrow `unknown` at boundaries rather than asserting unvalidated data.
- Prefer `const`; use `let` only for reassignment and never use `var`.
- Extract a cohesive function, module, or Service for concrete reuse, substantial complexity, external
  integration, or a distinct responsibility. A one-method Service can earn that boundary; avoid
  forwarding wrappers, speculative interfaces/repositories, and a Service for every task. Follow
  project/framework architecture without importing Laravel Action conventions into JS/TS projects.

Preferred:

```typescript
type User = {
  id: string;
  active: boolean;
};

export const getUser = async (id: string, findUser: (id: string) => Promise<User | null>) => {
  const user = await findUser(id);

  if (!user) {
    throw new Error('User not found.');
  }

  if (!user.active) {
    throw new Error('User is inactive.');
  }

  return user;
};
```

Avoid:

```typescript
export interface User {
  id: string;
}

export async function getUser(id: any, findUser: any) {
  var user = await findUser(id);
  if (!user)
    throw new Error('User not found.');
  return user;
}
```

## Control flow and whitespace

- Brace every loop and every multi-line conditional. Never nest unbraced control flow.
  A short single-line return/throw guard is acceptable, e.g. `if (!user) return null;`.
- Prefer early returns; omit `else` after a return or throw. Separate consecutive guards by blank lines.
- Group related declarations and function calls. Separate declarations from control flow, validation
  from transformation, and preparation from execution. Add a blank line before standalone returns and
  around control-flow blocks adjacent to other logical operations.
- Separate multi-line objects and method chains from subsequent operations. Do not add consecutive
  blank lines or trailing whitespace, including on empty lines.
- Format with two spaces, single quotes (JSX attributes follow the formatter's double-quote default),
  semicolons, multi-line trailing commas, and parentheses around arrow parameters. Prefer 100 columns.

## Tooling workflow

Before implementation, inspect `package.json`, lockfiles, ESLint/Prettier configuration and ignores,
existing alternatives, framework configuration, and runtime versions. Use the existing package manager;
prefer Bun for new projects. Preserve framework rules, scripts, and ignore patterns.

Ensure ESLint and Prettier exist unless an approved equivalent is already configured. If either is
missing, install and configure the missing tool within the task's permissions. Retain approved
alternatives such as Biome; ask before replacing them. The Tailwind sorting requirement below still
applies: integrate a scoped Prettier sorting step with the existing workflow, avoiding competing
formatting rules. If coexistence is not possible, explain the conflict and ask before replacing the
existing toolchain. Do not silently bypass network or installation restrictions.

Read [the tooling reference](references/tooling.md) when configuring or extending tools. Adapt the
[ESLint flat config](assets/eslint.config.mjs) and [Prettier config](assets/prettier.config.json) to the
installed versions. Templates are starting points, not replacements for project configuration.

## Tailwind CSS class sorting

Whenever a project uses Tailwind CSS, ensure the official `prettier-plugin-tailwindcss` is installed
as a development dependency and configured to sort classes automatically in Tailwind's recommended
order. Apply this across frameworks, including Laravel, Livewire, Blade, React, Next.js, Payload CMS,
and WordPress; it is not limited to JavaScript files. Do not install the plugin in consuming projects
that do not use Tailwind.

- Before configuring Prettier, inspect `package.json` (including workspace packages), lockfiles, actual
  Tailwind/Prettier versions, existing Tailwind styles/configuration, and Prettier options/plugins.
  Check whether the sorter is already installed and active; preserve other formatting requirements.
- Install a compatible plugin version with the existing package manager if missing; for Bun use
  `bun add -D prettier-plugin-tailwindcss`. Verify runtime and peer requirements before selecting it.
- Merge the [Tailwind Prettier template](assets/prettier.tailwind.config.json) into the existing
  configuration. Preserve all other plugins/options and load `prettier-plugin-tailwindcss` **last**.
- For Tailwind v4, set `tailwindStylesheet` to the actual Tailwind entry stylesheet. For v3, ensure
  the plugin resolves the project's Tailwind config, setting `tailwindConfig` where necessary.
  Discover the paths; do not assume a project layout. Paths are relative to the Prettier config.
- Set `tailwindFunctions` only for class-building helpers actually used, e.g. `clsx`, `cn`, `cva`,
  or `twMerge`. Let the official plugin determine ordering, including configured custom utilities;
  do not impose a separate manual or lint-based class order.
- Ensure an appropriate Prettier parser/template plugin exists for each affected file type. Verify
  that its installed version actually interoperates with the sorter; preserve framework-specific
  formatting rather than treating Blade or PHP templates as plain HTML.
- Read [the Tailwind tooling reference](references/tailwind.md) for version-specific setup and
  validation. Confirm Prettier loads, built-in/custom utilities sort, configured helpers sort, and
  other plugins still work. Run Prettier on affected files and check the result; do not reformat
  unrelated files without explicit approval. Report parser/plugin coverage limitations accurately.

## Verification

Run linting, formatting checks, and type checking for affected files/project after changes. Fix
changed files only; never automatically reformat unrelated files. Report unavailable or failing checks
accurately. Review logical grouping and runtime exceptions manually; automated rules cover only part
of these conventions.
