---
name: "MijMary Rose Beauty Studio"
description: "Architectural luxury beauty editorial design system inspired by the real MijMary Rose salon interior in Tajikistan."
---

## Overview

MijMary Rose Beauty Studio is an international-standard luxury beauty brand in Tajikistan, rooted in architectural minimalism and editorial warmth. Its digital presence translates the physical salon—arched illuminated mirrors, warm cream and beige stone surfaces, deep burgundy velvet seating, vertical fluted partitions, and subtle champagne gold accents—into a refined, high-whitespace editorial experience for public visitors and a crisp, operational Russian-first control center for studio administrators.

## Colors

The palette strictly preserves MijMary Rose's signature colors and enforces a 65 / 20 / 10 / 5 visual balance: 65% warm light surfaces (`#FBF9F6`, `#F6F2EE`), 20% warm beige and architectural neutrals (`#E7DCCB`, `#C7A6A0`), 10% deep burgundy (`#681F2E`), and 5% restrained champagne gold (`#C9A05A`).

- **Primary Burgundy (`#681F2E`):** Reserved for primary calls to action, key brand anchors, and active navigation states.
- **Warm Light Surfaces (`#FBF9F6`, `#F6F2EE`):** Dominant canvas and elevated card grounds that evoke bright, sunlit salon stone.
- **Warm Beige & Muted Rose Beige (`#E7DCCB`, `#C7A6A0`):** Architectural dividers, secondary containers, and subtle section contrast.
- **Champagne Gold (`#C9A05A`):** Hairline accents, active step indicators, and fine decorative rules—never large fills or heavy gradients.
- **Dark Chocolate (`#302522`):** Primary ink for high-contrast editorial typography without harsh pure black.

```yaml
colors:
  primary-burgundy: "#681F2E"
  warm-beige: "#E7DCCB"
  milk-white: "#F6F2EE"
  champagne-gold: "#C9A05A"
  dark-chocolate: "#302522"
  warm-background: "#FBF9F6"
  muted-rose-beige: "#C7A6A0"
  primary: "#681F2E"
  on-primary: "#FFFFFF"
  primary-container: "#FFECED"
  on-primary-container: "#3F0012"
  secondary: "#E7DCCB"
  on-secondary: "#302522"
  accent: "#C9A05A"
  on-accent: "#271900"
  accent-text: "#7A5919"
  surface: "#FBF9F6"
  surface-container-low: "#F6F2EE"
  surface-container: "#E7DCCB"
  surface-container-high: "#DFD1BE"
  on-surface: "#302522"
  on-surface-variant: "#514440"
  outline: "#837470"
  outline-variant: "#D5C2BE"
  success: "#296B3C"
  on-success: "#FFFFFF"
  success-container: "#ADF3B8"
  on-success-container: "#00210B"
  warning: "#855400"
  on-warning: "#FFFFFF"
  warning-container: "#FFDDB7"
  on-warning-container: "#2A1700"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD5"
  on-error-container: "#410002"
```

## Typography

A three-font editorial hierarchy pairs **Cormorant Garamond** for expressive, high-contrast headlines with **Manrope** for crisp navigation, UI controls, and multilingual body copy (Russian, Tajik, English), plus **Italiana** for occasional architectural decorative numerals and brand flourishes.

```yaml
typography:
  display-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 64px
    fontWeight: 500
    lineHeight: 68px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -0.25px
  display-md:
    fontFamily: "Cormorant Garamond"
    fontSize: 48px
    fontWeight: 500
    lineHeight: 54px
    letterSpacing: -0.25px
  display-md-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 34px
    letterSpacing: 0px
  headline-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: 0px
  headline-lg-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Cormorant Garamond"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Cormorant Garamond"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  decorative-lg:
    fontFamily: "Italiana"
    fontSize: 40px
    fontWeight: 400
    lineHeight: 44px
    letterSpacing: 1.5px
  decorative-lg-mobile:
    fontFamily: "Italiana"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: 1px
  title-md:
    fontFamily: "Manrope"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Manrope"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Manrope"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Manrope"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Manrope"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 1.2px
  label-md:
    fontFamily: "Manrope"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.8px
  label-sm:
    fontFamily: "Manrope"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.6px
```

## Layout & Spacing

Desktop layouts use a 12-column editorial grid within a `1320px` max-width container and generous `64px–96px` vertical section rhythm. Mobile layouts (`390px`) collapse to a single column with `20px` horizontal margins and comfortable `44px+` touch targets. Admin dashboard views use a structured sidebar-plus-workspace grid optimized for operational density and fast scanning.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  4xl: 96px
  page-x: 24px
```

## Elevation & Depth

Hierarchy relies on tonal surface stepping (`#FBF9F6` → `#F6F2EE` → `#E7DCCB`) and crisp `1px` architectural hairlines (`#D5C2BE`) rather than drop shadows. No heavy shadows, neon glows, or frosted glassmorphism (`backdrop-blur`) are used.

## Shapes

Sharp architectural edges (`0px`–`4px`) for editorial frames, buttons, and cards, paired with signature arched top radii (`rounded-arch` / `rounded-t-full`) on hero and portrait photography to echo the illuminated arched mirrors of the physical studio.

```yaml
rounded:
  none: 0px
  xs: 2px
  sm: 4px
  DEFAULT: 4px
  md: 8px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are unhurried and architectural: subtle opacity reveals and `1px` underline expansions on navigation links, gentle `1.02` image scale on hover within overflow-hidden frames, and crisp `150ms` state changes on admin controls.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  editorial-reveal:
    duration: 350ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  image-hover:
    duration: 500ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
```

## Voice & Content Strategy

- **Public Website:** Poetic yet grounded, editorial, and clear. Supports RU / TJ / EN switching, TJS currency (`450 TJS`), and Tajikistan phone formatting (`+992`). Booking flows are explicitly Telegram-oriented (`@LordFrontend`) and never simulate automatic confirmation.
- **Admin Dashboard:** Russian-language by default, operational, concise, and honest about local browser storage CRM vs. Firebase collections.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

## Do's and Don'ts

- **Do:** Maintain 65% warm light surfaces, 20% beige, 10% burgundy, 5% champagne gold.
- **Do:** Use architectural hairlines (`border-outline-variant`), asymmetric editorial grids, and arched mirror frames for photography.
- **Do:** Use the official MijMary Rose logo URL (`https://i.ibb.co/0pSqyp04/IMG-6957.png`) in headers and auth screens.
- **Don't:** Use pink gradients, excessive rounded cards (`rounded-2xl`/`rounded-3xl`), `backdrop-blur` glassmorphism, heavy drop shadows, or repetitive three-column SaaS card grids on public pages.
- **Don't:** Invent awards, revenue analytics, or fake automatic booking confirmations.
