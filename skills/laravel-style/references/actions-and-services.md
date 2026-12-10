# Laravel Actions and Services — examples

Use these examples when implementing or reviewing application operations and capability boundaries.
Adapt models, policies, validation, and integration APIs to the project; these are structural examples.

## Directory layout and names

Preferred — all Actions are flat and use `App\Actions`; Services use `App\Services`:

```text
app/
├── Actions/
│   ├── CreateBooking.php
│   ├── UpdateBooking.php
│   ├── CancelBooking.php
│   ├── CreateCustomer.php
│   ├── AllocateCompetitionTickets.php
│   ├── ProcessPayment.php
│   ├── RefundPayment.php
│   └── PublishMenu.php
└── Services/
    ├── StripeService.php
    ├── BookingAvailabilityService.php
    ├── PricingService.php
    └── GoogleBusinessProfileService.php
```

Avoid — nested Actions and redundant or vague class names:

```text
app/Actions/
├── Booking/
│   ├── CreateBookingAction.php
│   └── BookingManager.php
└── Payment/
    ├── HandlePayment.php
    └── PaymentProcessor.php
```

Use specific verb-led names such as `GenerateInvoice`, not `InvoiceAction`. Do not introduce Service
subdirectories unless they serve a concrete project need. Directory examples are not a checklist of
classes to generate. Leave existing nested Actions in place during unrelated changes.

## Payloads and contextual models

The main skill's `CreateBooking` example accepts `array $data` first. Use the same order for updates:

```php
<?php

declare(strict_types=1);

namespace App\Actions;

use App\Models\Booking;

final class UpdateBooking
{
    public function handle(array $data, Booking $booking): Booking
    {
        $booking->update($data);

        return $booking;
    }
}
```

For signatures with more inputs, order them as payload, contextual models, additional required
parameters, then optional parameters. For example, a booking operation may take `array $data`,
`Location $location`, `User $user`, `string $source`, and finally `bool $notify = true`. Pass the
payload first at every call site too. If a DTO is justified, it occupies that same first position;
do not introduce one for a simple payload merely to follow a pattern.

Preferred — pass a model directly when no payload is needed:

```php
<?php

declare(strict_types=1);

namespace App\Actions;

use App\Models\Booking;

final class CancelBooking
{
    public function handle(Booking $booking): void
    {
        $booking->cancel();
    }
}
```

This assumes the project's model implements `cancel()`. Extract such an Action only when cancellation
is a meaningful application operation; a trivial forwarding class alone does not earn extraction.
Do not add an unused `array $data` or pass integration Services through `handle()`.

## Controller delegation

Preferred — a controller translates HTTP input/output and delegates the operation to an injected Action:

```php
public function store(
    StoreBookingRequest $request,
    CreateBooking $createBooking,
): BookingResource {
    $booking = $createBooking->handle(
        $request->validated(),
        $request->user()->location,
    );

    return new BookingResource($booking);
}
```

Import `App\Actions\CreateBooking` and the project's request/resource classes. This example assumes
an authenticated user with a valid location. `StoreBookingRequest` must validate allowed fields and
enforce authorisation through the relevant policy, including access to that location. Validation
alone does not authorise the operation. Callers outside HTTP must also satisfy the operation's access
and data invariants; do not trust arbitrary arrays simply because one controller validates them.

Avoid — putting HTTP input and output inside the Action:

```php
<?php

namespace App\Actions;

use App\Http\Requests\StoreBookingRequest;
use App\Models\Booking;
use Illuminate\Http\RedirectResponse;

final class CreateBooking
{
    public function handle(StoreBookingRequest $request): RedirectResponse
    {
        $booking = Booking::create($request->all());

        return redirect('/bookings/' . $booking->id);
    }
}
```

The same Action should normally accept operation inputs from a controller, job, console command,
Livewire component, or Filament resource without depending on requests, sessions, or redirects.

## Action using a Service

Preferred — inject the integration capability into the Action's constructor:

```php
<?php

declare(strict_types=1);

namespace App\Actions;

use App\Models\Order;
use App\Services\StripeService;

final class ProcessPayment
{
    public function __construct(
        private readonly StripeService $stripe,
    ) {
    }

    public function handle(Order $order): void
    {
        $payment = $this->stripe->createPayment(
            $order->total,
            $order->currency,
        );

        $order->update([
            'payment_reference' => $payment->id,
        ]);
    }
}
```

`StripeService` is a project-defined integration adapter, not a prescribed Stripe SDK API. This shows
responsibility separation, not a complete payment implementation. Production operations must address
idempotency, concurrent/repeated execution, failures between the remote call and persistence, and
reconciliation. A database transaction cannot roll back an external payment; do not put the remote
call in a retryable transaction without safe repeat semantics.

The Action orchestrates the use case. The Service encapsulates transport, protocol details, and
provider-specific logic. Resolve both through Laravel's container; avoid `new StripeService()` inside
the Action when container resolution is appropriate. Give Services descriptive methods such as
`createPayment()` and `refundPayment()`, not a mandatory generic `handle()` entry point.

The same arrangement applies to `CreateBooking` using substantial availability calculations from
`BookingAvailabilityService`, or `PublishMenu` using `GoogleBusinessProfileService` for the external
integration. A Service may have only one public method if that capability earns its own boundary.

## Composition and atomicity

An Action may inject other Actions when each represents an independently meaningful operation. For
example, an overall registration operation may compose `CreateCustomer` with another meaningful
application operation. Keep orchestration in the overall Action. Use private methods for internal
preparation steps rather than turning every step into another Action.

Avoid Actions that only forward another Action's arguments, deep chains, and circular dependencies.
Do not create a matching Service for each Action. Wrap related database writes in a transaction when
the operation must be atomic; dispatch dependent jobs after commit. Keep HTTP, queue scheduling,
business orchestration, persistence, and integration concerns in their appropriate boundaries without
requiring every layer in every feature.

## Unnecessary Service and repository layers

Avoid — a Service or repository that merely renames Eloquent's API:

```php
<?php

namespace App\Services;

use App\Models\Booking;

final class BookingService
{
    public function create(array $data): Booking
    {
        return Booking::create($data);
    }

    public function find(int $id): Booking
    {
        return Booking::findOrFail($id);
    }

    public function delete(Booking $booking): void
    {
        $booking->delete();
    }
}

final class BookingRepository
{
    public function find(int $id): Booking
    {
        return Booking::findOrFail($id);
    }
}
```

Prefer Eloquent directly in the relevant operation, such as `$booking = Booking::findOrFail($id);`.
Introduce a repository only for an unmet architectural requirement, and an interface only for a
concrete contract or multiple implementations. Do not introduce interfaces/provider bindings for
every Service or Action. Avoid per-operation Services such as `CreateBookingService`,
`UpdateBookingService`, `CancelBookingService`, and `ProcessPaymentService`.

## Choose the boundary

| Requirement                                   | Appropriate implementation when extraction is justified     |
| --------------------------------------------- | ----------------------------------------------------------- |
| Create, update, or cancel a booking           | `CreateBooking`, `UpdateBooking`, or `CancelBooking` Action |
| Calculate substantial booking availability    | `BookingAvailabilityService`                                |
| Communicate with Stripe                       | `StripeService`                                             |
| Process an order payment                      | `ProcessPayment` Action using the integration Service       |
| Retrieve a customer by ID                     | Eloquent directly                                           |
| Validate incoming HTTP input                  | Form Request                                                |
| Determine whether a user may cancel a booking | Policy                                                      |
| Process a booking asynchronously              | Job calling an Action                                       |
| Calculate complex pricing                     | `PricingService`                                            |
| Synchronise a menu with an external platform  | An Action using an integration Service                      |
| Perform a simple database update              | Existing appropriate method                                 |
| Wrap a single Eloquent method                 | No additional abstraction                                   |

Inspect the existing architecture before applying these examples. Preserve APIs and behaviour, update
all callers for intentional signature changes, explain necessary exceptions, and run formatting,
static analysis, and relevant tests. Do not restructure an application without explicit approval.
