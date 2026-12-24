# Decisions

## v8 "Studio and career line" (25 December 2026)

**Why.** Hossain: the opening is too casual, and more animation does not mean more professional. What made it casual: the
surname as a poster wall behind the head, a portrait that crumbled into dots, a slogan where the job title belongs, the best
proof one and a half screens down as glitter shown one number at a time, bare years larger than job titles, three typefaces.

**Rejected on the way.** A solid cobalt first screen (commit `74e2401`): Hossain found the blue strange and had not asked for
it. Do not bring blue back as a background.

**Ten profiles opened before the second version** (Refero had no active subscription): Dennis Snellenberg, Tobias van Schneider,
Rauno Freiberg, Bruno Simon, Brittany Chiang, Lee Robinson, Troy Hunt, Simon Sinek, Adam Grant, Peter McKinnon. Rated first for
this job: Dennis Snellenberg, for a real studio portrait, a large name and almost no colour. Its gaps: a loader, a moving name
that cannot be read at a glance, no proof, no contact button. None of the ten shows a career to scale on its first screen.
Nothing of his layout, moving name or flat grey was taken over.

**Idea.** One studio picture on graphite, lit from behind the person. Across its foot his career is drawn to scale, July 2018 to
the day of the build: running jobs run off the page, the two parallel roles are visible at once. Under it the five CV figures.

**Rules**
- Colours: graphite, white, paper and one accent, petrol `#0d6470`. In Experience, running jobs are dark and past jobs light.
- One headline typeface, Archivo. Newsreader and its file are gone.
- One movement: the career line draws itself once in 0.9 s. Headline reveals, leaning cards, turning decks, count-up figures,
  magnetic buttons, sticky job slabs and `story.js` were removed.
- `--pw` sizes the portrait from the free height, so the career line passes below the chin on every screen. Check a 1366 x 650
  window after any change there.
- `.o-pic` has `contain: size`: the text sets the height of the opening, never the photo.
- The slogan (`hero.h1a`, `hero.h1b`) is no longer shown; the strings stay in the language files. No fact, figure or link changed.
- `{{months}}` moves with the build date, so the career line stays right when the site is rebuilt.
- `og-card.png` and the touch icon come from `_build/tools/make_cards.cjs`; run it again when the opening changes.

**Measured** (Lighthouse, simulated slow phone, local compressed server): home 99, Career Hub 100, desktop 100, accessibility 100.
Bengali home 80 to 92 against 76 to 87 for v7 in the same session: the first layout of the long Bengali page takes most of the
processor time. axe: no violations on 5 pages x light/dark x 390/1440. Checked in Chromium and WebKit, not on a physical iPhone.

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

- `overflow-x: clip` sits on `body` only. On `html` as well, the menu's scroll lock makes `body` its own scroller and the
  sticky header jumps away.
- The dimmed area behind the menu is a real element, so a tap there never reaches a link underneath.
- `env(safe-area-inset-bottom)` stays out of layout heights: it changes when a phone's toolbar hides.

**Second round, after two independent reviews.** Order is now story, about, experience, availability, expertise, projects,
labs, contact, because recruiters found the availability facts 21 screens down. The Device Explorer and the rack open
on request (or when a link points at them). On phones long texts open with "Show all" and the menu carries the CV. On wide
screens the contact button moved into the header and nothing floats over the text.

**Third round: weight.** Hossain found it too light, so a design review and a design check followed. Section headlines are
now Archivo 700 in one voice; Newsreader stays for the hero sentence and the About paragraph. Experience is one full-screen
slab per job led by its year, Career & availability is one teal field led by the target roles, the About quote sits on cobalt, Services is a
giant index. Projects, About's opening and the Knowledge Hub stay on calm paper so the heavy moments land.
- Year slabs are sticky. A keyboard user can focus something in a slab that lies under the next one, so `v7.js` scrolls to
  the place where that job is on top.
- `[data-tone]` tells the header which colour to take; the last matching element in the page wins, because slabs overlap.
- The four skill cards get equal heights in script: a taller one would leave the stack before the others.

**Portrait.** `hossain-cutout*.webp` is `hossain-portrait.jpg` with the grey background removed. The face is untouched.

**Research.** The Refero subscription was inactive, so no Refero reference was used.

**Measured** (Lighthouse, simulated slow phone; v6 live, v7 on a local compressed server): home 97 -> 97-98, Bengali
86 -> 92-97, desktop 100 -> 100, accessibility 100. Phone length 39.8 -> 25.6 screens at 390 x 844, tap targets under 40 px
62 -> 2. Checked in Chromium and in WebKit (Playwright on Windows), not on a physical iPhone.
