# Design System: AlgoTrace Studio

Generated from `ui-ux-pro-max` (OLED Dark Mode, WCAG AA accessibility, reduced-motion discipline, Lucide SVG icons) combined with strict Linear (`linear.app`) surface, hairline, and semantic tokens.

## Core Tokens

### Surfaces & Hairlines
- `--bg-canvas`: `#08090A` (deep obsidian, never pure black)
- `--bg-surface-1`: `#101114`
- `--bg-surface-2`: `#14161B`
- `--border-hairline`: `rgba(255, 255, 255, 0.08)`
- `--border-hover`: `rgba(255, 255, 255, 0.16)`
- `--highlight-top`: `inset 0 1px 0 rgba(255, 255, 255, 0.06)`

### Typography & Contrast (WCAG AA >= 4.5:1)
- `--text-primary`: `#F7F8F8` (~18.4:1 on `#08090A`)
- `--text-secondary`: `#8A8F98` (~6.1:1 on `#08090A`)
- `--text-subtle`: `#7A7F88` (~5.0:1 on `#08090A`, used for readable indices, shortcuts, metadata)
- `--text-decorative`: `#5C6069` (~3.2:1, strictly for non-text decorative dividers/icons)
- UI font: `Inter` with `-0.025em` tracking on headings
- Code / Telemetry font: `JetBrains Mono`

### Brand & Restrained Semantic Algorithm Colors
- `--accent-brand`: `#5E6AD2` (Linear indigo — active states & primary CTAs)
- `--state-default`: `#272A30`
- `--state-active`: `#F59E0B` (Amber — Active / Comparing / Pivot)
- `--state-collision`: `#F43F5E` (Rose — Collision / Swap / Discarded)
- `--state-sorted`: `#10B981` (Emerald — Sorted / Found / Success)
- `--state-pointer`: `#6366F1` (Indigo — Pointer / Active Path)

## Accessibility & Non-Color Cues
- Never convey algorithm states by color alone: pair Amber/Rose/Emerald/Indigo with explicit text labels (`PIVOT`, `SWAP`, `DEL`, `FOUND`, `lo/mid/hi`), icons, or border/hatch patterns.
- Visible focus rings (`2px solid #5E6AD2`) on all interactive controls.
- Respect `prefers-reduced-motion` and pause background animations when tab is hidden.
