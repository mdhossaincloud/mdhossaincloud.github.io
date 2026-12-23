# Decisions

## v7 "Person, signal, proof" (24 December 2026)

**Why.** On a phone the v6 home page was about 40 screens long, hid the portrait, stacked 18 project cards one under
another, and a floating button covered the text on every screen.

**Idea.** The portrait breaks into its own pixels, which travel down the page and become the figures from the CV.
Light page and restrained blue stay as in v6. No figure, client or claim was added or changed.

**Six moves.** Particle story (`story.js`), word-by-word headlines, stacked skill cards (phone), swipe decks with depth
(phone) or a pinned sideways gallery (wide), the server rack walk (v5, kept), theme change that opens as a circle.

**Phone.** Bottom dock replaces the header menu button and the floating button. The menu is a sheet in thumb reach.
Services are an accordion, long duty lists open on request.

**Choices that are easy to undo by mistake**
- `.motion` on `<html>` is set in the head only when WebGL exists and reduced motion is off. If WebGL then fails to
  start, `story.js` adds `.nogl` and keeps the pinned layout with plain type. Removing `.motion` at that point made
  Chrome count a layout shift of 0.7.
- Anything that follows the scroll writes only when its value changes and only near the screen. The timeline fill is its
  own element because an inherited custom property restyled the whole list on every frame.
- Decks get `perspective` only while `.near` is set: each card with depth costs a layer.
- Bengali pages preload one Hind Siliguri weight, not two, so the photo is not kept waiting.
- No Lenis or GSAP: the site keeps its rule of no runtime dependencies.

**Portrait.** `hossain-cutout*.webp` is `hossain-portrait.jpg` with the grey background removed. The face is untouched.

**Research.** The Refero subscription was inactive, so no Refero reference was used.

**Measured** (Lighthouse, simulated slow phone; v6 live, v7 on a local compressed server): home 97 -> 97-99, Bengali
86 -> 89-96, desktop 100 -> 100, accessibility 100. Phone length 39.8 -> about 28 screens at 390 x 844, tap targets under 40 px
62 -> 4.
