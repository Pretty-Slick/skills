---
name: typescript-style
description: Apply Pretty Slick's JavaScript and TypeScript conventions and tooling when writing, modifying, reviewing, or refactoring JS, TS, JSX, or TSX code.
---

# TypeScript Style

Respect explicit user instructions, project requirements, and runtime/framework compatibility before
these defaults. Framework-specific conventions take precedence. Keep changes scoped and preserve
behaviour during stylistic refactoring. Recommended companion: `clean-code`; install and activate it
separately when available. React work also benefits from `react-style`.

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
missing, install and configure the missing tool within the task's permissions. Keep Biome or another
approved equivalent; ask before replacing it or adding a competing toolchain. Do not silently bypass
network or installation restrictions.

Read [the tooling reference](references/tooling.md) when configuring or extending tools. Adapt the
[ESLint flat config](assets/eslint.config.mjs) and [Prettier config](assets/prettier.config.json) to the
installed versions. Templates are starting points, not replacements for project configuration.

Run linting, formatting checks, and type checking for affected files/project after changes. Fix
changed files only; never automatically reformat unrelated files. Report unavailable or failing checks
accurately. Review logical grouping and runtime exceptions manually; automated rules cover only part
of these conventions.
