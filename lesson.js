(function (root) {
  const { $, $$, wobble, pluck, playable, joy, hush } = root.Stage, A = root.Sound, L = root.Listen, { SONG } = root.Content;
  const pick = a => a[Math.random() * a.length | 0], PRAISE = ['ok1', 'ok3', 'ok4', 'ok5', 'ok6', 'ok7', 'ok8'], WRONG = ['no1', 'no2', 'no3'];
  const QUIZ = new Set(['ear', 'find', 'echo']);

  // Каждое задание возвращает true, если решено с первой попытки.
  const STEPS = {
    async free(c) {
      c.layout('whiskers', { cls: 'secret' });
      const seen = new Set(); let busy = false, finish; const all = new Promise(r => finish = r);
      c.strings(async i => {
        $(`.cat [data-chip="${i}"]`, c.el).classList.add('open'); joy(500);
        if (seen.has(i)) return;
        seen.add(i); busy = i; await c.say('n' + i);
        if (seen.size === 4) finish(); else if (seen.size === 1 && busy === i) c.say('hi2');
      });
      if (!seen.size) c.say('hi');
      await all; await c.wait(300);
      await c.say('all4'); c.quiet();
      for (const i of [0, 1, 2, 3]) { pluck(i); await c.wait(620); }
      joy(); await c.wait(900); return true;
    },

    async ear(c, { ask, ans, from = [0, 1, 2, 3] }) {
      c.layout('whiskers');
      $$('.rays .str, .rays .chip', c.el).forEach(e => e.classList.toggle('off', !from.includes(+(e.dataset.s ?? e.dataset.chip))));
      if (ask) await c.say(ask); else { c.text('Кто сейчас поёт?'); await c.wait(300); }
      const sing = () => { A.pluck(L.STRINGS[ans].midi); c.notes(); };
      sing(); let miss = 0, locked = false;
      c.button(`${Art.ui('replay')} Послушать ещё`, () => { if (!locked) { hush(); sing(); } }, 'quiet');
      return new Promise(done => c.strings(async i => {
        if (locked) return;
        locked = true; await c.wait(420);
        if (i === ans) { await c.right(); return done(!miss); }
        miss++; A.oops && A.oops(); await c.wait(350);
        await c.say(L.STRINGS[i].midi < L.STRINGS[ans].midi ? 'higher' : 'lower');
        if (miss > 1) c.want(ans);
        sing(); locked = false;
      }));
    },

    async magic(c) {
      c.layout('strings', { near: false });
      c.say('magic');
      await c.wait(500);
      for (const i of Art.TOP_DOWN) { pluck(i, .6); await c.wait(520); }
      await c.wait(500); await c.zoom(); await c.idle(); return true;
    },

    async find(c, { ans, plain, ask }) {
      c.layout('strings', { plain });
      if (ask) await c.say(ask);
      const call = async () => { c.say('f' + ans); c.badge(ans); };
      call(); let miss = 0, locked = false;
      c.button(`${Art.ui('replay')} Повтори`, () => { if (!locked) call(); }, 'quiet');
      return new Promise(done => c.strings(async i => {
        if (locked) return;
        locked = true; hush();
        if (i === ans) { $('.uke', c.el).classList.remove('plain'); await c.right(); return done(!miss); }
        miss++; await c.wait(250); await c.say('wrong');
        if (miss > 1) c.want(ans);
        locked = false;
      }));
    },

    async real(c) {
      c.layout('strings', { near: false }); c.say('take');
      await c.next(`${Art.ui('check')} Взяла!`);
      if (A.mic.state !== 'on') {
        c.foot.innerHTML = ''; c.say('ears');
        const how = await Promise.race([c.next(`${Art.ui('ear')} Включить ушки`, '', true).then(() => 1), c.next('Без ушек', 'quiet', true).then(() => 0)]);
        c.foot.innerHTML = '';
        if (!how || !await c.micOn()) await c.say('noears');
      }
      await c.zoom();
      for (let i = 0; i < 4;) {
        c.want(i); c.say('p' + i); let far = 0, warned = 0;
        const played = await new Promise(done => {
          let off = () => {}, over = false;
          const end = v => { over = true; off(); c.foot.innerHTML = ''; return v; };
          const ok = () => { if (over) return; end(); wobble(i); joy(600); setTimeout(done, 750, true); };
          const offer = () => { if (!over && !$('.fix', c.foot)) c.button(`${Art.ui('fork')} Настроить`, () => done(end(false)), 'fix'); };
          c.foot.innerHTML = ''; c.button(`${Art.ui('check')} Сыграла!`, ok, A.mic.state === 'on' ? 'quiet' : '');
          off = A.listen((type, f) => {
            if (type !== 'note') return;
            const g = i === 0 ? L.foldOctave(f, L.hz(L.STRINGS[0].midi)) : f, n = L.nearestString(g), cents = L.centsBetween(g, L.hz(L.STRINGS[i].midi));
            if (Math.abs(cents) < 110) return ok();
            if (Math.abs(n.cents) < 110) { wobble(n.index); if (++warned % 2) c.say('other'); } else if (++far % 3 === 0) { c.say('tune'); offer(); }
          });
          c.on(off);
          c.strings(k => { if (k === i) ok(); });
        });
        if (played) { i++; continue; }
        hush(); await STEPS.tuner(c, { why: false, force: true }); c.layout('strings', { near: false }); await c.zoom();
      }
      c.want(-1); joy(1600); A.fanfare(); await c.wait(900); await c.say('real_ok'); return true;
    },

    // Пузырь плывёт по своей струне. Не поймала: приплывёт ещё раз.
    async bub(c, { n = 8, plain, quick }) {
      c.layout('strings', { plain }); c.dots(n); await c.say('names');
      const box = $('.frame', c.el), svg = $('.uke', c.el), live = []; let made = 0, hit = 0, last = -1, bad = 0;
      const spawn = () => {
        let i; do i = Math.random() * 4 | 0; while (i === last || live.some(b => b.i === i)); if (made < 4) { i = [1, 3, 0, 2][made]; }
        last = i; made++; const e = document.createElement('b'); e.className = 'bubble'; e.style.setProperty('--c', Art.COL[i]); e.innerHTML = Art.icon(i, 44); box.append(e);
        live.push({ i, e, t: performance.now(), ms: quick ? 5200 : 6800, late: 0 }); if (!quick) c.say('f' + i);
      };
      await new Promise(done => {
        const tick = () => {
          if (c.dead || hit >= n) return;
          const m = svg.getScreenCTM(), r = box.getBoundingClientRect(), t = performance.now();
          live.forEach(b => {
            if (t - b.t > b.ms) { b.t = t; if (++b.late > 1) c.want(b.i); }
            const [p, q] = $(`.str[data-s="${b.i}"] .wire`, svg).dataset.l.split(';').map(x => x.split(',').map(Number)), x = 730 - (t - b.t) / b.ms * 540, k = (x - p[0]) / (q[0] - p[0]), o = new DOMPoint(x, p[1] + (q[1] - p[1]) * k).matrixTransform(m);
            b.e.style.transform = `translate(${o.x - r.left - box.clientLeft}px,${o.y - r.top - box.clientTop}px)`;
          });
          requestAnimationFrame(tick);
        };
        c.strings(i => {
          const k = live.findIndex(b => b.i === i);
          if (k < 0) { if (live.length && ++bad % 2 === 0) c.want(live[0].i); return; }
          const [b] = live.splice(k, 1), d = $$('.dots i', c.el)[hit++]; d.className = 'yes'; d.style.background = Art.COL[i]; bad = 0; c.want(-1);
          b.e.classList.add('pop'); setTimeout(() => b.e.remove(), 350); hush(); joy(450);
          if (hit >= n) return setTimeout(() => { if (!c.dead) done(); }, 600);
          setTimeout(() => { if (!c.dead) while (made < n && live.length < (quick && made > 3 ? 2 : 1)) spawn(); }, quick ? 250 : 600);
        }, true);
        spawn(); tick();
      });
      c.strings(null); await c.right(); return true;
    },

    async echo(c, { seq, ask, blind }) {
      c.layout('strings'); if (ask) await c.say(ask);
      let miss = 0;
      for (;;) {
        c.quiet(); c.dots(seq.length);
        for (const i of seq) { if (blind && miss < 2) A.pluck(L.STRINGS[i].midi); else pluck(i); if (miss < 1 && !blind) $$(`.tag[data-chip="${i}"]`, c.el).forEach(e => e.classList.add('ping')); await c.wait(640); }
        A.stopMusic(); if (ask && !miss) c.say('your'); else c.text(Content.SAY.your);
        const ok = await new Promise(done => {
          let k = 0, over = false;
          const note = i => {
            if (over) return;
            if (i !== seq[k]) { over = true; c.want(-1); miss++; $$('.dots i', c.el)[k].className = 'no'; return done(false); }
            $$('.dots i', c.el)[k].className = 'yes'; $$('.dots i', c.el)[k].style.background = Art.COL[i];
            if (++k === seq.length) { over = true; c.want(-1); done(true); } else if (miss > 1) c.want(seq[k]);
          };
          if (miss > 1) c.want(seq[0]);
          c.strings(note, true);
        });
        c.strings(null);
        if (ok) { await c.right(); return !miss; }
        await c.wait(400); await c.say('again');
      }
    },

    async song(c) {
      c.layout('strings');
      const lyr = $('.lyr', c.el), flat = SONG.lines.flat();
      const draw = n => {
        const li = n < SONG.lines[0].length ? 0 : 1, base = li ? SONG.lines[0].length : 0;
        lyr.innerHTML = SONG.lines[li].map((s, k) => `<span class="${base + k === n ? 'now' : base + k < n ? 'sung' : ''}" style="--c:${Art.COL[s[1]]}">${s[0]}${SONG.join[li][k] ? '<em>-</em>' : ''}</span>`).join('');
      };
      let n = 0; draw(0); await c.say('song1');
      c.want(flat[0][1]);
      await new Promise(done => c.strings(i => {
        if (n >= flat.length || i !== flat[n][1]) return;
        n++; if (n === flat.length) { c.want(-1); draw(n - 1); joy(900); setTimeout(done, 900); } else { draw(n); c.want(flat[n][1]); }
      }, true));
      c.strings(() => {}); draw(0); await c.say('song2');
      let slow = true;
      for (;;) {
        c.foot.innerHTML = '';
        await c.countdown();
        await c.concert(flat, SONG.bpm * (slow ? .75 : 1), draw);
        joy(1800); A.fanfare(); await c.wait(1100); c.say('song3');
        c.foot.innerHTML = '';
        const w = await Promise.race([c.next(`${Art.ui('replay')} ${slow ? 'Ещё раз, быстрее' : 'Ещё раз'}`, 'quiet', true).then(() => 0), c.next(`Дальше ${Art.ui('next')}`, '', true).then(() => 1)]);
        c.foot.innerHTML = '';
        if (w) return true;
        slow = false; draw(0);
      }
    },
  };

  const LESSON = [
    { t: 'free' },
    { t: 'magic' },
    { t: 'find', ans: 1 }, { t: 'find', ans: 3 },
    { t: 'bub', n: 6 },
    { t: 'real' },
    { t: 'find', ans: 2, plain: true, ask: 'plain' }, { t: 'find', ans: 0, plain: true },
    { t: 'echo', seq: [0, 3], ask: 'echo1' }, { t: 'echo', seq: [1, 2, 3], ask: 'echo2' },
    { t: 'song' },
  ];

  function start(el, { cat, wear, steps = LESSON, gentle = false, from, onExit, onDone, remember, progress = () => {}, gold = () => {}, name = () => '', songs = () => [], known = () => true, learn = () => {}, tuned = () => false, store = () => undefined }) {
    const clean = []; let local = [];
    const tidy = () => { local.splice(0).forEach(f => f()); }; let offStrings = () => {}, offMic = () => {};
    el.innerHTML = `<div class="bg"></div><div class="lesson"><header><button class="round" id="out" aria-label="Выйти из урока">${Art.ui('close')}</button><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div><button class="round" id="ear">${Art.ui('mic')}</button></header>
      <div class="scene"><div class="who"></div><div class="talk"><p role="status"></p></div><div class="panel"></div></div><footer></footer></div>`;
    const c = {
      el, cat, wear, gentle, gold, name, songs, tuned, store, dead: false, foot: $('footer', el),
      on: f => clean.push(f),
      local: f => local.push(f),
      wait: ms => new Promise(r => setTimeout(() => { if (!c.dead) r(); }, ms)),
      say: async id => { await root.Stage.say(id, $('.talk p', el)); if (c.dead) await new Promise(() => {}); },
      text: t => { $('.talk p', el).textContent = t; },
      quiet: () => hush(),
      idle: async () => { while ($('.cat.talking', el)) await c.wait(120); },
      button(html, fn, cls = '') { const b = document.createElement('button'); b.className = 'big ' + cls; b.innerHTML = html; b.onclick = fn; c.foot.append(b); return b; },
      next(html, cls = '', keep) { return new Promise(r => { if (!keep) c.foot.innerHTML = ''; c.button(html, () => { if (c.dead) return; if (!keep) c.foot.innerHTML = ''; hush(); r(); }, cls); }); },
      layout(kind, { near = true, plain, cls = '', html } = {}) {
        tidy(); offStrings(); offMic(); c.foot.innerHTML = '';
        $('.scene', el).className = 'scene ' + kind;
        $('.who', el).innerHTML = Art.cat(cat, { wear, rays: true, cls });
        $('.panel', el).innerHTML = html !== undefined ? html : kind === 'strings' ? `<div class="lyr" aria-live="off"></div><div class="frame">${Art.uke({ near, plain })}<div class="count"></div></div><div class="dots"></div>` : '';
      },
      strings(fn, mic) {
        offStrings(); offMic(); if (!fn) return;
        offStrings = playable($('.uke', el) || $('.cat', el), fn);
        if (mic) offMic = A.listen((t, f) => {
          if (t !== 'note') return;
          const n = L.nearestString(f);
          if (Math.abs(n.cents) < 110) { wobble(n.index); fn(n.index); }
        });
      },
      want(i) { $$('.str, [data-chip]', el).forEach(e => e.classList.toggle('want', +(e.dataset.s ?? e.dataset.chip) === i)); $('.scene', el).classList.toggle('guided', i >= 0); },
      badge(i) { $('.talk p', el).innerHTML = `${Art.icon(i, 44)} ${Content.SAY['f' + i]}`; },
      dots(n) { $('.dots', el).innerHTML = '<i></i>'.repeat(n); },
      notes() { const s = $('.cat', el); s.classList.remove('sing'); void s.getBoundingClientRect(); s.classList.add('sing'); setTimeout(() => s.classList.remove('sing'), 900); },
      async wrong() { A.oops(); await c.wait(300); await c.say(pick(WRONG)); },
      async micOn() {
        c.remember(); hush(); c.text('Нажми «Разрешить», и я начну слушать'); const ok = await A.micStart(); c.remember(false); paintEar();
        if (c.dead) await new Promise(() => {}); return ok;
      },
      async right() { joy(900); A.good(); await c.wait(350); await c.say(pick(PRAISE)); },
      // Аккорд, которого ребёнок ещё не учил, сначала показываем, и только потом просим сыграть.
      async meet(ids) {
        const fresh = [...new Set(ids)].filter(id => !known(id)); if (!fresh.length) return;
        c.layout('whiskers'); await c.say('c_new');
        for (const id of fresh) { await STEPS.chord(c, { t: 'chord', id, skip: true }); if (c.dead) return; learn(id); await c.wait(250); }
      },
      remember: (on = true) => remember(on ? at : null),
      zoom() {
        const u = $('.uke', el), a = Art.FULL, b = Art.NEAR, t0 = performance.now(), D = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 900;
        return new Promise(r => { const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / D)), e = k * k * (3 - 2 * k); u.setAttribute('viewBox', a.map((v, j) => v + (b[j] - v) * e).join(' ')); k < 1 ? requestAnimationFrame(f) : !c.dead && r(); }; requestAnimationFrame(f); });
      },
      async countdown() { for (const n of [3, 2, 1]) { $('.count', el).textContent = n; A.chuck(0, .7); await c.wait(700); } $('.count', el).textContent = ''; },
      concert(flat, bpm, draw) {
        const spb = 60 / bpm, t0 = A.now() + .15; let at = 0;
        const ev = flat.map(([, s, d]) => { const e = { s, b: at, d }; at += d; return e; });
        ev.forEach(e => A.meow(L.STRINGS[e.s].midi + 12, t0 + e.b * spb, e.d * spb, .13));
        for (let b = 0; b < at; b += 2) A.strum([0, 0, 0, 0], t0 + b * spb, { gain: .2, stopAfter: 1.7 * spb });
        return new Promise(r => {
          let k = -1;
          const f = () => {
            if (c.dead) return;
            const b = (A.now() - t0) / spb;
            while (k + 1 < ev.length && b >= ev[k + 1].b - .06) { k++; draw(k); c.want(ev[k].s); wobble(ev[k].s); }
            if (b >= at) { c.want(-1); return r(); }
            requestAnimationFrame(f);
          };
          f();
        });
      },
    };
    let at = from ? from.step : 0;
    const paintEar = () => { const b = $('#ear', el), on = A.mic.state === 'on'; if (!b) return; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Кот слушает укулеле. Выключить' : 'Включить коту ушки'); };
    paintEar();
    $('#ear', el).onclick = async () => { if (A.mic.state === 'on') { A.micStop(); paintEar(); return; } c.remember(); const ok = await A.micStart(); if (c.dead) return; c.remember(false); paintEar(); if (!ok) c.text('Микрофон не включился. Играй так, я поверю на слово.'); };
    const stop = () => { c.dead = true; tidy(); offStrings(); offMic(); clean.forEach(f => f()); hush(); A.stopMusic(); };
    $('#out', el).onclick = () => { stop(); onExit(); };
    const bar = (k, n) => { const v = Math.round(k / n * 100); $('.bar i', el).style.width = v + '%'; $('.bar', el).setAttribute('aria-valuenow', v); };
    (async () => {
      // redo: номера заданий, которые дадим ещё раз в конце. По ним урок продолжается с того же места после закрытия браузера.
      const again = i => ({ ...steps[i], ask: null, redo: true }), redo = from ? from.redo.slice() : [], list = steps.concat(redo.map(again)), t0 = Date.now();
      let clean1 = from ? from.first : 0, tasks = from ? from.tasks : 0, told = at > steps.length;
      for (; at < list.length; at++) {
        bar(at, list.length); progress({ step: at, redo, first: clean1, tasks });
        const s = list[at]; el.dataset.task = s.t; el.dataset.step = at;
        if (s.redo && !told) { told = true; c.layout('whiskers'); await c.say('back'); }
        await c.meet(root.Lesson.chordsOf(s)); if (c.dead) return;
        const ok = await STEPS[s.t](c, s);
        if (c.dead) return; if (s.t === 'chord') learn(s.id);
        if (QUIZ.has(s.t) && !s.redo) { tasks++; if (ok) clean1++; else { redo.push(at); list.push(again(at)); } }
        await c.wait(250);
      }
      bar(1, 1); stop(); onDone({ first: clean1, tasks, minutes: Math.max(1, Math.round((Date.now() - t0) / 60000)) });
    })();
    return stop;
  }
  root.Lesson = { start, list: LESSON, STEPS, QUIZ };
})(window);
