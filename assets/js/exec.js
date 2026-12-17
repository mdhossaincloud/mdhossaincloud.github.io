/* v6 interactions: scroll reveal and the automation pipeline walkthrough.
   Decoration only: every page reads the same without this file, and nothing
   animates when the visitor asks for reduced motion. */
(() => {
  'use strict';
  const d = document;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const hasIO = 'IntersectionObserver' in window;

  /* ---------- Reveal: only elements still below the fold are hidden first ---------- */
  if (!reduce.matches && hasIO) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      en.target.classList.add('rv-on');
    }), { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    d.querySelectorAll('[data-rv]').forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight * 0.96) return;
      const sibs = [...el.parentElement.children].filter((c) => c.hasAttribute('data-rv'));
      el.style.setProperty('--rd', ((sibs.indexOf(el) % 3) * 0.09).toFixed(2) + 's');
      el.classList.add('rv');
      io.observe(el);
    });
  }

  /* ---------- Automation pipeline: step through the path a message takes ---------- */
  const pipe = d.getElementById('x-pipe');
  if (pipe) {
    const nodes = [...pipe.querySelectorAll('.x-pipe-row li')];
    const err = pipe.querySelector('.x-pipe-err');
    const show = (i) => {
      nodes.forEach((n, k) => { n.classList.toggle('on', k === i); n.classList.toggle('done', k < i); });
      if (err) err.classList.toggle('on', i === nodes.length);
    };
    let i = 0, timer = 0, paused = false;
    const step = () => { if (!paused) { show(i); i = (i + 1) % (nodes.length + 2); } };
    const start = () => { if (!timer && !reduce.matches) { step(); timer = setInterval(step, 1500); } };
    const stop = () => { clearInterval(timer); timer = 0; };
    nodes.concat(err ? [err] : []).forEach((n, k) => {
      n.addEventListener('pointerenter', () => { paused = true; show(k); });
      n.addEventListener('pointerleave', () => { paused = false; });
    });
    if (reduce.matches || !hasIO) { nodes.forEach((n) => n.classList.add('done')); }
    else new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop()), { threshold: 0.35 }).observe(pipe);
    d.addEventListener('visibilitychange', () => (d.hidden ? stop() : null));
  }
})();
