# AMPLIFY — The Modern Music Supply

A premium, conversion‑focused landing page for **AMPLIFY**, a fictional musical
instrument and music‑essentials store. Built as a **Compass Digital** portfolio
concept — art‑directed like a contemporary music‑culture publication, not a
generic ecommerce template.

**Tagline:** Find Your Sound. · **Hero:** "MAKE SOME NOISE."

## Stack

Intentionally lightweight and framework‑free:

- `index.html` — semantic markup + inline original SVG instrument sprite
- `style.css` — design system (tokens, editorial layout, responsive, reduced‑motion)
- `script.js` — cart, quick‑view modal, filtering, search, order enquiry, canvas equaliser
- `vendor/gsap/` — GSAP + ScrollTrigger, vendored locally from npm (no CDN)
- `assets/` — favicon + Open Graph SVG (original)
- `DESIGN.md` — the single source of truth for every visual value
- `CREDITS.md` — asset & licence accounting (all visuals original; no photography)

No build step. No framework. No web fonts. No external images.

## Run locally

```bash
# any static server works, e.g.
python3 -m http.server 8099
# then open http://localhost:8099/
```

## Features

- **Editorial hero** with animated canvas equaliser and clip‑reveal headline.
- **Category discovery** in an asymmetric, varied grid (10 categories).
- **12 featured instruments** with category **filtering**, live **search**,
  **quick‑view modal**, and **related products**.
- **Cart drawer** with add / remove, quantity controls, item count, illustrative
  subtotal, and **localStorage persistence**.
- **Order‑enquiry flow** — review your list, then hand off to **WhatsApp** or
  **email**, or **copy the summary**. No payment gateway; nothing is ever charged,
  reserved or confirmed.
- Music Essentials, "Sound of each category", Creative Space, Why AMPLIFY, FAQ,
  final CTA and footer.
- **Accessible** (keyboard, focus states, semantic landmarks, WCAG 2.2 AA
  contrast — 0 axe violations) and **respects `prefers-reduced-motion`**.
- Responsive across 1440 / 1024 / 768 / 390 / 375 with **no horizontal overflow**.

## Configuring contact details (placeholders)

The WhatsApp number and email are **placeholders**. Edit the `CONFIG` object at the
top of `script.js`:

```js
var CONFIG = {
  whatsappNumber: "+00000000000",   // intl format, digits used for the wa.me link
  email: "hello@amplify.example",
  displayWhatsApp: "+00 000 000 0000",
  storeName: "AMPLIFY"
};
```

The footer and enquiry section surface these values and label them as placeholders.

## Important

AMPLIFY is **fictional**. Product names, codes, descriptions and "≈ $" values are
**illustrative samples** — not real products, specs, prices, stock, reviews or
endorsements. See `CREDITS.md`.
