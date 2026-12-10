---
name: laravel-style
description: Apply Pretty Slick's Laravel conventions and tooling when writing, reviewing, or refactoring Laravel applications, including Livewire and Filament projects.
---

# Laravel Style

Follow explicit user instructions, project requirements, and installed framework/runtime contracts.
Inspect Laravel, PHP, Livewire, and Filament versions as relevant before selecting APIs or dependencies.
Use Laravel Boost's project guidance when already installed. Recommended companions: `clean-code` and
`php-style`; install and activate them separately. Add the TypeScript/React skills for those frontends.

## Implementation

- Follow Laravel conventions and native functionality. Use typed parameters/returns and modern PHP
  supported by the project. Use strict types where compatible, early returns, and logical whitespace.
- Inject dependencies where appropriate. Keep controllers concise; use Form Requests for complex
  validation and policies for authorisation. Never trust a validated identifier alone as authorisation.
- Use Eloquent relationships and eager loading for needed related records; check queries for N+1
  behaviour. Paginate unbounded lists and avoid fetching whole tables for simple checks.
- Wrap related atomic database writes in transactions. Dispatch asynchronous jobs when appropriate;
  use after-commit dispatch for jobs depending on committed data. Keep remote side effects out of
  retryable transactions unless they are safe to repeat.
- Use events/listeners when genuine decoupling is useful. Do not add repository wrappers around
  Eloquent or service/action classes without a meaningful responsibility.
- Read environment variables in configuration files; use `config()` elsewhere so configuration caching
  works. Follow existing migration, model, naming, and testing conventions.
- Keep Livewire/Filament authorisation and validation on the server; follow the installed versions'
  lifecycle and component APIs rather than assuming a major version.

Preferred — explicit authorisation, validated input, native relationship (method in a controller):

```php
public function store(StoreProjectRequest $request): RedirectResponse
{
    Gate::authorize('create', Project::class);

    $project = $request->user()->projects()->create($request->validated());

    return to_route('projects.show', $project);
}
```

`StoreProjectRequest` must validate allowed fields; import application classes, `Gate`, and
`RedirectResponse` from their project/framework namespaces. The policy and request must enforce the
project's access rules.

Avoid — raw input, missing authorisation, and `env()` outside configuration:

```php
public function store(Request $request): RedirectResponse
{
    $project = Project::create($request->all());

    return redirect(env('APP_URL') . '/projects/' . $project->id);
}
```

## Tooling and verification

Ensure compatible `laravel/pint` is installed/configured; preserve the project's chosen preset and
exclusions. Ensure `phpstan/phpstan` with `larastan/larastan` is available where compatible with the
installed Laravel/PHP versions, retaining equivalent analysis already configured. Use the existing
Pest or PHPUnit framework and project Composer scripts. Run Pint in check mode (`--test`), static
analysis, and relevant tests. For changed data access, verify authorisation, validation, transaction
boundaries, and query behaviour. Do not update unrelated dependencies or reformat the entire project.
