---
name: laravel-style
description: Apply Pretty Slick's Laravel Action pattern, Service boundaries, framework conventions, and tooling when writing, reviewing, or refactoring Laravel, Livewire, or Filament applications.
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
exclusions. Ensure `phpstan/phpstan` with `larastan/larastan` is available where compatible with the
installed Laravel/PHP versions, retaining equivalent analysis already configured. Use the existing
Pest or PHPUnit framework and project Composer scripts. Run Pint in check mode (`--test`), static
analysis, and relevant tests. For changed data access, verify authorisation, validation, transaction
boundaries, and query behaviour. Do not update unrelated dependencies or reformat the entire project.
