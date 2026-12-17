/* Career Hub: role tabs, job search launcher, optional pipeline snapshot.
   The launcher only builds links to public job boards; nothing is fetched or stored. */
(() => {
  'use strict';
  const d = document;

  /* ---------- Role tabs (WAI-ARIA tabs pattern) ---------- */
  const tabs = [...d.querySelectorAll('#x-roles [role="tab"]')];
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      d.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });

  /* ---------- Job search launcher ---------- */
  /* name, Indeed sub-domain, official work-permit information (government sites) */
  const EU = 'https://immigration-portal.ec.europa.eu/';
  const COUNTRIES = [
    ['Ireland', 'ie', 'https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/'],
    ['Germany', 'de', 'https://www.make-it-in-germany.com/en/'],
    ['Netherlands', 'nl', 'https://ind.nl/en'],
    ['Sweden', 'se', 'https://www.migrationsverket.se/English/'],
    ['Finland', 'fi', 'https://migri.fi/en/home'],
    ['Denmark', 'dk', 'https://www.nyidanmark.dk/en-GB'],
    ['United Kingdom', 'uk', 'https://www.gov.uk/skilled-worker-visa'],
    ['Belgium', 'be', EU],
    ['Austria', 'at', 'https://www.migration.gv.at/en/'],
    ['Luxembourg', 'lu', 'https://guichet.public.lu/en.html'],
    ['Poland', 'pl', EU],
    ['Czech Republic', 'cz', EU],
    ['Portugal', 'pt', EU],
  ];
  const form = d.getElementById('x-launch');
  if (form) {
    const role = d.getElementById('la-role'), country = d.getElementById('la-country');
    const visa = d.getElementById('la-visa'), out = d.getElementById('la-out');
    COUNTRIES.forEach(([n], i) => country.add(new Option(n, i)));
    const link = (label, href, cls) => {
      const a = d.createElement('a');
      a.className = 'btn' + (cls ? ' ' + cls : ''); a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.textContent = label + ' ↗';
      return a;
    };
    const render = () => {
      const [name, cc, gov] = COUNTRIES[+country.value];
      const q = role.value + (visa.checked ? ' visa sponsorship' : '');
      const e = encodeURIComponent;
      out.textContent = '';
      out.append(
        link('LinkedIn Jobs', `https://www.linkedin.com/jobs/search/?keywords=${e(q)}&location=${e(name)}`, 'primary'),
        link('Indeed', `https://${cc}.indeed.com/jobs?q=${e(q)}`),
        link('Google', `https://www.google.com/search?q=${e(q + ' jobs ' + name)}`),
        link('Official work-permit information', gov, 'quiet'),
      );
    };
    form.addEventListener('change', render);
    form.addEventListener('submit', (ev) => ev.preventDefault());
    render();
  }

  /* ---------- Pipeline snapshot: shown only when career/pipeline.json is published ----------
     Contract (written by the job search engine, never by hand on this site):
     { "published": true, "updated": "2026-12-31", "note": "…",
       "figures": [ { "label": "Evaluated", "value": "42", "text": "roles scored" } ] } */
  const box = d.getElementById('x-pipeline');
  if (box && window.fetch) {
    fetch('pipeline.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((p) => {
      if (!p || p.published !== true || !Array.isArray(p.figures) || !p.figures.length) return;
      const figs = d.getElementById('x-pipeline-figs');
      p.figures.slice(0, 6).forEach((f) => {
        const div = d.createElement('div'), dt = d.createElement('dt'), dd = d.createElement('dd'), b = d.createElement('b');
        dt.textContent = f.label || ''; b.textContent = f.value || '';
        dd.append(b, ' ' + (f.text || '')); div.append(dt, dd); figs.append(div);
      });
      d.getElementById('x-pipeline-note').textContent = [p.note, p.updated ? 'Updated ' + p.updated : ''].filter(Boolean).join(' · ');
      box.hidden = false;
    }).catch(() => { /* no snapshot: the section stays hidden */ });
  }
})();
