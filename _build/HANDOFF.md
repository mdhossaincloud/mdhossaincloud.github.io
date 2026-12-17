# Handoff: portfolio state on 2026-12-17

For the next working session. Read this first, then `README.md`.

## Where things stand
- `main` is production (GitHub Pages) and is at v6.3: executive light design, 9 languages,
  Career Hub, 8 own projects, 7 client projects, true-to-shape 3D devices.
- Edit sources in `_build/pages/` and `_build/i18n/`, run `python3 _build/build.py`
  (needs `pip install markdown`), commit sources and generated files together.
- Every home-page string must exist in all 9 language files. English is the fallback.

## Owner decisions to respect
- Fixible IT is co-founded (started 2022, company with a business partner late 2023).
  Never write "founder" alone or "investor".
- CCNA is a training course certificate, not the Cisco certification.
- Client work order on the home page: MNS first (wide card, small preview), then Salman
  Print Media, KRKM (Bengali screenshot), Alif Embroidery (now "Live", owner 2026-12-17),
  English Hero, Carnation, Modina.
- Not to be shown: Vaporizer BD, data-recovery-dhaka, saber-campaign, and minor work
  (BSM brand book, Dubai Gas & Rice assets).
- Client permission is no longer a separate step (owner decision 2026-12-17, recorded in
  `fixibleit-web/content/site.ts`). The owner chooses what is shown.
- Only the owner's own work is shown as portfolio. Third-party templates or sites are not
  presented as his projects.

## Career Hub
- The job search launcher (search by role and country) was moved off the Career Hub on 2026-12-17 (owner decision: employers should not see it). It now lives at `career/search/` (`_build/pages/career-search.html`): no page links to it, it is `noindex` and not in the sitemap. It is unlisted, not secret: the repository is public.
- The "How my job search is run" section (career-ops pipeline steps) and its optional `career/pipeline.json` snapshot were removed from the Career Hub on 2026-12-17 (owner decision: employers should not read that applications are produced by an automated agent). Do not re-add it.

## Status wording
- "Live" is used where the owner has confirmed a public address: KRKM (krkamilmadrasah.com), and since 2026-12-17 MNS Int. Clothing (mnsint.net), Salman Print Media (salmanprintbd.com) and Alif Embroidery Village (almbd.com). The three new addresses were given by the owner; they could not be opened from the build session (network policy), so nothing about their content was checked.
- Finished work without a confirmed public address is "Completed" (English Hero, Carnation, Modina). If the owner supplies their addresses, switch them to "Live" and add the link on `projects/client-work/`.

## Open items
- Accessibility and Lighthouse audit done 2026-12-17 and re-verified. axe-core on 8 pages x light/dark x 390/1440: 0 violations at rest (it reports the header name only while it fades after a scroll; that is a transition, not a colour problem). Text contrast was also computed by script for every text node (axe cannot judge text over gradients): all pass; the portrait caption sits on the dark part of the photo. Keyboard: language menu, mobile menu, Career Hub tabs, Device Explorer and contact form all work. Fixed: pipeline list semantics, brand link name, RAID tool `<dl>`, scrollable port list focus, footer binary strip (CSS content), and a layout shift on `/bn/` mobile (CLS 0.115 to 0) by preloading the 600 weight of Hind Siliguri. Lighthouse local, before to after: accessibility 94-97 to 100; performance 98-100 unchanged (`/bn/` mobile 86 to 96); best practices and SEO 100. Not measurable locally: GitHub Pages caching and compression.
- Device Explorer is translated (2026-12-17): names, part names and both explanations live in `js.dx` of each `_build/i18n/<lang>.json` (12 devices, 81 parts). English in `assets/js/explorer.js` is the fallback and `en.json` holds a copy; when a part's English text changes, update `js.dx` in all 9 files. Translations were machine-drafted, checked for structure and label fit in all 9 languages at 390/768/1440, and spot-read in Bengali; not reviewed by native speakers of the other languages. Part names must stay short: long ones are cut off at the right edge of the diagram.
- Screenshots added 2026-12-17 for Fixible OS (fresh dev DB, zero figures), OneDesk and Cheque Writer (seeded placeholder data only), in `assets/img/work/` and on the three project pages. On the home page only the wide Fixible OS card carries an image; on the small cards the screenshots were unreadable and made the grid uneven. OneDesk Business (Android): its repo holds no screenshots, so none were added. Cheque Writer shots needed a lower-case `logo.png` copy locally (Linux is case-sensitive; the repo has `Logo.png`) — harmless on Windows.
- Concept site (2026-12-17): "Kashful Diagnostic & Consultation Centre", an invented clinic built on Fixible Web Engine (source: `fixible-web-engine`, branch `claude/clinic-concept`, route `app/(clinic)`). A static export lives in `concepts/kashful/` (EN) and `concepts/kashful/bn/`. Do not edit it by hand: rebuild it with the recipe in the engine's `DECISIONS.md` and copy `out/` here. `_config.yml` lets Jekyll publish its `_next/` files; `_build/` stays unpublished (checked with a local Jekyll build). Home page: it is a card in the own-projects grid ("Kashful Diagnostic Centre"), status "Ongoing project"; the owner did not want a separate concept section. It is not listed under client work, because it is not a client. Owner decision: no demo/concept wording on top of the concept page; only the footer line, the form confirmation and `noindex` say it is not a real centre. Photos are Wikimedia Commons stock (credits in the footer and in the engine's `public/clinic/SOURCES.json`).
- Two more concept ideas were proposed and not built: a garments exporter site and a restaurant site.
- The owner's PC folder `C:\Users\mdhos\mdhossaincloud.github.io` holds old uncommitted
  "v10" work based on a November commit. Do not push from it; pull `main` instead.

## Related repositories
- `job-hunting-hq`: `cv.md` is the master CV facts file; `output/Md_Hossain_CV_Master.pdf`
  is the one-page CV, the same file as `cv/MD_Hossain_CV.pdf` here.
- `VideoSeries`, branch `claude/intelligent-ritchie-hdgnrg`, folder `cv-build/`: the CV's
  HTML source.
