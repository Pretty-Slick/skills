---
name: laravel-style
description: Apply Pretty Slick's Laravel Boost workflow, Action pattern, Service boundaries, and tooling when writing, reviewing, or refactoring Laravel applications, including Livewire and Filament.
---

# Laravel Style

Follow explicit user instructions, project requirements, and installed framework/runtime contracts.
Recommended companions: `clean-code` and `php-style`; install and activate them separately. Add the
TypeScript/React skills for those frontends.

## Laravel Boost

**Always use Laravel Boost when it is installed and available in a Laravel project**, including during
code review. Boost supplies application context, framework/package guidance, documentation, and
development/debugging tools; it complements the Pretty Slick standards below.

### Discover the project before coding or reviewing

- Check `composer.json` for `laravel/boost` (including `require-dev`) and confirm installed versions
  from `composer.lock` or Composer. Check whether the agent can access the project's Boost MCP server;
  a declared dependency or saved MCP entry alone does not prove that the server is available.
- Discover the exposed Boost tools/resources and use them to understand the application's environment,
  architecture, configuration, and installed packages. Identify actual PHP, Laravel, and relevant
  package versions, including Livewire and Filament where present. Read applicable Boost guidelines
  and project-specific instructions before implementing functionality.
- Use available Boost tools to inspect configuration, database schemas, registered routes, existing
  Artisan commands, package versions, application errors, and logs as relevant to the task. Do not
  assume the project's configuration or package capabilities when Boost can provide the facts.
- Prefer Boost's version-specific Laravel/package documentation over remembered APIs. Search it
  before implementing unfamiliar functionality or behaviour that varies by framework/package version.
  Apply this to Laravel, Livewire, Filament, Inertia, Pest, Cashier, Sanctum, Horizon, Octane, and other
  supported ecosystem packages. Verify the installed server's coverage rather than assuming that
  every tool or package is supported.

### Install or connect Boost when needed

If Boost is missing, check its current installation requirements/options in the
[official Boost documentation](https://laravel.com/docs/boost#installation) and the candidate release's
Composer constraints against the project's PHP/Laravel versions before installing. Use a compatible
release; do not hardcode a compatibility matrix that can become stale.

Where compatible, install it as a development dependency and configure it for the coding agent in use:

```bash
composer require laravel/boost --dev
php artisan boost:install
```

- Never install Boost as a production dependency. Inspect Composer's proposed changes (using a dry run
  where useful); do not upgrade PHP, Laravel, or unrelated dependencies solely to accommodate Boost.
  Select a compatible release constraint when needed instead of forcing dependency upgrades.
- Before running the installer, inspect existing MCP configuration, agent instructions, custom
  guidelines, and the documented installation options. Check `php artisan help boost:install` for
  options supported by the installed release, then select the agent/features appropriate to the project.
- Preserve existing MCP servers, agent instructions, and custom guidelines. Review generated changes
  and merge only intended Boost configuration/guidance; do not overwrite custom content. Do not modify
  unrelated global agent configuration without approval. Use the agent's supported project/local
  setup where available; do not assume every registration command is project-scoped.
- If Boost is installed but disconnected, use the documented setup for the current agent to connect
  it without reinstalling unnecessarily. Verify that its MCP tools are accessible after configuration.
- If Boost is incompatible, inaccessible, or cannot be installed within the current environment,
  report the limitation and continue with existing project tools and official version-specific
  documentation. Do not claim to have used unavailable Boost tools.

### Combine Boost with Pretty Slick conventions

Use Boost for framework knowledge, version-specific documentation, application context, package
implementation guidance, and development/debugging tools. Continue using Pretty Slick skills for code
style, logical whitespace, naming, development practices, Action/Service architecture, and abstraction
and responsibility boundaries. Boost does not replace these standards: retain the flat `app/Actions`
directory, verb-led names without an `Action` suffix, public `handle()` entry point, payload-first
signatures, and justified Service boundaries described below. Resolve conflicts using the user,
project, and runtime precedence established above; explain necessary exceptions.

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
- Use events/listeners when genuine decoupling is useful. Keep the simplest implementation that
  maintains clear responsibilities; extract Actions and Services only when they earn their boundary.
- Read environment variables in configuration files; use `config()` elsewhere so configuration caching
  works. Follow existing migration, model, naming, and testing conventions.
- Keep Livewire/Filament authorisation and validation on the server; follow the installed versions'
  lifecycle and component APIs rather than assuming a major version.

## Actions

Prefer Actions for meaningful application-specific operations and business use cases: creating a
booking, cancelling an order, processing a payment, registering a customer, allocating competition
tickets, or publishing a menu. Do not extract an Action for every trivial create/update or step.

- Put all new Actions directly in a **flat `app/Actions` directory**, using the **`App\Actions`
  namespace**. Do not add model, domain, feature, or responsibility subdirectories.
- Use descriptive verb-led class names, e.g. `CreateBooking`, `CancelBooking`, `ProcessPayment`, or
  `AllocateCompetitionTickets`. Do not append `Action`; avoid vague names such as `BookingManager`,
  `BookingAction`, `HandleBooking`, or `BookingProcessor`.
- Every Action must expose a public **`handle()`** as its primary entry point. Do not substitute
  `execute()`, `run()`, `perform()`, or `__invoke()`.
- Give each Action one clearly defined operation and explicit parameter/return types. Keep Actions
  stateless where possible; pass operation inputs to `handle()` and inject dependencies in the
  constructor. Use private methods for substantial internal steps where useful.
- If `handle()` accepts **`array $data`, put it first**, followed by contextual models, additional
  required parameters, then optional parameters. Apply the same ordering to a justified DTO payload.
  Do not invent a data array or DTO for an operation that only needs a model.
- Resolve Actions through Laravel's container where appropriate. Controllers, Livewire components,
  Filament resources, console commands, and jobs should delegate substantial application operations
  to Actions. Keep HTTP requests, sessions, redirects, and responses outside Actions unless the use
  case is explicitly HTTP-specific.
- Actions may compose independently meaningful Actions and use Services for justified capabilities.
  Keep orchestration in the Action responsible for the overall operation. Avoid forwarding Actions,
  one Action per internal step, deep chains, circular dependencies, and unnecessary Action interfaces.
- Use database transactions for atomic operations. Keep external side effects out of retryable
  transactions unless safe to repeat; consider after-commit work and idempotency where needed.

Preferred — an extracted operation with a predictable payload-first signature:

```php
<?php

declare(strict_types=1);

namespace App\Actions;

use App\Models\Booking;
use App\Models\Location;

final class CreateBooking
{
    public function handle(array $data, Location $location): Booking
    {
        $booking = $location->bookings()->create($data);

        return $booking;
    }
}
```

This illustrates structure, not a requirement to extract every simple Eloquent creation. Callers must
validate allowed fields and authorise the operation/context through appropriate requests and policies.

Avoid — suffix, entry point, and contextual model preceding the payload:

```php
final class CreateBookingAction
{
    public function execute(Location $location, array $data): Booking
    {
        return $location->bookings()->create($data);
    }
}
```

## Services

- Put Laravel Services in `app/Services` under `App\Services`, organised around cohesive capabilities.
  Avoid unnecessary subdirectories or architectural layers.
- An Action represents something the application does; a Service provides a capability it uses.
  For example, `ProcessPayment` orchestrates payment while `StripeService` handles the integration;
  `CreateBooking` may use complex calculations from `BookingAvailabilityService`; `PublishMenu` may
  use `GoogleBusinessProfileService` to communicate with the external platform.
- Extract a Service for concrete reuse, substantial independent complexity, external integration,
  complex algorithms, infrastructure, or a distinct maintenance/testing responsibility. A one-method
  Service is valid when it earns that boundary. Keep trivial operations in the appropriate existing
  method; do not extract for line count, speculative reuse, or a forwarding wrapper.
- Use descriptive capability names and methods such as `createPayment()`, `refundPayment()`,
  `calculatePrice()`, `getAvailability()`, `syncMenu()`, or `generateSignature()`. Services are not
  restricted to `handle()` and may expose one or multiple cohesive methods.
- Prefer constructor injection and resolution through Laravel's container; do not manually instantiate
  Services when the container can resolve them appropriately. Inject Services/other Actions into
  Action constructors rather than passing dependencies through `handle()`.
- Avoid catch-all Services and one Service per Action, e.g. `CreateBookingService` or
  `CancelBookingService`. Use Eloquent directly for simple lookups, writes, and deletes. Add a
  repository only for a concrete architectural requirement Eloquent does not satisfy.
- Do not introduce interfaces, factories, or provider bindings for every Service. Require a concrete
  need such as multiple implementations or an explicit architectural contract.

## Architectural boundaries

| Component        | Responsibility                                                |
| ---------------- | ------------------------------------------------------------- |
| Controllers      | HTTP requests and responses                                   |
| Form Requests    | HTTP input validation                                         |
| Policies         | Authorisation                                                 |
| Actions          | Application operations and use cases                          |
| Services         | Cohesive capabilities and reusable functionality              |
| Models           | Persistence, relationships, and model-specific behaviour      |
| Jobs             | Queued execution, delegating meaningful operations to Actions |
| Events           | Communicating that something occurred                         |
| Listeners        | Responding to application events                              |
| Resources        | Transforming data for API responses                           |
| Console commands | Command-line interaction and execution                        |

Use these boundaries to clarify responsibilities, not to introduce every layer into every feature.
Read [the architecture examples](references/actions-and-services.md) when implementing or reviewing
Actions and Services for directory layouts, signatures, controller delegation, composition, and
integration examples.

## Existing projects

Inspect existing architecture before editing. Apply these conventions to new Actions/Services and
modified code where appropriate. Preserve public APIs and behaviour; update all callers for any
intentional signature changes. Do not automatically move existing nested Actions during unrelated
work or restructure an entire application without explicit approval. Explain necessary exceptions
when project conventions conflict, and avoid unrelated architectural changes.

## Tooling and verification

Ensure compatible `laravel/pint` is installed/configured; preserve the project's chosen preset and
exclusions. For Tailwind projects, including Livewire/Blade, ensure compatible official Prettier
Tailwind sorting is configured with the correct v3 config or v4 stylesheet and an appropriate template
parser. Use `typescript-style`'s tooling guidance when available; verify the actual parser/sorter
integration and preserve existing PHP/Blade formatting rather than assuming plain HTML support.
Ensure `phpstan/phpstan` with `larastan/larastan` is available where compatible with the
installed Laravel/PHP versions, retaining equivalent analysis already configured. Use the existing
Pest or PHPUnit framework and project Composer scripts. Run Pint in check mode (`--test`), static
analysis, and relevant tests. For changed data access, verify authorisation, validation, transaction
boundaries, and query behaviour. Do not update unrelated dependencies or reformat the entire project.
