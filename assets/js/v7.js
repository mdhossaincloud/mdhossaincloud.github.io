/* v7 interactions, shared by every page: bottom dock, header tone, headline reveal,
   swipe decks, stacked cards, pinned gallery, accordions, card tilt.
   Each part looks for its own markup and leaves the page alone when it is missing. */
(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 720px)');
  const wide = matchMedia('(min-width: 1021px) and (min-height: 620px)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const onMedia = (mq, fn) => { fn(mq.matches); mq.addEventListener?.('change', () => fn(mq.matches)); };

  /* One scroll loop for everything that follows the page */
  const jobs = [];
  let queued = false;
  const run = () => { queued = false; const vh = innerHeight; jobs.forEach((f) => f(vh)); };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask, { passive: true });

  /* ---------- Header takes the tone of the band under it ---------- */
  const header = d.querySelector('.site-header');
  const bands = [...d.querySelectorAll('section.band-dark, footer.band-dark, [data-tone]')];
  if (header && bands.length) {
    let was = '';
    jobs.push(() => {
      const y = header.offsetHeight / 2;
      let tone = '';
      /* later in the page means on top: the year slabs slide over one another */
      bands.forEach((b) => { const r = b.getBoundingClientRect(); if (r.top <= y && r.bottom > y) tone = b.dataset.tone || 'dark'; });
      if (tone === was) return;
      was = tone;
      const own = tone[0] === '#';
      header.classList.toggle('band-dark', own || tone === 'dark');
      header.classList.toggle('v-solid', own);
      if (own) header.style.setProperty('--bg', tone); else header.style.removeProperty('--bg');
    });
  }

  /* ---------- Bottom dock (phones) ---------- */
  const dock = d.getElementById('v-dock');
  if (dock) {
    const menuBtn = d.getElementById('menu-btn'), mine = d.getElementById('v-dock-menu'), nav = d.getElementById('site-nav');
    mine.addEventListener('click', () => menuBtn?.click());
    if (menuBtn) {
      new MutationObserver(() => {
        const open = menuBtn.getAttribute('aria-expanded') === 'true';
        mine.setAttribute('aria-expanded', String(open));
        if (open) nav?.querySelector('a')?.focus({ preventScroll: true });
        else if (phone.matches && nav?.contains(d.activeElement)) mine.focus({ preventScroll: true });
      }).observe(menuBtn, { attributes: true, attributeFilter: ['aria-expanded'] });
      /* a tap outside the sheet closes it and reaches nothing underneath */
      const scrim = d.createElement('div');
      scrim.className = 'v-scrim';
      scrim.addEventListener('click', () => { if (nav?.classList.contains('open')) menuBtn.click(); });
      nav?.before(scrim);
      /* a dock link chosen while the menu is open closes it first */
      dock.addEventListener('click', (e) => { if (e.target.closest('a') && nav?.classList.contains('open')) menuBtn.click(); });
    }
    const links = [...dock.querySelectorAll('[data-dock]')].map((a) => [a, d.getElementById(a.dataset.dock)]).filter(([, s]) => s);
    if (links.length) {
      jobs.push((vh) => links.forEach(([a, s]) => {
        const r = s.getBoundingClientRect(), on = r.top < vh * 0.5 && r.bottom > vh * 0.5;
        if (on === a.hasAttribute('aria-current')) return;
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      }));
    }
    /* out of the way while the keyboard is up */
    d.addEventListener('focusin', (e) => dock.classList.toggle('away', !!e.target.closest?.('input:not([type=radio]):not([type=range]):not([type=checkbox]), textarea, select')));
    d.addEventListener('focusout', () => dock.classList.remove('away'));
  }

  /* ---------- Headlines rise word by word from behind a line ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('v-in'); } }), { rootMargin: '0px 0px -10% 0px' });
    d.querySelectorAll('main h2, .x-subhead h3, .v-quote p').forEach((h) => {
      if (h.children.length || h.closest('.guide-body, .v-pin, .case') || h.getBoundingClientRect().top < innerHeight) return;
      const words = h.textContent.trim().split(/\s+/);
      h.textContent = '';
      words.forEach((w, i) => {
        const o = d.createElement('span'), n = d.createElement('span');
        o.className = 'v-w'; n.textContent = w; n.style.setProperty('--i', i);
        o.append(n); h.append(o, i < words.length - 1 ? ' ' : '');
      });
      io.observe(h);
    });
  }

  /* ---------- Swipe decks ---------- */
  d.querySelectorAll('[data-deck]').forEach((deck) => {
    const cards = [...deck.children];
    const pager = d.createElement('div');
    pager.className = 'v-pager'; pager.setAttribute('aria-hidden', 'true');
    const nf = new Intl.NumberFormat(root.lang || 'en', { minimumIntegerDigits: 2, useGrouping: false });
    pager.innerHTML = `<span class="v-bar"><i></i></span><span class="v-count"><b></b> / ${nf.format(cards.length)}</span>`;
    deck.after(pager);
    const bar = pager.querySelector('i'), now = pager.querySelector('b');
    let q = false, n = -1;
    /* depth costs a layer per card: only decks near the screen get it */
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => deck.classList.toggle('near', e.isIntersecting), { rootMargin: '15% 0px' }).observe(deck);
    const paint = () => {
      q = false;
      if (!phone.matches) { cards.forEach((c) => c.style.removeProperty('--o')); return; }
      const max = deck.scrollWidth - deck.clientWidth, mid = deck.scrollLeft + deck.clientWidth / 2;
      let best = 0, bd = Infinity;
      const at = cards.map((c) => c.offsetLeft + c.offsetWidth / 2 - mid);
      at.forEach((v, i) => { if (Math.abs(v) < bd) { bd = Math.abs(v); best = i; } });
      if (!reduce) cards.forEach((c, i) => {
        /* the first and last card cannot reach the middle: a small offset still counts as flat */
        const o = at[i] / c.offsetWidth, f = Math.sign(o) * Math.max(0, Math.abs(o) - 0.14);
        c.style.setProperty('--o', clamp(f, -1.2, 1.2).toFixed(3));
      });
      bar.style.transform = `scaleX(${max > 0 ? clamp((deck.scrollLeft / max) * (1 - 1 / cards.length) + 1 / cards.length) : 1})`;
      if (best !== n) { n = best; now.textContent = nf.format(best + 1); }
    };
    deck.addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(paint); } }, { passive: true });
    addEventListener('resize', paint, { passive: true });
    paint();
  });

  /* ---------- Skill cards stack on top of each other (phones) ---------- */
  const stack = [...d.querySelectorAll('.x-cap-col')];
  if (stack.length) {
    stack.forEach((c, i) => c.style.setProperty('--n', i));
    /* equal heights: a taller card would leave the stack before the others */
    const level = () => {
      stack.forEach((c) => { c.style.minHeight = ''; });
      if (!phone.matches) return;
      const h = Math.max(...stack.map((c) => c.offsetHeight));
      stack.forEach((c) => { c.style.minHeight = `${h}px`; });
    };
    level();
    let lw = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; level(); } }, { passive: true });
    d.fonts?.ready.then(level);
    if (!reduce) {
      jobs.push(() => {
        if (!phone.matches) return;
        const r = stack.map((c) => c.getBoundingClientRect());
        if (r[0].top > innerHeight || r[r.length - 1].bottom < -innerHeight) return;
        stack.forEach((c, i) => {
          const next = r[i + 1];
          const v = next ? clamp((r[i].bottom - next.top) / r[i].height).toFixed(2) : '0';
          if (c.dataset.s !== v) { c.dataset.s = v; c.style.transform = v > 0 ? `scale(${1 - v * 0.055})` : ''; }
        });
      });
    }
  }

  /* ---------- Client work: the page scrolls down, the gallery travels sideways ---------- */
  const travel = d.getElementById('v-travel');
  if (travel && !reduce) {
    const pin = travel.firstElementChild, track = travel.querySelector('.x-works'), items = [...track.children];
    const PACE = 0.42;  /* page pixels per gallery pixel: nine projects in under three screens */
    let dist = 0, x = 0, goal = 0, raf = 0;
    const measure = () => {
      if (!wide.matches) { cancelAnimationFrame(raf); raf = 0; x = goal = 0; travel.classList.remove('on'); travel.style.height = ''; track.style.transform = ''; dist = 0; return; }
      travel.classList.add('on');
      /* scrollWidth leaves out the last card's margin, so measure to the card and add the opening gap */
      const last = items[items.length - 1];
      dist = Math.max(0, last.offsetLeft + last.offsetWidth + parseFloat(getComputedStyle(track).paddingLeft) - track.clientWidth);
      travel.style.height = innerHeight + dist * PACE + 'px';
    };
    const glide = () => {
      x += (goal - x) * 0.14;
      if (Math.abs(goal - x) < 0.3) x = goal;
      track.style.transform = `translate3d(${-x.toFixed(1)}px,0,0)`;
      const w = innerWidth;
      items.forEach((c) => { const r = c.offsetLeft - x + c.offsetWidth / 2; c.style.setProperty('--px', clamp((r - w / 2) / w, -1, 1).toFixed(3)); });
      raf = x === goal ? 0 : requestAnimationFrame(glide);
    };
    jobs.push(() => { if (dist) { goal = clamp(-travel.getBoundingClientRect().top / PACE, 0, dist); if (!raf) raf = requestAnimationFrame(glide); } });
    /* keyboard: bring a focused card into view by scrolling the page to its place */
    track.addEventListener('focusin', (e) => {
      if (!dist) return;
      const c = e.target.closest('.x-work'); pin.scrollLeft = 0;
      if (c && e.target.matches(':focus-visible')) scrollTo({ top: travel.getBoundingClientRect().top + scrollY + clamp(c.offsetLeft - 80, 0, dist) * PACE, behavior: 'instant' });
    });
    measure();
    addEventListener('resize', measure, { passive: true });
    addEventListener('load', measure, { once: true });
    wide.addEventListener?.('change', measure);
  }

  /* ---------- Accordions (phones): one open at a time ---------- */
  d.querySelectorAll('[data-acc]').forEach((list, l) => {
    const rows = [...list.children].map((li, i) => ({ li, h: li.querySelector('h3'), id: `v-acc-${l}-${i}` }));
    const open = (row) => rows.forEach((r) => { const on = r === row; r.li.classList.toggle('open', on); r.btn?.setAttribute('aria-expanded', String(on)); });
    onMedia(phone, (on) => {
      list.classList.toggle('v-acc', on);
      rows.forEach((r) => {
        if (on && !r.btn) {
          r.btn = d.createElement('button'); r.btn.type = 'button'; r.btn.textContent = r.h.textContent;
          r.h.textContent = ''; r.h.append(r.btn);
          r.btn.addEventListener('click', () => open(r.li.classList.contains('open') ? null : r));
        } else if (!on && r.btn) { r.h.textContent = r.btn.textContent; r.btn = null; }
      });
      if (on) open(rows[0]);
    });
  });

  /* ---------- Experience: one full screen per job, led by its year ---------- */
  const jobsList = [...d.querySelectorAll('.timeline > .role')];
  if (jobsList.length) {
    jobsList.forEach((r) => {
      const y = r.querySelector('.when')?.textContent.match(/[\d\u09E6-\u09EF]{4}/);
      if (!y) return;
      const s = d.createElement('span');
      s.className = 'v-year'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<span></span>';
      s.firstChild.textContent = y[0]; r.prepend(s);
    });
    /* a slab taller than the screen scrolls to its end before it holds still */
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver((es) => es.forEach((e) => e.target.style.setProperty('--h', `${e.target.offsetHeight}px`)));
      jobsList.forEach((r) => ro.observe(r));
    }
    /* keyboard: a slab may lie under the next one, so go to the place where the focused job is on top */
    const list = jobsList[0].parentElement;
    list.addEventListener('focusin', (e) => {
      const r = e.target.closest('.role');
      if (!r || !e.target.matches(':focus-visible') || getComputedStyle(r).position !== 'sticky') return;
      const before = jobsList.slice(0, jobsList.indexOf(r)).reduce((a, x) => a + x.offsetHeight, 0);
      const inside = e.target.getBoundingClientRect().top - r.getBoundingClientRect().top;
      const deeper = Math.min(Math.max(0, inside - innerHeight * 0.55), Math.max(0, r.offsetHeight - innerHeight));  /* further down, the next job covers it again */
      scrollTo({ top: list.getBoundingClientRect().top + scrollY + before + deeper, behavior: 'instant' });
    });
    if (!reduce) {
      jobs.push((vh) => {
        if (jobsList[0].getBoundingClientRect().top > vh || jobsList[jobsList.length - 1].getBoundingClientRect().bottom < 0) return;
        jobsList.forEach((r, i) => {
          const n = jobsList[i + 1];
          if (!n) return;
          const v = clamp(1 - n.getBoundingClientRect().top / vh).toFixed(2);
          if (r.dataset.d !== v) { r.dataset.d = v; r.style.setProperty('--d', v); }
        });
      });
    }
  }
  if (!reduce && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { seen.unobserve(e.target); e.target.classList.add('v-in'); } }), { threshold: 0.12 });
    d.querySelectorAll('.timeline > .role, .v-teal .x-facts').forEach((e) => { e.classList.add('v-wait'); seen.observe(e); });
  }

  /* ---------- Experience: long duty lists open on request (phones) ---------- */
  const tl = d.querySelector('.timeline[data-more]');
  if (tl) {
    tl.querySelectorAll('.role ul').forEach((ul, i) => {
      if (ul.children.length <= 4) return;
      const b = d.createElement('button');
      ul.id = ul.id || `v-role-${i}`; b.type = 'button'; b.className = 'v-more-btn'; b.setAttribute('aria-controls', ul.id);
      const set = (o) => { ul.classList.toggle('v-cut', !o); b.setAttribute('aria-expanded', String(o)); b.textContent = `${o ? tl.dataset.less : tl.dataset.more}${o ? '' : ` (${new Intl.NumberFormat(root.lang || 'en').format(ul.children.length)})`}`; };
      b.addEventListener('click', () => { set(ul.classList.contains('v-cut')); dispatchEvent(new Event('resize')); });
      set(false); ul.after(b);
    });
  }

  /* ---------- Long passages: a first part, then the rest on request (phones) ---------- */
  d.querySelectorAll('[data-clamp]').forEach((el, i) => {
    const b = d.createElement('button');
    el.id = el.id || `v-clamp-${i}`;
    b.type = 'button'; b.className = 'v-more-btn'; b.setAttribute('aria-controls', el.id);
    el.style.setProperty('--clamp', el.dataset.clamp);
    const set = (o) => {
      el.classList.toggle('v-clamp', !o);
      b.setAttribute('aria-expanded', String(o)); b.textContent = o ? el.dataset.less : el.dataset.more;
    };
    b.addEventListener('click', () => { const o = el.classList.contains('v-clamp'); set(o); if (!o) el.scrollIntoView({ block: 'start', behavior: 'instant' }); });
    /* keyboard: never leave the focus inside the hidden part */
    el.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible') && el.classList.contains('v-clamp')) set(true); });
    set(false); el.after(b);
  });

  /* ---------- Labs stay folded on phones until someone wants them ---------- */
  d.querySelectorAll('[data-fold]').forEach((sec) => {
    const wrap = sec.querySelector('.wrap'), head = wrap.querySelector('.section-head'), title = head.querySelector('h2');
    const b = d.createElement('button');
    b.type = 'button'; b.className = 'btn primary v-fold-btn'; b.textContent = sec.dataset.fold;
    b.setAttribute('aria-expanded', 'false'); title.id && b.setAttribute('aria-describedby', title.id);
    const open = () => { sec.classList.remove('v-fold'); b.remove(); dispatchEvent(new Event('resize')); };
    b.addEventListener('click', () => { open(); title.tabIndex = -1; title.focus({ preventScroll: true }); });
    sec.classList.add('v-fold'); head.after(b);
    const byHash = () => { if (location.hash === '#' + sec.id && sec.classList.contains('v-fold')) { open(); sec.scrollIntoView(); } };
    addEventListener('hashchange', byHash); byHash();
  });

  /* ---------- Cards lean towards the pointer ---------- */
  if (fine && !reduce) {
    d.querySelectorAll('.x-proj, .x-cap-col, .learn-card').forEach((c) => {
      c.classList.add('v-tilt');
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        c.style.setProperty('--rx', ((0.5 - y) * 5).toFixed(2) + 'deg'); c.style.setProperty('--ry', ((x - 0.5) * 6).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => ['--rx', '--ry'].forEach((k) => c.style.removeProperty(k)));
    });
  }

  /* drawn covers move only while they are on screen */
  if ('IntersectionObserver' in window) {
    const ao = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('play', e.isIntersecting)), { threshold: 0.3 });
    d.querySelectorAll('.v-art').forEach((a) => ao.observe(a));
  }
  run();
})();
