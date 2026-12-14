# Design System

All tokens are defined once in `src/styles/global.css` (`@theme`) and mirrored for 3D code in `src/config/brand.ts`.

## Colour

| Token | Hex | Use |
| --- | --- | --- |
| `navy` | #252044 | Headings, primary buttons, ATM enclosure |
| `navy-deep` | #17142C | Footer, intro curtain, shadows |
| `navy-soft` | #3a3466 | Secondary navy surfaces |
| `copper` | #D99450 | Highlights, data flows, accents |
| `copper-light` | #EDB579 | Ribbons, glows, gradients |
| `copper-ink` | #9a5b22 | Copper text on light backgrounds (passes contrast where #D99450 does not) |
| `ivory` | #FAF9F6 | Page background |
| `mist` | #EDEDF2 | Panels, light grey surfaces |
| `ink` / `ink-soft` | — | Body text and secondary text |
| `status-ok` | #3f8f6b | Operational |
| `status-warn` | #c7791f | Warning |
| `status-off` | #b8433b | Offline |

The status colours are muted on purpose so they sit with the brand palette. Every status is also given as text, never by colour alone.

**Logo:** the brand palette comes from the brief. The supplied logo file was empty, so the palette could not be checked against it. Once the real logo is configured (see README, "Brand"), compare its navy and copper values with the tokens above and adjust `global.css` and `brand.ts` if they differ.

## Typography

- **Space Grotesk** (variable): display and headings, `font-display`.
- **Inter** (variable): body text and UI.
- Scale: `display-xl` clamp(2.6rem, 5.6vw, 5.9rem) · `display-lg` for section titles · `lead` for intro paragraphs · `eyebrow` (uppercase, tracked, copper-ink) above headings.

## Layout

- `container-x`: max-width container with responsive side padding.
- Wide whitespace: sections use `py-24` on mobile and `py-32`–`py-36` on desktop.
- 3D stages run full-bleed. Text panels float over them on desktop and stack below them on mobile.

## Surfaces

- White and ivory cards with soft shadows (`--shadow-soft`, `--shadow-lift`).
- Light translucency (`bg-white/85` + blur) only for panels that sit over 3D. Glassmorphism is not used elsewhere.
- `DemoBadge`: a copper-tinted pill on every simulated or conceptual element.

## Motif: the two curves

The logo's two curves become:
- Intro: navy and copper SVG ribbons draw in, then the curtain lifts.
- Hero and story: flat 3D `FlowRibbon` meshes that twist around the ATM.
- City, AI: copper `DataStream` tubes with travelling light pulses.
- Closing: four ribbons that meet behind the logo.

## Motion

- Easing: `--ease-out-expo`-style curves for reveals and damped springs (`damp`) for the 3D cameras.
- Text reveals: line masks (`[data-reveal]`) and fades (`[data-fade]`), triggered once.
- `prefers-reduced-motion`: Lenis is off, the intro shortens to a 0.3 s fade, floating and parallax stop, and scroll scenes jump to stable poses.

## Accessibility

- Skip link, landmarks, `aria-labelledby` on every section.
- Visible focus rings. Every hotspot, terminal and AI use case can be reached by keyboard (DOM buttons mirror 3D items).
- The mobile menu traps scroll and closes with Escape. Dialogs use the native `<dialog>` element.
- The language switch sets `<html lang>`.
