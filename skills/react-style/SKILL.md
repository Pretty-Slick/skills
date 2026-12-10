---
name: react-style
description: Apply Pretty Slick's component, hooks, accessibility, and React tooling conventions when writing, reviewing, or refactoring React, JSX, TSX, or React framework code.
---

# React Style

Follow user instructions, project requirements, and framework/runtime compatibility first. Recommended
companions: `clean-code` and `typescript-style`. Install them separately; this skill does
not load them. An agent may select installed companions independently when they match the task.

## Components and hooks

- Use functional components declared as arrows, type aliases for props, and named exports.
  Use default exports when required by the framework's routing or module contract.
- Destructure props when it improves clarity. Keep components focused on one responsibility.
- Use two-space indentation, semicolons, single quotes in JavaScript, and logical blank lines.
  Prefer `const`, type-only imports, early returns, and clear names; avoid `any`.
- Derive values from props/state during render when possible. Do not store values that can be computed.
- Use effects for synchronising with external systems, not for ordinary derived values or event logic.
  Include correct dependencies and clean up subscriptions/timers. Never conditionally call hooks.
- Extract a custom hook when it gives reusable stateful logic a meaningful boundary. Keep business
  logic out of presentation when useful; do not extract components or hooks merely to shorten a file.
- Put cohesive capabilities in a function, module, or Service when concrete reuse, substantial logic,
  or an integration justifies the boundary. One method is valid; do not introduce Services for every
  handler or trivial state update, speculative interfaces, or forwarding layers. Keep hooks for
  React state/lifecycle concerns and preserve the project's architectural conventions.
- Add memoisation only for a demonstrated cost or identity requirement. Follow the project's React
  Compiler conventions where present.
- Use semantic HTML, accessible names, associated labels, and keyboard-operable native controls.
- Follow existing styling conventions. Do not introduce a new UI library without approval.

Preferred — render a derived value and use a native button:

```tsx
type ButtonProps = {
  label: string;
  onClick: () => void;
};

export const Button = ({ label, onClick }: ButtonProps) => (
  <button type="button" onClick={onClick}>
    {label}
  </button>
);

type UserCountProps = {
  users: string[];
};

export const UserCount = ({ users }: UserCountProps) => <p>{users.length} users</p>;
```

Avoid — traditional declaration, interface, and non-keyboard-accessible interaction:

```tsx
interface ButtonProps {
  label: string;
  onClick: () => void;
}

export function Button({ label, onClick }: ButtonProps) {
  return <div onClick={onClick}>{label}</div>;
}
```

## Tooling and verification

Inspect existing framework ESLint presets and installed React/plugin versions. Extend missing React
and React Hooks rules without replacing framework configurations or enabling duplicate presets.
Where not supplied, use compatible `eslint-plugin-react`, `eslint-plugin-react-hooks`, and
`eslint-plugin-jsx-a11y` flat presets. Disable obsolete React-in-scope rules only for the automatic JSX
runtime. Enable arrow component declarations and disable `react/prop-types` for typed props only.
Use `typescript-style` for ESLint/Prettier setup when available; independently ensure equivalent
linting, formatting, and type checking for changed React files. Preserve approved tooling alternatives.

For Tailwind projects (including Next.js and Payload CMS), apply `typescript-style`'s Tailwind sorting
requirement: install a compatible `prettier-plugin-tailwindcss` as a development dependency, preserve
other Prettier options/plugins, and load the sorter last. Configure the actual v4 entry stylesheet or
v3 config path and the class-building helpers used by the project. If that skill is unavailable,
follow the official plugin documentation and verify sorting, custom utilities, and plugin compatibility
on affected files. Do not install it for projects without Tailwind.

Run relevant component/interaction tests and manually review accessible behaviour when affected.
