---
paths:
  - "src/Frontend/TimeForCode.Frontend/**/*.css"
  - "src/Frontend/TimeForCode.Frontend/**/*.tsx"
---

# Front-end CSS: reuse before you write

Before adding CSS, look for what already exists; when reviewing, flag CSS that repeats what exists. Background and examples: `docs/frontend/architecture.md` ("Styling and reuse").

1. **Values come from tokens** (`src/styles/tokens.css`): colours, spacing, font sizes, radii, motion. Stylelint (`npm run lint`) rejects hex and named colours and `px` outside borders and outlines. A raw value is allowed only for a hairline (`1px`) or a one-off that the design system does not cover; add a token when a value appears a second time.
2. **A repeated look is a component.** When two places need the same block of declarations (a page-width column, a button, a card), build or reuse a small component in `src/components/` with its own `.module.css`, and use it from both places. Search first: `rg -n "<a property of the block>" src --glob "*.css"`.
3. **A repeated style without its own markup** may use CSS Modules `composes` from the component's module, or, if it applies app-wide, a global helper class in `src/styles/base.css` (keep that list very short, like `.visually-hidden`). Do not override a property of a class composed from another file: which one wins depends on the order of the CSS in the build. Put both classes in one file, the override last.
4. **Variants, not copies**: a second look of the same component is a modifier class or prop on it (`styles.primary`), not a new near-identical class elsewhere.
5. **Element defaults live in `base.css`** (headings, links, focus ring, reduced motion); a module does not restate them.
