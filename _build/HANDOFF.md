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
  Print Media, KRKM (Bengali screenshot), Alif Embroidery (status "Ongoing project"),
  English Hero, Carnation, Modina.
- Not to be shown: Vaporizer BD, data-recovery-dhaka, saber-campaign, and minor work
  (BSM brand book, Dubai Gas & Rice assets).
- Client permission is no longer a separate step (owner decision 2026-12-17, recorded in
  `fixibleit-web/content/site.ts`). The owner chooses what is shown.
- Only the owner's own work is shown as portfolio. Third-party templates or sites are not
  presented as his projects.

## Status wording
- "Live" is used only where a public address is known to serve the site (KRKM:
  krkamilmadrasah.com, per the project's own notes; not opened from the build session).
- Finished work without a confirmed public address is "Completed". If the owner supplies
  live addresses for MNS, Salman, English Hero, Carnation or Modina, switch those to
  "Live" and add the link on `projects/client-work/`.

## Open items
- Accessibility/Lighthouse audit done 2026-12-17 (axe-core, 8 pages x light/dark x 390/1440; Lighthouse on `/`, `/career/`, `/projects/client-work/`). Fixed: pipeline list semantics, brand link name, RAID tool `<dl>`, scrollable port list focus, footer binary strip (now CSS content). Remaining axe result: 0 violations. Lighthouse local: Perf 98-100, A11y/BP/SEO 100, CLS ~0, TBT 0. Not testable locally: GitHub Pages cache headers/minification.
- Device Explorer is translated (2026-12-17): names, part names and both explanations live in `js.dx` of each `_build/i18n/<lang>.json` (12 devices, 81 parts). English in `assets/js/explorer.js` is the fallback and `en.json` holds a copy; when a part's English text changes, update `js.dx` in all 9 files. Translations were machine-drafted and checked for structure, not reviewed by native speakers.
- Screenshots added 2026-12-17 for Fixible OS (fresh dev DB, zero figures), OneDesk and Cheque Writer (seeded placeholder data only), in `assets/img/work/` and on the three project pages and home cards. OneDesk Business (Android) has none: its repo was not checked for screenshots and it was skipped. Cheque Writer shots needed a lower-case `logo.png` copy locally (Linux is case-sensitive; the repo has `Logo.png`) — harmless on Windows.
- Optional next step discussed: real demo/concept sites built on Fixible Web Engine,
  shown in their own section and labelled as concepts.
- The owner's PC folder `C:\Users\mdhos\mdhossaincloud.github.io` holds old uncommitted
  "v10" work based on a November commit. Do not push from it; pull `main` instead.

## Related repositories
- `job-hunting-hq`: `cv.md` is the master CV facts file; `output/Md_Hossain_CV_Master.pdf`
  is the one-page CV, the same file as `cv/MD_Hossain_CV.pdf` here.
- `VideoSeries`, branch `claude/intelligent-ritchie-hdgnrg`, folder `cv-build/`: the CV's
  HTML source.
