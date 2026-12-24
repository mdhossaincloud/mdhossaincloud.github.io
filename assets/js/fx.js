/* Motion polish for the home pages: decoration only, no content is created or changed.
   Everything here is skipped under prefers-reduced-motion, and pages work without it. */
(() => {
  'use strict';
  const d = document;
  const root = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const lang = root.lang || 'en';

  /* ---------- 1. Cursor spotlight on cards (hover devices only) ---------- */
  const SPOT = '.svc, .skill-group, .project, .cred, .figures > div';
  if (fine.matches) {
    let raf = 0, last = null;
    d.addEventListener('pointermove', (e) => {
      const el = e.target.closest ? e.target.closest(SPOT) : null;
      if (!el) return;
      last = { el, x: e.clientX, y: e.clientY };
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = last.el.getBoundingClientRect();
        last.el.style.setProperty('--mx', (last.x - r.left) + 'px');
        last.el.style.setProperty('--my', (last.y - r.top) + 'px');
      });
    }, { passive: true });
  }

  if (!reduce.matches && 'IntersectionObserver' in window) {
    /* ---------- 3. Staggered entrance for cards and rows below the fold ---------- */
    const GROUPS = [
      ['.svc-grid > li', true], ['.skill-grid > .skill-group', true],
      ['.projects > .project', false], 
      
    ];
    const reveal = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      reveal.unobserve(el);
      el.classList.add('fx-on');
      if (el.classList.contains('skill-group')) {
        el.querySelectorAll('li').forEach((li, i) => li.style.setProperty('--i', i));
        el.classList.add('boot');
      }
      /* hand the element back to its normal CSS once the entrance is over */
      setTimeout(() => {
        el.classList.remove('fx-in', 'fx-inner', 'fx-on');
        el.style.removeProperty('--d');
      }, 1900);
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    GROUPS.forEach(([sel, inner]) => {
      d.querySelectorAll(sel).forEach((el, i) => {
        if (el.getBoundingClientRect().top < innerHeight * 0.98) return;
        el.classList.add('fx-in');
        if (inner) el.classList.add('fx-inner');
        el.style.setProperty('--d', ((i % 4) * 0.08).toFixed(2) + 's');
        reveal.observe(el);
      });
    });

  }

  /* ---------- 5. Floating contact button: after the hero, until the contact section ---------- */
  const fab = d.getElementById('fab');
  const contact = d.getElementById('contact');
  if (fab && contact) {
    let t = false;
    const check = () => {
      t = false;
      const show = scrollY > innerHeight * 0.7 && contact.getBoundingClientRect().top > innerHeight * 0.85;
      fab.classList.toggle('show', show);
      fab.tabIndex = show ? 0 : -1;
    };
    addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(check); } }, { passive: true });
    addEventListener('resize', check);
    check();
  }
})();
