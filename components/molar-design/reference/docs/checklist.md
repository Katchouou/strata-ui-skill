# Quality Checklist

Self-verify every generated page against this before finishing. These map directly to the project goals: style consistency, spec compliance, correct component reuse, responsiveness, complete states, content resilience.

## Style consistency
- [ ] Dark theme throughout; page bg is `--color-bg-base` (#0B0D0E), not light.
- [ ] Both `tokens.css` and `design-system.css` are linked (or inlined verbatim).
- [ ] No raw hex/px values used where a token exists. Colors/sizes/spacing all come from variables or `.m-*` classes.
- [ ] Exactly one primary-blue accent focus per screen; blue not overused.
- [ ] Body text 12px/400, PingFang SC/Inter. Titles use the type scale.

## Spec compliance
- [ ] Radius 8px on buttons/inputs/cards; 1px borders; subtle shadows only.
- [ ] Controls share height within a row (32px default).
- [ ] Spacing follows the 4-based scale (12px is the common unit).

## Component reuse
- [ ] Every standard element uses its `.m-*` component, not a hand-rolled copy.
- [ ] Button hierarchy correct: one primary, rest secondary/outline/ghost.
- [ ] Form fields use `.m-field` (label + control + help/error).

## Complete states
- [ ] Interactive elements have hover/focus (via CSS) and the mock shows meaningful states: at least one selected/active item.
- [ ] Forms include an example validation error (`.is-error` + `.m-field__error`) and a disabled control.
- [ ] Tables show a selected row and hover affordance.

## Content resilience
- [ ] Long text truncates or wraps (no overflow breaking layout). Truncating cells capped with max-width + ellipsis.
- [ ] Numbers right-aligned with numeric font (`.m-cell-num` / `.m-num`).
- [ ] Empty state handled where data could be empty.
- [ ] Realistic, believable content (not "lorem ipsum" / "foo"); Chinese-first with sensible English where natural.

## Responsiveness
- [ ] Desktop 1440 looks right; nothing breaks at 1024.
- [ ] Multi-column layouts collapse to one column; the `.m-sidebar` hides below 1024 (see the responsive block in design-system.css); side panel becomes an overlay on narrow widths.
- [ ] Content uses max-width + flexible layout, not fixed content widths that clip.

## Accessibility baseline
- [ ] Interactive controls are real elements (`button`, `input`) or have roles.
- [ ] Icon-only buttons have `aria-label`.
- [ ] Focus visible (focus ring token) not removed without replacement.
- [ ] `<html lang>` set.
