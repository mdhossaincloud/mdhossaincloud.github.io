# Md. Hossain — professional portfolio and Career Hub (v6)

Personal website of **Md. Hossain**, IT Support & Systems Engineer in Dhaka, Bangladesh.

**Live:** https://mdhossaincloud.github.io/

## What's inside

| Path | Purpose |
|---|---|
| `index.html`, `de/` `fr/` `es/` `it/` `pt/` `nl/` `zh/` `bn/` | Home page in 9 languages (Bengali is written as natural standard Bengali, not a word-for-word translation): hero with 3D network, about with scroll-assembled portrait, experience, expertise, services, Fixible IT feature, insights lab, achievements, contact |
| `projects/*/index.html` | Case studies: Fixible IT, Fixible OS, OneDesk (path `hossain-onedesk/`), OneDesk Business, Fixible Intelligent Agent, OneDesk Cheque Writer, Fixible Web Engine, this website |
| `projects/client-work/` | Client and brand work: seven entries with real screenshots (`assets/img/work/`) and the true status of each |
| `career/index.html` | Career Hub for recruiters: role-fit evidence, web CV, relocation and sponsorship facts |
| `career/search/index.html` | Job search launcher for the owner's own use: not linked from any page, `noindex`, left out of the sitemap |
| `career/pipeline.json` | Optional snapshot written by the job search engine (see below); hidden while `"published": false` |
| `knowledge/index.html` | Knowledge Hub: learning paths, searchable library, IT glossary |
| `knowledge/<slug>/` | Written guides, generated from `_build/articles/*.md` |
| `404.html` | Not-found page (root-absolute paths) |
| `assets/css/site.css` | Base design system and legacy components |
| `assets/css/exec.css` | v6 layer: light executive theme by default, dark showcase bands (`.band-dark`), Newsreader display type, v6 components (`x-*`), Career Hub |
| `assets/js/exec.js` | Scroll reveal and the automation pipeline walkthrough |
| `assets/js/career.js` | Career Hub: role tabs, job search launcher, pipeline snapshot |
| `assets/js/site.js` | Theme, mobile menu, scroll progress, active section, copy email |
| `assets/js/scene.js` | Dependency-free 3D network scene (Canvas 2D + perspective projection). Devices are small solids (`MODELS`): routers with antennas, rack switches, a server cabinet, desks with monitors, cameras on masts |
| `assets/js/lab-data.js`, `lab.js` | Infrastructure Lab content and renderer |
| `assets/js/articles.js`, `hub.js` | Published guides list and Knowledge Hub search |
| `assets/js/bg.js` | Background data sphere from v4 (no longer loaded on the home page) |
| `assets/js/explorer.js` | Device Explorer (v6): twelve devices drawn with their real forms in isometric SVG. Shapes are composed from a small vocabulary (`B` box, `RB` rounded box, `CY` cylinder, `DM` dome, `R` cut-out grid, `D` disc, `PG` sloped panel) in the `GEO` table; a drag bar explodes them, hovering a part explains it. No WebGL, no third-party models |
| `assets/js/tools.js` | Twelve free browser-only IT tools on `knowledge/tools/` (subnet, CCTV storage, RAID, SLA, hash, passwords and more) |
| `assets/js/rack.js` | Scroll-driven 3D server rack that dissolves into binary |
| `assets/js/calc.js` | CCTV storage calculator used by one guide |
| `assets/js/fx.js` | Motion polish: card spotlight, staggered entrances, count-up figures, scroll-drawn timeline, floating contact button (all off under reduced motion) |
| `assets/media/` | 8-second motion loop (MP4) and poster |
| `assets/img/hossain-*.jpg` | Portrait and avatar |
| `assets/fonts/` | Self-hosted Newsreader (display, subset to 49 KB), Archivo and IBM Plex (Latin subset) and Hind Siliguri (Bengali subset, loaded only on pages that contain Bengali); SIL Open Font License |
| `_build/i18n/*.json` | Translations; English is the source and fallback |
| `cv/MD_Hossain_CV.pdf` | Downloadable CV |
| `_build/` | Page sources and `build.py` (not published by GitHub Pages) |
| `_build/trees/*.json` | Folder-structure snapshots (names only) shown on project pages; regenerate with `_build/tools/make_tree.py` |

## Editing content

1. Edit the page source in `_build/pages/` and text in `_build/i18n/` (not the generated HTML).
2. Run `python3 _build/build.py` to regenerate the pages and `sitemap.xml`.
3. Preview locally: `python3 -m http.server 8000` and open http://localhost:8000.
4. Commit both the source and the generated files.

Lab topics are data in `assets/js/lab-data.js`. Guides are Markdown files in `_build/articles/` with a short front-matter block; the build creates each page and regenerates `assets/js/articles.js`.

## Design system (v6)

- **Light by default.** Warm white and ivory surfaces with charcoal type; the visitor's theme choice is remembered. The dark theme is midnight navy.
- **Bands.** A section with `class="band-dark"` redefines the colour tokens for its own subtree, so the key achievements, the Web and AI engineering diagram, the interactive lab and the footer stay dark in either theme. Canvases read their colours from their own element.
- **Type.** Newsreader for headlines and figures, Archivo for labels and controls, IBM Plex Sans for reading, IBM Plex Mono for technical data.
- **Motion.** Reveal on scroll, count-up figures and the pipeline walkthrough only; all off under `prefers-reduced-motion`.

## Career Hub and the job search engine

The job search itself runs in a separate private repository (career-ops, an open-source job-search agent, configured for this search). Nothing from it is published automatically. To show a snapshot on the Career Hub, have the engine write `career/pipeline.json`:

```json
{ "published": true, "updated": "2026-12-31", "note": "optional line",
  "figures": [ { "label": "Evaluated", "value": "42", "text": "roles scored" } ] }
```

With `"published": false` (the default) the section stays hidden. Never put company names, application statuses or personal data in this file: the site is public.

## Fixible IT content

Company facts and the six service divisions follow the company website's own content files; employment, education and achievements follow the CV. The two sources are not mixed.

## Principles

- Static HTML, CSS and JavaScript. No framework, no runtime dependencies.
- Dark theme by default, light theme remembered per visitor; reduced motion respected.
- Every professional claim is traceable to the CV or a public verification link.
- Lab diagrams are generic and educational; no employer configurations, addresses or credentials are published.

Previous design (Cyber Command v2) is preserved at tag `backup/cyber-command-v2`.
