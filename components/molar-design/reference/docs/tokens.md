# Design Tokens Guide

Every value lives in `assets/css/tokens.css` as a CSS variable. Never hardcode a raw value that a token covers. This file explains **when** to use each.

## Surfaces (dark, layered — lower number = deeper)
| Token | Hex | Use for |
|---|---|---|
| `--color-bg-base` | #0B0D0E | App canvas, page background, sidebar |
| `--color-bg-sunken` | #101112 | Inset areas, outline-input background |
| `--color-surface-1` | #17191A | Cards, panels, header, side panel, bars |
| `--color-surface-2` | #242628 | Filled inputs, raised blocks, segmented-tab bg |
| `--color-surface-3` | #2D3036 | Popovers, menus, toasts, secondary buttons, switch track off |
| `--color-surface-hover` | #323638 | Hovered surfaces, strong borders |

Rule: stack surfaces by elevation. A card (surface-1) on base; a menu (surface-3) above it. Don't put surface-1 on surface-1 without a border.

## Text
| Token | Hex | Use for |
|---|---|---|
| `--color-text-primary` | #F2F2F2 | Main content, values, titles |
| `--color-text-secondary` | #AAAAAA | Field labels, secondary info |
| `--color-text-tertiary` | #8894AE | Placeholders, table headers, muted/meta, icons |
| `--color-text-disabled` | #5C5C63 | Disabled text |
| `--color-text-on-accent` | #FFFFFF | Text on primary buttons |

## Borders
`--color-border` (#242628) default · `--color-border-strong` (#323638) outline rest · `--color-border-hover` (#5C5C63) · `--color-border-subtle` rgba(136,148,174,.2) hairline/hover-fill · `--color-divider`.

## Brand & semantic
| Token | Hex | Use for |
|---|---|---|
| `--color-primary` | #006AFF | Primary button, selected, link, focus |
| `--color-primary-hover` | rgba(0,106,255,.8) | Primary hover |
| `--color-primary-soft` | rgba(81,162,255,.08) | Selected row/nav tint |
| `--color-primary-light` | #51A2FF | Lighter accent, badges on dark |
| `--color-success` | #44DAB9 | Success status |
| `--color-error` | #D44D64 | Errors, destructive, required * |
| `--color-warning` | #E6A23C | Warnings |

One accent per screen. Primary blue should be rare and meaningful.

## Typography
- Family: `--font-family-base` (PingFang SC → Inter → system). Numbers/latin: `--font-family-num` (Inter first).
- Sizes: `--font-size-sm` **12px = body default**; `md` 14px emphasis/subhead; `lg` 16px heading; `xl` 20px; `2xl` 32px title; `xs` 10px captions.
- Weights: 400 default, 500 medium (subheads/active), 600 semibold (titles). Rarely bolder.
- Line-heights: 18px with 12px, 20px with 14px.

## Spacing (4-based, 12 is the workhorse)
`--space-1`2 · `-2`4 · `-3`6 · `-4`8 · `-5`10 · `-6`12 · `-8`16 · `-10`20 · `-12`24 · `-16`32.
Component padding commonly 6×12. Gaps between fields 16–24. Tight item gaps 4–8.

## Radius
`--radius-xs`2 · `sm`4 · **`md`8 = default** (buttons/inputs/cards) · `lg`12 (dialog) · `xl`16 (large bars/panels) · `full`999 (pills/switch/avatar).

## Borders width
`--border-width` 1px default. Hairlines `--border-width-thin` 0.75px.

## Shadows
Subtle only. `--shadow-sm` cards, `--shadow-md` dialogs, `--shadow-popover` menus/toasts, `--shadow-focus` focus glow (#006CFF). `--shadow-inner-top` is the signature inset highlight on some raised surfaces — use sparingly.

## Control heights
`--control-h-lg` 32 (default) · `md` 28 · `sm` 24. Keep inputs/buttons/selects on the same height within a row.

## Layout
`--layout-max` 1440 · `--header-height` 52 · `--sidebar-width` 240 · `--sidepanel-width` 400. Z-index scale: header 100 < sidepanel 200 < dropdown 300 < dialog 400 < toast 500 < tooltip 600.
