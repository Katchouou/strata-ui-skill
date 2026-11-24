# Component Reference

Authoritative markup catalog for the Molar design system. Every component uses the `.m-` class prefix and the CSS variables from `tokens.css`. **Copy the markup verbatim, swap in real content, keep the classes.** Never invent class names or hardcode colors.

Load order: `fonts.css` → `tokens.css` → `design-system.css`. Icons live in `assets/icons/<name>.svg` (inline them; they use `currentColor`).

See `manifest.json` for the machine-readable version (25 components).

---

## Button
Figma `2002:2669` · classes: `.m-btn`

**Variants / states:**
- *style*: primary, secondary, outline, subtle(Subtle Grey), ghost(Transparency), iconfill, brandtext
- *size*: (default/Large), md(28), sm(24), mm(16)
- *modifier*: icon (icon-only)
- *state*: (rest), is-hover, is-pressed, is-disabled / :disabled

```html
<button class="m-btn m-btn--primary"><span class="m-btn__icon">…svg…</span><span>Label</span></button>
```

> Most styles carry inner-shadow highlight inset 0 -2px 13.4px rgba(14,56,88,.17) (outline excepted). min-width 80. brandtext = transparent + #51A2FF icon/text (hover #006CFF).

---

## Input
Figma `2061:4891` · classes: `.m-input`, `.m-field`

**Variants / states:**
- *type*: (Outline, default #101112 + border #242628), fill (#242628, no border)
- *size*: (Large h32), sm(h24)
- *state*: (rest), is-hover, is-focus/is-active (typing), is-error, is-disabled
- *parts*: m-input__value, m-input__icon (lead), m-input__icon--after (trailing), m-field__label, m-field__caption, m-field__error

```html
<div class="m-field"><span class="m-field__label">Label</span><div class="m-input"><input class="m-input__value" placeholder="请输入"><span class="m-input__icon m-input__icon--after">…caret…</span></div></div>
```

> Fill placeholder #AAAAAA; outline placeholder #5C5C63. Error reddens value + placeholder. m-field--h = horizontal label.

---

## Checkbox / Radio
classes: `.m-checkbox`, `.m-radio`

**Variants / states:**
- *style*: Standard, Circular, Indeterminate
- *status*: Checked, Unchecked
- *state*: rest, hover, disabled

```html
<label class="m-checkbox"><input type="checkbox"><span class="m-checkbox__box"></span>content</label>
```

> Check/minus rendered via CSS mask of cb-check.svg / cb-minus.svg. Unchecked box stroke #5C5C63.

---

## Switcher (segmented control)
classes: `.m-switcher`

**Variants / states:**
- *variant*: (static), --slide (sliding indicator)
- *item_state*: (rest #8894AE), is-hover (#2D3036), is-active (#242628)

```html
<div class="m-switcher m-switcher--slide"><span class="m-switcher__ind"></span><button class="m-switcher__item is-active">A</button><button class="m-switcher__item">B</button></div>
```

> Container #101112 r8 pad4 gap4. Slide variant needs the initSwitcher JS (see examples/_accept-switcher-toggle.html) to move .m-switcher__ind.

---

## Toggle
classes: `.m-toggle`

**Variants / states:**
- *status*: off (#5C5C63), on :checked (#006AFF)
- *size*: sm 28×16

```html
<label class="m-toggle"><input type="checkbox"><span class="m-toggle__track"><span class="m-toggle__thumb"></span></span></label>
```

> Thumb 12×12 #F2F2F2, translateX(12) when on.

---

## Table + Table Label
classes: `.m-table`, `.m-th`, `.m-pill`

**Variants / states:**
- *header*: sortable (sort/filter icons, right-aligned, NO hover)
- *row*: is-hover, is-selected (#51A2FF@8%)

```html
<table class="m-table"><thead><tr><th class="m-th--sortable"><div class="m-th__inner"><span class="m-th__label">列</span>…sort…</div></th></tr></thead><tbody><tr><td>…</td></tr></tbody></table>
```

> Header has column dividers only (no outer edges). Applied sort/filter icon = #51A2FF.

---

## Dropdown / Menu
Figma `2102:7633` · classes: `.m-menu`, `.m-select`

**Variants / states:**
- *item_types*: default, check, status-dot, header (collapsible), divider, etc.

```html
<div class="m-menu"><div class="m-menu__item">…</div></div>
```

> Menu container radius8 pad4 item-gap2 shadow y4 blur8.3 rgba(85,90,102,.08). Collapsible headers rotate caret + hide grouped items.

---

## Dialog
Figma `2125:2019` · classes: `.m-dialog`, `.m-overlay`

**Variants / states:**
- *size*: Small 560, Large 480
- *dividers*: default hidden, shown on demand

```html
<div class="m-overlay"><div class="m-dialog">…header / body / footer…</div></div>
```

> Dividers default-hidden.

---

## Node Card
Figma `2076:2336` · classes: `.m-node`

**Variants / states:**
- *state*: (rest), hover (delete shows), select/active (#51A2FF)
- *type*: card, start (text-only)

```html
<div class="m-node">…</div>
```

> Hover-only delete (ncard-trash). Connector ports = semicircle line ends. Select cleared by clicking blank.

---

## Search / Filter / Filter Group
classes: `.m-search`, `.m-filter`

**Variants / states:**
- *search*: (Outline, rest bg+border #0B0D0E), --fill (#242628)
- *filter*: fixed width 84/150, is-selected (#51A2FF, count shown)

```html
<label class="m-search"><span class="m-search__icon">…</span><input class="m-search__input" placeholder="搜索"></label>
```

> Filter count hidden unless selected.

---

## Navigation (sidebar) + Header
Figma `2102:8379 / 2103:10080` · classes: `.m-sidebar`, `.m-nav`, `.m-topnav`, `.m-toptab`, `.m-iconbtn`

**Variants / states:**
- *nav_item*: (rest #8894AE), is-active (crisp blue bar 0 0 4px glow)
- *collapse*: expand 162, collapse 64
- *header_tab*: is-active (blur glow bar)

```html
<header class="m-topnav">…logo · divider · m-toptabs · right icon buttons…</header>
```

> Nav active bar crisp (box-shadow 0 0 4px #006CFF, no blur). Header tab bar keeps blur(1.5px). Header icon buttons .m-iconbtn--default hover = grey fill + icon #F2F2F2.

---

## Toast
Figma `2119:21869` · classes: `.m-toast`

**Variants / states:**
- *variant*: success(#51A2FF), info(#AAAAAA), error(#D44D64), loading(#AAAAAA, static), warning(#FFA314)

**Icons:** `toast-success`, `toast-info`, `toast-error`, `toast-loading`, `toast-warning`, `toast-close`

```html
<div class="m-toast m-toast--success"><div class="m-toast__main"><span class="m-toast__icon">…</span><span class="m-toast__text">文字</span></div><button class="m-toast__close">…</button></div>
```

> h36 bg #2D3036 r8 pad 8×24 gap12 drop-shadow 0 8 8.3 rgba(16,17,18,.22). Text 14/#F2F2F2.

---

## Action bar
Figma `2125:1016` · classes: `.m-actionbar`

**Variants / states:**
- *parts*: m-actionbar__count (pill, blue text, NO bg), action buttons = Button outline sm, m-actionbar__close

```html
<div class="m-actionbar"><span class="m-actionbar__count">15 条已选</span><button class="m-btn m-btn--outline m-btn--sm">分配团队</button><button class="m-actionbar__close">…</button></div>
```

> Container pad6×12 gap4 bg#242628 r8 drop-shadow 0 4 8.3 rgba(49,53,62,.2).

---

## Pagination
Figma `2200:40685` · classes: `.m-pagination`

**Variants / states:**
- *parts*: m-pagination__nav (prev/next, next mirrored, disabled), m-pagination__page (.is-active #51A2FF@20%), m-pagination__jump (80×24 no border, caret)

**Icons:** `pg-arrow-left`, `pg-input-caret`

```html
<div class="m-pagination"><button class="m-pagination__nav m-pagination__nav--prev">…</button><button class="m-pagination__page is-active">1</button>…<div class="m-pagination__jump"><input class="m-pagination__jump-input" placeholder="请输入"><span class="m-pagination__jump-caret">…</span></div></div>
```

> h32 pad4 gap8 bg#0B0D0E r8. Page buttons FIXED 24×24.

---

## Date picker
Figma `2177:34705` · classes: `.m-datepicker`, `.m-dp`

**Variants / states:**
- *view*: day (312w, 4 arrows), month (280w, 2 arrows)
- *day_cell*: rest, hover (#8894AE@10), selected/start/end (#006AFF), today (#006AFF border), range band (#51A2FF@8), muted
- *month_cell*: rest #FFF, hover #323638, is-active #006AFF
- *footer*: --today (今天 #DEE2E8), --action (清除 #2D3036 / 确定 #006AFF)

**Icons:** `dp-dbl-left`, `dp-left`, `dp-right`, `dp-dbl-right`

```html
<div class="m-datepicker"><div class="m-dp__header">…</div><div class="m-dp__body"><div class="m-dp__weekdays">…</div><div class="m-dp__grid"><div class="m-dp__row"><button class="m-dp__cell m-dp__cell--range m-dp__cell--start"><span class="m-dp__cell-inner">13</span></button>…</div></div></div><div class="m-dp__footer m-dp__footer--action">…</div></div>
```

> Card bg #242628 throughout, 3 sections (header/body/footer).

---

## Tooltip
Figma `2483:33699` · classes: `.m-tooltip`

**Variants / states:**
- *arrow_side*: --bottom/--top (12×8), --left/--right (8×12)
- *arrow_align*: --start/--center/--end, --above/--vcenter/--below

```html
<div class="m-tooltip"><div class="m-tooltip__title">Title</div><div class="m-tooltip__body">…</div><span class="m-tooltip__arrow m-tooltip__arrow--bottom m-tooltip__arrow--end"></span></div>
```

> DARK tooltip: fixed 240w, bg #2D3036, 1px stroke #646B78@20%, text #F2F2F2, double shadow. Arrow = stroked CSS triangle.

---

## Tab
Figma `2102:8488` · classes: `.m-tab`, `.m-tabs`, `.m-switcher`

**Variants / states:**
- *type*: Fill (= Switcher, reuse .m-switcher), Outline (underline, .m-tabs + .m-tab)
- *outline_state*: rest #8894AE, hover/active #FFFFFF, disabled #F2F2F2@60%
- *slide*: --slide + .m-tabs__ind (smooth sliding underline)

```html
<div class="m-tabs"><button class="m-tab is-active">Content</button><button class="m-tab">Content</button></div>
```

> Active indicator = button border-bottom 2px gradient (border-image rgba(44,135,255,.8)→#006CFF). Fill type uses .m-switcher verbatim.

---

## Tool: type icons
Figma `2178:26403` · classes: `.m-tooltype`

**Variants / states:**
- *type*: Markdown, Image, Audio, PDF, Video, Text

**Icons:** `tool-markdown`, `tool-image`, `tool-audio`, `tool-pdf`, `tool-video`, `tool-text`

```html
<div class="m-tooltype"><span class="m-tooltype__ic">…svg…</span></div>
```

> 28×28 pad8 r4 linear-gradient #17191A→#2D3639 322deg, inner 12×12 icon #AAAAAA.

---

## Tool: operating-panel item
Figma `2178:26403` · classes: `.m-toolitem`

**Variants / states:**
- *state*: (rest transparent #8894AE r16), is-hover (#242628 #F2F2F2 r12), is-select (#242628 + #51A2FF stroke #51A2FF r12)

```html
<div class="m-toolitem"><span class="m-toolitem__ic">…</span>文本</div>
```

> 126×36 pad8×12 gap8 icon16+label14.

---

## Tool: default toolbar
Figma `2178:26403` · classes: `.m-toolbar`

```html
<div class="m-toolbar"><div class="m-toolitem is-select-text">容器</div><div class="m-toolbar__divider"></div>…</div>
```

> 150×796 vertical rail, bg#17191A 1px#242628 pad 12/0/8/12 gap4, left corners rounded 16. Items = .m-toolitem.

---

## Tool Container
Figma `2178:26403` · classes: `.m-toolctn`, `.m-toolctn-box`

**Variants / states:**
- *component_state*: (rest #0B0D0E+1px#242628), --select (2px#51A2FF), --swap, --ghost (#17191A), --active (#51A2FF@50%)
- *container*: box (nestable, header + body), is-select
- *linkage*: m-toolctn__link (联动 tag, #006AFF@20%)

**Icons:** `tool-reorder`, `tool-x`

```html
<div class="m-toolctn m-toolctn--select"><div class="m-toolctn__tool">…</div><div class="m-toolctn__link">联动…</div></div>
```

> Component 475×180 centered. Rest = empty placeholder; other states show placed tool + 联动 tag.

---

## Tool: Questionnaire
Figma `2195:27562` · classes: `.m-toolq`

**Variants / states:**
- *mode*: Edit (单选 pill), Preview (no pill)
- *style*: plain parent (Q1/Q2/Q3), with child (Q1 / Q1.1 child block / Q2)

**Icons:** `tool-questionnaire`, `cb-empty`

```html
<div class="m-toolq"><div class="m-toolq__header">…questionnaire_1</div><div class="m-toolq__body"><div class="m-toolq__card">…</div></div></div>
```

> Child block has 子级问题 + two 237×160 cells (Markdown源码/示例). Preview indents child 24px, Edit does not.

---

## Tool: Audio/Video player
Figma `2878:52760` · classes: `.m-avplayer`

**Variants / states:**
- *type*: audio (volume + reset), video (volume + repeat + operation)

**Icons:** `tool-volume2`, `tool-videocam`, `tool-pause`, `tool-reset`, `tool-repeat`, `tool-av-op`, `tool-arrow-down`

```html
<div class="m-avplayer"><div class="m-avplayer__name">…</div><div class="m-avplayer__content"><div class="m-avplayer__settings">…controls + time + progress…</div></div></div>
```

> 554w r4. Progress track #17191A / fill #8894AE / white cursor 2×10.

---

## Tool: header toolbar
Figma `2178:26403` · classes: `.m-toolhdr`

**Icons:** `tool-nav-back`, `tool-upload`, `tool-download-h`, `tool-reset`, `tool-trash`, `tool-widget`

```html
<div class="m-toolhdr"><div class="m-toolhdr__group">返回 · divider · 问卷设置 · tabs</div><div class="m-toolhdr__group">icon btns · divider · preview toggle · 应用布局</div></div>
```

> 1400×52 #17191A r16 pad12×20 space-between.

---

## Side Panel
Figma `2893:57274 / 2893:57832 / 2878:52971 / 2882:54631` · classes: `.m-sidepanel`, `.m-sidepanel--tool`, `.m-sidepanel--cfg`, `.m-sp`, `.m-sptool`, `.m-spcfg`, `.m-splabel`, `.m-spnode`

**Variants / states:**
- *kind*: workflow (250×780, outline Tab 节点配置/团队配置), in-tool (276×860, switcher + icon btns + frame-label list + node group), tool-config (280×796, Form×2 + toggle + Expand group + 新增问题)

**Icons:** `sp-user`, `sp-plus`, `sp-minus`, `sp-search`, `sp-regular`, `sp-list`, `sp-tuning`, `sp-funnel`, `sp-dots`, `sp-circle`, `sp-clipboard`, `sp-lock`, `sp-eye`, `sp-trash`

```html
<div class="m-sidepanel">…reuses Tab/Form/Input/Search/Checkbox/Toggle/Button…</div>
```

> Composes existing components. Workflow tab active bar uses header blue-bar effect. in-tool hover-row buttons 20×20 (lock/eye #AAAAAA, trash hover→#D44D64).

---
