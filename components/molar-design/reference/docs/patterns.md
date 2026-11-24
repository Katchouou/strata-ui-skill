# Page Patterns & Layout Recipes

How to compose the `.m-` components into full screens. Only classes that exist in `design-system.css` are used here. For exact per-component markup see `components.md`; for every variant/state rendered, see the acceptance pages in `examples/_accept-<component>.html`.

Load order on every page: `fonts.css` → `tokens.css` → `design-system.css`.

---

## The app shell

Most product screens are: top nav (header) + left sidebar + main content card, optionally a right side panel.

```html
<body>
  <!-- header: logo · divider · top tabs · right icon buttons + avatar -->
  <header class="m-topnav"> … (see components.md "Navigation + Header") … </header>

  <div class="m-row" style="gap:16px; align-items:flex-start;">
    <!-- left nav rail -->
    <div class="m-sidebar"> <nav class="m-nav"> … </nav> </div>

    <!-- main content -->
    <main class="m-content"> … page body … </main>

    <!-- optional right side panel -->
    <aside class="m-sidepanel"> … </aside>
  </div>
</body>
```

- `.m-topnav` — floating rounded header bar (#17191A, r16).
- `.m-sidebar` — left nav rail (#17191A); `.m-nav` + `.m-nav__item` inside; collapse/expand widths 162 / 64.
- `.m-content` — main content card.
- `.m-sidepanel` — right panel (workflow / in-tool / tool-config variants).

Layout utilities: `.m-row` (flex row), `.m-col` (flex column), `.m-between` (space-between row), `.m-grow` (flex:1), `.m-ellipsis` (truncate).

---

## Archetype 1 — Form / settings page

`.m-content` → stacked `.m-section` blocks, each a title + `.m-field` rows.

```html
<main class="m-content">
  <div class="m-section">
    <div class="m-section__title">基本信息</div>
    <div class="m-field"><span class="m-field__label">名称</span>
      <div class="m-input"><input class="m-input__value" placeholder="请输入"></div></div>
    <div class="m-field"><span class="m-field__label">类型</span>
      <div class="m-input"><input class="m-input__value" value="单选"><span class="m-input__icon m-input__icon--after">…caret…</span></div></div>
  </div>
</main>
```

Settings rows that are label-on-left / control-on-right use `.m-setrow` (+ `.m-setrow__label`) or `.m-field--h`.

---

## Archetype 2 — Table / list page

Toolbar (search + filters + action) above a `.m-table`, with `.m-pagination` below.

```html
<main class="m-content">
  <div class="m-between">
    <label class="m-search"><span class="m-search__icon">…</span><input class="m-search__input" placeholder="搜索"></label>
    <button class="m-btn m-btn--primary">新建</button>
  </div>
  <table class="m-table"> … </table>
  <div class="m-pagination"> … </div>
</main>
```

When rows are multi-selected, show the floating `.m-actionbar`. Empty state: a centered muted message (#5C5C63).

---

## Archetype 3 — Detail + side panel

Main content on the left, a `.m-sidepanel` on the right for node/team/tool configuration. The panel composes Tab + Form + Checkbox + Toggle + Button — it does not introduce new primitives. See components.md "Side Panel".

---

## Archetype 4 — Workflow / node / tool page

Canvas area (`.m-canvas` / `.m-workspace`) holding `.m-node` cards and `.m-toolctn` drop containers, with the `.m-toolbar` rail and `.m-toolhdr` header. Tools placed in containers render as `.m-avplayer`, `.m-toolq` (questionnaire), etc.

---

## Archetype 5 — Dialog / overlay

```html
<div class="m-overlay"><div class="m-dialog"> … header / body / footer … </div></div>
```

Dividers in the dialog are hidden by default.

---

## Layout principles

1. **Dark only.** Base bg `#0B0D0E`; surfaces step up `#101112` → `#17191A` → `#242628`. Light = text/icons.
2. **Body text 12px / 400.** 14px for emphasis. Density is core to the look.
3. **8px radius, 1px borders, subtle shadows.** Pull every value from `tokens.css` — never hardcode.
4. **`#006AFF` is the single accent** (primary buttons, selected, focus). `#51A2FF` for lighter brand text/icons.
5. **Complete states.** Include realistic rest/hover/selected/disabled/error where it tells the story.
6. **Content resilience.** Long text truncates (`.m-ellipsis`) or wraps; tables scroll; handle empty states.
7. **Responsive.** 1440 desktop first; below 1024 the sidebar collapses (see the responsive block in design-system.css).
