---
name: php-style
description: Apply Pretty Slick's modern PHP readability, typing, formatting, and analysis standards when writing, modifying, reviewing, or refactoring PHP code.
---

# PHP Style

User instructions, project-specific requirements, and runtime compatibility take precedence. Use
framework standards ahead of these defaults: Laravel conventions for Laravel and WordPress Coding
Standards for WordPress. Recommended companions: `clean-code` and the relevant framework skill;
install them separately. Loading this skill does not load companions; an agent may select installed
companions independently when they match the task.

## Implementation

- Inspect `composer.json`, `composer.lock`, runtime constraints (including `config.platform.php`),
  CI/deployment PHP versions, formatter, and analysis configuration before adding language features.
- Default to PSR-12 unless the project/framework chooses another standard. Use
  `declare(strict_types=1);` where compatible with file entry points and callers; do not mechanically
  enable it throughout an existing application.
- Define parameter and return types where supported and contract-compatible. Avoid redundant
  docblocks; keep useful generics, array shapes, and documentation of otherwise inexpressible contracts.
- Prefer constructor property promotion (PHP 8.0+) and readonly properties (8.1+) for dependencies or
  values that are not reassigned. Use enums (8.1+) for genuine closed sets, not arbitrary labels.
- Use early returns and guard clauses. Avoid deeply nested conditionals, unnecessary comments,
  abstractions, and dependencies. Name classes and methods after their responsibility.
- Group related statements and use blank lines between validation, preparation, execution, and return.
  Preserve behaviour during style refactors and keep edits relevant to the task.
- Extract Services for a cohesive capability justified by concrete reuse, independent complexity,
  integration, or a distinct responsibility; one public method is valid when it earns that boundary.
  Avoid forwarding Services/repositories, speculative interfaces, and extraction for line count.
  Keep framework-specific Action locations and entry points in their framework conventions.

Preferred — typed properties, guard clauses, and logical whitespace (PHP 8.1+):

```php
<?php

declare(strict_types=1);

namespace PrettySlick\Inventory;

use InvalidArgumentException;
use RuntimeException;

final class InventoryItem
{
    public function __construct(
        public readonly string $sku,
        private int $availableQuantity,
    ) {
    }

    public function reserve(int $quantity): int
    {
        if ($quantity <= 0) {
            throw new InvalidArgumentException('Quantity must be positive.');
        }

        if ($quantity > $this->availableQuantity) {
            throw new RuntimeException('Insufficient stock.');
        }

        $this->availableQuantity -= $quantity;

        return $this->availableQuantity;
    }
}
```

Avoid — untyped code, redundant `else`, and nesting:

```php
public function reserve($quantity)
{
    if ($quantity > 0) {
        if ($quantity <= $this->availableQuantity) {
            $this->availableQuantity -= $quantity;
            return $this->availableQuantity;
        } else {
            throw new RuntimeException('Insufficient stock.');
        }
    } else {
        throw new InvalidArgumentException('Quantity must be positive.');
    }
}
```

## Tooling

Ensure formatting and static analysis tooling is available. For standalone PHP prefer
`friendsofphp/php-cs-fixer` and `phpstan/phpstan` as Composer development dependencies when compatible;
retain equivalent existing tooling. Extend existing scripts, source paths, exclusions, and baselines.
Configure PSR-12 and an analysis level appropriate to the existing project without hiding new issues in
an inflated baseline. Laravel should use Pint; WordPress should use its PHPCS/WPCS standard instead
of imposing PSR-12. Run formatting checks, static analysis, and relevant existing tests for changed
code, using project commands. Report checks that could not run.
