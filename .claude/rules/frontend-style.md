---
paths:
  - "src/Frontend/TimeForCode.Frontend/**/*.ts"
  - "src/Frontend/TimeForCode.Frontend/**/*.tsx"
---

# Front-end code style

## Comments above declarations

Comment a declaration only when its name and types do not say enough: why it is there, what happens on a failure or without data, a limit. Never repeat the name. Such a comment is a `/** ... */` doc comment; a plain `//` comment directly above a declaration does not show in editor tooltips and **fails `npm run lint`** (rule `timeforcode/doc-comment-above-declaration`, `lint/declaration-comments-plugin.js`).

`//` stays allowed inside function bodies, above object properties, as `// TODO...` markers (`// TODO(review): ...`), as tool directives (`@ts-expect-error`, `oxlint-disable-next-line`, `prettier-ignore`, `#region`), and above a declaration when a blank line separates them. Generated `src/api/*.d.ts` files are excluded.

Details: `docs/frontend/architecture.md` ("Comments above declarations"). The C# rule is in `.claude/rules/code-style.md`.

## Pages and bundle size

A new lazy page (`*.lazy.ts` route file) adds an entry with its file pattern to `.size-limit.json`, so `npm run size` and the performance history report its size. The first load without React has a budget of 100 kB gzipped; check `npm run size` after adding a dependency or a component that the home page imports.

## Conditional JSX

Write `{condition && <X />}`, not `{condition ? <X /> : null}`; keep the ternary only when both branches render something. The condition must be a boolean: wrap a string or number in `Boolean(...)` or compare it, so `0` never renders.

## Images

Show every image from outside the app (project images, avatars) with `Image` (`src/components/Image.tsx`), not a bare `<img>`: it fades in once loaded, and shows at once when the browser already has it. The logo and icons stay as they are.
