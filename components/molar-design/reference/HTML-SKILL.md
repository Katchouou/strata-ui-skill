---
name: molar-design
description: Generate high-fidelity HTML/CSS pages that match the Molar dark-theme design system. Use whenever a PM or designer asks to mock up, prototype, or build a page, screen, form, table, dialog, or any UI for the Molar product. Produces dark-theme B2B workflow/data-platform screens using the shared token + component CSS, with correct component reuse, responsive layout, complete states, and content resilience.
---

# Molar Design System Skill

Generate high-fidelity pages that look like they came straight out of the Molar Figma library: a **dark-theme**, information-dense **B2B workflow / data-platform** UI.

## When to use

Use this skill whenever someone wants a Molar product screen: a form page, settings page, data table, workflow/node editor, tool config, dialog, side panel, dashboard, list, detail view, or any component composition. If the request is "design/mock up/build/prototype a page or screen," this skill applies.

## Non-negotiable rules

1. **Always dark theme.** Backgrounds are near-black (`#0B0D0E` base). Light colors are text/icons only. Never output a light-background page.
2. **Always link the two stylesheets, never inline a different design.** Every page starts from `assets/css/tokens.css` + `assets/css/design-system.css`. Use the `.m-*` classes and the CSS variables. Do not invent ad-hoc colors, font sizes, radii, or spacing — pull from tokens.
3. **Reuse components, don't reinvent.** If a pattern exists as a `.m-*` component (button, input, select, table, dialog, etc.), use it. Only write bespoke CSS for genuinely new patterns, and when you do, build it from the tokens.
4. **Body text is 12px** (`--font-size-sm`), weight 400, font PingFang SC / Inter. 14px is for emphasis/sub-headings. This density is core to the look.
5. **8px radius** is the default on buttons, inputs, cards. **1px borders.** Shadows are subtle.
6. **Primary color is `#006AFF`** — used for primary buttons, selected states, links, focus. Use it sparingly as the single accent.
7. **Complete states.** Interactive elements must show their states (rest/hover/focus/active/disabled; inputs add error/typing). Use the provided `:hover`, `:focus`, `.is-*` classes. When mocking a screen, include realistic states (a selected row, a disabled button, a validation error) where it tells the story.
8. **Content resilience.** Design for overflow: long text truncates or wraps gracefully, numbers right-align with the numeric font, empty states are handled, tables scroll. Never assume short perfect content.
9. **Responsive.** Target 1440px desktop first (the native frame width), but layouts must not break below 1024px — the shell collapses, grids drop to one column. Use the layout utilities and `max-width`/grid, not fixed pixel widths for content.

## Workflow for generating a page

1. **Identify the page archetype** — read `references/patterns.md` and pick the closest: form page, table/list page, settings page, workflow/node page, tool-config page, or dialog/panel overlay.
2. **Assemble the shell** — most pages use the app shell: header (+ breadcrumb) → sidebar nav → main content, optionally a right side panel. See `references/patterns.md`.
3. **Fill with components** — use `references/components.md` for the exact markup of each `.m-*` component and its variants/states.
4. **Apply tokens for anything custom** — see `references/tokens.md` for the full token list and when to use each.
5. **Add realistic content and states** — believable data, a few rows, a selected/active item, an error example if it's a form.
6. **Self-check** against `references/checklist.md` before finishing.

## Output format

- Produce a **single self-contained `.html` file** per page unless asked otherwise, linking the two CSS files via relative path:
  ```html
  <link rel="stylesheet" href="assets/css/fonts.css">
  <link rel="stylesheet" href="assets/css/tokens.css">
  <link rel="stylesheet" href="assets/css/design-system.css">
  ```
  If the page must be truly standalone (no file siblings), inline both stylesheets inside a single `<style>` tag instead — but keep every value identical to the token files.
- Set `<html lang="zh-CN">` (product is Chinese-first; support English content too).
- Use semantic HTML, `.m-*` classes, and real-looking content.
- Icons: use inline SVG (16px) or a placeholder `<span class="m-ic"></span>`. Keep them monochrome, `currentColor`.

## Reference files (read as needed)

- `references/tokens.md` — every design token and when to use it.
- `references/components.md` — markup + variants + states for all components.
- `references/patterns.md` — page archetypes and layout recipes.
- `references/checklist.md` — the quality bar to self-verify against.

## Examples

Each component has a standalone acceptance page under `examples/_accept-<component>.html` showing every variant and state — use these as the authoritative visual + markup reference. See `manifest.json` for the machine-readable component catalog and `references/components.md` for per-component markup templates.
