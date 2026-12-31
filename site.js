{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// trailer pop-up
const vd = $('#vd'), vv = $('#vd video');
$$('[data-v]').forEach(b => b.addEventListener('click', () => {
  $$('video').forEach(v => v.pause());
  vv.poster = b.dataset.p; vv.src = b.dataset.v; vv.setAttribute('aria-label', b.dataset.t); vd.showModal(); vv.play().catch(() => {});
}));
if (vd) vd.addEventListener('close', () => { vv.pause(); vv.removeAttribute('src'); vv.load(); });

// slide pop-up
const sd = $('#sd'), im = $('#sd img'), sl = $$('[data-s]'); let at = 0;
const show = i => { at = (i + sl.length) % sl.length; im.src = sl[at].dataset.s; im.alt = $('img', sl[at]).alt; };
sl.forEach((b, i) => b.addEventListener('click', () => { show(i); sd.showModal(); }));
if (sd) {
  $('.l', sd).addEventListener('click', () => show(at - 1)); $('.rr', sd).addEventListener('click', () => show(at + 1));
  sd.addEventListener('keydown', e => { if (e.key == 'ArrowLeft') show(at - 1); if (e.key == 'ArrowRight') show(at + 1); });
}
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target == d || e.target.closest('.x')) d.close(); }));

// big play button on the players inside a page: a click anywhere on the picture starts the video
$$('main video').forEach(v => {
  const box = document.createElement('div'), b = document.createElement('button');
  box.className = 'vw'; b.type = 'button'; b.className = 'go'; b.setAttribute('aria-label', 'Play: ' + v.getAttribute('aria-label'));
  v.replaceWith(box); box.append(v, b); v.controls = false;
  v.addEventListener('play', () => { v.controls = true; b.remove(); }, { once: true });
  b.addEventListener('click', () => { v.play().catch(() => { v.controls = true; b.remove(); }); v.focus(); });
});

// only one video plays at a time
$$('video').forEach(v => v.addEventListener('play', () => $$('video').forEach(o => o != v && o.pause())));

// books page: search, genre, language, sort
const g = $('#grid');
if (g) {
  const cards = $$('.bk', g), q = $('#q'), lang = $('#lang'), sort = $('#sort'), only = $('#only'), chips = $$('.chips button'), u = new URLSearchParams(location.search);
  const norm = s => s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  cards.forEach((c, i) => { c.i = i; c.n = norm(c.dataset.find); });
  let genre = u.get('g') || 'all'; if (!chips.some(c => c.dataset.g == genre)) genre = 'all';
  q.value = u.get('q') || ''; if (['Malayalam', 'English'].includes(u.get('lang'))) lang.value = u.get('lang'); if (u.get('mail')) only.value = 'mail';
  const run = () => {
    const words = norm(q.value).split(' ').filter(Boolean); let n = 0;
    cards.forEach(c => { const d = c.dataset, ok = words.every(w => c.n.includes(w)) && (genre == 'all' || d.g.split(' ').includes(genre)) && (!lang.value || d.l == lang.value) && (!only.value || d.o.split(' ').includes(only.value)); c.hidden = !ok; n += ok; });
    const by = { az: (a, b) => a.dataset.t.localeCompare(b.dataset.t), top: (a, b) => b.dataset.r - a.dataset.r || a.i - b.i, first: (a, b) => a.i - b.i }[sort.value];
    g.append(...cards.slice().sort(by));
    chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.g == genre));
    $('#count').textContent = n == 1 ? '1 book' : n + ' books'; $('#none').hidden = n > 0;
    const p = new URLSearchParams(); if (genre != 'all') p.set('g', genre); if (q.value.trim()) p.set('q', q.value.trim()); if (lang.value) p.set('lang', lang.value); if (only.value == 'mail') p.set('mail', 1);
    try { history.replaceState(null, '', location.pathname + (p.size ? '?' + p : '')); } catch {}
  };
  chips.forEach(c => c.addEventListener('click', () => { genre = c.dataset.g; run(); }));
  q.addEventListener('input', run); [lang, sort, only].forEach(e => e.addEventListener('change', run));
  $('#clear').addEventListener('click', () => { genre = 'all'; q.value = lang.value = only.value = ''; sort.value = 'first'; run(); q.focus(); });
  $('#bar').addEventListener('submit', e => e.preventDefault()); run();
}
}
