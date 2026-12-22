(function () {
  const { SAY, SONGS, SHAPES, GIFTS, LEVELS } = window.Content;
  const L = window.Listen, A = window.Sound, Art = window.Art;
  const CHORD_OK = 0.68;            // ниже этой похожести аккорд не засчитываем (см. test/speech.js)
  const IDS = ['g', 'c', 'e', 'a'];
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pick = a => a[Math.random() * a.length | 0];
  const text = id => SAY[id].replace(/\u0301/g, '');
  const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  // ——— Сохранение ———
  const KEY = 'dzyn1';
  let S = { stars: [], gifts: [], wear: [], all: false };
  try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const opened = i => S.all || i === 0 || S.stars[i - 1] > 0 || S.stars[i] > 0;
  const current = () => { const i = LEVELS.findIndex((_, k) => !(S.stars[k] > 0)); return i < 0 ? LEVELS.length - 1 : i; };
  // Некоторые площадки перезагружают страницу после разрешения микрофона: запоминаем место.
  const RESUME = 'dzyn-resume';
  const setResume = v => { try { v ? sessionStorage.setItem(RESUME, JSON.stringify({ ...v, t: Date.now() })) : sessionStorage.removeItem(RESUME); } catch (e) {} };
  const getResume = () => { try { const r = JSON.parse(sessionStorage.getItem(RESUME)); return r && Date.now() - r.t < 180000 ? r : null; } catch (e) { return null; } };

  // ——— Кот ———
  const cats = () => $$('svg.cat, svg.hold');
  const mood = (cls, ms) => cats().forEach(c => { c.classList.add(cls); if (ms) setTimeout(() => c.classList.remove(cls), ms); });
  const unmood = cls => cats().forEach(c => c.classList.remove(cls));
  let sayToken = 0;
  async function say(id, bubble = $('.bubble p')) {
    const my = ++sayToken;
    if (bubble) { bubble.textContent = text(id); bubble.dataset.id = id; bubble.parentElement.hidden = false; }
    mood('talk');
    await A.say(id);
    if (my === sayToken) unmood('talk');
  }
  const hush = () => { sayToken++; A.stopSay(); unmood('talk'); };
  const praise = () => { mood('joy', 1100); return say(pick(['ok1', 'ok2', 'ok3', 'ok4', 'ok5'])); };

  function wobble(i, r = document) { $$(`.str[data-s="${i}"]`, r).forEach(e => { e.classList.remove('ring'); void e.getBoundingClientRect(); e.classList.add('ring'); }); $$('svg.cat').forEach(c => { c.classList.remove('sound'); void c.getBoundingClientRect(); c.classList.add('sound'); }); }
  // Струны, по которым можно вести пальцем: быстрый жест не пропускает ни одной.
  function playable(el, { frets = [0, 0, 0, 0], onNote, onStrum, sound = true } = {}) {
    let down = false, px, py, seen = [], t0 = 0;
    const at = (x, y) => { const e = document.elementFromPoint(x, y), s = e && e.closest('[data-s]'); return s && el.contains(s) ? +s.dataset.s : -1; };
    const hit = i => { if (i < 0 || seen[seen.length - 1] === i) return; seen.push(i); if (sound) A.pluck(L.STRINGS[i].midi + frets[i], 0, .75); wobble(i, el); onNote && onNote(i); };
    el.addEventListener('pointerdown', e => { const i = at(e.clientX, e.clientY); if (el.releasePointerCapture && e.target.hasPointerCapture && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId); down = true; seen = []; t0 = e.timeStamp; px = e.clientX; py = e.clientY; hit(i); });
    const move = e => {
      if (!down) return;
      const n = Math.max(1, Math.ceil(Math.hypot(e.clientX - px, e.clientY - py) / 5));
      for (let k = 1; k <= n; k++) hit(at(px + (e.clientX - px) * k / n, py + (e.clientY - py) * k / n));
      px = e.clientX; py = e.clientY;
      if (onStrum && new Set(seen).size >= 3) { down = false; onStrum(); }
    };
    const up = () => { down = false; };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    el.style.touchAction = 'none';
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  }
  const pad = () => `<div class="pad">${[0, 1, 2, 3].map(i => `<button class="str" data-s="${i}" style="--c:${Art.COL[i]};--w:${[7, 11, 9, 7][i]}px" aria-label="Струна ${L.STRINGS[i].name}">${Art.icon(i, 52)}<b>${L.STRINGS[i].name}</b><i class="wire"></i></button>`).join('')}</div>`;
  function keyboardPad(el, cb) { $$('.str', el).forEach(b => b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const i = +b.dataset.s; A.pluck(L.STRINGS[i].midi); wobble(i, el); cb(i); } })); }

  // ——— Экраны ———
  const app = $('#app');
  let run = null;
  function leave() { $$('.confetti').forEach(e => e.remove()); if (run) { run.dead = true; run.clean.forEach(f => f()); run = null; } hush(); A.stopMusic(); }
  function show(html, cls) { app.className = cls; app.innerHTML = html; scrollTo(0, 0); }

  function start() {
    leave();
    show(`<main class="poster"><div class="sun"></div><div class="sea far"></div><div class="sea"></div><div class="sand"></div>
      <h1>Кот Дзынь<span>и волшебная укулеле</span></h1>
      <div class="hero">${Art.cat(S.wear)}</div>
      <button class="big go" id="go">${Art.ui('play')} Играть</button><p class="load" id="load" role="status"></p></main>`, 'start');
    playable($('.hero'));
    $('.hero').addEventListener('pointerdown', () => A.init());
    $('#go').onclick = async () => {
      const b = $('#go'); b.disabled = true;
      const first = !S.stars.length, r = getResume();
      A.init();
      if (!window.VOICE) { $('#load').textContent = 'Кот просыпается…'; await window.voiceReady; }
      setResume(null);
      if (r) { await A.micStart(); if (r.level === 'tuner') { map(); tunerDialog(); } else lesson(r.level, r.step); }
      else { map(); say(first ? 'hello' : 'back', $('.mapsay p')); }
    };
  }

  const GAP = 158;
  function map() {
    leave();
    const cur = current(), H = LEVELS.length * GAP + 260;
    const pos = LEVELS.map((_, i) => [50 + Math.sin(i * 1.15 + .5) * 27, H - 240 - i * GAP]);
    const seg = pos.map(([x, y], i) => i ? `C${pos[i - 1][0]} ${pos[i - 1][1] - GAP / 2} ${x} ${y + GAP / 2} ${x} ${y}` : `M${x} ${y}`).join('');
    show(`<header class="bar"><strong>Острова Дзыня</strong><nav>
        <button id="b-tune"><span>Тюнер</span></button><button id="b-chords"><span>Аккорды</span></button><button id="b-wear"><span>Наряды</span></button><button id="b-adult"><span>Взрослым</span></button></nav></header>
      <main class="map" style="height:${H}px"><div class="chan">
        <svg class="route" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${seg}"/></svg>
        ${LEVELS.map((l, i) => `<button class="isle ${opened(i) ? '' : 'fog'} ${i === cur ? 'cur' : ''}" data-i="${i}" style="left:${pos[i][0]}%;top:${pos[i][1]}px">${Art.island(l.art, i)}<span class="nm">${opened(i) ? '' : Art.ui('lock')}${l.name}</span><span class="st" aria-label="Звёзд: ${S.stars[i] || 0}">${[1, 2, 3].map(n => Art.star((S.stars[i] || 0) >= n)).join('')}</span></button>`).join('')}
        <div class="boat" style="left:${pos[cur][0]}%;top:${pos[cur][1]}px">${Art.cat(S.wear)}<svg class="hull" viewBox="0 0 120 40" aria-hidden="true"><path d="M4 6H116Q104 38 82 38H36Q14 38 4 6Z" fill="#a8602c"/><path d="M4 6H116L113 14H7Z" fill="#ffcf87"/></svg></div>
      </div></main><div class="mapsay bubble" hidden><p></p></div>`, 'sail');
    $$('.isle').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (opened(i)) lesson(i); else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); say('locked', $('.mapsay p')).then(() => { const m = $('.mapsay'); if (m) m.hidden = true; }); } });
    $('#b-tune').onclick = tunerDialog; $('#b-chords').onclick = chordsDialog; $('#b-wear').onclick = wearDialog; $('#b-adult').onclick = adultDialog;
    const y = pos[cur][1]; scrollTo(0, y - innerHeight * .42);
  }

  function lesson(i, from = 0) {
    leave();
    const lv = LEVELS[i], me = run = { dead: false, clean: [], scores: [] };
    show(`<header class="bar"><button id="home" aria-label="На карту">${Art.ui('home')}</button><strong>${lv.name}</strong><div class="dots">${lv.steps.map(() => '<i></i>').join('')}</div></header>
      <main class="stage"><section class="who"><div class="bubble"><p></p><button class="again" aria-label="Повторить">${Art.ui('say')}</button></div><div class="pal">${Art.cat(S.wear)}</div></section><section class="act"></section><footer></footer></main>`, 'lesson');
    $('#home').onclick = map;
    $('.again').onclick = () => { const id = $('.bubble p').dataset.id; if (id) say(id); };
    me.clean.push(playable($('.pal')));
    const ctx = makeCtx(me, $('.act'), $('.stage footer'), { level: i });
    (async () => {
      for (let k = from; k < lv.steps.length; k++) {
        $$('.dots i').forEach((d, n) => d.className = n < k ? 'done' : n === k ? 'now' : '');
        ctx.reset(k);
        const [name, ...args] = lv.steps[k];
        const r = await STEPS[name](ctx, ...args);
        if (me.dead) return;
        if (typeof r === 'number') me.scores.push(r);
      }
      finish(i, me);
    })();
  }

  // Помощник шага: всё, что подписано через on(), снимается при смене шага или выходе.
  function makeCtx(me, act, foot, resume) {
    let undo = [];
    const clear = () => { undo.forEach(f => f()); undo = []; };
    me.clean.push(clear);
    const ctx = {
      act, foot,
      get dead() { return me.dead; },
      reset(k) { clear(); hush(); A.stopMusic(); act.innerHTML = ''; act.className = 'act'; foot.innerHTML = ''; resume.step = k; ctx.token = {}; },
      on(f) { undo.push(f); },
      // Обещание, которое не срабатывает, если ребёнок уже ушёл с шага.
      wait: ms => new Promise(r => { const t = setTimeout(r, ms); ctx.on(() => clearTimeout(t)); }),
      say: id => { const tk = ctx.token; return new Promise(r => say(id).then(() => { if (!me.dead && tk === ctx.token) r(); })); },
      button(label, fn, cls = '') { const b = h(`<button class="big ${cls}">${label}</button>`); b.onclick = fn; foot.append(b); return b; },
      next(label = `Дальше ${Art.ui('next')}`, cls) { return new Promise(r => ctx.button(label, r, cls)); },
      skip() { const b = h('<button class="skip">Пропустить</button>'); foot.append(b); return new Promise(r => b.onclick = () => r(.4)); },
      mic(done) { return micButton(ctx, resume, done); },
    };
    return ctx;
  }

  function micButton(ctx, resume, done) {
    const b = h('<button class="mic"></button>');
    const draw = () => {
      const s = A.mic.state;
      b.className = 'mic ' + s;
      b.innerHTML = Art.ui('ear') + (s === 'on' ? '<span>Дзынь слушает</span><i class="lvl"></i>' : s === 'no' ? '<span>Микрофон недоступен</span>' : '<span>Включить ушки</span>');
    };
    draw();
    b.onclick = async () => {
      if (A.mic.state === 'on') { A.micStop(); draw(); return; }
      setResume(resume);
      const ok = await A.micStart();
      if (ok) setResume(null);
      draw();
      if (done) done(ok);
    };
    const t = setInterval(() => { const l = $('.lvl', b); if (l) l.style.setProperty('--l', Math.min(1, Math.sqrt((A.mic.level || 0) * 12))); if ((A.mic.state === 'on') !== b.classList.contains('on')) draw(); }, 90);
    ctx.on(() => clearInterval(t));
    return b;
  }

  // ——— Шаги уроков ———
  const STEPS = {
    async say(c, id) { c.act.classList.add('empty'); c.say(id); await c.next(); },

    async belly(c) {
      c.act.classList.add('empty'); c.act.closest('.stage').classList.add('solo');
      c.on(() => { const s = $('.stage'); s && s.classList.remove('solo'); });
      let n = 0; c.say('belly');
      await new Promise(r => { c.on(playable($('.pal'), { sound: false, onNote: () => { if (++n === 6) r(); } })); setTimeout(() => { if (!c.dead && !n) c.button(`Дальше ${Art.ui('next')}`, r, 'quiet'); }, 15000); });
      mood('joy', 1800); await c.say('tickle');
    },

    async parts(c) {
      c.act.innerHTML = `<div class="ukebox">${Art.uke()}</div>`;
      for (const p of ['head', 'pegs', 'neck', 'frets', 'hole', 'strings']) { c.say('p_' + p); await findPart(c, p); }
    },
    async quiz(c) {
      c.act.innerHTML = `<div class="ukebox">${Art.uke()}</div>`;
      await c.say('quiz');
      let miss = 0;
      for (const p of ['pegs', 'neck', 'hole', 'frets', 'strings'].sort(() => Math.random() - .5).slice(0, 4)) { c.say('q_' + p); miss += await findPart(c, p, true); await praise(); if (c.dead) return; }
      return miss < 2 ? 1 : miss < 4 ? .7 : .5;
    },

    async hold(c) {
      const T = ['h_sit', 'h_hug', 'h_neck', 'h_up'];
      $('.stage').classList.add('nopal'); c.on(() => { const s = $('.stage'); s && s.classList.remove('nopal'); });
      for (let i = 0; i < T.length; i++) { c.act.innerHTML = Art.hold(i); c.foot.innerHTML = ''; c.say(T[i]); await c.next(); }
    },
    async statue(c) {
      $('.stage').classList.add('nopal'); c.on(() => { const s = $('.stage'); s && s.classList.remove('nopal'); });
      c.act.innerHTML = Art.hold(9); c.say('h_statue');
      await c.next('Я готова!'); c.foot.innerHTML = '';
      const n = h('<div class="count" aria-live="polite"></div>'); c.act.append(n);
      for (let i = 1; i <= 10; i++) { n.textContent = i; n.style.animation = 'none'; void n.offsetWidth; n.style.animation = ''; say('n' + i); await c.wait(1150); }
      n.remove(); mood('joy', 1600); await c.say('h_sneeze'); return 1;
    },

    async tuner(c) { await tuner(c); return 1; },

    async names(c) {
      for (let i = 0; i < 4; i++) {
        c.foot.innerHTML = '';
        c.act.innerHTML = `<div class="named"><div class="ukebox">${Art.uke('only' + i)}</div><div class="bigicon">${Art.icon(i, 150)}<b>${L.STRINGS[i].name}</b></div></div>`;
        const play = () => { A.pluck(L.STRINGS[i].midi); wobble(i, c.act); };
        $('.named', c.act).onclick = play;
        c.say('s_' + IDS[i]).then(() => c.token && $('.bigicon', c.act) && play());
        await c.next();
      }
    },

    async pluck(c) {
      c.act.innerHTML = pad(); const p = $('.pad', c.act);
      c.act.append(c.mic());
      let want = -1, got = () => {}, miss = 0;
      const take = i => got(i);
      c.on(playable(p, { onNote: take })); keyboardPad(p, take);
      c.on(A.listen((t, f) => { if (t !== 'note') return; const n = L.nearestString(f); if (Math.abs(n.cents) < 90) { wobble(n.index, p); take(n.index); } }));
      const over = c.skip();
      const game = (async () => {
        await c.say('s_play');
        const order = [0, 1, 2, 3, ...[0, 1, 2, 3].sort(() => Math.random() - .5)];
        for (const s of order) {
          want = s; $$('.str', p).forEach((e, i) => e.classList.toggle('want', i === s));
          c.say('s_p' + IDS[s]);
          for (;;) { const i = await new Promise(r => got = r); if (i === want) break; miss++; if (miss % 3 === 0) c.say(pick(['no1', 'no3'])); }
          got = () => {}; mood('joy', 800); await c.wait(650);
        }
        await praise(); return miss < 3 ? 1 : miss < 7 ? .7 : .5;
      })();
      return Promise.race([game, over]);
    },

    async echo(c) {
      c.act.innerHTML = `<div class="round"></div>` + pad(); const p = $('.pad', c.act);
      c.act.append(c.mic());
      let got = null, open = false, miss = 0;
      const take = i => { if (open && got) got(i); };
      c.on(playable(p, { onNote: take })); keyboardPad(p, take);
      c.on(A.listen((t, f) => { if (t !== 'note') return; const n = L.nearestString(f); if (Math.abs(n.cents) < 90) { wobble(n.index, p); take(n.index); } }));
      const over = c.skip();
      const game = (async () => {
        await c.say('s_echo');
        const lens = [2, 3, 3, 4];
        for (let r = 0; r < lens.length; r++) {
          $('.round', c.act).innerHTML = lens.map((_, k) => `<i class="${k < r ? 'done' : k === r ? 'now' : ''}"></i>`).join('');
          const seq = []; while (seq.length < lens[r]) { const s = Math.random() * 4 | 0; if (seq[seq.length - 1] !== s) seq.push(s); }
          let slow = 0;
          for (;;) {
            open = false; p.classList.add('wait'); await c.say('s_listen');
            for (const s of seq) { A.pluck(L.STRINGS[s].midi); wobble(s, p); const e = $$('.str', p)[s]; e.classList.add('lit'); await c.wait(620 + slow); e.classList.remove('lit'); }
            await c.wait(250); await c.say('s_you'); p.classList.remove('wait'); open = true;
            let ok = true;
            for (const s of seq) { const i = await new Promise(q => got = q); if (i !== s) { ok = false; break; } }
            open = false; await c.wait(500);
            if (ok) break;
            miss++; slow = 250; await c.say(pick(['no1', 'no3']));
          }
          await praise();
        }
        return miss < 2 ? 1 : miss < 5 ? .7 : .5;
      })();
      return Promise.race([game, over]);
    },

    async strum(c) { c.say('d_how'); await strums(c, 5, null); await praise(); return 1; },

    async rhythmIntro(c) {
      const K = [['cat', 'r_cat', 'Котик', 'paw', [0]], ['mouse', 'r_mouse', 'Мышка', 'mouse', [0, .5]], ['sleep', 'r_sleep', 'Сон', 'moon', []]];
      c.act.innerHTML = `<div class="cards">${K.map(k => `<button data-k="${k[0]}"><svg viewBox="-60 -78 120 90" aria-hidden="true">${artThing(k[3])}</svg><b>${k[2]}</b></button>`).join('')}</div>`;
      const play = k => { const t = A.now() + .05; k[4].forEach((b, i) => A.strum([0, 0, 0, 3], t + b * .7, { up: i === 1, stopAfter: .5 })); };
      const go = async k => { $$('.cards button', c.act).forEach(b => b.classList.toggle('lit', b.dataset.k === k[0])); await c.say(k[1]); play(k); await c.wait(900); };
      $$('.cards button', c.act).forEach((b, i) => b.onclick = () => go(K[i]));
      const nx = c.next();
      (async () => { for (const k of K) await go(k); })();
      await nx;
    },

    async rhythm(c, kind) {
      const pats = kind === 'walk' ? ['D D D D', 'D D D -', 'D - D -', 'D D D D', 'D D - D', 'D - D -', 'D D D D', 'D - - -']
        : ['D D D D', 'D DU D -', 'D D DU D', 'DU D D -', 'D DU D DU', 'D D D -', 'DU DU D D', 'D - - -'];
      const ev = [];
      pats.forEach((p, b) => p.split(' ').forEach((x, k) => { if (x === '-') { if (kind === 'mouse') ev.push({ b: b * 4 + k, type: 'rest' }); return; } ev.push({ b: b * 4 + k, type: 'D', chord: 'C' }); if (x === 'DU') ev.push({ b: b * 4 + k + .5, type: 'U', chord: 'C' }); }));
      const spec = { events: ev, beats: pats.length * 4, bpm: kind === 'walk' ? 72 : 76 };
      await c.say(kind === 'walk' ? 'd_game' : 'r_game');
      const s1 = await lane(c, spec, 'tap');
      await praise();
      if (c.dead) return;
      c.act.innerHTML = ''; c.foot.innerHTML = ''; c.say('d_real');
      c.act.append(c.mic());
      const go = await Promise.race([c.next(`${Art.ui('play')} На укулеле`).then(() => 1), c.next(`Дальше ${Art.ui('next')}`, 'quiet').then(() => 0)]);
      if (!go) return s1;
      hush();
      const s2 = await lane(c, spec, A.mic.state === 'on' ? 'mic' : 'along');
      await praise();
      return Math.max(s1, s2);
    },

    async hand(c) { c.act.innerHTML = Art.hand(); c.say('f_hand'); await c.next(); c.foot.innerHTML = ''; c.say('f_tip'); await c.next(); },

    async chord(c, id) {
      const sh = SHAPES[id], fing = sh.dots.map(d => d[2]);
      const draw = () => { c.act.innerHTML = `<div class="chordrow"><figure>${Art.chord(id, SHAPES)}<figcaption>${id} <small>${sh.ru}</small></figcaption></figure><figure>${Art.hand(fing)}<figcaption class="fing">${sh.dots.slice().sort((a, b) => a[2] - b[2]).map(d => `<span><i style="background:${Art.FINGER[d[2]]}">${d[2]}</i>${L.STRINGS[d[0]].name}, ${d[1]}-й лад</span>`).join('')}</figcaption></figure></div>`; };
      draw(); c.say('f_tip'); c.on(playable($('.chord', c.act), { frets: L.CHORDS[id] }));
      c.button(`${Art.ui('say')} Послушать`, () => { A.strum(L.CHORDS[id]); [0, 1, 2, 3].forEach(i => setTimeout(() => wobble(i, c.act), i * 17)); }, 'quiet');
      await c.next(`Пробую ${Art.ui('next')}`); c.foot.innerHTML = '';
      c.say('c_try'); await strums(c, 3, id); mood('joy', 1500); await c.say(pick(['c_yes', 'c_yes2', 'c_yes3'])); return 1;
    },

    async jump(c, pair) {
      c.act.innerHTML = `<div class="round"></div><div class="jump">${pair.map(id => `<button data-c="${id}"><b>${id}</b>${Art.chord(id, SHAPES, true)}</button>`).join('')}</div>`;
      c.act.append(c.mic());
      const N = 8; let k = 0, tries = 0, done;
      const over = c.skip();
      const paint = () => { $('.round', c.act).innerHTML = Array.from({ length: N }, (_, i) => `<i class="${i < k ? 'done' : i === k ? 'now' : ''}"></i>`).join(''); $$('.jump button', c.act).forEach((b, i) => b.classList.toggle('want', i === k % 2)); };
      const ok = () => { if (k >= N) return; tries = 0; k++; mood('joy', 700); if (k >= N) done(); else paint(); };
      $$('.jump button', c.act).forEach((b, i) => b.onclick = () => { A.strum(L.CHORDS[pair[i]], 0, { stopAfter: 1 }); if (i === k % 2) ok(); });
      c.on(A.listen((t, r) => { if (t !== 'chord' || r.score < CHORD_OK) return; if (r.name === pair[k % 2] || ++tries >= 4) ok(); }));
      paint();
      const game = new Promise(r => done = r);
      await c.say('j_intro'); c.say('j_go');
      const s = await Promise.race([game.then(() => 1), over]);
      if (s === 1) await praise();
      return s;
    },

    async song(c, id, intro) {
      const sg = SONGS[id], ev = [];
      sg.bars.forEach((b, i) => sg.pat.forEach((p, k) => ev.push({ b: i * 4 + p, type: 'D', chord: b.ch[b.ch.length > 1 ? k : 0] })));
      let slow = true, best = 0, played = false;
      c.say(intro);
      for (;;) {
        c.act.innerHTML = `<div class="songcard"><h2>${sg.title}</h2><p>${sg.note}</p><div class="need">${sg.chords.map(x => `<figure>${Art.chord(x, SHAPES, true)}<figcaption>${x}</figcaption></figure>`).join('')}</div>
          <div class="speed" role="group" aria-label="Скорость"><button data-v="1" class="${slow ? 'on' : ''}">Медленно</button><button data-v="0" class="${slow ? '' : 'on'}">Обычно</button></div></div>`;
        $$('.speed button', c.act).forEach(b => b.onclick = () => { slow = b.dataset.v === '1'; $$('.speed button', c.act).forEach(x => x.classList.toggle('on', x === b)); });
        c.act.append(c.mic()); c.foot.innerHTML = '';
        const opts = [c.next(`${Art.ui('say')} Послушать`, 'quiet').then(() => 'watch'), c.next(`${Art.ui('play')} Играть`).then(() => 'play')];
        if (played) opts.push(c.next(`Дальше ${Art.ui('next')}`).then(() => 'end'));
        const w = await Promise.race(opts);
        if (w === 'end') return best;
        hush();
        // Со включёнными ушками играем в тишине: иначе микрофон услышит саму игру.
        const mode = w === 'watch' ? 'watch' : A.mic.state === 'on' ? 'mic' : 'song';
        const r = await lane(c, { events: ev, beats: sg.bars.length * 4, bpm: sg.bpm * (slow ? .72 : 1), song: sg }, mode);
        if (w === 'play' && r !== null) { played = true; best = Math.max(best, r); mood('joy', 2500); A.fanfare(); await c.wait(1500); c.say('song_love'); }
      }
    },

    async diploma(c) {
      $('.stage').classList.add('nopal');
      const d = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
      c.act.innerHTML = `<div class="diploma"><div class="dcat">${Art.cat(S.wear)}</div><h2>Грамота</h2><p>Кот Дзынь подтверждает, что</p><input id="dname" maxlength="24" placeholder="Напиши своё имя" aria-label="Имя" autocomplete="off"><p>умеет играть на укулеле аккорды C, Am, F и G7 и настоящие песни!</p><small>${d}</small></div>`;
      const n = $('#dname'); n.value = S.name || ''; n.oninput = () => { S.name = n.value; save(); };
      A.fanfare(); await c.wait(1300); mood('joy', 3000); confetti(); c.say('diploma');
      await c.next(); $('.stage').classList.remove('nopal');
    },
  };
  const artThing = a => Art.island(a, 0).match(/<g transform="translate\(-12 2\)">([\s\S]*)<\/g><\/svg>/)[1];

  // Зоны на рисунке укулеле, с запасом под детский палец.
  const PEG = [[38, 84], [34, 46], [166, 46], [162, 84]];
  const ZONE = {
    head: (x, y) => y < 122, pegs: (x, y) => PEG.some(p => Math.hypot(x - p[0], y - p[1]) < 34),
    neck: (x, y) => x > 58 && x < 142 && y > 112 && y < 300, frets: (x, y) => x > 58 && x < 142 && y > 130 && y < 346,
    hole: (x, y) => Math.hypot(x - 100, y - 392) < 46, strings: (x, y) => x > 70 && x < 130 && y > 118 && y < 486,
  };
  function findPart(c, part, quiz) {
    const svg = $('.uke', c.act); let miss = 0;
    $$('[data-p]', svg).forEach(g => g.classList.toggle('hint', !quiz && g.dataset.p === part));
    return new Promise(done => {
      svg.onclick = e => {
        const m = svg.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
        if (ZONE[part](q.x, q.y)) {
          svg.onclick = null; A.good();
          const g = $(`[data-p="${part}"]`, svg); $$('[data-p]', svg).forEach(x => x.classList.remove('hint')); g.classList.add('found');
          if (part === 'strings') { A.strum([0, 0, 0, 0]); [0, 1, 2, 3].forEach(i => wobble(i, svg)); }
          setTimeout(() => { g.classList.remove('found'); if (!c.dead) done(miss); }, 900);
        } else { miss++; A.oops(); if (miss === 2) $(`[data-p="${part}"]`, svg).classList.add('hint'); if (quiz) say(pick(['no2', 'no3'])); }
      };
    });
  }

  // n ударов по всем струнам: микрофон, жест по экрану или честное «Я сыграла!».
  function strums(c, n, id) {
    const frets = id ? L.CHORDS[id] : [0, 0, 0, 0];
    c.act.innerHTML = `<div class="paws">${Array.from({ length: n }, () => `<svg viewBox="-34 -58 68 62" aria-hidden="true">${artThing('paw')}</svg>`).join('')}</div>${id ? `<div class="strumchord">${Art.chord(id, SHAPES)}</div>` : pad()}`;
    let k = 0, bad = 0, last = 0;
    return new Promise(done => {
      const hit = () => { if (performance.now() - last < 350 || k >= n) return; last = performance.now(); $$('.paws svg', c.act)[k++].classList.add('on'); mood('joy', 600); if (k >= n) { c.foot.innerHTML = ''; setTimeout(() => { if (!c.dead) done(); }, 700); } };
      const el = $(id ? '.chord' : '.pad', c.act);
      c.on(playable(el, { frets, onStrum: hit }));
      if (!id) keyboardPad(el, () => {});
      c.act.append(c.mic());
      c.on(A.listen((t, r) => {
        if (!id) { if (t === 'strike') { [0, 1, 2, 3].forEach(i => wobble(i, c.act)); hit(); } return; }
        if (t !== 'chord' || r.score < CHORD_OK) return;
        if (r.name === id) hit(); else if (++bad % 2 === 1 && bad < 6) c.say(r.name === 'open' ? 'c_open' : 'c_almost');
      }));
      c.button('Я сыграла!', hit, 'quiet');
    });
  }

  // Дефис внутри «дзынь-дзынь» настоящий, остальные только делят слово на слоги.
  const syl = m => !m.s ? '' : /^дзынь-$/i.test(m.s) && m.next !== 'ка,' && m.next !== 'ка!' ? m.s : m.s.replace(/-$/, '');

  // ——— Дорожка ритма и песен ———
  function lane(c, spec, mode) {
    const spb = 60 / spec.bpm, snd = mode !== 'mic', song = spec.song, judged = mode === 'tap' || mode === 'song' || mode === 'mic';
    c.foot.innerHTML = '';
    const uniq = song ? song.chords : [];
    c.act.innerHTML = `<div class="play ${song ? 'withsong' : ''}">${song ? `<div class="lyr" aria-live="off"></div><div class="nowch">${uniq.map(x => `<figure data-c="${x}">${Art.chord(x, SHAPES, true)}<figcaption>${x}</figcaption></figure>`).join('')}</div>` : ''}
      <div class="lane"><div class="ringt"></div><div class="notes"></div><div class="ready">4</div></div>${mode === 'mic' ? '<p class="silent">Играю без звука, чтобы слышать тебя</p>' : ''}</div>`;
    const laneEl = $('.lane', c.act), box = $('.notes', c.act), ready = $('.ready', c.act), lyr = $('.lyr', c.act);
    const COLR = { C: '#ff5f7e', Am: '#2f7de1', F: '#1fa35b', G7: '#d97a00' };
    const ev = spec.events.map(e => {
      const n = h(`<div class="nt ${e.type}">${song ? `<b>${e.chord}</b>` : `<svg viewBox="-46 -62 92 72" aria-hidden="true">${artThing(e.type === 'rest' ? 'moon' : e.type === 'U' || spec.events.some(x => x.type === 'U' && x.b === e.b + .5) ? 'mouse' : 'paw')}</svg>`}</div>`);
      if (song) n.style.background = COLR[e.chord];
      box.append(n); return { ...e, n, state: 0 };
    });
    const t0 = A.now() + .4 + 4 * spb, end = t0 + spec.beats * spb;
    for (let i = 0; i < 4; i++) A.chuck(t0 - (4 - i) * spb, .7);
    let nextEv = 0, bar = -1, sched = 0, hits = 0, raf, lastBeat = -1;
    const mel = []; if (song) song.bars.forEach((b, i) => { let p = i * 4; b.mel.forEach(m => { mel.push({ b: p, midi: m[0], d: m[1], s: m[2], bar: i }); p += m[1]; }); }); mel.forEach((m, i) => { m.next = mel[i + 1] && mel[i + 1].s; });
    const strike = () => {
      const t = A.now() - (mode === 'mic' ? .05 : 0);
      const near = ev.filter(e => e.type !== 'rest' && !e.state).map(e => [Math.abs(t0 + e.b * spb - t), e]).sort((a, b) => a[0] - b[0])[0];
      laneEl.classList.remove('hit'); void laneEl.offsetWidth; laneEl.classList.add('hit');
      if (near && near[0] < Math.min(.3, spb * .42)) { near[1].state = 1; near[1].n.classList.add(near[0] < .13 ? 'perfect' : 'ok'); hits++; }
    };
    return new Promise(done => {
      const stop = v => { cancelAnimationFrame(raf); A.stopMusic(); c.foot.innerHTML = ''; done(v); };
      if (judged) {
        const key = e => { if ((e.code === 'Space' || e.key === 'ArrowDown') && !e.repeat) { e.preventDefault(); strike(); } };
        const ptr = e => { e.preventDefault(); if (mode === 'mic') return; strike(); };
        if (mode !== 'mic') addEventListener('keydown', key);
        laneEl.addEventListener('pointerdown', ptr);
        c.on(() => removeEventListener('keydown', key));
        if (mode === 'mic') c.on(A.listen(t => { if (t === 'strike') strike(); }));
        if (mode !== 'mic') c.button('Бам!', () => {}, 'bam').addEventListener('pointerdown', e => { e.preventDefault(); strike(); });
      }
      const b = h('<button class="skip">Остановить</button>'); c.foot.append(b); b.onclick = () => stop(mode === 'watch' ? null : ratio());
      const total = ev.filter(e => e.type !== 'rest').length;
      const ratio = () => !judged || (mode === 'song' && !hits) ? .7 : hits / total >= .75 ? 1 : hits / total >= .45 ? .7 : .4;
      const frame = () => {
        const t = A.now(), beat = (t - t0) / spb, W = laneEl.clientWidth, x0 = W * .2, pps = Math.max(W, 420) / (song ? 5.2 : 5.6);
        ready.textContent = beat < 0 ? Math.min(4, Math.ceil(-beat)) : ''; ready.hidden = beat >= 0;
        ev.forEach(e => {
          const x = x0 + (e.b - beat) * pps; e.n.style.transform = `translate(${x}px,0)`; e.n.style.visibility = x < -90 || x > W + 90 ? 'hidden' : '';
          if (!e.state && beat > e.b + .5 && judged && e.type !== 'rest') { e.state = 2; e.n.classList.add('late'); }
          if (mode === 'watch' || mode === 'along') { if (!e.state && beat >= e.b && e.type !== 'rest') { e.state = 1; e.n.classList.add('ok'); mood('strum', 180); } }
        });
        const fb = Math.floor(beat); if (fb !== lastBeat) { lastBeat = fb; laneEl.classList.toggle('odd', !!(fb & 1)); }
        if (snd) {
          const lim = beat + .35 / spb;
          while (nextEv < ev.length && ev[nextEv].b < lim) { const e = ev[nextEv++], w = t0 + e.b * spb; if (e.type !== 'rest') A.strum(L.CHORDS[e.chord], w, { up: e.type === 'U', gain: song ? .34 : .42, stopAfter: song ? 1.9 * spb : .45 }); }
          while (song && sched < mel.length && mel[sched].b < lim) { const m = mel[sched++]; if (m.midi) A.meow(m.midi + 12, t0 + m.b * spb, m.d * spb); }
        }
        if (song) {
          const nb = Math.min(song.bars.length - 1, Math.max(0, Math.floor(beat / 4)));
          if (nb >> 1 !== bar) { bar = nb >> 1; lyr.innerHTML = mel.filter(m => m.bar >> 1 === bar).map(m => `<span data-b="${m.b}">${syl(m)}${!m.s || /-$/.test(m.s) ? '' : ' '}</span>`).join(''); }
          $$('span', lyr).forEach(s => s.classList.toggle('sung', beat >= +s.dataset.b));
          const cur = [...ev].reverse().find(e => beat >= e.b - .6) || ev[0];
          $$('.nowch figure', c.act).forEach(f => f.classList.toggle('want', f.dataset.c === cur.chord));
        }
        if (t > end + .3) return stop(mode === 'watch' ? null : ratio());
        raf = requestAnimationFrame(frame);
      };
      c.on(() => cancelAnimationFrame(raf));
      frame();
    });
  }

  // ——— Тюнер ———
  async function tuner(c) {
    c.act.classList.add('tunerbox');
    c.act.innerHTML = `<div class="tune"><div class="thead">${Art.uke('crop').replace('viewBox="0 0 200 560"', 'viewBox="-8 4 216 172"')}</div>
      <div class="tpick">${[0, 1, 2, 3].map(i => `<button data-t="${i}" style="--c:${Art.COL[i]}">${Art.icon(i, 38)}<b>${L.STRINGS[i].name}</b></button>`).join('')}</div>
      <div class="gauge"><div class="zone"></div><div class="gl">Низко<br>крути туже</div><div class="gr">Высоко<br>ослабь</div><div class="needle"><svg viewBox="-34 -58 68 62" aria-hidden="true">${artThing('paw')}</svg></div></div>
      <p class="tmsg" role="status"></p><p class="tnum"></p></div>
      <details class="how"><summary>Как настраивать, по шагам</summary><ol><li>Нажми «Включить ушки» и разреши микрофон. Укулеле держи рядом, в комнате должно быть тихо.</li><li>Дёрни одну струну, цвет подскажет какую. Остальные прикрой ладошкой.</li><li>Лапка слева: звук низкий, натяни струну туже. Лапка справа: звук высокий, ослабь.</li><li>Найди глазами, к какому колку идёт струна. Поворачивай его медленно, по чуть-чуть, и дёргай снова. Лапка едет к середине, значит, крутишь верно.</li><li>Лапка в зелёном окошке держится чуть-чуть, и струна готова!</li></ol><p>Новые струны растягиваются и первые дни быстро расстраиваются. Это нормально: настраивай перед каждой игрой. Не перетягивай струну, она может лопнуть.</p></details>`;
    const msg = $('.tmsg', c.act), num = $('.tnum', c.act), needle = $('.needle', c.act), gauge = $('.gauge', c.act);
    let cur = 0, okSince = 0, hist = [], silent = 0; const ready = [0, 0, 0, 0], told = {};
    let finish; const all = new Promise(r => finish = r);
    const paint = () => { $$('.tpick button', c.act).forEach((b, i) => { b.classList.toggle('want', i === cur); b.classList.toggle('done', !!ready[i]); }); $$('.upeg', c.act).forEach((g, i) => g.classList.toggle('want', i === cur)); $$('.thead .str', c.act).forEach((g, i) => g.classList.toggle('dim', i !== cur)); };
    const choose = (i, voice = true) => { cur = i; hist = []; okSince = 0; paint(); gauge.className = 'gauge'; needle.style.left = '50%'; msg.textContent = `Дёрни струну ${L.STRINGS[i].name}`; num.textContent = ''; if (voice) c.say('t_' + IDS[i]); };
    const good = async () => {
      ready[cur] = 1; paint(); gauge.className = 'gauge in'; msg.textContent = `${L.STRINGS[cur].name} настроена!`; hist = []; okSince = 0; busy = true;
      A.good(); mood('joy', 1200); await c.wait(500);
      const n = ready.findIndex(x => !x);
      if (n < 0) { await c.say('t_done'); finish(); return; }
      await c.say('t_ok'); busy = false; choose(n);
    };
    let busy = false;
    $$('.tpick button', c.act).forEach((b, i) => b.onclick = () => { ready[i] = 0; choose(i, false); A.pluck(L.STRINGS[i].midi); });
    const mb = c.mic(ok => { drawFoot(); if (ok) choose(cur); else c.say('t_nomic'); });
    $('.thead', c.act).after(mb);
    const drawFoot = () => {
      c.foot.innerHTML = '';
      c.button(`${Art.ui('say')} Звук струны`, () => { hush(); A.pluck(L.STRINGS[cur].midi, 0, .9); wobble(cur, c.act); }, 'quiet');
      if (A.mic.state !== 'on') c.button('Звучит так же!', () => { if (!busy) good(); }, 'quiet');
      const s = h('<button class="skip">Пропустить</button>'); s.onclick = () => finish(); c.foot.append(s);
    };
    drawFoot();
    c.on(A.listen((t, f) => {
      if (t !== 'pitch' || busy) return;
      if (!f) { if (++silent > 14) { hist = []; okSince = 0; gauge.classList.remove('live'); } return; }
      silent = 0; hist.push(L.foldOctave(f, L.hz(L.STRINGS[cur].midi))); if (hist.length > 5) hist.shift();
      if (hist.length < 3) return;
      const m = hist.slice().sort((a, b) => a - b)[hist.length >> 1], cents = L.centsBetween(m, L.hz(L.STRINGS[cur].midi)), near = L.nearestString(m);
      const x = Math.sign(cents) * Math.min(1, Math.pow(Math.abs(cents) / 200, .6));
      needle.style.left = 50 + x * 44 + '%'; gauge.className = 'gauge live' + (Math.abs(cents) <= 8 ? ' in' : ''); num.textContent = `${m.toFixed(1)} Гц, нужно ${L.hz(L.STRINGS[cur].midi).toFixed(1)}`;
      if (Math.abs(cents) <= 8) { msg.textContent = 'Вот так! Держим…'; okSince = okSince || performance.now(); if (performance.now() - okSince > 380) good(); return; }
      okSince = 0;
      const low = cents < 0, other = near.index !== cur && Math.abs(near.cents) < 60 && Math.abs(cents) > 150;
      if (other) msg.textContent = `Похоже на струну ${L.STRINGS[near.index].name}. Нужна ${L.STRINGS[cur].name}. Если это она, ${low ? 'крути туже' : 'ослабь'}.`;
      else if (cents > 150) msg.textContent = 'Стоп, слишком туго! Ослабь струну.';
      else msg.textContent = Math.abs(cents) < 30 ? (low ? 'Почти! Ещё капельку туже' : 'Почти! Капельку ослабь') : low ? 'Низко. Крути туже' : 'Высоко. Ослабь';
      const k = low ? 't_up' : 't_down';
      if (!other && !told[k] && hist.length === 5) { told[k] = 1; c.say(k); }
    }));
    paint(); msg.textContent = 'Включи ушки, и начнём';
    if (A.mic.state === 'on') choose(0); else c.say(A.mic.state === 'no' ? 't_nomic' : 't_mic');
    await all;
  }

  // ——— Финиш уровня ———
  async function finish(i, me) {
    const lv = LEVELS[i], avg = me.scores.length ? me.scores.reduce((a, b) => a + b, 0) / me.scores.length : 1, stars = avg >= .85 ? 3 : avg >= .55 ? 2 : 1;
    const isNew = lv.gift && !S.gifts.includes(lv.gift);
    S.stars[i] = Math.max(S.stars[i] || 0, stars); for (let k = 0; k < i; k++) S.stars[k] = S.stars[k] || 0;
    if (isNew) { S.gifts.push(lv.gift); S.wear = S.wear.filter(x => Art.SLOT[x] !== Art.SLOT[lv.gift] && !(Art.SLOT[lv.gift] === 'top' && x === 'flower')).concat(lv.gift); }
    save(); hush();
    show(`<main class="win"><div class="winstars">${[1, 2, 3].map(n => `<span style="--d:${n * .35}s">${Art.star(stars >= n)}</span>`).join('')}</div><div class="hero">${Art.cat(S.wear)}</div>
      <div class="bubble"><p></p></div><h1>${isNew ? `Подарок: ${GIFTS[lv.gift].toLowerCase()}!` : 'Остров пройден!'}</h1>
      <div class="wbtn">${i < LEVELS.length - 1 ? `<button class="big" id="w-next">Плывём дальше ${Art.ui('next')}</button>` : ''}<button class="big quiet" id="w-map">На карту</button></div></main>`, 'start winbg');
    playable($('.hero'));
    $('#w-map').onclick = map; if ($('#w-next')) $('#w-next').onclick = () => lesson(i + 1);
    A.fanfare(); confetti(); mood('joy', 2600);
    const alive = () => $('.win');
    await new Promise(r => setTimeout(r, 1500));
    if (alive()) await say('win');
    if (alive() && isNew) await say('gift');
    if (alive()) say('rest');
  }
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const b = h(`<div class="confetti" aria-hidden="true">${Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#ffb800', '#ee3b3b', '#2f7de1', '#1fa35b', '#fff'][i % 5]};animation-delay:${Math.random() * .9}s;animation-duration:${2 + Math.random() * 1.6}s"></i>`).join('')}</div>`);
    document.body.append(b); setTimeout(() => b.remove(), 4800);
  }

  // ——— Окна ———
  function dialog(title, html, cls = '') {
    hush();
    const back = document.activeElement;
    const d = h(`<div class="veil"><div class="dlg ${cls}" role="dialog" aria-modal="true" aria-label="${title}"><header><h2>${title}</h2><button class="x" aria-label="Закрыть">${Art.ui('close')}</button></header><div class="dbody">${html}</div></div></div>`);
    document.body.append(d);
    const o = { el: d, body: $('.dbody', d), clean: [], close() { o.clean.forEach(f => f()); hush(); A.stopMusic(); d.remove(); removeEventListener('keydown', esc); back && back.focus && back.focus(); } };
    const esc = e => { if (e.key === 'Escape') o.close(); };
    addEventListener('keydown', esc); $('.x', d).onclick = o.close; d.onclick = e => { if (e.target === d) o.close(); }; $('.x', d).focus();
    return o;
  }
  function tunerDialog() {
    const o = dialog('Тюнер', '<div class="bubble mini"><p></p></div><section class="act"></section><footer></footer>', 'wide');
    const me = { dead: false, clean: o.clean }; o.clean.push(() => { me.dead = true; });
    const c = makeCtx(me, $('.act', o.el), $('footer', o.el), { level: 'tuner' }); c.reset(0);
    const p = $('.bubble p', o.el); c.say = id => say(id, p);
    tuner(c).then(() => { if (!me.dead) o.close(); });
  }
  function chordsDialog() {
    const o = dialog('Аккорды', `<p>Проведи пальцем по струнам на картинке, и аккорд зазвучит.</p><div class="lib">${Object.keys(SHAPES).map(x => `<figure data-c="${x}">${Art.chord(x, SHAPES, true)}<figcaption>${x} <small>${SHAPES[x].ru}</small></figcaption></figure>`).join('')}</div><div class="legend">${[1, 2, 3].map(n => `<span><i style="background:${Art.FINGER[n]}">${n}</i>${Art.FNAME[n]}</span>`).join('')}</div>`, 'wide');
    $$('.lib figure', o.el).forEach(f => o.clean.push(playable(f, { frets: L.CHORDS[f.dataset.c] })));
  }
  function wearDialog() {
    const o = dialog('Наряды Дзыня', `<div class="wear"><div class="mirror"></div><div class="items"></div></div>`, 'wide');
    const draw = () => {
      $('.mirror', o.el).innerHTML = Art.cat(S.wear);
      $('.items', o.el).innerHTML = Object.keys(GIFTS).map(g => { const has = S.gifts.includes(g), lv = LEVELS.find(l => l.gift === g); return `<button data-g="${g}" ${has ? '' : 'disabled'} class="${S.wear.includes(g) ? 'on' : ''}">${has ? `<svg viewBox="${{ flower: '60 16 64 64', straw: '50 0 218 78', santa: '70 -8 210 112', crown: '90 -4 140 70', glasses: '84 78 152 62', bow: '112 162 96 62', scarf: '86 166 150 106' }[g]}" aria-hidden="true">${Art.WEAR[g]}</svg>${GIFTS[g]}` : `${Art.ui('lock')}<small>Остров «${lv.name}»</small>`}</button>`; }).join('');
      $$('.items button', o.el).forEach(b => b.onclick = () => { const g = b.dataset.g; S.wear = S.wear.includes(g) ? S.wear.filter(x => x !== g) : S.wear.filter(x => Art.SLOT[x] !== Art.SLOT[g]).concat(g); save(); A.pluck(pick([60, 64, 67, 69])); draw(); const bc = $('.boat svg.cat'); if (bc) bc.outerHTML = Art.cat(S.wear); });
    };
    draw();
  }
  function adultDialog() {
    const o = dialog('Взрослым', `
      <h3>Перед первым уроком</h3><ul><li>Подходит сопрано, концертная или теноровая укулеле в строе соль, до, ми, ля (G C E A). Баритон настраивается иначе и не подойдёт.</li><li>Первую настройку сделайте вместе. Новые струны несколько дней растягиваются, подстраивайте их перед каждым занятием.</li><li>Наклейте на колки кружки по цвету струн: соль жёлтый, до красный, ми синий, ля зелёный. Так ребёнку проще.</li><li>Уроки рассчитаны на правшу: правая рука играет, левая зажимает.</li></ul>
      <h3>Занятия</h3><ul><li>Одного-двух островов в день достаточно. Устали пальцы, значит, пора отдохнуть.</li><li>Не спешите к следующему аккорду, пока прошлый не звучит чисто.</li></ul>
      <h3>Микрофон</h3><ul><li>Нужен для тюнера и для режима «Дзынь слушает». Звук обрабатывается прямо в браузере, никуда не отправляется и не записывается.</li><li>Без микрофона всё проходится: есть экранные струны и кнопка «Я сыграла!».</li><li>Если запретили доступ случайно, разрешите микрофон в настройках сайта в браузере и обновите страницу.</li><li>Нет звука на iPhone: выключите беззвучный режим.</li></ul>
      <h3>Прогресс</h3><p>Хранится в этом браузере. На другом устройстве игра начнётся заново.</p>
      <label class="chk"><input type="checkbox" id="openall" ${S.all ? 'checked' : ''}> Открыть все острова</label><button class="skip" id="wipe">Начать заново</button>
      <p class="cred">Записи укулеле: FreePats, CC0. Голос: синтез речи Piper. Мелодии песен народные и Дж. Пирпонта (общественное достояние), слова сочинены для игры.</p>`);
    $('#openall').onchange = e => { S.all = e.target.checked; save(); o.close(); map(); };
    let sure = false; $('#wipe').onclick = e => { if (!sure) { sure = true; e.target.textContent = 'Точно стереть звёзды и наряды?'; return; } S = { stars: [], gifts: [], wear: [], all: false }; save(); o.close(); map(); };
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); if (A.ctx) A.ctx.suspend(); } else if (A.ctx) A.ctx.resume(); });
  start();
  window.__dzyn = { S, lesson, map, tunerDialog };
})();
