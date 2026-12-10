# Tailwind CSS sorting with Prettier

Use this workflow for any Tailwind project, including Laravel/Livewire/Blade, React/Next.js, Payload
CMS, and WordPress. Retain the project's styling, parser overrides, ignore patterns, and other plugins.

## Discover and install

Inspect package manifests and lockfiles, including the relevant workspace package, to identify actual
Tailwind, Prettier, plugin, and runtime versions. Find the existing Prettier configuration and its
plugins, the Tailwind entry stylesheet/configuration, and class-building helpers used in source.
Do not install the sorter in consuming projects without Tailwind CSS.

When missing, install the official plugin as a development dependency with the project's package manager:

```bash
bun add -D prettier-plugin-tailwindcss
```

Use the equivalent existing npm/pnpm/Yarn command where appropriate. Check the selected release's
engine/peer ranges and its compatibility with the installed Tailwind and Prettier versions. Current
releases require Prettier 3 and are ESM-only; do not load the plugin with `require()`. Choose a
compatible release or explain a required tooling change instead of silently upgrading the toolchain.
See the [official plugin documentation](https://github.com/tailwindlabs/prettier-plugin-tailwindcss).

Retain approved formatters when integrating the scoped sorting step; follow the main skill's tooling
policy if replacement is necessary. Verify that the plugin runs, not merely that it is installed.

## Merge the template and project paths

Use [the Tailwind template](../assets/prettier.tailwind.config.json) as the default Pretty Slick
Prettier options **only for Tailwind projects**. Merge into the project's supported configuration, or
copy it as `.prettierrc.json`; the template asset filename is not auto-discovered. Keep the generic
template for other projects. Merge
the plugin into the existing list without removing other options/plugins; ensure the Tailwind plugin
appears once, **last**, including in applicable overrides. Check the official compatibility list;
ordering alone cannot make an unsupported plugin combination compatible.

### Tailwind v4

Add `tailwindStylesheet` pointing to the actual CSS entry that loads Tailwind and the project's theme
and custom utilities. The path below is illustrative; discover the correct path relative to the
Prettier configuration file:

```json
{
  "plugins": ["prettier-plugin-tailwindcss"],
  "tailwindStylesheet": "./src/styles/globals.css"
}
```

Do not add a stylesheet merely to match this example. In a monorepo with multiple themes/entries,
scope configuration/overrides to the files belonging to each entry and verify resolution from that
configuration. A v3-style `tailwindConfig` alone does not configure a v4 CSS-first project.

### Tailwind v3

Ensure the plugin finds the project's Tailwind configuration. Set `tailwindConfig` explicitly when
automatic resolution does not locate it, including nonstandard file locations/names:

```json
{
  "plugins": ["prettier-plugin-tailwindcss"],
  "tailwindConfig": "./tailwind.config.js"
}
```

This path is also relative to the Prettier configuration. Verify a configured custom utility so a
silent fallback to Tailwind defaults does not conceal a bad path.

### Class-building functions

Configure only helpers actually used by the project, adding to an existing `tailwindFunctions` list
without losing applicable entries. For a project using all four helpers:

```json
{
  "tailwindFunctions": ["clsx", "cn", "cva", "twMerge"]
}
```

Do not add helper packages to justify these options or assume dynamic/interpolated strings can be
fully sorted. Test the static class strings in the project's real helper patterns.

## Parsers and framework formatting

Use Prettier's built-in parsers for supported JS/TS/JSX/TSX, HTML, and CSS files. For template formats,
inspect and retain the project's compatible parser plugin and file overrides. Check how its installed
release integrates with `prettier-plugin-tailwindcss` before claiming that classes are sorted there.
Blade, Livewire templates, and PHP-containing WordPress templates must keep their appropriate parser;
do not force plain HTML parsing or apply JS formatting over PHP framework conventions.

A Blade/PHP parser may have its own sorter or lack integration with the official Tailwind plugin.
Do not assume that loading both plugins sorts these formats. Verify both the parser's formatting and
class sorting with actual syntax and custom utilities. Avoid two competing sorters; retain the
official Tailwind ordering, and report any unsupported format/integration rather than silently
changing parsers, imposing a manual order, or claiming complete coverage. Configure the official
plugin for the project's supported file types while preserving existing template formatting.

## Validate the actual project

1. Load the merged configuration with the installed Prettier/plugin versions. Format a representative
   affected file of each relevant type and inspect output for parser/plugin errors.
2. Check unsorted built-in utilities, variants, and a real custom utility from the configured v3 theme
   or v4 stylesheet. Confirm custom utilities participate in sorting instead of being treated as unknown.
3. Check relevant helper functions and any configured attributes. Use the project's actual static and
   conditional class patterns, not just a plain `class` attribute.
4. Exercise other installed plugins' behaviour too, with the Tailwind plugin last. Preserve options
   and ensure a second formatting pass makes no further changes. Check lint/format convergence.
5. Run file-targeted `prettier --write` and `prettier --check` commands for affected files. Run the
   appropriate lint/type/project checks. Leave unrelated files untouched without explicit approval.

Preferred — let the official plugin sort classes automatically. Discouraged — alphabetic sorting,
hand-maintained groups, or another linter rule that fights the formatter. See Tailwind's
[class sorting explanation](https://tailwindcss.com/blog/automatic-class-sorting-with-prettier).
