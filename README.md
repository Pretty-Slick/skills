# Pretty Slick — Agent Skills

Reusable coding standards for Pretty Slick projects. These skills guide AI coding agents toward
consistent, readable code while respecting each project's requirements, runtime, and framework.

Each folder under `skills/` is independently installable and follows the
[Agent Skills specification](https://agentskills.io/specification). Skills contain instructions, not
automatic code transformations. Installing a skill does not install tooling into your applications or
guarantee that an agent activates it for every task.

## Available skills

| Skill                                                | Applies to                                  | Guidance                                                                               |
| ---------------------------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------- |
| [clean-code](skills/clean-code/SKILL.md)             | Any language                                | Readability, logical whitespace, Service extraction, cohesive architectural boundaries |
| [typescript-style](skills/typescript-style/SKILL.md) | JS/TS and Tailwind tooling in any framework | Arrows, type aliases, control flow, ESLint/Prettier and Tailwind sorting               |
| [react-style](skills/react-style/SKILL.md)           | React and React frameworks                  | Functional components, props, hooks, state, accessibility, framework tooling           |
| [php-style](skills/php-style/SKILL.md)               | PHP                                         | Compatible modern syntax, typing, PSR-12 defaults, formatting and static analysis      |
| [laravel-style](skills/laravel-style/SKILL.md)       | Laravel, Livewire, Filament                 | Laravel Boost, Actions, Service boundaries, Eloquent, Pint and Larastan                |
| [wordpress-style](skills/wordpress-style/SKILL.md)   | WordPress and WooCommerce                   | WPCS, hooks, input/output security, capabilities, SQL and HPOS                         |

Loading a skill does not install or load its companions. Agents may select any installed companion
independently when its description matches the task. Short shared summaries are intentional so each
skill remains useful on its own; detailed language/framework workflows stay in their owning skill.

## Actions and Services

Across languages, extract a Service for a cohesive capability justified by concrete reuse, substantial
complexity, external integration, or a responsibility worth maintaining/testing independently. A
one-method Service is valid when it earns that boundary. Keep simple operations in their appropriate
class, function, or module; avoid catch-all Services, speculative interfaces, and forwarding
Service/repository layers around existing data APIs. These principles live in
[clean-code](skills/clean-code/SKILL.md), with essential guidance in each relevant skill.

For Laravel, prefer Actions for meaningful application operations. New Actions live directly in a
flat `app/Actions` directory under `App\Actions`, use descriptive verb-led names without an `Action`
suffix, and expose a public `handle()`. Put `array $data` or a justified DTO payload first, followed by
contextual models, additional required inputs, and optional inputs. Inject dependencies through the
constructor; do not add payloads when a model alone is sufficient.

Laravel Services live in `app/Services` and provide capabilities with descriptive methods. For
example, `ProcessPayment` orchestrates the use case while `StripeService` handles the integration.
Controllers retain HTTP input/output, Form Requests validation, and policies authorisation. Both
Actions and Services must earn their boundary; simple Eloquent operations need no extra layer. See
[laravel-style](skills/laravel-style/SKILL.md) and its
[implementation examples](skills/laravel-style/references/actions-and-services.md).

Apply new conventions within the scope of the task. Inspect existing architecture, preserve public
APIs and behaviour, update all callers for intentional signature changes, and explain necessary
exceptions. Do not move existing nested Actions during unrelated work or restructure an application
without explicit approval. Laravel Action directories and entry points do not apply to other frameworks.

## Framework tooling

The [Laravel Boost workflow](skills/laravel-style/SKILL.md#laravel-boost) requires using Boost whenever
it is installed and available, starting with project discovery and version-specific documentation.
Install missing Boost as a development dependency where compatible, preserving existing MCP settings
and agent instructions. If unavailable, use existing tools and version-specific documentation. Boost
provides framework/application context; Pretty Slick's styling and Action/Service conventions continue
to apply.

Tailwind projects also require the official `prettier-plugin-tailwindcss` development dependency,
loaded last while preserving existing Prettier plugins/options. The
[Tailwind Prettier template](skills/typescript-style/assets/prettier.tailwind.config.json) and
[setup reference](skills/typescript-style/references/tailwind.md) cover v4 entry stylesheets, v3
configuration paths, relevant class-building functions, and parser/plugin compatibility across
frameworks. Keep the generic template for projects without Tailwind; verify actual sorting support
for Blade/PHP templates while retaining framework formatting. An approved alternative formatter does
not waive sorting: integrate a scoped Prettier step without competing rules, and ask before replacing
an existing toolchain if coexistence is not possible.

## Configuration templates

Merge templates into existing project configuration, preserving framework presets, ignores, plugins,
and approved overrides. For new configurations, use a filename the tool actually discovers:

| Source template                                                                   | Destination / required adaptation                                                                   |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [ESLint](skills/typescript-style/assets/eslint.config.mjs)                        | `eslint.config.mjs`; adapt file scopes, runtime globals, and framework rules                        |
| [Prettier](skills/typescript-style/assets/prettier.config.json)                   | `.prettierrc.json` for projects without Tailwind                                                    |
| [Tailwind Prettier](skills/typescript-style/assets/prettier.tailwind.config.json) | `.prettierrc.json` for Tailwind projects; configure the real v4 stylesheet or resolve the v3 config |

Both Prettier templates share the same formatting defaults. The Tailwind template adds the official
sorter; keep it last after existing plugins and configure only helpers actually used. Its asset
filename is not an automatically discovered Prettier filename. See the
[tooling reference](skills/typescript-style/references/tooling.md) before integrating either template.
The repository's own config adds documentation settings to preserve example blocks, including
discouraged code, and does not enable Tailwind sorting on this collection's prose and scripts.

## Compatible agents

The collection uses portable frontmatter and Markdown without agent-specific execution hooks.
Codex and Claude Code are the primary targets; other agents supporting the Agent Skills standard can
use the same folders. Their discovery and invocation behaviour may differ. See the
[Skills CLI agent matrix](https://github.com/vercel-labs/skills/blob/main/docs/agents.md).

## Install with the Skills CLI

Use Node.js 22.20 or later. Run from the destination project for project-scoped installation; use
`--global` for availability across projects. The CLI prompts for skills and agents unless selected
explicitly. See the [CLI overview](https://github.com/vercel-labs/skills#readme).

The configured Git remote is `https://github.com/Pretty-Slick/skills.git`; the commands below use that
source. Repository visibility and your authentication are not assumed. Use the local checkout form
when remote access is unavailable.

```bash
# Browse the collection, then choose what to install.
npx skills add 'Pretty-Slick/skills'

# Install the entire collection for both agents in the current project.
npx skills add 'Pretty-Slick/skills' \
  --skill '*' --agent codex claude-code

# Install one skill.
npx skills add 'Pretty-Slick/skills' \
  --skill typescript-style

# Install globally; select the skills and agents interactively.
npx skills add 'Pretty-Slick/skills' --global

# Preview discovery without installing.
npx skills add 'Pretty-Slick/skills' --list

# Use a local checkout without remote access (replace the path).
npx skills add /absolute/path/to/ps-skills \
  --skill '*' --agent codex claude-code
```

For private repositories, use existing Git credentials or authenticated SSH access. Authenticate the
repository URL first; do not embed tokens in commands or commit them. Local authenticated clones also
work. These source formats and flags are documented in the
[installation reference](https://github.com/vercel-labs/skills/blob/main/docs/commands.md#skills-add).

```bash
npx skills add 'git@github.com:Pretty-Slick/skills.git' \
  --skill '*' --agent codex claude-code
```

The CLI normally keeps a canonical copy and links agent folders to it; `--copy` requests independent
copies. Project installations belong in the target project, not in this source repository's `skills/`
folder. Review the CLI's destination summary before accepting.

## Manual installation

Copy the **whole skill folder**, including its assets and references. Current documented locations:

| Agent       | Project scope (relative to target project) | Global scope                     |
| ----------- | ------------------------------------------ | -------------------------------- |
| Codex       | `.agents/skills/<skill-name>/`             | `~/.agents/skills/<skill-name>/` |
| Claude Code | `.claude/skills/<skill-name>/`             | `~/.claude/skills/<skill-name>/` |

These paths come from the [Codex skill documentation](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)
and [Claude Code skill documentation](https://code.claude.com/docs/en/skills#choose-where-skills-load).
Codex also scans applicable ancestor `.agents/skills` directories within a repository. Avoid installing
multiple copies with identical names in overlapping scopes.

From this checkout, copy one skill into a target project (repeat for other skills):

```bash
mkdir -p /absolute/path/to/target-project/.agents/skills
cp -R skills/typescript-style /absolute/path/to/target-project/.agents/skills/

mkdir -p /absolute/path/to/target-project/.claude/skills
cp -R skills/typescript-style /absolute/path/to/target-project/.claude/skills/
```

For a manual global installation:

```bash
mkdir -p ~/.agents/skills ~/.claude/skills
cp -R skills/typescript-style ~/.agents/skills/
cp -R skills/typescript-style ~/.claude/skills/
```

Check for an existing folder first; reconcile its changes instead of merging copies blindly. Install
all six by repeating the copy for each directory in `skills/`. No global installation is performed by
this repository's validation commands.

## Update or remove installed skills

For CLI-managed installations, review installed skills and select the intended scope:

```bash
npx skills list
npx skills list --global
npx skills update --project
npx skills update --global
npx skills remove typescript-style
npx skills remove --global typescript-style
```

These commands are described in the [CLI reference](https://github.com/vercel-labs/skills/blob/main/docs/commands.md).
Keep generated lockfiles when sharing project installations. For local sources, re-run `skills add`
from the updated checkout. For manual copies, review upstream changes and replace only the installed
folder you own, including its supporting files. Remove a manually installed skill by deleting that
specific copy or symlink; leave other skills and shared sources intact.

## Use the skills

Agents may discover a matching description automatically. Explicit prompts make the desired standards
clear, especially when combining skills:

- “Use clean-code and typescript-style to refactor this CLI command without changing behaviour.”
- “Use react-style and typescript-style to add this accessible form using our existing UI components.”
- “Use php-style and laravel-style to add validation and policy checks to this endpoint.”
- “Use laravel-style to implement a booking operation with an Action and justify any Service boundary.”
- “Use wordpress-style to review this WooCommerce integration for capabilities, escaping, and HPOS.”

Codex CLI supports explicit `$typescript-style` invocation; Claude Code supports `/typescript-style`.
See [Codex invocation](https://learn.chatgpt.com/docs/build-skills#how-chatgpt-and-codex-use-skills) and
[Claude Code invocation](https://code.claude.com/docs/en/skills#getting-started). Mention additional
companion skills in the same request when required.

## Recommended combinations

| Project                                          | Skills                                                                |
| ------------------------------------------------ | --------------------------------------------------------------------- |
| TypeScript CLI                                   | clean-code, typescript-style                                          |
| React application                                | clean-code, typescript-style, react-style                             |
| Payload CMS with React admin                     | clean-code, typescript-style, react-style                             |
| Standalone PHP                                   | clean-code, php-style                                                 |
| Laravel application                              | clean-code, php-style, laravel-style                                  |
| Laravel with Tailwind (including Livewire/Blade) | clean-code, php-style, laravel-style, typescript-style                |
| Laravel with React                               | clean-code, php-style, laravel-style, typescript-style, react-style   |
| WordPress plugin                                 | clean-code, php-style, wordpress-style                                |
| WordPress with Tailwind templates                | clean-code, php-style, wordpress-style, typescript-style              |
| WordPress with React blocks                      | clean-code, php-style, wordpress-style, typescript-style, react-style |

Resolve conflicts in this order:

1. Explicit user instructions.
2. Project-specific requirements.
3. Runtime and framework compatibility.
4. Framework-specific skills.
5. Language-specific skills.
6. General clean code standards.

For example, WPCS takes precedence over generic PHP PSR-12 defaults. A framework-required default
export takes precedence over the React named-export preference.

## Example project instructions

Add an adapted version to a target project's `AGENTS.md` after installing the relevant skills:

```markdown
# Coding standards

When writing, modifying, reviewing, or refactoring code, load and apply the relevant installed
Pretty Slick skills:

- All code: clean-code.
- JavaScript, TypeScript, JSX, TSX: typescript-style.
- Tailwind tooling in any framework, including Blade/PHP templates: also typescript-style.
- React and React frameworks: also react-style.
- PHP: php-style.
- Laravel, Livewire, Filament: also laravel-style.
- WordPress and WooCommerce: also wordpress-style.

Skills are separate installations. If a required skill is unavailable, report that fact and follow
these project instructions and existing conventions; do not pretend to have loaded it.

User instructions and project requirements come first, followed by runtime/framework compatibility,
framework skills, language skills, and clean-code. Preserve behaviour during stylistic refactoring.
Inspect existing tooling before changing it, retain approved alternatives, keep edits scoped, and
run the relevant lint, formatting, type, analysis, and test commands. Report checks actually run.
Extract Services only for a justified cohesive capability. In Laravel, use the installed laravel-style
Action conventions for meaningful operations; preserve existing APIs and avoid unrelated restructuring.
Use Laravel Boost whenever installed and available; follow laravel-style for discovery, compatible
development-only setup, and fallback when unavailable. Tailwind projects require the official Prettier
sorter, with the correct stylesheet/config, plugin order, and verified parser integration.
```

Claude Code projects can place equivalent instructions in `CLAUDE.md`; do not assume every agent
automatically reads `AGENTS.md`.

## Maintain and validate

Development dependencies are for validating this collection and its templates. They are not required
to install or read individual skills. Bun is used for this new repository; commit `bun.lock` with
dependency changes. Use Node.js 22.20+ for the validator and Skills CLI.

```bash
bun install --frozen-lockfile
bun run check
```

The full check runs repository lint and formatting checks, then:

- `bun run validate`: parses YAML, validates all six names against their directories and specification
  constraints, checks README/skill references, supporting files, and shared template defaults, lints preferred/discouraged TS/React
  examples, exercises individual rule violations and runtime exceptions, checks Prettier settings and
  fix convergence, and strictly type-checks the preferred TS and React examples. If PHP is available,
  it also syntax-checks all PHP examples in the skills and their references (including architectural
  counterexamples, which may be syntactically valid); otherwise it reports a skip.
- `bun run validate:install`: uses the locked Skills CLI to discover the collection, copy all six skills
  into temporary Codex/Claude Code project directories, compare supporting files, test removal, and
  install one skill with the default symlink method. It cleans up its temporary directories and
  isolates CLI state/preferences. It never installs globally.
- `bun run validate:tailwind`: uses temporary Tailwind v3/v4 projects to test the conditional template,
  relative config/stylesheet paths, HTML/TSX/CSS sorting, custom utilities, `clsx`/`cn`/`cva`/`twMerge`,
  compatibility with the import-organising Prettier plugin, lint/format stability, and file-targeted CLI
  formatting. It verifies that an unrelated file stays untouched. These are validation dependencies;
  the repository's own Prettier configuration does not enable Tailwind sorting.

The locked validation toolchain uses ESLint 9 because the tested React plugin declares support through
that major, and TypeScript 6.0 because the tested TypeScript ESLint parser requires a version below
6.1. Check engine/peer ranges before upgrading either; ESLint 9 is a compatibility constraint of this
test combination, not a requirement imposed on consuming projects.

The checks validate portable structure and JavaScript tooling, not real agent activation quality or
application-specific PHP/Laravel/WordPress behaviour or Blade/PHP parser integration. Run the relevant
application tooling when using those skills. Local discovery and installation are tested; access to
the configured remote and private-repository authentication are not verified by this suite.
Installation paths and CLI documentation were checked on 10 December 2026; consult the linked
upstream references when updating.

For intentional repository formatting changes use `bun run format`; for normal work target changed
files. `bun run lint:fix` is available, but review its changes before accepting them. The reusable
[tooling reference](skills/typescript-style/references/tooling.md) explains integration into projects.

## Contribute a skill

1. Create `skills/<lowercase-hyphenated-name>/SKILL.md` with YAML `name` and `description`. Match the
   name to its directory; describe the work it guides and when an agent should select it.
2. Keep instructions concise, actionable, portable, and useful without installing companions. Link
   lengthy examples or templates from the skill using relative paths within its own folder.
3. Include preferred and discouraged examples, compatibility boundaries, applicable tooling, and
   recommended companions. Avoid copying entire standards from existing skills.
4. Update the skill tables and the expected skill list in `scripts/validate.mjs`. Extend validation
   with meaningful examples for any new automated rules or assets, then run `bun run check`.
5. Review instruction conflicts, supported dependency versions, and changes with another maintainer.

## License

[MIT](LICENSE), copyright Pretty Slick. The local package is marked private to prevent accidental npm
publication; this does not determine any Git hosting visibility or publish this repository.
