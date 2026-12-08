---
version: alpha
name: Linear-design-analysis
description: 'A near-black product-focused marketing canvas built around #010102 (the deepest dark surface of any tool in this collection), light gray text (#f7f8f8), and the signature Linear lavender-blue (#5e6ad2) used as the single chromatic accent. The system reads as software-craft documentation: dense, technical, and quietly luxurious. Display type is set in the Linear custom sans (SF Pro Display fallback) at 500–700 with measured negative tracking. Cards live as charcoal panels (#0f1011) with hairline borders. The accent lavender appears on the brand mark, focus rings, and a few intentional CTAs — never decoratively. Page rhythm leans on product UI screenshots framed in dark panels rather than atmospheric color.'

colors:
  primary: '#5e6ad2'
  on-primary: '#ffffff'
  primary-hover: '#828fff'
  primary-focus: '#5e69d1'
  ink: '#f7f8f8'
  ink-muted: '#d0d6e0'
  ink-subtle: '#8a8f98'
  ink-tertiary: '#62666d'
  canvas: '#010102'
  surface-1: '#0f1011'
  surface-2: '#141516'
  surface-3: '#18191a'
  surface-4: '#191a1b'
  hairline: '#23252a'
  hairline-strong: '#34343a'
  hairline-tertiary: '#3e3e44'
  inverse-canvas: '#ffffff'
  inverse-surface-1: '#f5f6f6'
  inverse-surface-2: '#f6f7f7'
  inverse-ink: '#000000'
  brand-secure: '#7a7fad'
  semantic-success: '#27a644'
  semantic-overlay: '#000000'

typography:
  display-xl:
    fontFamily: Linear Display
    fontSize: 80px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: -3.0px
  display-lg:
    fontFamily: Linear Display
    fontSize: 56px
    fontWeight: 600
    lineHeight: 1.10
    letterSpacing: -1.8px
  display-md:
    fontFamily: Linear Display
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -1.0px
  headline:
    fontFamily: Linear Display
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.20
    letterSpacing: -0.6px
  card-title:
    fontFamily: Linear Display
    fontSize: 22px
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: -0.4px
  subhead:
    fontFamily: Linear Display
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.40
    letterSpacing: -0.2px
  body-lg:
    fontFamily: Linear Text
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.50
    letterSpacing: -0.1px
  body:
    fontFamily: Linear Text
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.50
    letterSpacing: -0.05px
  body-sm:
    fontFamily: Linear Text
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.50
    letterSpacing: 0
  caption:
    fontFamily: Linear Text
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.40
    letterSpacing: 0
  button:
    fontFamily: Linear Text
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.20
    letterSpacing: 0
  eyebrow:
    fontFamily: Linear Text
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.30
    letterSpacing: 0.4px
  mono:
    fontFamily: Linear Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.50
    letterSpacing: 0

rounded:
  xs: 4px
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  xxl: 24px
  pill: 9999px
  full: 9999px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  section: 96px

components:
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
    typography: '{typography.button}'
    rounded: '{rounded.md}'
    padding: 8px 14px
  button-primary-pressed:
    backgroundColor: '{colors.primary-focus}'
    textColor: '{colors.on-primary}'
    typography: '{typography.button}'
    rounded: '{rounded.md}'
  button-primary-hover:
    backgroundColor: '{colors.primary-hover}'
    textColor: '{colors.on-primary}'
    typography: '{typography.button}'
    rounded: '{rounded.md}'
  button-secondary:
    backgroundColor: '{colors.surface-1}'
    textColor: '{colors.ink}'
    typography: '{typography.button}'
    rounded: '{rounded.md}'
    padding: 8px 14px
  button-tertiary:
    backgroundColor: '{colors.canvas}'
    textColor: '{colors.ink}'
    typography: '{typography.button}'
    rounded: '{rounded.md}'
    padding: 8px 14px
  button-inverse:
    backgroundColor: '{colors.inverse-canvas}'
    textColor: '{colors.inverse-ink}'
    typography: '{typography.button}'
    rounded: '{rounded.md}'
    padding: 8px 14px
  pricing-card:
    backgroundColor: '{colors.surface-1}'
    textColor: '{colors.ink}'
    typography: '{typography.body}'
    rounded: '{rounded.lg}'
    padding: 24px
  pricing-card-featured:
    backgroundColor: '{colors.surface-2}'
    textColor: '{colors.ink}'
    typography: '{typography.body}'
    rounded: '{rounded.lg}'
    padding: 24px
  feature-card:
    backgroundColor: '{colors.surface-1}'
    textColor: '{colors.ink}'
    typography: '{typography.body}'
    rounded: '{rounded.lg}'
    padding: 24px
  product-screenshot-card:
    backgroundColor: '{colors.surface-1}'
    textColor: '{colors.ink}'
    typography: '{typography.body}'
    rounded: '{rounded.xl}'
    padding: 24px
  testimonial-card:
    backgroundColor: '{colors.surface-1}'
    textColor: '{colors.ink}'
    typography: '{typography.body-lg}'
    rounded: '{rounded.lg}'
    padding: 32px
  customer-logo-tile:
    backgroundColor: '{colors.canvas}'
    textColor: '{colors.ink-subtle}'
    typography: '{typography.caption}'
    rounded: '{rounded.xs}'
    padding: 16px
  text-input:
    backgroundColor: '{colors.surface-1}'
    textColor: '{colors.ink}'
    typography: '{typography.body}'
    rounded: '{rounded.md}'
    padding: 8px 12px
  text-input-focused:
    backgroundColor: '{colors.surface-1}'
    textColor: '{colors.ink}'
    typography: '{typography.body}'
    rounded: '{rounded.md}'
    padding: 8px 12px
  pricing-tab-default:
    backgroundColor: '{colors.canvas}'
    textColor: '{colors.ink-subtle}'
    typography: '{typography.button}'
    rounded: '{rounded.pill}'
    padding: 6px 14px
  pricing-tab-selected:
    backgroundColor: '{colors.surface-2}'
    textColor: '{colors.ink}'
    typography: '{typography.button}'
    rounded: '{rounded.pill}'
    padding: 6px 14px
  cta-banner:
    backgroundColor: '{colors.surface-1}'
    textColor: '{colors.ink}'
    typography: '{typography.headline}'
    rounded: '{rounded.lg}'
    padding: 48px
  changelog-row:
    backgroundColor: '{colors.canvas}'
    textColor: '{colors.ink}'
    typography: '{typography.body}'
    rounded: '{rounded.xs}'
    padding: 24px 0
  status-badge:
    backgroundColor: '{colors.surface-2}'
    textColor: '{colors.ink-muted}'
    typography: '{typography.caption}'
    rounded: '{rounded.pill}'
    padding: 2px 8px
  top-nav:
    backgroundColor: '{colors.canvas}'
    textColor: '{colors.ink}'
    typography: '{typography.body-sm}'
    rounded: '{rounded.xs}'
    height: 56px
  footer:
    backgroundColor: '{colors.canvas}'
    textColor: '{colors.ink-subtle}'
    typography: '{typography.caption}'
    rounded: '{rounded.xs}'
    padding: 64px 32px
---

## Atomic Habits overrides

This project keeps **Linear component structure** from this file with a **dark theme** and **Spotify Green** accent in `apps/web/src/design-system/tokens/`:

| Token        | Value                     |
| ------------ | ------------------------- |
| `canvas`     | `#121212`                 |
| `surface-1`  | `#181818`                 |
| `surface-2`  | `#1f1f1f`                 |
| `primary`    | `#1ed760` (Spotify Green) |
| `on-primary` | `#000000`                 |
| `ink`        | `#ffffff`                 |
| `ink-subtle` | `#b3b3b3`                 |

Font substitute: **DM Sans** (SpotifyMixUI). Follow all `components:` tokens below for layout and geometry.

## Overview

Linear's marketing canvas is the deepest dark surface in this collection — `{colors.canvas}` is #010102, essentially pure black with a faint blue tint. On top sits a four-step surface ladder (`{colors.surface-1}` through `{colors.surface-4}`) for cards, panels, and lifted tiles, with hairline borders running from `{colors.hairline}` (#23252a) up through `{colors.hairline-strong}` and `{colors.hairline-tertiary}`. Light gray text (`{colors.ink}` #f7f8f8) carries the body and headlines.

The single chromatic accent is **Linear lavender-blue** `{colors.primary}` (#5e6ad2) — used on the brand mark, focus rings, and the primary CTA button. A lighter hover state (`{colors.primary-hover}` #828fff) and a focus-tinted variant (`{colors.primary-focus}` #5e69d1) extend the same hue. Linear avoids saturated greens, oranges, reds, etc. on the marketing canvas — the only semantic color is `{colors.semantic-success}` (#27a644) for status pills and the rare success indicator.

Display type runs Linear's custom sans (with `SF Pro Display` fallback) at weight 500–700 with negative letter-spacing scaling from -3.0px at 80px down to 0 at body. The body family is Linear's text cut, and a Linear Mono is reserved for code snippets in product screenshots.

The page rhythm is **dense product screenshots** — Linear's marketing leads with high-fidelity captures of the product UI (issue list, project view, dashboard) framed in `{colors.surface-1}` panels with `{rounded.xl}` 16px corners. The chrome is intentionally minimal so the app screenshots can do the heavy lifting.

**Key Characteristics:**

- **Dark-canvas marketing system** — `{colors.canvas}` (#010102) is the deepest dark in this collection.
- **Lavender-blue brand accent** (`{colors.primary}` #5e6ad2) — used scarcely on brand mark, focus, and the primary CTA.
- Four-step surface ladder (canvas → surface-1 → surface-2 → surface-3 → surface-4) carries hierarchy without shadow.
- Display tracking pulls aggressively negative (-3.0px at 80px); body holds at -0.05px.
- Cards use `{rounded.lg}` 12px corners with 1px hairline borders — never pill, rarely 16px.
- **Product UI screenshots** dominate the page. The marketing chrome is a dark frame for the app.
- No second chromatic color. No atmospheric gradients. No spotlight cards.

## Colors

> Source pages: linear.app (home), /intake, /pricing, /contact/sales, /build.

### Brand & Accent

- **Lavender-Blue** ({colors.primary}): The signature Linear accent — primary CTA, brand mark, link emphasis.
- **Lavender Hover** ({colors.primary-hover}): Lighter lavender (#828fff) — hovered state of the primary CTA.
- **Lavender Focus** ({colors.primary-focus}): Focus-ring tint (#5e69d1) — focused inputs, focused buttons.
- **Brand Secure** ({colors.brand-secure}): Muted lavender-gray (#7a7fad) — used in "Linear Security" surfaces.

### Surface

- **Canvas** ({colors.canvas}): Default page background — #010102, near-pure black with a faint blue tint.
- **Surface 1** ({colors.surface-1}): One step above canvas — feature cards, pricing cards, product screenshot panels.
- **Surface 2** ({colors.surface-2}): Two steps above — featured pricing card, hovered cards.
- **Surface 3** ({colors.surface-3}): Three steps above — line-tertiary backgrounds, sub-nav.
- **Surface 4** ({colors.surface-4}): Four steps above — bg-level-3, deepest lifted surface.
- **Hairline** ({colors.hairline}): 1px borders on cards and dividers.
- **Hairline Strong** ({colors.hairline-strong}): Stronger 1px borders — input focus rings.
- **Hairline Tertiary** ({colors.hairline-tertiary}): Tertiary borders for nested surfaces.
- **Inverse Canvas** ({colors.inverse-canvas}): Pure white — surface of the inverse pill CTA on a small set of section openers.
- **Inverse Surface 1** ({colors.inverse-surface-1}): One step above inverse canvas.
- **Inverse Surface 2** ({colors.inverse-surface-2}): Two steps above inverse canvas.

### Text

- **Ink** ({colors.ink}): All headlines and emphasized body type — light gray #f7f8f8.
- **Ink Muted** ({colors.ink-muted}): Secondary type at #d0d6e0 — meta info on hero panels.
- **Ink Subtle** ({colors.ink-subtle}): Tertiary type at #8a8f98 — deselected pricing tabs, footer columns.
- **Ink Tertiary** ({colors.ink-tertiary}): Quaternary at #62666d — disabled, footnotes.

### Semantic

- **Success Green** ({colors.semantic-success}): Status pills, success indicators. The only semantic color on marketing.
- **Overlay** ({colors.semantic-overlay}): Pure black overlay scrim for modals.

## Typography

### Font Family

- **Linear Display** — Linear's custom display sans; fallback `SF Pro Display, -apple-system, system-ui, Segoe UI, Roboto`. Carries display-xl through subhead.
- **Linear Text** — Linear's custom text sans (a slightly different cut tuned for body sizes); same fallback stack. Carries body sizes, button labels, captions.
- **Linear Mono** — Linear's custom mono; fallback `ui-monospace, SF Mono, Menlo`. Used for code snippets in product screenshots and for status / ID tokens.

The marketing surface treats Display and Text as one continuous voice; the family change is silent.

### Hierarchy

| Token                     | Size | Weight | Line Height | Letter Spacing | Use                                         |
| ------------------------- | ---- | ------ | ----------- | -------------- | ------------------------------------------- |
| `{typography.display-xl}` | 80px | 600    | 1.05        | -3.0px         | Largest hero headline                       |
| `{typography.display-lg}` | 56px | 600    | 1.10        | -1.8px         | Section opener headlines                    |
| `{typography.display-md}` | 40px | 600    | 1.15        | -1.0px         | Sub-section headlines                       |
| `{typography.headline}`   | 28px | 600    | 1.20        | -0.6px         | Pricing tier titles, CTA banner heading     |
| `{typography.card-title}` | 22px | 500    | 1.25        | -0.4px         | Feature card title                          |
| `{typography.subhead}`    | 20px | 400    | 1.40        | -0.2px         | Lead body, intro paragraphs                 |
| `{typography.body-lg}`    | 18px | 400    | 1.50        | -0.1px         | Hero subhead, lead paragraphs               |
| `{typography.body}`       | 16px | 400    | 1.50        | -0.05px        | Default body                                |
| `{typography.body-sm}`    | 14px | 400    | 1.50        | 0              | Card body, footer columns                   |
| `{typography.caption}`    | 12px | 400    | 1.40        | 0              | Captions, meta, status                      |
| `{typography.button}`     | 14px | 500    | 1.20        | 0              | All button labels                           |
| `{typography.eyebrow}`    | 13px | 500    | 1.30        | 0.4px          | Section eyebrow (slight positive tracking)  |
| `{typography.mono}`       | 13px | 400    | 1.50        | 0              | Linear Mono for code in product screenshots |

### Principles

- **Aggressive negative tracking on display** (-3.0px at 80px ≈ 4% of size).
- **Single voice from display to body.** Display-xl at 600 → body at 400 — same family, narrower weights.
- **Eyebrow uses positive tracking** (+0.4px) — contrast against the negative-tracked display marks the eyebrow as taxonomy.
- **Mono only in code contexts.** Linear Mono lives inside product screenshots — not on marketing chrome.

### Note on Font Substitutes

Linear's custom typeface isn't publicly distributed; the documented fallback `SF Pro Display, -apple-system, system-ui` is the recommended substitute on macOS. For cross-platform implementation, **Inter** at weight 500 / 600 / 700 is the closest free substitute. **Geist Sans** is also viable. For mono, **JetBrains Mono** or **Geist Mono** at weight 400 closely approximates Linear Mono.

## Layout

### Spacing System

- **Base unit**: 4px.
- **Tokens (front matter)**: `{spacing.xxs}` 4px · `{spacing.xs}` 8px · `{spacing.sm}` 12px · `{spacing.md}` 16px · `{spacing.lg}` 24px · `{spacing.xl}` 32px · `{spacing.xxl}` 48px · `{spacing.section}` 96px.
- Card interior padding: `{spacing.lg}` 24px on feature/pricing cards; `{spacing.xl}` 32px on testimonial cards; `{spacing.xxl}` 48px on CTA banners.
- Pill button padding: 8px vertical · 14px horizontal — Linear's compact button spec.
- Form input padding: 8px vertical · 12px horizontal.

### Grid & Container

- Max content width sits around 1280px.
- Card grids are 3-up at desktop, 2-up at tablet, 1-up at mobile.
- Pricing tier grid is 3-up; comparison strip below shows checkmarks per tier.
- Product screenshot panels span full content width — they're the protagonist.

### Whitespace Philosophy

The dark canvas IS the whitespace. Sections separate by lift onto surface-1 panels, not by gaps in white. Within a panel, generous `{spacing.lg}` 24px gaps between content blocks; `{spacing.section}` 96px between sections.

## Elevation & Depth

| Level              | Treatment                                                          | Use                                      |
| ------------------ | ------------------------------------------------------------------ | ---------------------------------------- |
| 0 (flat)           | No shadow, no border                                               | Default for body type, hero text, footer |
| 1 (charcoal lift)  | `{colors.surface-1}` background on canvas, 1px `{colors.hairline}` | Default cards, product panels            |
| 2 (surface-2 lift) | `{colors.surface-2}` background, 1px `{colors.hairline-strong}`    | Featured pricing card, hovered cards     |
| 3 (surface-3 lift) | `{colors.surface-3}` background                                    | Sub-nav, dropdown menus                  |
| 4 (focus ring)     | 2px `{colors.primary-focus}` outline at 50% opacity                | Focused input, focused button            |

Linear's depth is carried by surface ladder + hairline borders. The brand resists drop shadows on dark almost entirely.

### Decorative Depth

- **Product UI screenshots** dominate as decorative depth.
- **No atmospheric gradients, no spotlight cards.**
- **Subtle white edge highlight** on the top edge of lifted panels — gives the dark surface a faint "pixel rendered" feel.

## Shapes

### Border Radius Scale

| Token            | Value  | Use                                             |
| ---------------- | ------ | ----------------------------------------------- |
| `{rounded.xs}`   | 4px    | Small chips, status badges                      |
| `{rounded.sm}`   | 6px    | Inline tags                                     |
| `{rounded.md}`   | 8px    | All buttons, form inputs                        |
| `{rounded.lg}`   | 12px   | Pricing cards, feature cards, testimonial cards |
| `{rounded.xl}`   | 16px   | Product screenshot panels                       |
| `{rounded.xxl}`  | 24px   | Oversized CTA banners (rare)                    |
| `{rounded.pill}` | 9999px | Pricing tab toggles, status pills               |
| `{rounded.full}` | 9999px | Avatar circles                                  |

### Photography & Illustration Geometry

- Product UI screenshots dominate; they sit in `{rounded.xl}` 16px tiles with `{spacing.lg}` 24px outer padding.
- Customer logo tiles render at small sizes (~24px logo height) on `{colors.canvas}` with no border.
- Avatar circles in testimonial cards use `{rounded.full}` at 32–40px sizes.

## Components

### Buttons

**`button-primary`** — Lavender CTA. The default primary CTA across all pages.

- Background `{colors.primary}`, text `{colors.on-primary}`, type `{typography.button}`, padding 8px 14px, rounded `{rounded.md}`.
- Pressed state lives in `button-primary-pressed` (background shifts to `{colors.primary-focus}`).
- Hover state lives in `button-primary-hover` (background shifts to `{colors.primary-hover}` lighter lavender).

**`button-secondary`** — Charcoal button. Used for secondary CTAs ("Sign in", "Read changelog").

- Background `{colors.surface-1}`, text `{colors.ink}`, type `{typography.button}`, padding 8px 14px, rounded `{rounded.md}`. 1px `{colors.hairline}` border.

**`button-tertiary`** — Plain text button.

- Background `{colors.canvas}`, text `{colors.ink}`, type `{typography.button}`, rounded `{rounded.md}`, padding 8px 14px.

**`button-inverse`** — White-on-dark inverse CTA.

- Background `{colors.inverse-canvas}`, text `{colors.inverse-ink}`, type `{typography.button}`, rounded `{rounded.md}`, padding 8px 14px.

### Pricing Tabs

**`pricing-tab-default`** + **`pricing-tab-selected`** — Pill-toggle on `/pricing`.

- Default: `{colors.canvas}` background, `{colors.ink-subtle}` text, rounded `{rounded.pill}`, padding 6px 14px.
- Selected: `{colors.surface-2}` background, `{colors.ink}` text — selected = surface lift.

### Cards & Containers

**`pricing-card`** — Each tier on `/pricing`.

- Background `{colors.surface-1}`, text `{colors.ink}`, type `{typography.body}`, rounded `{rounded.lg}`, padding 24px. 1px `{colors.hairline}` border.

**`pricing-card-featured`** — Recommended tier — surface lift to surface-2.

- Background `{colors.surface-2}`, otherwise identical structure.

**`feature-card`** — Generic feature highlight tile.

- Background `{colors.surface-1}`, text `{colors.ink}`, type `{typography.body}`, rounded `{rounded.lg}`, padding 24px.

**`product-screenshot-card`** — The dominant card type — frames a high-fidelity Linear app UI screenshot.

- Background `{colors.surface-1}`, text `{colors.ink}`, type `{typography.body}`, rounded `{rounded.xl}`, padding 24px.

**`testimonial-card`** — Customer quote with avatar + name + role.

- Background `{colors.surface-1}`, text `{colors.ink}`, type `{typography.body-lg}`, rounded `{rounded.lg}`, padding 32px.

**`customer-logo-tile`** — Small tile in the customer marquee.

- Background `{colors.canvas}`, text `{colors.ink-subtle}`, type `{typography.caption}`, rounded `{rounded.xs}`, padding 16px.

**`cta-banner`** — Closing CTA panel near page bottom.

- Background `{colors.surface-1}`, text `{colors.ink}`, type `{typography.headline}`, rounded `{rounded.lg}`, padding 48px.

### Inputs & Forms

**`text-input`** + **`text-input-focused`** — Form fields on `/contact/sales` and signup overlays.

- Background `{colors.surface-1}`, text `{colors.ink}`, type `{typography.body}`, rounded `{rounded.md}`, padding 8px 12px.
- Focused state retains the same surface; the focus ring is a 2px `{colors.primary-focus}` outline at 50% opacity.

### Status & Build Page

**`changelog-row`** — Each row in `/build` (changelog page) listing version, date, and changes.

- Background `{colors.canvas}`, text `{colors.ink}`, type `{typography.body}`, rounded `{rounded.xs}`, padding 24px 0. 1px `{colors.hairline}` bottom rule.

**`status-badge`** — Small status pill.

- Background `{colors.surface-2}`, text `{colors.ink-muted}`, type `{typography.caption}`, rounded `{rounded.pill}`, padding 2px 8px.

### Navigation

**`top-nav`** — Sticky dark bar with the Linear wordmark left, primary nav links centered, and a `button-secondary` ("Sign in") + `button-primary` ("Get started") pair right.

- Background `{colors.canvas}`, text `{colors.ink}`, type `{typography.body-sm}`, height 56px.

### Footer

**`footer`** — Dense link grid on `{colors.canvas}` with the Linear wordmark left.

- Background `{colors.canvas}`, text `{colors.ink-subtle}`, type `{typography.caption}`, padding 64px 32px.

## Do's and Don'ts

### Do

- Reserve `{colors.canvas}` (#010102) as the system's anchor surface — the faint blue tint is intentional.
- Use `{colors.primary}` lavender ONLY for: brand mark, primary CTA, focus ring, link emphasis.
- Use the four-step surface ladder for hierarchy. Avoid skipping levels.
- Pair display weight 600 with body weight 400 — Linear resists 700+ display weights.
- Apply negative letter-spacing aggressively on display.
- Use product UI screenshots as the protagonist of every section.
- Compose CTAs as `{rounded.md}` 8px corners.

### Don't

- Don't ship a light-mode marketing page.
- Don't use lavender as a section background or card fill.
- Don't introduce a second chromatic accent (orange, pink, green for marketing).
- Don't add atmospheric gradients or spotlight cards.
- Don't pill-round CTAs.
- Don't use `#000000` true black as the canvas.
- Don't combine multiple bright accents in product screenshot mockups.

## Responsive Behavior

### Breakpoints

| Name       | Width  | Key Changes                                         |
| ---------- | ------ | --------------------------------------------------- |
| Desktop-XL | 1440px | Default desktop layout                              |
| Desktop    | 1280px | Card grid 3-up maintained                           |
| Tablet     | 1024px | Card grid 3-up → 2-up                               |
| Mobile-Lg  | 768px  | Pricing comparison becomes accordion; nav hamburger |
| Mobile     | 480px  | Single-column; display-xl scales 80px → ~36px       |

### Touch Targets

- CTAs hold ≥40px tap height across viewports.
- Pricing tab pills hold ≥36px tap height; touch viewports grow to ≥44px.
- Form inputs hold ≥44px tap target on touch.

### Collapsing Strategy

- **Top nav**: links collapse to hamburger below 768px.
- **Card grids**: 3-up → 2-up at 1024px → 1-up below 768px.
- **Pricing comparison**: per-tier accordion below 768px.
- **Display type**: `{typography.display-xl}` 80px scales toward `{typography.display-md}` 40px on mobile.

### Image Behavior

- Product UI screenshots maintain aspect ratio and never crop.
- Customer logos in the marquee may collapse from 6-up to 3-up below 768px.

## Iteration Guide

1. Focus on ONE component at a time and reference it by its `components:` token name.
2. When introducing a section, decide first which surface lift it lives on.
3. Default body to `{typography.body}` at weight 400.
4. Run `npx @google/design.md lint DESIGN.md` after edits.
5. Add new variants as separate component entries.
6. Treat lavender as scarce: brand mark, primary CTA, focus, link emphasis.
7. Lead every section with a product UI screenshot.

## Known Gaps

- The four-step surface ladder values are extracted directly from Linear's `--color-bg-level-3`, `--color-line-tint`, etc. CSS variables; they are Linear's canonical surface spec.
- Form-field error and validation styling is not visible on the inspected pages.
- Light mode is not documented because the marketing site does not ship a light theme.
- Linear's actual product UI uses a richer color-tag palette (red, orange, yellow, green, blue, purple) for issue priorities and project labels — those colors live in the in-product surfaces shown in mockups.
- The custom display, text, and mono families are proprietary; an open-source substitute is acceptable.

## Games area (`/games` and in-game)

The games area deliberately leaves the app's dark editorial system (owner's decision, see `apps/web/PRODUCT.md`) for the games' own bright, playful world. It follows the familiar game-storefront layout at the craft level of a polished console store: featured game up top, a library of game cards, a cast strip.

- **Ground and light:** cool light ground `#eef4fb`, white cards; chosen because invited friends mostly open links on phones in daylight. Never cream or paper tones.
- **Palette (game world):** ink `#1d2147` (text, outlines), ink-soft `#4a5180` (secondary text), sky `#4cc3f0` → sky-deep `#2a8fd6` (hero sky, focus rings, icons), sun `#ffd23f` (primary action only), coral `#ff6b6b` (bomb, danger), grass `#7cc95a` with a two-tone checker as the stage floor. Defined as `--gx-*` variables on the page root in `games-home.tsx`; the in-game palette lives in `src/games/bong-bong-bum/palette.ts`.
- **Type:** Baloo 2 (display, titles, buttons) and Nunito (body), both with full Vietnamese coverage, loaded once from `src/components/games/game-fonts.ts`. Game titles use the in-game logo treatment: sun fill, 4px ink stroke with `paint-order: stroke fill`, solid ink drop of 6px.
- **Shape and depth:** large radii (cards 1.5rem, hero 2rem, buttons pill), soft offset shadows tinted from ink (`0 14px 30px -20px rgba(29,33,71,.55)`); no hard offset block shadows on the hub (those belong only inside the game's chunky UI).
- **Signature:** character art standing on the checkered grass floor under a cloud sky, the same stage used on game cover cards. Character PNGs come from each game's `cast` list in `games-catalog.ts`.
- **Icons:** authored inline SVG, 2.2px rounded stroke; no emoji.
- **Motion:** one moment: hero characters rise in with an expo ease-out, then idle-bob; disabled under `prefers-reduced-motion`.
- **Browser surfaces:** selection in sun/ink, cast-strip scrollbar in sky, focus rings 4px sky with ground offset.

### Loading screens and Cẩm nang (every game)

Every game opens on its own loading screen (`splash.tsx` in the game folder), drawn in that game's world rather than a shared spinner. Each preloads what the game really needs and shows real progress (an easing estimate that stops at 90% fills the gaps), stays at least 1.2 s and at most 8 s, then fades; matches, bots, timers and online rooms only start after it is gone, and all motion is dropped under `prefers-reduced-motion`. Every game also has a "Cẩm nang" button that opens a guide (`guide.tsx`) written from the game's own rules code, plus its characters when it has any.

- **Bomb Arena:** a code-drawn chibi runs along a rope track that fills sun yellow toward the in-game coral bomb, which shakes harder and flashes near the end; progress counts the character PNGs, then fonts. A mint Cẩm nang button sits on both the name screen and home; the guide has a Cách chơi tab (goal, phone and keyboard controls, blast rules, modes, items, scoring) and a Nhân vật tab browsing all 72 characters with the game's own picker and renderer.
- **Sơn Lãnh Địa:** Mochi, Bin, Kem and Bơ paint a small stone-tiled floor outward from its corners while the match's territory bar fills; progress is the 24 character images (reused by the 3D arena) plus fonts. A mint button in the home "Cách chơi" card opens a guide with goal, controls, paintballs and freezes, the four arenas as thumbnails, modes and rules, and the eight-character squad.
- **Vẽ Đoán:** the red marquee sign with its chasing bulb border over a 12-bulb string that lights with real progress (the Lalezar / Be Vietnam Pro faces including the Vietnamese subset, and the QR chunk); near-instant when an F5 re-enters a room. A gold pill at the top right opens seven numbered panels (joining, a turn, pens, guessing, scoring, end, word packs) that reuse the kit's bulb timer, ticket squares and guess feed; its scoring examples call the engine's own scoring functions.
- **Cờ cá ngựa:** a muster screen ("Điểm binh"): four iron banner poles, each house's swallowtail flag hauled up as its quarter of loading finishes, embers rising from a torchlit glow; it waits for the Anton and Barlow Semi Condensed faces and draws the carved board texture in advance. A steel button opens the rules, the four rule toggles with their defaults, the modes and the four houses with banner and a war-horse silhouette traced from the 3D piece.
- **Cờ tỷ phú:** a miniature lacquer-box lid whose 40 squares fill from Xuất phát in their real colours as the fonts and the ten character portraits preload, with a cinnabar token hopping along. A gold-outline button opens lacquer panels with the rules as `engine.ts` applies them, a sample deed card, the upgrade-cost list, bot behaviour, the ten characters and the six seat colours.
- **English Traveler:** an airport departures board whose rows flip from "On time" to a green "Boarding" as the fonts (with the Vietnamese subset) load, over a dashed flight path a plane flies along. A ghost "Cẩm nang · Cách chơi" button on home opens the rules (written from `du-lich/dictation.ts`, with point examples computed by its own scoring) and every word and sentence by topic with a speaker button. No characters.
- **Du lịch Trung Hoa:** 中国之旅 in brush script over a railway track; a jade train runs along it with real progress (the hanzi, Vietnamese and brush faces) and each station it passes is stamped in vermilion. The guide adds how pinyin is accepted (marks, numbers, v for ü, hanzi) and lists all items with pinyin and a speaker. No characters.
- **Ô Ăn Quan:** the engraved wooden name sign over a small wooden board of ten pockets between two oval quan ends; one pebble (white or dark) drops into a pocket for each tenth of progress, which counts only the Paytone One and Quicksand faces with the Vietnamese subset, because the scene is drawn on canvas and the sound is synthesized. A wooden pill on home (and "Cẩm nang" in the match menu) opens a sedge-mat page of planks: a top-down board diagram with each row in its owner's colour, then setup, a turn, capturing, the quan non rule, an empty row and the end of the match, with every number taken from `rules.ts`. No characters.
- **Chicken Shooter:** the banner logo ("CHICKEN" in gold, "SHOOTER" in sky blue, both ink-stroked, over the wooden ONLINE plank) above a gold-filling runway on which the yellow ship flies with real progress, picking up the drumsticks laid along it; progress is the Grandstander and Lexend faces with the Vietnamese subset (40%) and baking the sprite set for this screen size (60%), so the match opens with every sprite ready. A blue "Cẩm nang" pill in the hangar's top bar opens a full-screen page of seven navy panels (controls, the thirteen guns each with its badge and a line on how it fires, drops, the chicken squad, the campaign, the four ships with armour, power and unlock, playing with a friend), every number read from `engine.ts`.

### Cờ cá ngựa (`/games/co-ca-ngua`)

Each game inside `/games` owns its visual world; this one is a Tây Sơn night battlefield (owner's choice) and shares no UI kit with the hub or the other games. Tokens live in `apps/web/src/games/co-ca-ngua/theme.ts` as `--cc-*` variables on the game root; the 3D scene reads the same palette.

- **Ground and light:** night `#0e1013` with a faint ember radial glow at the top of the page; dark because the game is a torchlit scene and the HUD floats over a full-screen 3D canvas.
- **Palette:** armour-plate stone `#1c2025` / `#2a3038`, iron seams `#4a525c`, ash `#9aa2ab` (secondary text), bone `#ece8e1` (primary text), ember `#ff6a1a` → `#b8420e` (primary action, fire, slash marks). House colours as war banners: Đỏ `#e5383b`, Lục `#2fbf71`, Vàng `#f6b81a`, Lam `#3a86ff`, each with a `deep` shade for stained stone. Text on Lục and Vàng is night, on Đỏ and Lam white.
- **Type:** Anton uppercase (headings, numbers, buttons) and Barlow Semi Condensed 500–800 (body, labels), both with Vietnamese coverage, loaded from `FONT_URL`.
- **Shape:** chamfered plates — two opposite corners cut 12px (`CHAMFER` clip-path); buttons are the same blade shape with a 4px inner bottom shade. No rounded cards, no hard offset shadows; depth is the 1px iron inset seam.
- **Components:** `Plate` (stone panel), `Button` (ember / steel / house-coloured Đổ blade), `Banner` (swallowtail flag on an iron pole), `DieFace` (bone die, red 1 and 4 pips), `Toggle` (iron track, ember when on). Icons are authored SVG, 2px square-cap stroke.
- **3D scene (`view3d.ts`, textures in `art.ts`):** carved stone dais on a flagstone field, track in grey stone with visible grain, start cells and home steps stained in house colour, yards as dark stone stained by the house with a house-coloured border; four braziers (additive flame sprites, flickering point lights, rising embers) and waving banners at the corners, pulled inward on portrait screens so all four stay in frame. Pieces are matte painted-iron war horses on lathed iron bases with a glowing house band. Camera is a fixed overview from the device owner's side.
- **Motion:** the die drops from the roller's side and tumbles into the centre; horses hop tile by tile; one authored moment for a kick — sparks, a shockwave ring, a flash, a camera punch and shake, the kicked horse somersaulting home, and an "ĐÁ!" slam in the kicker's colour. Pass-the-phone uses a shield-flip card. All motion and the slam animation are disabled under `prefers-reduced-motion`.
- **Sound (`audio.ts`):** synthesised WebAudio only — war-drum roll, die clatter, hoof per hop, kick impact, win fanfare; mute toggle remembered per device.
- **Browser surfaces:** selection ember on night, caret ember, scrollbar iron on night.
- **Banner:** `public/games/co-ca-ngua/banner.jpg`, rendered from `apps/web/art-source/co-ca-ngua/banner.html` (export commands in the file); no AI imagery.

### Cờ tỷ phú (`/games/co-ty-phu`)

A lacquer box (owner's choice, "Sơn mài vàng son"); shares no UI kit with the hub or the other games. Tokens live in `apps/web/src/games/co-ty-phu/theme.ts` as `--tp-*` variables on the game root; the 3D scene reads the same `PALETTE`.

- **Ground and light:** lacquer black `#120b09` with a faint cinnabar radial glow at the top of the page; the HUD floats over a full-screen 3D canvas.
- **Palette:** lacquer `#120b09` / `#1f1310` (panels), cinnabar `#a3201a` → `#6e130f` (primary action, box sides), gold leaf `#d4a73a` / `#f0cf72` (headings, inlay rules, outlines), eggshell `#efe6d2` (primary text, deed cards), ash `#a8998a` (secondary text), rule `#4a3426`. Eight regional colour bands (Tây Bắc, Vịnh Bắc Bộ, Hà Nội, Cố đô Huế, Đà Nẵng – Hội An, Cao nguyên & biển, Miền Tây, Sài Gòn) and six token colours live in `data.ts`.
- **Type:** Noto Serif Display 600/800 (headings, numbers on the board) and Montserrat 500–700 (body, labels), both with Vietnamese coverage, loaded from `FONT_URL`.
- **Shape:** rounded 6–8px lacquer panels with a 1px gold-leaf inset line; buttons are cinnabar with gold text, solid gold, or a gold outline. Headings sit over a gold rule with a cinnabar inlay diamond. Deed cards are eggshell cards with the region band on top.
- **Components (`kit.tsx`):** `Panel`, `Button` (cinnabar / gold / ghost), `Coin` (player colour ringed in gold), `Avatar` (character portrait in a player-colour ring), `DieFace` (ivory die, cinnabar 1 and 4 pips), `DeedCard` (rent table, house cost, mortgage value), `Segmented`. Icons are authored SVG, 1.8px round stroke.
- **3D scene (`view3d.ts`, textures in `art.ts`, motifs in `motifs.ts`, map in `map.ts`):** lacquer box with cinnabar sides and gold trim on a wooden table. The 40 squares are raised inlay pieces with gold edges: ivory faces for land (region band on the inner edge, name, a gold-and-brown line drawing of the place, price), black lacquer for stations, utilities, Vận may and tax, cinnabar for Lì xì and two corners. All text stands upright toward the fixed camera. The centre is black lacquer with faint mother-of-pearl wave scales, a pearl-chip border between gold rules, gold clouds, the title and an eight-region legend; on it sits an extruded gold-leaf map of Vietnam (Hoàng Sa and Trường Sa as dots) with region-coloured pins and name tags. Owners are a coloured strip on the outer edge, mortgages a dark veil. Buying land raises a thatched hut on it right away; each upgrade grows it: tiled house, two-storey house, three-storey Hội An shophouse, four-storey jade house with a rooftop kiosk, then a three-tier gold-roofed hotel. Stations and utilities get the purchase effect but no building. Tapping a square opens its deed. The camera is a fixed view from the bottom side, framed into the space between the player strip and the action dock.
- **Tokens:** each player picks one of the game's own ten characters (`roster.ts` names, `figures.ts` geometry): Cô Sen (áo dài, nón lá), Ông Phúc (fan), Cụ Đồ (khăn xếp, brush), Bé Tí (flute), Bé Lân (lion-dance head), Anh Biển (oar), Chị Hoa (flower baskets on a carrying pole), Bà Tư (gold purse), Mèo Vàng, Trâu Con. They are built in code from three.js primitives: chibi proportions, glossy black eyes, blush, three-step toon shading and a dark-brown ink outline (inverted hull), so they read as solid 3D figures with real shadows. On the board each stands on a gold base ringed in the player's colour, faces the viewer at rest and its walking direction while moving, breathes gently, and the current player's figure bobs and sways. Portraits for the UI (`Avatar`, picker) are rendered from the same models by a hidden renderer (`portraits.ts`).
- **Motion:** two ivory dice tumble from the roller's square into the sea area of the centre; tokens hop square by square with a squash; buying land or upgrading swoops the camera onto the lot while the old building sinks, the new one rises with an overshoot, dust rings out, gold sparks fly and a "Cấp N" / "Khách sạn" tag floats up (selling reverses it); drawn cards flip in like a lacquer lid opening (`tp-card`). All disabled under `prefers-reduced-motion`.
- **Sound (`audio.ts`):** synthesised WebAudio only — dice on lacquer, step tick, coins, a seal stamp when buying, a stamp plus a pentatonic run that lengthens with each building level (gong for a hotel), a gong when passing Xuất phát, gong and pentatonic run on a win; mute toggle remembered per device.
- **Browser surfaces:** selection gold on lacquer, caret gold, scrollbar rule on lacquer.
- **Banner:** `public/games/co-ty-phu/banner.jpg`, rendered from `apps/web/art-source/co-ty-phu/banner.html` (export commands in the file); no AI imagery.

### Bắn Bi Bá Khí (`/games/ban-bi`)

A dusk martial-arts arena (owner's brief: a fighter who transforms as you clear bubbles fast; the character is original, not a copy of any existing one). Shares no UI kit with the hub or the other games. Tokens live in `apps/web/src/games/ban-bi/theme.ts` as `--bb-*` variables.

- **Ground and light:** ink-violet night `#0a0814` with a violet radial glow top right and a teal one bottom left; dark glass panels `#151127` with a 1px `#3a2f63` line.
- **Palette:** text `#efeaff`, muted `#9b93c4`, ki cyan `#38e8ff` (primary action, aim, timer accents), rage pink `#ff4d8d` (danger line, losing). Bubbles: red `#ff4d5e`, blue `#3d8bff`, green `#3ddc84`, yellow `#ffd23f`, violet `#b06bff`, teal `#2fe0d0`. Six form colours in `forms.ts` drive the ki bar and level names.
- **Type:** Chakra Petch 600/700 uppercase (titles, timer, buttons) and Saira 400–700 (body), both with Vietnamese coverage, from `FONT_URL`.
- **Shape:** buttons are scoreboard plates with two cut corners; panels are rounded dark glass. The ki bar is six segments that fill in each form's colour.
- **Board (`board.ts`, 2D canvas):** bubbles are crystal orbs (pre-rendered sprites: translucent glass body darkening to a thick rim, a glowing ki core, a refraction arc along the bottom, a soft highlight with a four-point sparkle); dotted aim line with wall bounces and a ghost at the landing cell; launcher is a dragon head seen from above, holding the current bubble as a pearl between its jaws (gold head, ivory horns, ki-cyan eyes and whiskers, rage-pink mane), turning with the aim and snapping its jaws open on each shot, with the next bubble beside it; flying trail, burst shards and rings, falling bubbles with gravity; the whole mass slides down continuously with the next row easing in above the top edge under a cyan ki lip; dashed rage-pink loss line.
- **Fighter (`fighter.ts`, three.js):** the scene shows a full-body textured model the owner made in Tripo (`public/games/ban-bi/fighter.glb`, 2 MB: simplified from the 18.9 MB original kept out of git in `art-source/ban-bi/fighter-tripo-original.glb` to 150k triangles with meshoptimizer, textures 2048 px JPEG, meshopt-compressed; no skeleton): golden spiky hair, shouting face, dark sleeveless gi with gold trim, standing on a stone slab sunk just below the ground. The model is fetched once by `hero-asset.ts` (the loading screen preloads it) and parsed with GLTFLoader. Its PBR material is swapped for soft four-step toon shading with the colour map lifting its own baked shadows, a thin ink outline and a ki rim light at a third of the usual strength (its normals are noisy). Hair changes colour with the form (black, blue, violet, gold, ice blue, silver-white): a per-vertex hair mask computed once at load decides what to dye, keeping the texture's shading: the head is split into the colour map's texture charts, hair charts are dyed whole (deep orange included), face charts only where clearly yellow (the brows), mixed charts vertex by vertex, then smoothed over neighbours, so the painted shadows on the skin never take the hair colour. In forms 3 and 4 eleven long, broad locks (built in code, same colour and toon shading, ink outline, ki rim) grow from the nape down to the heels, hanging either side of the body and swaying with the ki, and shrink back in other forms. A vertex wind in the shader makes the hair above the forehead flicker upward like a flame and the pants and sash ripple like cloth, stronger as ki builds and off under reduced motion; the outline moves with it. The whole body breathes, trembles with ki, hops and swells when levelling, leans back to win and bows to lose. Until it loads, or if it fails, the code-built fighter below stands in. The code-built fighter: heroic proportions (about seven heads tall, broad shoulders, narrow waist) built from smooth lathe shapes, toon-shaded with an even ink outline (normal-extruded hull) and a crisp rim light in the ki colour. Hand-painted canvas textures give the face (large slanted eyes with a heavy upper lid, thick brows, a rounded jaw; shouting, grinning and hurt expressions) and the outfit: a dark sleeveless gi with gold trim and flared shoulder pads, a white undershirt in the V, a round chest emblem bearing 霸 (bá, as in the game's name), dark wrist and ankle wraps, a wide dark sash with long tails, baggy pants with painted folds, cloth shoes with thick white soles; when torn, a ripped front showing chest and abs. About forty spiky hair locks in three rings plus bangs, nape and sideburns, swept back at rest, rise upright like a flame as ki builds; a long tail of hair and a red headband with two flying tails (the character's own marks) fly with them. Poses blend joint by joint: guard stance at low ki, a wide charging stance from form 3, a shouting power-up when levelling, a raised fist to win, a slump to lose. Six forms change ki colour, hair colour, torn gi, glowing eyes; effects: flame-tongue aura shader (two layers), smoke rolling around the sides and back at every form, thicker as ki builds and tinted by it, rising sparks, lightning bolts, levitating rocks, glowing ground cracks, halo and a rainbow ki pillar in the last form, all lifted by a bloom pass. Levelling up plays a power pose, shockwave ring, flash and camera shake. Dusk sky with layered ridges and a moon behind a stone arena floor.
- **Guide (`guide.tsx`):** a ghost "Cẩm nang · Cách chơi & 6 cấp nhân vật" button under Vào trận opens the fighter scene live beside six level tabs (each in its form colour); picking a tab switches the fighter to that form, a card lists the ki needed, hair colour, effects and score multiplier read from `forms.ts`/`power.ts`, and picking a tab plays that form's power-up with its sound (back to form 1 plays a short power-down), while the aura loop hums at the chosen form until the guide closes; a mute toggle shares the in-match setting. Below, six rule panels written from `engine.ts`: the scroll and speed-up, aiming, bursts and drops, scoring, charging ki, and a tip.
- **Motion:** on entry a loading screen shows a breathing ki pearl inside two counter-rotating ki rings, the title and the six-segment ki bar filling with real progress (model and fonts), then fades out (at least 1.2 s, at most 8 s; a resumed match only starts its countdown after it). Countdown digits pop in, the form name rises in on change. All motion, shake and flashes are disabled under `prefers-reduced-motion`.
- **Sound (`audio.ts`):** synthesised WebAudio — shot, wall tick, bubble pops that climb in pitch with the combo, falling glass, a background aura loop (an 8-second seamless loop cut on the beat from the owner-supplied Pixabay recording "Super Saiyan base line", `public/games/ban-bi/aura.m4a`, 190 KB AAC; louder, brighter and slightly faster with the level; a synthesised aura hum stands in until it loads), a level-up power-up (the aura loop surges to full and fully open for 1.3 s, with an instant low boom, a crack, a shock sweep, an upward wind rush and electric crackle panned across the ears, all through a generated arena reverb), lightning crackle, win and lose stings; mute toggle remembered per device.
- **Banner:** `public/games/ban-bi/banner.jpg`, rendered from `apps/web/art-source/ban-bi/banner.html`; no AI imagery.

### English Traveler (`/games/english-traveler`)

A passport visa page (owner's brief: learn English by travelling around the world, listening and writing). Shares the dictation play screen with Du lịch Trung Hoa (`src/games/du-lich/run.tsx`, which reads only `--dl-*` variables) and nothing else with other games. Tokens in `apps/web/src/games/english-traveler/theme.ts`.

- **Ground and light:** light, because learners play in spare moments on phones in daylight: security-paper mint `#e9f1ee` with a fine wave guilloche, page white `#fbfcf8` cards, an airmail stripe (red `#d4342f`, white, blue `#1d3f9e`) across the top of the page and the boarding pass.
- **Palette:** passport ink `#16224a` (text), mute `#52607c`, airmail blue `#1d3f9e` (primary action, speaker), airmail red (boarding buttons), good `#1f8a55`, bad `#d4342f`; eight stamp inks, one per city.
- **Type:** Bricolage Grotesque 700/800 (display and the English words being learned), IBM Plex Sans 400–700 (body), IBM Plex Mono 500/600 uppercase only for boarding-pass data (airport codes, flight, gate); all with Vietnamese coverage.
- **Components:** boarding pass with a perforated stub and punched notches holding the start button; entry stamps (double-ruled rounded frame, ARRIVED, city, code and leg number, tilted, ink speckled by a noise mask); topic chips; route of airport codes.
- **Play screen (shared):** score with a streak chip and a floating "+N", five hearts, the leg label (HAN ✈ TYO) and six leg dots; a card with a large speaker and a slow-speech button and a "meaning hint" link (half points, shows the meaning and the letter pattern); one text field that keeps focus all game (Enter checks, Enter continues) so the phone keyboard stays up; feedback inline under the field with the answer, wrongly written words underlined in red, the meaning and a speaker. Arrival between legs is a full-screen stamp slam.
- **Motion:** the departures board flaps on the splash; one authored moment in play, the stamp slamming down at each city; a small shake on a wrong answer. All off under reduced motion.
- **Sound:** synthesised WebAudio in `du-lich/audio.ts` (right, wrong, stamp thud, departure whoosh, end sting); muting turns off effects only, never the voice. Speech is pre-recorded per item (Samantha for English, Tingting for Chinese; `scripts/record-voices.ts`) and played through one shared `<audio>` element (`du-lich/speech.ts`), slowed to 0.65× with pitch preserved for the slow button; the browser's own speech is only a fallback for an item not yet recorded.
- **Banner:** `public/games/english-traveler/banner.jpg`, rendered from `apps/web/art-source/english-traveler/banner.html`; no AI imagery.

### Du lịch Trung Hoa (`/games/du-lich-trung-hoa`)

A travel book on xuan paper with a vermilion seal for every station (owner's brief: Chinese, travelling only within China). Same shared play screen as English Traveler, its own tokens in `apps/web/src/games/du-lich-trung-hoa/theme.ts`.

- **Ground and light:** warm xuan paper `#f3ecdf`, cards `#fbf7ee`, a vermilion band across the top; deliberately warm against English Traveler's cool passport mint.
- **Palette:** ink `#1f1a14`, mute `#6a5e4e`, jade `#1f6b5c` (primary action, speaker, train), vermilion `#c23a22` (seals, the brush title, ticket button, wrong), good `#2e7d4f`.
- **Type:** Noto Serif 700/800 (Vietnamese display), Lexend 400–700 (body and pinyin, full tone-mark coverage), Noto Serif SC 600/700 for every hanzi (standard stroke forms for learners), Ma Shan Zheng brush script only for the title 中国之旅.
- **Components:** a rail ticket (jade header, from Bằng Tường 凭祥 to the first city in hanzi with pinyin and Vietnamese, start button in vermilion); seals (square vermilion, the city's two characters in reversed-out white reading left to right, inner rule, noise-speckled, tilted); a vertical metro-style station list; topic chips.
- **Motion:** train along the track on the splash; the seal slamming down on arrival; shake on a wrong answer. All off under reduced motion.
- **Banner:** `public/games/du-lich-trung-hoa/banner.jpg`, rendered from `apps/web/art-source/du-lich-trung-hoa/banner.html`; no AI imagery.

### Nhà Mình (`/games/nha-minh`)

A Vietnamese townhouse floored in gạch bông (owner's choice, "Gạch bông"): two players on their own phones build one family house on one shared budget. Shares no UI kit with the hub or the other games. Tokens live in `apps/web/src/games/nha-minh/theme.ts` as `--nm-*` variables on the game root; the 3D scene reads the same `PALETTE`, and every tile swatch in the UI is drawn by the same canvas patterns (`tiles.ts`) that texture the 3D floors.

- **Ground and light:** light, because couples and families play in the evening on phones: cement `#d9d4cb` ground with a soft `#e6e2da` radial lift at the top, lime-wash `#f2efe9` panels (cement-deep `#bfb7aa` lines, lime-deep `#e4dfd5` inner fills, white cards). A hoa-thị tile band runs along the top edge of every panel: the home card, the bottom sheet and the share sheet.
- **Palette:** ink `#26221f` (text, selected tabs and chips), ink-soft `#5e554c`, oxblood `#8c2f2b` and teal `#1f5f5b` (players only, see seats), ochre `#d4a039` → `#9c7220` (money and the single primary action, always ink text on it). There is no green in the UI: the "Đã nhận" pill is ink with an ochre check, and the online dot on a player's avatar is ochre (cement-deep when away).
- **Seats:** player A is always oxblood and sits on the left, player B always teal on the right, on every screen. Selection rings on furniture cards and tile swatches use the local player's seat colour. In 3D the furniture deliberately avoids both colours (taupe fabric `#8a7f6e`, sand, clay, wood, with ochre and linen accents), so oxblood and teal always mean "a player".
- **Type:** Josefin Sans 600/700 (house name, title, money figures) and Mulish 500–900 (body, labels, buttons), both with Vietnamese coverage, loaded from `FONT_URL`. Room codes are set with wide tracking (monospace in the join field and share sheet).
- **Shape and depth:** radii 8–14px on fields, cards and buttons, 18px on the top of sheets, pills for chips, tags and the goal line. Depth is soft offset shadows tinted from ink (cards `0 14px 30px -18px`, small controls `0 3px 8px -4px`); the primary button's shadow is tinted from ochre-deep. No zero-blur offset lips. Icons are authored SVG, 1.8px round stroke.
- **Components:** `Primary` (full-width ochre button whose label names the action and its price, `text-wrap: balance`, disabled in lime-deep), `Secondary` (white square, e.g. rotate 90°), `Swatch` (tile drawn from the canvas pattern), `TileBand`, `BudgetRow`, the next-goal pill, room labels (lime pill carrying the room's tile swatch), activity tags (pill in the player's colour).
- **Budget row:** a fixed row of 24 tiles that fills and never overflows. Each spent tile is a real hoa-thị tile in the spender's colourway (A oxblood ground with a teal heart, B the reverse; `seatTileUrl`), laid from that player's side; unspent tiles are bare cement outlines. The two players, with what each has spent, flank the remaining money above it.
- **Next goal:** a translucent lime pill floats at the top of the 3D stage on every tab: goal name, ochre progress squares, reward; tapping it opens the Mục tiêu tab. Toasts (the other player arrives, a goal is finished) take its slot for a moment instead of covering it, and the camera reserves 44px (`insetTop`) for it.
- **Layout:** phone is top bar, then the 3D stage, then a bottom sheet capped at 45dvh (tabs Xây, Sàn, Nội thất, Mục tiêu, one primary button at the foot, with a lime fade above the footer so the last row of items is not cut off). From `md` the sheet becomes a 400px right column. Top bar: the house name and the room-code chip share the first row (the code is a share action, so it sits beside the house it shares); player A, the remaining money and player B flank the budget row beneath, which needs the full width. This replaces the brief's "A left, code centre, B right" and is the intended layout.
- **3D scene (`view3d.ts`, three.js):** a cutaway house on a cement lot: lime-wash walls with cement-deep caps, and the rim walls facing the camera drop to a stub as it orbits. Floors carry each room's gạch bông texture. While a piece is being placed the rest of the house dims (material colour ×0.3, linear, about 40% darker to the eye). Ghost pieces are seat-coloured with an emissive glow so they read on the dimmed house; footprint frames sit on a wider lime halo so an oxblood frame still reads on oxblood tile. Only the other player's activity tag is shown. The camera fits by projecting the lot's eight corners and centring them vertically in the space under the goal pill. Furniture card thumbnails are rendered once from the same `buildKind` models and lights (`furnitureThumbs`).
- **Motion:** almost none: drag to orbit, pinch or wheel to zoom; the only authored loop is the connecting screen's tiles bobbing in turn, off under `prefers-reduced-motion`. No sound.
- **Browser surfaces:** selection ochre with ink text, caret oxblood, focus ring 2.5px ink with 2px offset.
- **Banner:** `public/games/nha-minh/banner.jpg`, rendered from `apps/web/art-source/nha-minh/banner.html` with the game's own 3D scene built by real rules in `banner-scene.ts` (export commands in the file); no AI imagery.

### Ô Ăn Quan (`/games/o-an-quan`)

A sunny home courtyard (owner-pinned from a reference image): a carved wooden board on a sedge mat with a red woven border, titles and buttons as carved wooden signs. Two players share one device lying flat between them. Shares no UI kit with the hub or the other games. Tokens live in `apps/web/src/games/o-an-quan/theme.ts` as `--oq-*` variables on the game root; the 3D scene reads the same `PALETTE`, and the wood grain, mat weave, flagstones and basket weave are drawn once on canvas (`art.ts`) and used both as 3D textures and as the CSS backgrounds of the UI (`--oq-wood-img`, `--oq-mat-img`), so a plank on screen is the same wood as the board.

- **Ground and light:** warm daylight. The mat (`.oq-mat`, straw `#d8b46a` weave with a red `#b8322a` border) is the ground of the splash, home, guide and end screens; behind it the 3D courtyard of rose-earth flagstones fades into a `#ead2b4` haze. Neutral tone mapping keeps the honey wood and the red border from washing out.
- **Palette:** wood `#c98a4b` (light `#dda468`, deep `#a86a34`), rim `#7a4a22`, carved text `#5b3214`, light text on dark wood `#fff4dc`, straw `#d8b46a` → `#b8924a`, mat border `#b8322a`, pebbles white `#efe8da` and dark `#2d2723`, quan stone slate `#5b626c`, courtyard `#cdb58c`. Player A red `#c0392b` (deep `#8e2418`), player B leaf green `#2f7a3b` (deep `#1f5528`). There is no blue anywhere.
- **Seats:** A is always red and B always green, on every screen, in the name dots, the "Lượt bạn" tag, the legal-pocket outlines in 3D, the sow arrows and the guide diagram. On a portrait phone the match UI is laid out landscape and rotated 90°: A sits at the left edge, B at the right. On landscape screens A is at the bottom and B at the top. Every label turns to face its owner: B's plank is rotated 180°, pocket counts turn toward their row's owner, the quan counts follow the board's long axis.
- **Type:** Paytone One (signs, titles, counts, scores) and Quicksand 500–700 (body, labels, buttons), both with Vietnamese coverage, loaded from `FONT_URL`. Text on wood is carved: `.oq-carve` (`#5b3214` with a light 1px lip) for labels, `.oq-engrave` (darker, with a shadow above and a highlight below) for the cut-in name sign.
- **Shape and depth:** every surface is wood. `.oq-plank` is the wood texture under a soft top-light gradient, a 3px rim border, radius 18px (14px on seat planks, pills on round buttons and arrows), an inner bevel highlight and a soft brown drop shadow. `.oq-sign` cuts the corners as an octagon with an inset carved frame; `.oq-sign-wrap` carries its drop shadow. The quan non toggle is a wooden knob in a carved groove that turns red when on. Icons are authored SVG, 2.4px round stroke (`icons.tsx`).
- **Components:** `Plank`, `WoodButton` (big variant in Paytone One for the single start action), `RoundButton` (44px wooden disc), `MenuItem`, `SeatPanel`, pocket count tokens (`.oq-token` light pill with carved digits; `.oq-token-empty` paler when the pocket is empty; a small slate oval marks a quan still in place) and the two sow arrows (wooden pills bordered and inked in the owner's seat colour).
- **Seat planks:** one per player along their own edge: initial in a seat-coloured disc, name, "Lượt bạn" tag on their turn, a one-line prompt, and on the right the pebbles eaten (with quan and debt when there are any). 54px tall on phones, 74px when the screen's shorter side is 600px or more (larger text and counts too). The plank of the player who is waiting takes `.oq-quiet` (`saturate(.75) brightness(.92)`).
- **Focus on a choice:** choosing a pocket quiets the rest of the board: the other count tokens switch to `.oq-token-dim`, a desaturated tint with a muted rim and no shadow (a colour change, not alpha), and two wooden arrow pills appear either side of the chosen pocket, facing its owner.
- **Layout:** home is the octagonal name sign at the top (with Games and Cẩm nang pills above it), the board in the middle, and one plank at the foot with the two names (each with its seat dot), the quan non toggle and the start button; a saved match offers resume beside "Ván mới", which asks "Bỏ ván dở, chơi lại từ đầu?" before discarding it. The match is full-screen 3D: the two seat planks on the players' edges and a rail at the short-edge centre holding menu, zoom in, zoom out and recenter. The menu plank lists Cẩm nang, sound and "Về màn đầu (giữ ván)"; "Ván mới" sits alone below a dashed rule and asks "Bỏ ván này, chơi lại từ đầu?" before it acts. The end card is a plank over the board with the winner, both scores, Ván mới and Về màn đầu.
- **3D scene (`view3d.ts`, three.js):** one scene behind every screen, only the camera changes. The board is real extruded geometry: a wood top with twelve pockets cut through it over a solid dark base that forms their floors, 5 pockets per row (the real rule, not the 6 in the reference) and oval quan ends. Pebbles are glossy white and dark stones placed in 13 dice-order spots per pocket, layering upward; each quan is one large slate stone. Each player's woven bamboo basket sits at the end of the board on their right, and captured pebbles fly into it. A sành jar and leaf clumps stand off the mat, seen only in the tilted home view. The camera fits by projecting the board-and-baskets bounds and centring them in the space left by the UI insets (seat planks and rail): near top-down for play so both players can read it, tilted for home. The fog's near and far scale with camera distance, so it softens the courtyard edges and never reaches the board.
- **Motion:** each pebble is sown one by one and captures fly to the basket (tapping the board during a move speeds it up); the splash pebbles drop with a small overshoot; buttons press down 2px. Drag to orbit, pinch or wheel to zoom within limits. Authored motion is off under `prefers-reduced-motion`. Sound is synthesized with WebAudio (pebble clicks, a handful picked up, a low knock at the end of a turn, pebbles into the basket, a pentatonic flute at the end), with a mute switch in the menu.
- **Browser surfaces:** selection red with `#fff4dc` text, caret red, focus ring 3px `#fff4dc` with a `#5b3214` halo, scrollbars wood-deep on straw.
- **Banner:** `public/games/o-an-quan/banner.jpg`, the owner's own image (`apps/web/art-source/o-an-quan/banner-source.webp`, 1536×1024) cropped to 16:9 with ffmpeg (`crop=1536:864:0:36,scale=1280:720`, noted in `games-catalog.ts`). The two children appear only on the banner, never in play.

### Chicken Shooter Online (`/games/chicken-shooter`)

A purple-blue cartoon cosmos pinned by the owner's banner: chicken pilots in sharp-nosed toy fighters blast a squad of angry jet-pack chickens, every control a glossy capsule outlined in thick ink, wooden planks for labels. The pilots, ships, chickens, names and levels are original (drawn by the build in SVG); this is not Chicken Invaders art, only the genre's loop. One player, or two friends on their own phones in co-op (the host runs the match on the shared PeerJS layer). Shares no UI kit with the hub or the other games; the shared classes live in `apps/web/src/games/chicken-shooter/theme.ts` (`CSS`, on `.cs-root`).

- **Ground and light:** dark, because the whole game is space: `.cs-root` is a `#0c0a3e` → `#1d1470` → `#2a1a8a` → `#0e2f8f` gradient. Off-match screens (hangar, lobby, guide) sit on `SpaceBackdrop`: blurred nebula clouds, a blue planet, a ringed lilac planet, four-point sparkles and a moon dome at the foot, drawn at its own size (`xMidYMax meet`) and overflowing sideways so a landscape screen shows more stars instead of a giant moon.
- **Palette and roles:** blue capsule `#3d86ff` → `#1d4fc9` with navy `#0b1650` rim is every secondary action and HUD readout; gold `#ffe27a` → `#ffb514` with brown `#6a3200` rim is score and selection (the score capsule, the selected ship card, the selected mode tab, the missile count badge); red `#ff3b2f` with `#5a0d08` rim is the one primary action per screen (Vào trận, the missile button, Chơi tiếp and Chơi lại). Wood `#e0a463` → `#b9773a` with `#5a2a00` rim and `#3a1800` text is for labels only (ONLINE, Chương N, Phòng chờ). Panels are translucent navy `rgb(11 22 80/.72)` with a `#3d86ff` border.
- **Type:** Grandstander 800/900 (logo, capsules, buttons, numbers) and Lexend 500–800 (body), both with Vietnamese coverage, from `FONT_URL`. `.cs-logo` is the banner title: Grandstander 900, 3px ink stroke with `paint-order: stroke fill`, a solid drop in the rim colour, gold `#ffc21a` (blue `#4fc8ff` with navy stroke for the second word).
- **Shape and depth:** `.cs-cap` is a pill with a 3px ink rim, an inner top gloss and bottom shade, a 4px solid lip in the rim colour and an ink text shadow; `.cs-gold`, `.cs-gold-dark` (dark text, for small badges and tabs) and `.cs-red` (4px rim, 6px lip) recolour it; `.cs-plank` is the 10px-radius wooden tag; `.cs-panel` the navy card (22px). The solid lip is the banner's glossy toy depth and belongs only to these capsules. `.cs-press` sinks 3px on press. Arrows are the authored `Chevron` SVG (3.2px round stroke), never ‹ › characters; item icons are symbols from the sprite set.
- **Specificity rules (do not "tidy"):** the heading colour reset is `:where(.cs-root) :where(h1,h2,h3)` and the disabled dimming is `:where(.cs-press:disabled){opacity:.5}`, both at zero specificity so Tailwind utilities win (gold logo headings; the locked ship card's `disabled:opacity-100`, which dims only its art under a "Qua chương N để mở" veil).
- **Sprites (`sprites.ts`):** one SVG `DEFS` string of gradients and symbols (pilot face, eggs, thirteen gun badges generated from `GUN_COLORS` (round, the gun's colour with a light top and dark rim, a white pictogram of how it fires; the same table colours its bullets and the HUD gun capsule), the gold comet bolt, bubbles, item icons, drumstick, feather, Santa hat) plus the four ships, generated by `ship()` from one fighter template (pointed nose, faceted hull with a darker right half, split tail fins, angular engine nacelles, the pilot in a teardrop canopy; per ship only the hull colour and wing cut differ: yellow swept blades, blue broad serrated armour, red square wings with tip cannons, purple forward-swept wings with canards; the owner asked for sharp, not round), and the chickens, generated by `hen()` from one template so they stay one family: round body and big head outlined in a darker shade of their own colour (no black ink, softer than the UI), wide spread wings, big round eyes, a three-lobed red comb, orange feet. Plain hens come in six tints (white, blue, purple, yellow, pink, green; cosmetic only, `TINTS`, picked by enemy id); the egg-aiming hen wears black shades and frowning brows; the tough hen a blue antenna helmet over its comb; the boss is the Chicken King (crown, shades, gold-trimmed red cape), and on Noel chapters wears a Santa hat and white-trimmed cape. Every chicken has a level-wing and a raised-wing pose (`-up`) that the field alternates to flap. Each is baked once to a canvas at the screen's scale (bucketed to 0.5, shared by the splash and the match); the hangar and guide place the same symbols straight into the page as `<use>`.
- **Field (`render.ts`, 2D canvas):** a 360×640 logical field scaled to fit and pinned to the bottom; the DOM HUD takes the space above. The static sky is cached per screen size and chapter: four rotating purple-blue tints, nebula clouds, the blue and ringed planets, a moon horizon with craters following its curve. Three layers of drifting stars. Guns draw differently: Tia vàng fires gold comet bolts in a fan, drawn so the bolt's head sits on the shot's position (`BOLT_TAIL`) and rotated along its velocity; Laze xanh is one continuous green beam from the nose to the top of the field (three additive layers, width from `beam(level)`); Sét xanh is a white-blue zigzag (three strokes) through the chickens it chained, re-jagged every frame and straight under reduced motion; the other ten guns' bullets are drawn straight on the canvas (`shot()`) with flat shapes only, since rapid-fire guns put a hundred on screen: a soft halo in the gun's colour, then a heavy capsule (Pháo), a short or 70px streak (Liên thanh, Ray), an icicle pointing along its flight (Nhũ băng), a ringed orb (Plasma; Siêu cầu adds a marching dashed ring), a spinning four-point star (Đạn nảy), glowing dots (Đom đóm, Sóng ngọc, shards) or a rolling red-and-white peppermint (Súng kẹo, no halo); kills explode as a lumpy fireball (a few radial-gradient fire puffs, white-yellow core to transparent red rim), grey smoke rising after, an even ring of orange embers and feathers; hits flash an eight-ray lens flare; the boss and the missile blast use the same explosion at ~3× with a shower of five-point gold stars (pickups throw a few of those stars too). Noel chapters switch to a colder sky and pale moon, falling snow, Santa hats on the hens and the Noel boss.
- **Campaign (`engine.ts`):** 20 chapters of 10 waves, wave 10 a boss; every 5th chapter is a Noel night (`isNoel`, `NOEL_EVERY`), which extends the brief's single Christmas chapter 5. Difficulty follows `tier()`: one step per chapter to 5, then 0.35 per chapter, so chapter 20 stays beatable; do not "simplify" it to `chapter - 1`. Progress, ship and best score are saved per device (`store.ts`).
- **HUD (`battle.tsx`):** top row lives capsule, wide gold score capsule, pause; second row the wooden chapter-and-wave plank and the drumstick capsule (drumsticks toward the next missile), plus the partner's name and lives in co-op. Bottom left the gun capsule (its badge, name, ten gold level pips); bottom right the 76px red missile disc with a gold count badge. The ship's vertical travel is clamped to `SHIP_MIN_Y` (42% of the field) … `SHIP_MAX_Y` (`H − 128`) so its ~90px body (sprite width 74) never slides under that bottom row; change both together.
- **Hangar and lobby (`screens.tsx`):** banner logo, Một mình / Chơi với bạn tabs, the ship on a slow bob between two chevron buttons, its stats, a four-card ship picker (purple unlocks after chapter 2), a chapter stepper of two blue chevrons around the wooden "Chương N" plank (a Santa hat on Noel chapters), and the red Vào trận. The lobby shows the room code and a QR in a navy panel, two seat panels and a red start.
- **SVG in markup:** coordinates computed in render code (`SpaceBackdrop` stars) are rounded to one decimal (`r1`), because long floats can print a different last digit on server and client and break hydration.
- **Motion:** ship bob in the hangar, `cs-pop` for wave and chapter titles, `cs-press` sink; these CSS motions are off under `prefers-reduced-motion`, and so are the canvas screen shake and the full-screen white flash on missile blasts and deaths (`render.ts`). Sound (`audio.ts`) is synthesised WebAudio only (shots, hits, kills, eggs, pickups, drumsticks, level-up, missile launch and blast, boss alarm, wave and chapter jingles), mute remembered per device.
- **Browser surfaces:** selection `#ffc21a` with `#2a1300` text, focus ring 3px `#ffd23d` with 3px offset.
- **Banner:** `public/games/chicken-shooter/banner.jpg`, the owner's own image (`apps/web/art-source/chicken-shooter/banner-source.webp`, 1672×941) cropped to 16:9 with ffmpeg (`crop=1672:940:0:0,scale=1280:720`, noted in `games-catalog.ts`). It pins the world; the game's characters are drawn by the build, never cut from it.
