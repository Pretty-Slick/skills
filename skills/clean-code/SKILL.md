---
name: clean-code
description: Apply Pretty Slick's language-independent readability and maintainability standards when writing, reviewing, or refactoring code in any language.
---

# Clean Code

Follow explicit user instructions, project-specific requirements, and runtime/framework compatibility
before these defaults. Framework skills take precedence over language skills, which take precedence
over this skill. Keep stylistic refactors behaviour-preserving and limited to the task.

## Implementation

- Choose the simplest explicit implementation that meets the requirement. Extract an abstraction only
  when it removes meaningful duplication or gives a cohesive operation a useful name.
- Prefer early returns and guard clauses; remove unnecessary nesting and `else` after return/throw.
- Name variables, functions, and classes after their purpose. Avoid ambiguous abbreviations.
- Group related declarations and operations. Separate validation, transformation, preparation,
  execution, and standalone returns with blank lines where those stages occur.
- Do not put a blank line between every statement or use multiple consecutive blank lines.
- Remove unused code relevant to the change. Avoid new dependencies for small, clear operations.
- Use comments to explain constraints or decisions that code cannot express; remove comments that
  merely narrate the next statement. Do not remove useful public API documentation.
- Verify changed behaviour with the project's existing checks; for refactors, verify that observable
  behaviour, error handling, and side effects remain the same.

## Logical whitespace

Preferred — declarations stay together; validation, preparation, execution, and return are distinct:

```typescript
const project = await loadProject(cwd);
const config = project.config;
const name = options.name;

if (!name) {
  throw new Error('Name is required.');
}

const values = {
  name,
  group: config.group,
};

await createFiles(values);

return values;
```

Avoid — identical operations without visible stages:

```typescript
const project = await loadProject(cwd);
const config = project.config;
const name = options.name;
if (!name) {
  throw new Error('Name is required.');
}
const values = {
  name,
  group: config.group,
};
await createFiles(values);
return values;
```

Recommended companions: `typescript-style`, `react-style`, `php-style`, `laravel-style`, and
`wordpress-style`, as relevant. Companions are separate installations and do not activate automatically.
