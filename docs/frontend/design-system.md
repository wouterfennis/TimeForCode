# Design System

Status: Draft

A small, token-driven design system. A designer may change any value; keep the token names stable, because components refer to names, never raw values.

---

## Principles

The visual direction is a toned-down game store: inspired by the browsing experience of stores such as Steam and the responsive feel of console interfaces, without copying their look and without their flashiness.

- **A store you want to browse.** Projects are presented like titles in a game store: imagery first, shelves by theme, and the key facts at a glance (language, stars, open issues; help needed and hours pledged once the API provides them).
- **Motion that responds, not motion that performs.** Tiles react to hover and keyboard focus alike, and transitions show where content comes from and goes. Motion comes in two layers. *Primary* motion answers input directly (a tile lifting, a page changing) and lasts 300 ms or less; between two pages the screen stays empty for a moment (`--pause-between-pages`, 150 ms) after the old page has faded out and before the new one fades in, and the scrollbar thumb (in the theme's colours) is hidden while they switch, so it never jumps while the old page is still in sight. *Secondary* motion follows it and may take its time with a long, slowing ease-out (a light sweep over tile art, the spotlight background settling), because it never blocks input. Motion is small (a tile grows by at most about 5%), never loops or plays on its own, and is turned off when the user prefers reduced motion. The exceptions are the loading indicators, which repeat only while what the visitor asked for loads: the spinner, and the shimmer over cards.
- **Trustworthy where it counts.** Hours and progress are accurate and easy to read. No store tricks: no countdowns, fake urgency or scarcity messages.
- **Content first.** The project, its image and its need are the hero; decoration only supports them.
- **Dark first, driven by tokens.** The dark theme is the default; a light theme can follow from the same token names.

## Chosen visual defaults

Picked on the [moodboard](mockups/v2/moodboard.html) and applied in the [v2 mockups](mockups/v2/index.html) (#218). The SPA has its own copy of the values, see [Design tokens](#design-tokens).

| Area | Default | Why |
| --- | --- | --- |
| Primary colour | Blue `#66c0f4` on a near-black page (`#0e1117`) | Highest contrast of the candidates that stays clearly distinct from the green progress and amber warning colours, also with red-green colour blindness |
| Background | Angled paper planes in tones of the primary colour, with parallax on scroll | Material-style depth that reacts to the visitor without moving on its own; still in browsers without scroll-driven animations |
| Card texture | Project colour: a faint gradient in the colour of the project's primary language (GitHub's language colours), with film grain | Makes each project recognisable using data the API already returns |
| Tags | Tinted in the project colour, each tag a hue step further along | Readable (at least 8:1) and visibly part of their project |
| Tile hover and focus | Primary: lifts 0.5rem, grows 4%, brightens (200 ms). Secondary: one light sweep over the image | Clear feedback, the same for mouse and keyboard; text stays in place |
| Spotlight (home hero) | The focused project's image slides in from the side you move towards and settles slowly; overlay and side-panel layouts both available | The console feel, kept calm |
| Project rows | One line of cards that scrolls sideways and snaps to a card, with previous and next buttons beside the heading; in turn with sections of text | Many projects in little height, like the shelves of a store; never moves by itself |
| Other interactive elements | Buttons brighten (they do not move), menu links grow an underline, text links tighten their underline (all 200 ms) | Consistent primary motion |
| Card content | Only fields the API returns: name, description, language, stars, open issues, GitHub link; image from GitHub's Open Graph image, then the owner avatar, then a placeholder | No invented data in Phase 1 |
| Loading | Skeletons with the same layout as the loaded page | Nothing jumps when content arrives |

Not used: animated backgrounds, anything that follows the mouse pointer (tilt, pointer light, parallax by pointer), and other card textures (frosted glass, holographic, carbon); they were tried on the moodboard and not chosen.

## Design tokens

Tokens are CSS custom properties defined once on `:root`, in `src/Frontend/TimeForCode.Frontend/src/styles/tokens.css`. Components must never use raw colour values. The values are the dark theme, the default; a light theme can follow by redefining the same names.

| Token | Value | Use |
| --- | --- | --- |
| `--color-bg` | `#0e1117` | Page background |
| `--color-surface` | `#1a212d` | Cards, panels |
| `--color-surface-raised` | `#242c3b` | Buttons, inputs, hovered cards |
| `--color-border` | `#303a4d` | Dividers and card outlines (decorative, below 3:1) |
| `--color-border-strong` | `#7c889c` | Edges that show where a control is (at least 3:1) |
| `--color-text` | `#e8ecf2` | Body text |
| `--color-text-muted` | `#a3adbd` | Secondary text |
| `--color-primary` | `#66c0f4` | Buttons, links, focus |
| `--color-primary-contrast` | `#0e1117` | Text on primary |
| `--color-success` | `#8bd46e` | Positive status, progress |
| `--color-warning` | `#f0b429` | Caution |
| `--color-danger` | `#ff6b6b` | Errors, destructive actions |

Every text colour has at least 4.5:1 contrast on all three backgrounds, and `--color-border-strong` at least 3:1. `tokens.test.ts` checks this; adjust a value rather than skipping the check.

| Scale | Values |
| --- | --- |
| Spacing | 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4 rem (`--space-1` to `--space-8`) |
| Radius | 0.125 rem, a hint of rounding (`--radius-control`, `--radius-card`, `--radius-pill`) |
| Type | System font stack, so no font file to wait for (`--font-sans`); sizes 0.875, 1, 1.25, 1.5, 2, 2.75 rem (`--text-sm` to `--text-3xl`); line height 1.5 body, 1.25 headings (`--leading-body`, `--leading-heading`) |
| Motion | Primary 200 ms (`--motion-primary`, `--ease-primary`), secondary 1600 ms (`--motion-secondary`, `--ease-secondary`) |
| Breakpoints | 40, 60, 80 em; design mobile first. No tokens: a media query cannot read a custom property |
| Elevation | None by default; one subtle shadow for dialogs and menus |

**Units**: sizes and spacing are in rem and breakpoints in em, so both follow the visitor's font size. Use px only for hairlines (1px borders).

## Component inventory

Build these once, in a shared folder, and compose pages from them.

| Component | Notes |
| --- | --- |
| Button | Primary, secondary, danger, link; loading and disabled states |
| Link | Distinguish external links (opens GitHub) with an icon and `rel="noopener noreferrer"` |
| TextField, TextArea, Select, Checkbox | Label always visible; error text tied to the field with `aria-describedby` |
| Form | Inline validation, summary of errors at the top on submit |
| Card | Used by project tiles |
| Table | Responsive; becomes stacked rows on small screens |
| Pagination | Reflects page in the URL |
| Dialog | Focus trap, Escape to close, returns focus; used for confirmations |
| Toast / Alert | Success and error feedback with `role="status"` / `role="alert"` |
| Skeleton | Loading placeholders with the same layout as the loaded content, so nothing jumps when it arrives (layout shift close to 0; in the app, measure Cumulative Layout Shift in the E2E tests) |
| Spinner | A turning ring in the middle of the screen while a page's code or data takes longer than 0.5 s (`appSettings.spinnerDelayMs`), while the old page fades out; once the new page has arrived, the spinner fades out (`--motion-spinner-fade`), the screen stays empty for a moment (`--pause-between-pages`), and then the page fades in; also before the app's code has arrived, from `index.html` (`--delay-spinner`); its text is for screen readers only (`src/components/Spinner.tsx`, styles in `src/styles/firstPaint.css`) |
| Shimmer | One band of light (`--color-sheen`) across a whole group of cards as one surface, lighting only the cards and not the gaps between them (each card shows its slice of one band fixed to the window; on iOS Safari, which ignores a fixed background, each card sweeps on its own), sweeping every `--motion-secondary`: over the placeholders on a first load, and over the current cards, dimmed to 85%, while the next ones load. When the content is there it stops where it is and fades out (`--motion-shimmer-fade`), so it is never cut off (`src/components/Shimmer.tsx`) |
| EmptyState, ErrorState | Icon, message, optional action |
| Avatar | With text fallback |
| Badge | Language, status |
| AppShell | Header, navigation, footer, skip link |

## Accessibility rules (WCAG 2.2 AA)

1. Every interactive element is reachable and operable by keyboard, with a visible focus ring using `--color-primary`.
2. A "Skip to content" link is the first focusable element.
3. One `h1` per page; headings do not skip levels.
4. Use native elements (`button`, `a`, `table`, `form`) before ARIA.
5. Never rely on colour alone to convey state.
6. Respect `prefers-reduced-motion`.
7. Touch targets are at least 24x24 px (prefer 44x44).
8. Run automated axe checks in component and E2E tests, and do a manual keyboard pass on every new page.

## Iconography and imagery

One icon set (an open-source set such as Lucide), SVG only, decorative icons hidden from assistive technology. The logo, lockup, colours and usage rules are in the [brand kit](../branding/README.md); the header shows the dark lockup, copied to `src/assets/`. An image that cannot be loaded makes room for soft hills and a sun in the language colour (`Image`), or for large text on the error pages. **Open question for the designer**: final accent colour for the interface.

## Content style

Plain English, short sentences, active voice (see [docs conventions](../README.md#language-and-style)). Buttons describe the action ("Publish project", not "Submit"). Error messages say what happened and what to do next.
