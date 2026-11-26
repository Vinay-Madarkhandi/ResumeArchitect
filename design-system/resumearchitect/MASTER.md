# ResumeArchitect Design System — Master Specification

> **Philosophy:** *The Editorial Proofroom & Atelier.*
> ResumeArchitect is a precision instrument for career documents, not a generic AI wrapper.
> Every surface feels machined, deliberate, and calm: warm-obsidian press rooms in dark mode and architectural vellum in daylight, punctuated by burnished brass accents, hairline geometry, crisp tabular metrics, and an authentic white A4 proof sheet at the center of the craft.

---

## 1. Visual Architecture & Dual-Theme Tokens

All colors MUST use semantic Tailwind tokens defined in `app/globals.css` (`bg-ground`, `bg-panel`, `bg-raised`, `bg-sunken`, `bg-hover`, `text-ink`, `text-ink-2`, `text-ink-3`, `border-line`, `border-line-strong`, `text-brass`, `bg-brass`, `text-on-brass`, `bg-brass-soft`, `text-add`, `bg-add-soft`, `text-del`, `bg-del-soft`, `text-query`, `bg-query-soft`, `text-danger`). **Never hardcode light-only or dark-only hex colors in app chrome.**

| Token | Dark (`[data-theme="dark"]`, default) | Light (`[data-theme="light"]`) | Purpose |
|---|---|---|---|
| `--ground` | `#090b0f` (Deep Inkwell) | `#f6f5f0` (Warm Vellum) | App canvas background |
| `--sunken` | `#050608` (Recessed Desk) | `#edeae2` (Recessed Stone) | Input wells, drafting desk, code blocks, segmented tracks |
| `--panel` | `#10131a` (Graphite Plate) | `#ffffff` (Crisp Card) | Primary cards, panels, sidebars |
| `--raised` | `#161a23` (Machined Slate) | `#ffffff` (Elevated Surface) | Popovers, dropdowns, active tab pills, tooltips |
| `--hover` | `#1d222e` | `#f0ede6` | Subtle interactive hover wash |
| `--line` | `rgba(255, 255, 255, 0.08)` | `#e2ddd2` | Hairline structural dividers & card borders |
| `--line-strong` | `rgba(255, 255, 255, 0.15)` | `#c8c1b4` | Input borders, emphasized separators |
| `--ink` | `#f4f5f7` | `#111317` | Primary headings & copy (>=12:1 contrast) |
| `--ink-2` | `#a4adbd` | `#474d59` | Secondary descriptions & labels (>=5.5:1 contrast) |
| `--ink-3` | `#747f94` | `#626875` | Tertiary metadata & captions (>=4.5:1 contrast) |
| `--brass` | `#f5a524` (Burnished Brass) | `#b45309` (Deep Ochre Brass) | Primary CTA, active step, focus accents (WCAG AA!) |
| `--brass-strong` | `#fbbf24` | `#92400e` | Primary CTA hover |
| `--brass-soft` | `rgba(245, 165, 36, 0.13)` | `rgba(180, 83, 9, 0.10)` | Accent tint backgrounds |
| `--on-brass` | `#090b0f` | `#ffffff` | Text inside solid `bg-brass` buttons/badges |
| `--add` | `#10b981` | `#047857` | Verified match, kept change, target met |
| `--del` | `#f43f5e` | `#be123c` | Missing skill, removed text, error |
| `--query` | `#38bdf8` | `#0369a1` | Verify claim / caution / review needed |

---

## 2. Typography & Scale

- **UI Sans (`font-sans`):** `Schibsted Grotesk` — crisp grotesque proportions (`font-feature-settings: "ss01", "cv11"`).
- **Editorial Display (`font-display`):** `Bodoni Moda` — reserved **exclusively** for high-craft marketing headlines (`Hero`, `DisplayHeading`, `ClosingCta`). Never use `Bodoni Moda` inside dense workbench tables or utility controls.
- **Metrics & Code (`font-mono` + `.tabular`):** `Geist Mono` with `font-variant-numeric: tabular-nums` for match rates (`88%`), point weights (`+4 pts`), token counts, URLs, API keys, and keyboard shortcuts (`<kbd>`).
- **Proof Paper (`font-paper-serif` / `font-paper-sans`):** `Source Serif 4` & `Hanken Grotesk` inside `.paper` ONLY — **DO NOT alter `.paper` font sizes, paddings, or measurement variables** because they match `lib/pdf/fonts.ts` and `lib/resume/templates.ts` byte-for-byte.

### Hierarchy Discipline
- Rank comes from **weight + contrast + spacing**, not oversized text.
- Page headings (`h1`): `text-page font-semibold tracking-[-0.02em] text-ink` (`28px / 34px`).
- Section headings (`h2`): `text-title font-semibold tracking-[-0.015em] text-ink` (`20px / 28px`) or panel headers (`text-body font-semibold text-ink`).
- Micro labels / metadata: `text-label font-medium text-ink-3`.

---

## 3. Surface Craftsmanship & Micro-Interactions

1. **Tactile Machined Surfaces:** Use `.surface-card` (crisp `border-line`, subtle top specular inset `shadow-card`, clean `rounded-xl`) for primary panels and `.surface-elevated` (`rounded-xl border border-line bg-raised shadow-pop`) for floating bars, drawers, and modals.
2. **Smooth, Bounded Motion:** Transitions must be `150ms–220ms` (`transition-[background-color,border-color,color,box-shadow,opacity] duration-150`). Never apply layout-shifting scale transforms (`scale-105`) on buttons or cards. Respect `prefers-reduced-motion: reduce`.
3. **Interactive Affordance:** Every clickable `<button>`, `<a href>`, `<summary>`, and clickable row MUST have `cursor-pointer`, crisp hover contrast, and unobstructed `focus-visible` outline (`2px solid var(--focus)`).
4. **No External Brand Leaks:** Remove `"Sejda PDF Editor"`, `"Sejda PDF Canvas"`, or `"Full Sejda view"` text from UI chrome — use ResumeArchitect-native language: `"Direct canvas"`, `"Proof Canvas"`, `"Focus canvas"`.
5. **Iconography Discipline:** Use `lucide-react` exclusively (`16px` / `size-4` in buttons and controls, `14px` / `size-3.5` in compact badges). **Zero emojis** as UI icons. Mark decorative icons beside text with `aria-hidden` or `aria-hidden="true"`.

---

## 4. Critical Accessibility & Responsive Invariants

- **Header Geometry:** Signed-in `AppHeader` desktop `<nav aria-label="Main">` MUST stay on **one horizontal row** at `1024px`, `1280px`, `1440px`, with header total height `<= 57px`. Mobile/tablet (`< 1024px` / `390px`, `768px`) collapses to the `Menu` button (`aria-label="Menu"`).
- **Zero Horizontal Overflow:** Every page (`390px`, `768px`, `1024px`, `1440px`) must have `document.documentElement.scrollWidth <= window.innerWidth`. Wrap wide tables in `overflow-x-auto`.
- **Semantic Status:** Never rely on color alone for diff marks or ATS checks — combine color with line form (`line-through` on `.mark-del`, `underline` on `.mark-add`, dashed border on missing skills) plus explicit icons & screen-reader labels.
- **Form Ergonomics:** Every input/textarea/select MUST be programmatically labeled (`<Field label="...">` or `<label htmlFor="...">`) matching E2E test labels.

---

## 5. Forbidden Patterns (Pre-Delivery Gate)

- ❌ Emojis as structural or status icons
- ❌ Missing `cursor-pointer` on clickable controls
- ❌ Hardcoded hex colors in component classes that break `[data-theme="light"]` or `[data-theme="dark"]`
- ❌ Changing E2E-tested heading text, link labels, button accessible names, `aria-label`s, or `data-testid` attributes
- ❌ External brand names (`Sejda`) in UI copy
- ❌ Decorative pulsing dots (`animate-pulse`) on static brand badges
- ❌ Touch targets smaller than `36px` (desktop) / `44px` (mobile drawers/controls)
