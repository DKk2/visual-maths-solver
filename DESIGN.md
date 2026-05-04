# Visual Maths Equation Solver — Design Brief

## Purpose & Tone
Education-focused math solver for students. Refined, focused, empowering — anti-playful but approachable. Dark-mode-first for extended study sessions.

## Palette & Tokens
| Token | Light | Dark | Purpose |
|---|---|---|---|
| Primary | `0.45 0.14 285` (deep indigo) | `0.68 0.15 285` | Core brand, navigation highlights |
| Accent (Algebra) | `0.62 0.22 48` (warm amber) | `0.72 0.22 48` | Topic accent, highlights |
| Destructive | `0.55 0.22 25` (red) | `0.62 0.23 25` | Error states, warnings |
| Background | `0.98 0 0` (near-white) | `0.12 0 0` (deep charcoal) | Page canvas |
| Foreground | `0.12 0 0` (near-black) | `0.95 0 0` (off-white) | Text, high contrast |
| Border | `0.88 0 0` (light grey) | `0.24 0 0` (dark grey) | Dividers, subtle separation |
| Muted | `0.92 0 0` (grey) | `0.18 0 0` (darker grey) | Secondary backgrounds, disabled |

## Typography
- **Display**: Space Grotesk (headlines, topic labels)
- **Body**: Inter (body text, descriptions, form labels)
- **Mono**: JetBrains Mono (equations, code snippets)
- **Scale**: 12px base, 14px body, 16px lead, 20px headline, 28px hero

## Structural Zones
| Zone | Treatment |
|---|---|
| Header/Nav | `bg-card` with `border-b` border; sidebar on desktop, drawer on mobile |
| Topic Selector | Compact sidebar (desktop) or nav drawer; highlight current topic with primary color |
| Solver Input | `bg-background` with `bg-input` form fields; live equation preview with KaTeX |
| Steps Panel | `bg-card` scrollable; each step has subtle `bg-muted/30` background |
| Visualization Pane | `bg-card` with responsive graph/diagram; Recharts for plots, SVG for unit circle/Venn diagrams |
| Footer | `bg-muted/20` with `border-t` border; muted text |

## Accent System
7 topic colors (left border accent on topic cards):
- Algebra: `0.62 0.22 48` (warm amber)
- Quadratic: `0.58 0.2 142` (emerald)
- Trigonometry: `0.68 0.19 290` (purple)
- AP/GP: `0.64 0.18 240` (cyan)
- Set Theory: `0.58 0.23 20` (coral)
- Probability: `0.66 0.17 250` (sky)
- Relations: `0.62 0.2 350` (rose)

## Component Patterns
- **Buttons**: Primary (indigo bg), secondary (outline), destructive (red). Rounded `rounded-md` (8px).
- **Cards**: `bg-card` with subtle `border`, topic accent left border for contextual cards.
- **Inputs**: `bg-input` with `border-border`, focus ring in primary color. Font mono for equations.
- **Tabs**: Topic selector uses tab UI; active tab shows primary highlight, inactive muted.
- **Equations**: KaTeX rendering in body mono font; displayed in `bg-muted/30` containers.
- **Graphs**: Recharts with chart-1 through chart-5 colors from palette.

## Motion & Transitions
- Smooth transitions: `transition-smooth` (0.3s cubic-bezier) for all interactive elements.
- SVG animations: subtle fade-in for graphs on load; no bounce/elastic.
- Input validation: instant feedback with color change (error red, success green).

## Constraints
- No gradients, no glow effects, no neon colors.
- High contrast enforced: text always meets WCAG AA+.
- Math rendering (KaTeX) always left-aligned in `text-left` containers.
- Mobile-first responsive: `sm:`, `md:`, `lg:` breakpoints for sidebar collapse, responsive grid.

## Signature Detail
Topic-specific accent bar (left border, 4px) on cards. Creates visual scannability and helps students identify which topic they're working in at a glance.
