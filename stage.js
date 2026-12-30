(function (root) {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const A = root.Sound, L = root.Listen;
  const struck = [0, 0, 0, 0];
  const parse = p => p.dataset.l.split(';').map(q => q.split(',').map(Number));

  function frame(t) {
    struck.forEach((h, i) => {
      if (!h) return;
      const age = (t - h) / 1000, live = age < 1.4, d = live ? Math.sin(age * 75) * Math.exp(-age * 3.2) * 30 : 0;
      $$(`.str[data-s="${i}"] path`).forEach(p => { const [a, b] = parse(p); p.setAttribute('d', live ? `M${a}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + d} ${b}` : `M${a}L${b}`); });
      if (!live) struck[i] = 0;
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  function wobble(i) {
    struck[i] = performance.now();
    $$(`.str[data-s="${i}"], [data-chip="${i}"]`).forEach(e => { e.classList.remove('ping'); void e.getBoundingClientRect(); e.classList.add('ping'); });
  }
  const pluck = (i, gain = .8, fret = 0) => { A.pluck(L.STRINGS[i].midi + fret, 0, gain); wobble(i); };

  // Ближайшая струна к пальцу: попадать точно в линию не нужно.
  function nearest(svg, x, y, reach) {
    const m = svg.getScreenCTM(); if (!m) return -1;
    const q = new DOMPoint(x, y).matrixTransform(m.inverse());
    let best = -1, bd = reach / m.a;
    $$('.str .wire', svg).forEach(p => {
      if (p.closest('.off')) return;
      const [a, b] = parse(p), dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1.08, ((q.x - a[0]) * dx + (q.y - a[1]) * dy) / (dx * dx + dy * dy)));
      const d = Math.hypot(q.x - a[0] - k * dx, q.y - a[1] - k * dy);
      if (d < bd) { bd = d; best = +p.parentNode.dataset.s; }
    });
    return best;
  }

  // Струны, которые палец пересёк между двумя точками: быстрый взмах не теряет ни одной.
  function crossed(svg, from, to) {
    const m = svg.getScreenCTM(); if (!m) return [];
    const inv = m.inverse(), p = new DOMPoint(...from).matrixTransform(inv), q = new DOMPoint(...to).matrixTransform(inv), out = [];
    $$('.str .wire', svg).forEach(w => {
      if (w.closest('.off')) return;
      const [a, b] = parse(w), side = o => (b[0] - a[0]) * (o.y - a[1]) - (b[1] - a[1]) * (o.x - a[0]), u = side(p), v = side(q);
      if (u * v >= 0) return;
      const t = u / (u - v), x = p.x + (q.x - p.x) * t, k = (x - a[0]) / (b[0] - a[0]);
      if (k > -.02 && k < 1.06) out.push([t, +w.parentNode.dataset.s]);
    });
    return out.sort((x, y) => x[0] - y[0]).map(x => x[1]);
  }

  // onNote(струна, лад), onStrum('D' | 'U') после трёх разных струн одним движением.
  function playable(svg, onNote, { sound = true, frets = () => null, onStrum } = {}) {
    let last = -1, down = false, at = null, run = [];
    const neck = svg.classList.contains('neck');
    const fretAt = x => { const f = frets(); if (f || !neck) return null; const m = svg.getScreenCTM().inverse(); return Art.fretAt(new DOMPoint(x, 0).matrixTransform(m).x); };
    const hit = (i, x, slide) => {
      if (i < 0 || i === last) return;
      last = i; const f = frets(), fr = f ? f[i] : slide || x === undefined ? 0 : fretAt(x) ?? 0;
      if (sound) pluck(i, .8, fr); else wobble(i);
      onNote && onNote(i, fr);
      if (!onStrum) return;
      const t = performance.now(); run = run.filter(r => t - r.t < 900).concat({ i, t });
      if (new Set(run.map(r => r.i)).size >= 3) { const d = Art.TOP_DOWN.indexOf(run[0].i) < Art.TOP_DOWN.indexOf(i) ? 'D' : 'U'; run = []; onStrum(d); }
    };
    const start = e => { down = true; last = -1; run = []; at = [e.clientX, e.clientY]; hit(nearest(svg, e.clientX, e.clientY, 34), e.clientX); };
    const move = e => { if (!down) return; const to = [e.clientX, e.clientY]; crossed(svg, at, to).forEach(i => hit(i, e.clientX, true)); at = to; };
    const end = () => { down = false; };
    const key = e => { const k = '1234'.indexOf(e.key); if (k >= 0 && !e.repeat && !$('.veil')) { last = -1; const i = Art.TOP_DOWN[k]; if (!$(`.str[data-s="${i}"]`, svg)?.classList.contains('off')) hit(i); } };
    svg.style.touchAction = 'none';
    svg.addEventListener('pointerdown', start); addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end); addEventListener('keydown', key);
    return () => { svg.removeEventListener('pointerdown', start); removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); removeEventListener('keydown', key); };
  }

  let mouth, joyT;
  function talk(on) {
    clearInterval(mouth);
    $$('.cat').forEach(c => c.classList.toggle('talking', on));
    if (on) mouth = setInterval(() => $$('.cat.talking').forEach(c => c.classList.toggle('open', Math.random() < .6)), 115);
    else $$('.cat').forEach(c => c.classList.remove('open'));
  }
  function joy(ms = 1200) {
    clearTimeout(joyT); $$('.cat').forEach(c => { c.classList.remove('joy'); void c.getBoundingClientRect(); c.classList.add('joy'); });
    joyT = setTimeout(() => $$('.cat').forEach(c => c.classList.remove('joy')), ms);
  }
  let turn = 0;
  async function say(id, box) {
    const me = ++turn, text = Content.SAY[id];
    if (box) { box.textContent = text; box.classList.toggle('long', text.length > 58); box.parentNode.classList.remove('pop'); void box.offsetWidth; box.parentNode.classList.add('pop'); }
    talk(true); await A.say(id);
    if (me === turn) talk(false);
  }
  const hush = () => { turn++; talk(false); A.stopSay(); };

  root.Stage = { $, $$, wobble, pluck, playable, joy, say, hush };
})(window);
