# MASTER Design System — Ủ LAB (Matcha & Cold Brew)

## 1. Product & Brand Profile
- **Brand**: Ủ LAB — Handcrafted Matcha & Cold Brew Take-away + Counter Phone Loyalty
- **Design Archetype**: Kyoto Specialty Coffee Atelier × Swiss Editorial Grid (`ui-ux-pro-max`)
- **Platform**: Next.js 16 Web Application (Storefront, Auth/Scan Flows, & Admin/POS Business OS)

## 2. Color Tokens (Warm Washi Paper + Deep Espresso + Botanical Matcha)
- **Paper & Gallery Surfaces**:
  - `--surface: #F5F2EB` (Warm Washi Paper — primary canvas)
  - `--surface-dim: #EAE5DA` (Warm Stone — secondary section bands & photo backdrops)
  - `--surface-cool: #F9F7F2` (Light Linen — utility containers)
  - `--surface-card: #FDFBF7` (Gallery Off-White — cards, modals, header)
- **Hairline Borders**:
  - `--border: #D8D1C5` · `--border-light: #E8E2D7` · `--input-border: #CFC7B9`
- **Typography Ink**:
  - `--ink-deep: #181614` (Warm Near-Black) · `--ink-secondary: #3E3A35` · `--ink-muted: #6A645B` · `--ink-light: #948D82`
  - `--ink-inverse: #F8F6F1` · `--ink-inverse-soft: rgba(248, 246, 241, 0.72)`
- **Deep Roast Dark Surface & Single Botanical Accent**:
  - `--sb-house: #1A1816` (Deep Espresso — feature bands, dark sidebar, footer)
  - `--sb-uplift: #262320` (Roast Charcoal — elevated dark surface)
  - `--sb-green: #2C4A3B` · `--sb-accent: #2C4A3B` · `--sb-accent-hover: #1E352A` (Botanical Matcha)
  - `--sb-mint: #E6EFE9` · `--sb-mint-soft: rgba(44, 74, 59, 0.08)`
- **Restrained Aged-Brass / Roast Ochre**:
  - `--sb-gold: #9E6E36` · `--sb-gold-deep: #7D5527` · `--sb-gold-light: #DDD0BC` · `--sb-gold-wash: #EFEAE0`

## 3. Typography Triple Stack
- **Editorial Headings**: `Lora` (`400–700`) for display titles, section headings, category titles, and drink titles.
- **UI & Body Copy**: `Be Vietnam Pro` (`400–700`) for full Vietnamese diacritics and high legibility.
- **Tabular Data & Indices**: `JetBrains Mono` (`400–600`, `tabular-nums`) for prices, counts, step/section indices, order codes, and KPI figures.

## 4. UI/UX Pro Max Guardrails
1. **Swiss Hairline Geometry**: Flat surfaces (`--shadow-card: none`), crisp `1px` hairline borders, restrained `2px–6px` corner radius (`--radius-pill: 4px`), circular `9999px` reserved strictly for avatars and compact count dots.
2. **Uninterrupted Photography**: Zero floating pills or promo badges overlaid on product photos; metadata sits cleanly in the card text column.
3. **No Emojis as UI Icons**: Use consistent SVG icons (`LabIcons.tsx`) with `aria-hidden="true"` when paired with text, or explicit `aria-label` on standalone icon buttons.
4. **Contrast & Motion**: Maintain >= 4.5:1 text contrast on both Washi paper (`#F5F2EB`) and Espresso (`#1A1816`), `>= 44px` mobile touch targets, and respect `prefers-reduced-motion`.
