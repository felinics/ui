# @memohai/ui

This package provides React 19 components, layout shells, UI targets and
Tailwind CSS v4 tokens for React 1.5 hosts.

## Migrating from Vue

`@memohai/ui` is **not a drop-in replacement** for `@felinic/ui`. Existing
submodule pins still resolve to the same Vue code. Vue hosts should keep
their current pin or select a commit from [legacy/vue](https://github.com/felinics/ui/tree/legacy/vue),
which retains the Vue components, stylesheet, showcase and build tools.
The Vue-specific examples and commands in `AGENTS.md`, `skills/` and
`showcase/AGENTS.md` refer to that implementation.

To migrate, switch the host to React 19 and React DOM 19, adapt component
imports and usage, and replace `@felinic/ui/style.css` with the token import
and Tailwind source scan below.

## Source and modifications

The public source for comparison is [Memoh #1868](https://github.com/felinics/Memoh/pull/1868),
[`packages/ui` at `91bf1f0d7fd56780091a3d5cb5f4d45cb1ae0477`](https://github.com/felinics/Memoh/tree/91bf1f0d7fd56780091a3d5cb5f4d45cb1ae0477/packages/ui).

**Modified 2026-12-29.** The React 1.5 upgrade separates the source import
from the following changes to two package files:

- `src/shells/PushDrawerShell.tsx` exposes the live resize state through
  `PushDrawerResizingContext` and omits `aria-valuemax` for non-finite limits.
- `src/tokens/tokens.css` removes the drawer border once the drawer has finished
  closing so it takes up no space.

The source repository's [LICENSE](LICENSE) is reproduced verbatim. Its
[README](https://github.com/felinics/Memoh/blob/91bf1f0d7fd56780091a3d5cb5f4d45cb1ae0477/README.md)
includes the following notice:

**LICENSE**: AGPLv3

Made with ❤️ by MemohAI Team,

Copyright (C) 2026 MemohAI (memoh.ai). All rights reserved.

## Consuming the sources

Pin the selected React commit as a Git submodule at `packages/ui` in the host's
pnpm workspace. Depend on `"@memohai/ui": "workspace:*"`. The package exports
TypeScript source directly; there is no build or npm publication step.

From `apps/web/src/styles.css`, import the tokens and include the source in
Tailwind's scan:

```css
@import "tailwindcss";
@import "@memohai/ui/tokens";
@source "../../../packages/ui/src";
```

`PushDrawerShell` defaults to a 640px maximum on the right. Hosts that set
their own limit should use the same maximum when restoring saved widths and
computing layout, then pass the available width via `maxWidth`. An unbounded
maximum (`Number.POSITIVE_INFINITY`) is omitted from the ARIA range.

## Development

Run `pnpm install --frozen-lockfile` and `pnpm typecheck` in a standalone
checkout with pnpm 10 and Node.js 22. In a host workspace, install from the
workspace root using its lockfile. Run `pnpm --filter @memohai/ui typecheck`
and `pnpm --filter @memohai/ui lint` there; the host supplies ESLint and its
architecture rules. Verify interactions in the host before updating its pin.
