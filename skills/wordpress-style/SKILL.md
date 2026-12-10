---
name: wordpress-style
description: Apply Pretty Slick's WordPress and WooCommerce coding, security, performance, and tooling conventions when writing, reviewing, or refactoring plugins, themes, extensions, or integrations.
---

# WordPress Style

Follow user instructions, project requirements, and runtime/framework compatibility first. WordPress
Coding Standards take precedence over generic PSR-12 defaults. Inspect minimum supported PHP,
WordPress, and WooCommerce versions before choosing syntax/APIs. Recommended companions:
`clean-code` and `php-style`; install them separately. Add `typescript-style` and
`react-style` for JS/React work while preserving WordPress build presets. Also use `typescript-style`
for Tailwind tooling in PHP templates. Loading this skill does not load companions; an agent may
select installed companions independently when they match the task.

## Implementation

- Follow WPCS where applicable, respecting existing modern PHP architecture and project formatting.
  Use supported parameter/return types and strict types only where contract-compatible. Group related
  operations, use guard clauses, and separate logical stages with blank lines.
- Prefer namespaces and Composer autoloading for bespoke plugins where useful. Avoid unnecessary
  global functions; prefix unavoidable globals and use descriptive namespaced/prefixed custom hooks.
- Extract a Service for a cohesive capability with concrete reuse, substantial independent logic, or
  an integration boundary. One method is valid when justified; avoid catch-all or per-task Services,
  speculative interfaces, and forwarding wrappers around WordPress/WooCommerce data APIs. Inject
  dependencies where practical; follow the existing plugin/theme architecture rather than importing
  Laravel Action directories or entry-point conventions.
- Register hooks with correct signatures and priorities. Keep expensive queries and remote requests
  off frequently executed hooks; cache or defer work when appropriate, with correct invalidation.
- Unslash WordPress request data before sanitising where applicable. Validate type, shape, allowed
  values, and ownership. Sanitisation alone does not make data valid.
- Check capabilities before privileged operations. Verify nonces for applicable cookie-authenticated
  actions; a nonce is not authorisation. REST routes need an appropriate `permission_callback`.
- Escape output at the point of rendering for its HTML, attribute, URL, or JavaScript context.
- Use `$wpdb->prepare()` with placeholders for dynamic SQL values. Allowlist dynamic identifiers
  and respect version support for identifier placeholders. Prefer core and WooCommerce APIs.
- Use WooCommerce order CRUD APIs for HPOS compatibility; do not assume orders live in posts or
  postmeta. Declare HPOS compatibility only after verifying both relevant storage modes.
- Never edit WordPress core or third-party plugin files. Keep legacy project changes scoped; do not
  replace existing tooling or reformat the entire application automatically.

Preferred — capability and nonce checks before accepting an admin form field:

```php
<?php
// Inside an existing privileged admin action handler.
if ( ! current_user_can( 'manage_options' ) ) {
    wp_die( esc_html__( 'Permission denied.', 'pretty-slick' ) );
}

check_admin_referer( 'pretty_slick_save_settings' );

$raw_label = isset( $_POST['label'] ) ? wp_unslash( $_POST['label'] ) : '';

if ( ! is_string( $raw_label ) ) {
    wp_die( esc_html__( 'Invalid label.', 'pretty-slick' ) );
}

$label = sanitize_text_field( $raw_label );

update_option( 'pretty_slick_label', $label );

echo esc_html( $label );
```

Use the project's real text domain and capability. The form must generate a matching nonce with
`wp_nonce_field( 'pretty_slick_save_settings' )`. Add domain validation when the field requires it.

Avoid — untrusted persistence/output and missing access checks:

```php
update_option( 'pretty_slick_label', $_POST['label'] );
echo $_POST['label'];
```

## Tooling and verification

Ensure compatible `squizlabs/php_codesniffer`, `wp-coding-standards/wpcs`, and the Composer PHPCS
installer (`dealerdirect/phpcodesniffer-composer-installer`) are available when needed. Respect Composer
plugin approval requirements. Extend the project's PHPCS ruleset, paths, exclusions, prefixes, and text
domain; retain equivalent tooling and project-specific exceptions. Run PHPCS and relevant project
tests for affected files. Review nonces, capabilities, validation, escaping, SQL, hook cost, and HPOS
behaviour manually where automated checks cannot prove correctness.

For Tailwind projects, install a compatible `prettier-plugin-tailwindcss` as a development dependency,
load it last, and configure the actual v3 config or v4 stylesheet. Use `typescript-style`'s detailed
setup when available; independently verify parser/sorter integration, custom utilities, and
affected-file formatting. Preserve PHPCS/WPCS and PHP template formatting; do not force plain HTML
parsing or install the sorter in projects without Tailwind.
