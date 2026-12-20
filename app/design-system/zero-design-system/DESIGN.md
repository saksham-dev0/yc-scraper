# Zero-style dark design system — handoff for Claude Code

This folder holds a complete design system: tokens, rules and a component reference. It was designed in a Claude Design canvas based on the Zero email client's interface.

## Files

| File | What it is |
|---|---|
| `DESIGN.md` | This spec: principles, tokens, every component's anatomy and states. **Start here.** |
| `tokens.css` | All tokens as CSS custom properties. Source of truth for values. |
| `tokens.json` | The same tokens as JSON (for scripts, Style Dictionary, etc.). |
| `tailwind.preset.js` | The tokens as a Tailwind preset. |
| `reference.html` | The full design page as standalone HTML. Open it in a browser to see every component; copy exact markup and inline styles from it. |

## Instructions for Claude Code

1. Ask which stack the project uses (React + Tailwind, plain CSS, etc.) if it isn't obvious from the repo.
2. Install the tokens first: `tokens.css` globally, or `tailwind.preset.js` in the Tailwind config. Load Geist and Geist Mono.
3. Build the components listed below as reusable components, matching `reference.html` exactly in size, color, radius and spacing. Never hard-code a hex value that exists as a token.
4. Make interactive pieces work properly: dialogs trap focus and close on Esc, menus open on click and support arrow keys, switches and tabs toggle and use the right ARIA roles, and every form field has a `<label>`.
5. Build a `/design-system` page or a Storybook story per component that reproduces `reference.html`, so it can be compared side by side.

## Principles

- **Monochrome first.** Near-black surfaces step up in lightness by small amounts; 1px borders do the separating, not shadows.
- **Accents are rare.** Blue = the main action or the selected item. Violet = anything the AI produced, plus the focus ring. Amber, green and red = status only. Never use accents as large fills (except the one call-to-action gradient band).
- **Two-tone headlines.** Large headings set the first line in `text-primary` and the second line in `text-tertiary`.
- **Keyboard-forward.** Show shortcuts as small mono `kbd` chips (`⌘K`, `esc`, `⌘↵`).
- **Contrast.** All text meets WCAG 4.5:1 on its background. Don't use any grey darker than `#8A8A8A` for text on `#0A0A0A`–`#1C1C1C`.

## Tokens (summary — exact values in tokens.css)

**Surfaces:** base `#0A0A0A` (page) → surface `#141414` (cards, panels) → raised `#1C1C1C` (controls, menus) → hover `#262626`.
**Borders:** `#262626` default, `#333333` strong (controls, popovers), `#1F1F1F` subtle (table rows).
**Text:** primary `#FAFAFA`, secondary `#A1A1A1`, tertiary `#8A8A8A`.
**Accents:** blue `#1A66E0`, violet `#8B5CF6`. **Status:** warning `#F5A524`, success `#22C55E`, danger `#EF4444` (fill `#DC2626`).
**Badges/alerts:** the status color at 10–18% opacity as background, a lighter text tone (`#7AA7F5`, `#B49CFA`, `#4ADE80`, `#F87171`, `#F5A524`), alerts add a border at ~35–40%.

**Type (Geist):** display 64/1.05 500 −3% · h2 40/1.1 500 −2.5% · h3 22/1.3 500 · title 15 600 · body 15/1.5 · ui 13 (500 for emphasis) · caption 12 · mono 12 Geist Mono. Section eyebrow labels: 13px tertiary. Card labels: 12px tertiary uppercase, +0.02em.

**Spacing:** 4px base (4, 8, 12, 16, 20, 24, 40, 96). 20px gap between cards in a grid; 96px between page sections; 24px card padding.

**Radius:** 4 badges/kbd · 6 small buttons and menu items · 8 buttons and inputs · 10 list rows and alerts · 12 panels, nav bar, menus · 14 dialogs · 16 feature cards · 999 pills, avatars, switches.

**Elevation:** e0 = surface + border · e1 = raised + strong border · e2 = raised + strong border + `0 12px 32px rgba(0,0,0,.6)` (menus, palette, toast) · dialog = `0 24px 48px rgba(0,0,0,.7)` over a `rgba(0,0,0,.6)` scrim.

**Focus:** 1px `#8B5CF6` border + `0 0 0 4px rgba(139,92,246,.15)` ring.

## Components

Each one is shown in `reference.html`. Sizes are in px.

### Actions
- **Button** — heights 36 (lg), 32 (md), 30/28 (sm). Radius 8 (6 for sm). Font 13 (12 for sm).
  - *Primary (inverse):* bg `#FAFAFA`, text `#0A0A0A`, weight 500. The main call to action.
  - *Accent:* bg `#1A66E0`, white text, optional leading icon (e.g. "+ New email").
  - *Secondary:* bg `#1C1C1C`, 1px `#333333` border, text primary.
  - *Ghost:* transparent, text secondary.
  - *Destructive:* bg `#DC2626`, white text. The only red fill in the system.
  - *Icon button:* square 30–32, `aria-label` required; destructive variant uses the danger tint with `#F87171` icon.
  - A button can end in a kbd hint (`Send now ⌘↵`, `Cancel esc`).
- **Kbd** — Geist Mono 11, bg `#262626`, text secondary, radius 4, padding 2×6.

### Inputs
- **Text input** — height 36, bg `#1C1C1C`, 1px `#333333` (or `#262626`), radius 8, 13px, padding 0 10. Label above: 12px secondary, 6px gap. States: focus (violet ring), error (1px `#EF4444` border + 12px `#F87171` message below, `aria-invalid`, `aria-describedby`).
- **Search input** — leading search icon, trailing `⌘K` kbd.
- **Select** — same box as the input, custom chevron at right 10, `appearance: none`.
- **Textarea** — same styling, padding 8×10, vertical resize.
- **Recipient chips** — pill, bg raised, border `#262626`, 18px colored initial avatar + name.
- **Checkbox / radio** — 16px. Off: 1px `#555555` border. On: `#1A66E0` fill with white check (radio: 5px blue ring around a white dot). Indeterminate: white bar. Disabled: 45% opacity.
- **Switch** — 40×24 track, 20px thumb, 2px inset. Off: track `#333333`, thumb `#A1A1A1`. On: track `#1A66E0`, white thumb. `role="switch"` + `aria-checked`.
- **Slider** — 4px track `#333333`, fill and 16px thumb `#FAFAFA`, thumb halo `0 0 0 4px rgba(250,250,250,.12)`.
- **Segmented control** — container raised with 3px padding, radius 8; items height 28, selected item bg `#333333` text primary 500, others secondary.

### Display
- **Badge** — 12px, padding 2×8, radius 4, status tint background + light text tone. Count badge: mono 11 on `#262626`.
- **Option chip** — height 28, raised bg, strong border, radius 6, 12px, optional leading 6px dot ("Neutral", "Medium-length").
- **Attachment chip** — 14px colored file-type square + filename + size in tertiary.
- **Avatar** — circle with an initial, colored by person. Sizes 18, 26 (square radius 6 in the palette), 28, 32. **Avatar group** overlaps by 8 with a 2px border in the surface color and a "+N" chip.
- **Card** — bg `#141414`, 1px `#262626`, radius 14, padding 24, column gap 16, uppercase 12px label at top.
- **Feature card** — 160h media box (surface, radius 16, centered 40px stroke icon in the accent that fits the feature), then 17/500 title, 13px secondary body.
- **AI summary** — 1px violet border, violet 8% bg, radius 12, "AI Summary" label in `#B49CFA` with a sparkle icon, 13/1.6 text.
- **Email row** — padding 12, radius 10, 32 avatar, name 13/500 with grey `[count]`, date 12 tertiary right, preview 12 secondary. Selected row: bg raised. Unread: 8px blue dot.
- **Data table** — 13px; header 12px tertiary normal weight with a `#262626` bottom border; cells padding 12 with `#1F1F1F` row borders; numbers in mono, right-aligned; hovered/selected row bg raised; wrap in `overflow-x: auto`.
- **Empty state** — centered: 48px icon tile (raised, radius 12), 15/500 title, 13 secondary line, secondary button.

### Navigation
- **Top nav** — max-width 820, surface bg, border, radius 12, padding 10/16; logo, 13px links in secondary, version pill, inverse "Get Started" button.
- **Sidebar item** — 13px, padding 7×10, radius 8, 14px icon, trailing mono count. Active: bg raised, text primary.
- **Category tabs** — selected = blue filled pill with icon + label (height 32); others = 36×32 icon-only buttons, raised with border.
- **Underline tabs** — 13px, gap 20, selected = primary text 500 with a 2px `#FAFAFA` bottom border over a 1px `#262626` rule.
- **Breadcrumb** — 13px secondary links, `/` separators in `#555555`, current page primary with `aria-current="page"`.
- **Pagination** — 32×32 items, radius 8, current = bg `#262626` text primary, ellipsis, ‹ › arrows with `aria-label`.

### Overlays
- **Dialog** — max-width 400, bg raised, 1px strong border, radius 14, dialog shadow, scrim `rgba(0,0,0,.6)`. Header: 32px icon tile (tinted for intent), 15/600 title, 13 secondary description, close icon button. Footer: surface bg with top border, right-aligned Cancel (secondary + `esc` kbd) and the primary or destructive action. `role="dialog"`, `aria-modal`, labelled by the title; trap focus; Esc closes.
- **Dropdown menu** — width ~210, padding 4, raised bg, strong border, radius 10, e2 shadow. Items: 13px, padding 7×8, radius 6, trailing mono shortcut; hover = bg `#262626`; separator 1px `#262626`; destructive item in `#F87171`.
- **Tooltip** — inverse: bg `#FAFAFA`, text `#0A0A0A`, 12px, radius 6, padding 5×8, optional shortcut in `#555555` mono.
- **Command palette** — raised, strong border, radius 12, e2 shadow; search row with an `esc` kbd; "Recently interacted" group; highlighted row bg `#262626` with a `↵` hint.
- **Toast** — inverse bg, 13px, radius 10, e2 shadow, trailing "Undo" button (bg `#E5E5E5`). Bottom-centre, auto-dismiss ~5s, `role="status"`.

### Feedback
- **Alert** — padding 10×12, radius 10, 13px, leading status glyph, status tint bg + ~35% status border. Info and success `role="status"`; warning and error `role="alert"`.
- **Progress bar** — 6px, track `#262626`, fill `#1A66E0`, label row above (12px secondary + mono %). Use `role="progressbar"` with values.
- **Spinner** — 16px ring, 2px `#333333` with a violet top segment (violet = AI is working).
- **Skeleton** — rounded blocks in `#1C1C1C` / `#262626` matching the real layout.

### Composer
- Surface panel, radius 12: subject row (13 secondary, bottom border), body 13/1.6, toolbar with inverse "Send now ⌘↵", secondary "+ Add files", and a right-aligned `⌘Z return generation` hint.

### Marketing pieces
- **Hero** — eyebrow 13 tertiary, two-tone display headline, 17px secondary paragraph max-width 560, pill badge.
- **CTA band** — `--gradient-dusk` background, radius 20, padding 96/72, dark text (`#0A0A0A` heading 56/600), dark button (bg `#0A0A0A`, text `#FAFAFA`).
- **Footer** — surface card, radius 16; social icon circles; link columns with 12px tertiary headings and 13px secondary links.

## Icons

Inline stroke SVGs, 24×24 viewBox, stroke-width 2 (1.5 for feature-card icons), `currentColor`, `aria-hidden="true"`. In a codebase, use a matching stroke icon set such as Lucide.

## Motion (not shown on the page — suggested)

150ms ease-out for hover and color changes; 200ms for menus and dialogs (fade + 4px rise). Respect `prefers-reduced-motion`.
