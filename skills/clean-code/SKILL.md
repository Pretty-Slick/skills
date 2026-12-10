---
name: clean-code
description: Apply Pretty Slick's language-independent readability, Service extraction, and architectural boundary standards when writing, reviewing, or refactoring code in any language.
---

# Clean Code

Follow explicit user instructions, project-specific requirements, and runtime/framework compatibility
before these defaults. Framework skills take precedence over language skills, which take precedence
over this skill. Keep stylistic refactors behaviour-preserving and limited to the task.

## Implementation

- Choose the simplest explicit implementation that meets the requirement. Extract an abstraction when
  it earns a clear boundary through concrete reuse, complexity, integration, or a distinct responsibility.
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

## Services and architectural boundaries

Apply these principles wherever Services are used, including PHP, Laravel, WordPress, JavaScript, and
TypeScript. Follow the language's idioms; a cohesive function or module can be sufficient without a
Service class. Keep framework-specific Action conventions in the relevant framework skill.

- Extract a Service for concrete reuse, substantial independent logic, complex calculations,
  infrastructure, an external integration, or a responsibility worth maintaining/testing separately.
- Before extraction, identify the responsibility and its benefit: actual callers, isolated complexity,
  integration details, or a meaningful test boundary. Compare it with keeping the implementation in
  its existing appropriate class, function, or module. Keep it there if extraction adds no benefit.
- Give each Service one cohesive capability and a descriptive name. Avoid unrelated catch-all Services
  such as `HelperService`, `CommonService`, or `UtilityService`; keep APIs focused and descriptive.
- Allow one or multiple public methods. One method is valid when the boundary is justified; do not
  invent methods to justify a class or create one Service for every task.
- Prefer dependency injection over hidden globals. Add interfaces, factories, or extra layers only
  for a concrete requirement, not hypothetical future reuse or implementations.
- Do not wrap an ORM/data-access API in a repository or Service without an unmet architectural need.
  A model creation/update, a few lines of code, or a forwarded method alone does not justify extraction.
- Keep responsibilities cohesive rather than fragmenting every step. Do not extract solely to shorten
  a file or measure quality by class counts. Both operations and capabilities must earn their boundary.
- Inspect existing architecture before refactoring. Preserve public APIs and behaviour; explain necessary
  exceptions, update all affected callers for intentional API changes, and avoid unrelated restructuring.
  Obtain explicit approval before restructuring an entire application.

| Situation                                                | Preferred decision                                                    | Avoid                                              |
| -------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------- |
| External platform integration used by several callers    | A focused integration Service with descriptive methods                | Repeating transport/protocol logic across callers  |
| Substantial pricing or availability algorithm            | A cohesive capability that can be maintained and tested independently | Splitting every calculation step into a Service    |
| One public integration method with a meaningful boundary | Keep the one-method API                                               | Inventing extra methods to justify the Service     |
| Simple ORM lookup/create/update                          | Use the existing API in the appropriate operation                     | A forwarding Service or repository for each method |
| Small local operation with no separate responsibility    | Keep it in the existing class, function, or module                    | Extraction for line count or speculative reuse     |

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
`wordpress-style`, as relevant. Install companions separately; loading this skill does not load them.
An agent may select any installed companion independently when its description matches the task.
