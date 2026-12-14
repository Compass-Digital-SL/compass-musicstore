# AMPLIFY — Design Direction

**The Modern Music Supply.** A music store designed like a contemporary
music-culture publication. This document is the single source of truth for
every visual value on the page. If code and this file disagree, this file wins.

> Portfolio concept by **Compass Digital**. AMPLIFY is a fictional brand.
> No real manufacturers, prices, reviews, stock or endorsements appear anywhere.

---

## 1. Concept

AMPLIFY reads like an editorial print magazine about music gear — oversized
display type, asymmetric columns, thin technical rules, small mono labels, and
large *drawn* instruments rendered entirely in SVG / CSS 3D (no photography).
The energy comes from **type + motion + a single acid accent**, not from stock
imagery. It must feel art-directed and deliberately *un-ecommerce*.

### Deliberately NOT
- No rounded-card grids repeated down the page.
- No glassmorphism, no stacked gradients, no decorative icon soup.
- No generic hero with a centred headline over a stock band photo.
- No reuse of other Compass Digital pages' identities.

---

## 2. Colour

Dark ink is the primary stage; warm paper is the light counter-stage. Cobalt and
acid yellow are *accents only* — never full backgrounds.

| Token | Hex | Role |
|---|---|---|
| `--ink` | `#17191D` | Primary dark background, display type on paper |
| `--ink-2` | `#1F2228` | Raised dark surfaces / panels |
| `--paper` | `#F3F0E8` | Warm light background (counter sections) |
| `--paper-2` | `#E9E5D9` | Raised light surfaces |
| `--cobalt` | `#3155E7` | Primary accent, links, focus, key CTAs |
| `--cobalt-ink`| `#1E39A6` | Cobalt pressed / shadow |
| `--acid` | `#D9F05A` | High-energy accent, highlights, selected state |
| `--concrete` | `#B8B9B6` | Muted text, dividers on dark |
| `--white` | `#FFFFFF` | Pure white type on ink, modal surface |

Contrast: body text on each background meets WCAG 2.2 AA (≥ 4.5:1). Acid yellow is
never used for small text on paper (fails contrast) — only for fills, large
display accents, and on-ink highlights.

Focus ring: 3px `--cobalt` (or `--acid` on cobalt surfaces), 2px offset, always visible.

---

## 3. Typography

System-font stack only (zero webfont download — protects LCP/CLS budget). The art
direction comes from scale, weight and tracking, not from a boutique typeface.

- **Display / headlines** — grotesk stack, 800 weight, tight tracking, uppercase
  for hero + section openers. `font: 800 clamp(...) / 0.92 var(--font-grotesk)`.
- **Body** — same grotesk at 400/500, generous line-height 1.55.
- **Mono** — `ui-monospace, "SF Mono", "Cascadia Code", Menlo, monospace` for
  product codes (`AMP-EG-014`), kickers, technical labels, prices-as-placeholders.

```
--font-grotesk: "Helvetica Neue", "Arial Nova", Arial, "Segoe UI", system-ui, sans-serif;
--font-mono: ui-monospace, "SF Mono", "Cascadia Code", Menlo, Consolas, monospace;
```

Type scale (clamped, fluid):
| Step | clamp | use |
|---|---|---|
| mega | `clamp(3.5rem, 12vw, 11rem)` | hero "MAKE SOME NOISE." |
| h1 | `clamp(2.5rem, 7vw, 6rem)` | section openers |
| h2 | `clamp(1.8rem, 4vw, 3.25rem)` | sub-sections |
| h3 | `clamp(1.15rem, 2vw, 1.6rem)` | product names, cards |
| body | `clamp(1rem, 1.1vw, 1.125rem)` | copy |
| kicker/mono | `0.75rem` tracking `0.18em` uppercase | labels |

---

## 4. Layout

- 12-column fluid grid, `--gutter: clamp(1rem, 4vw, 3rem)`, max content `1320px`,
  but hero and editorial bands bleed full width.
- **Asymmetry is the rule**: products and editorial blocks offset across the grid,
  varied image sizes, intentional empty space. No uniform card rows.
- Thin 1px rules (`--concrete` / cobalt) as technical dividers with mono labels
  sitting on them (e.g. `/ 02 — CATEGORIES`).
- Alternating stages: ink → paper → ink creates strong light/dark contrast.

---

## 5. Instrument art (no photography)

Every instrument is an original SVG built for this project: electric & acoustic
guitars, bass, keyboard, drums, mic, headphones, amp, etc. Rendered with:
- Flat editorial fills from the palette + a single highlight.
- CSS 3D transforms for subtle tilt/parallax on hover and scroll.
- A `<canvas>` equalizer / waveform in the hero and section dividers
  (requestAnimationFrame, paused off-screen and under `prefers-reduced-motion`).

This keeps the page license-clean (all visuals original), fast, and offline-safe.

---

## 6. Motion (GSAP + ScrollTrigger, vendored)

- Editorial entrances: headline words/lines clip-reveal upward, stagger ~0.06s.
- Section pinning used sparingly for the "Sound of each category" scroll-telling.
- Subtle parallax on instrument art (≤ 24px travel).
- Hover: cobalt underline wipes, acid tag flips, 120–200ms.
- **Hard limits**: no scroll hijacking, no scroll-snap that fights the browser,
  no infinite heavy loops, native momentum scroll on mobile.
- `prefers-reduced-motion: reduce` → all ScrollTrigger reveals set final state
  immediately, canvas animations stop, transitions ≤ 0.01ms.

---

## 7. Performance budget

- First-load JS: GSAP core + ScrollTrigger (~116 KB min) + ~1 small app script.
  No framework, no bundler, no webfonts.
- Images: none external; SVG inlined or tiny. Target Lighthouse 90+ mobile,
  LCP < 2.5s, CLS < 0.1.

---

## 8. Voice

Confident, plain, a little bold. Short editorial sentences. Hero: **"MAKE SOME
NOISE."** Final: **"DON'T JUST PLAY. CREATE."** Never invent facts, specs, prices,
reviews or contact details — all contact points are clearly marked placeholders.
