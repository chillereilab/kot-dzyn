// Задания уроков 2–60. Каждое возвращает true, если решено с первой попытки.
(function (root) {
  const { $, $$, wobble, pluck, playable, joy, hush } = root.Stage, A = root.Sound, L = root.Listen, { SHAPES, SONGS, SHELVES, MELS, STRUMS, PICKS, ROUNDS, FAMOUS, fromText } = root.Songs;
  const { STEPS, QUIZ } = root.Lesson, OPEN = [0, 0, 0, 0];
  const mix = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const pick = a => a[Math.random() * a.length | 0], el = html => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
  const micOn = () => A.mic.state === 'on';
  const frame = (inner, cls = '') => `<div class="frame ${cls}">${inner}<div class="count"></div></div>`;
  const board = (inner, { top = '', bottom = '', cls = '' } = {}) => ({ html: `<div class="top">${top}</div>${inner}<div class="below">${bottom}</div>`, cls });
  const show = (c, html, opt) => { const b = board(html, opt); c.layout('strings', { html: b.html }); $('.panel', c.el).className = 'panel ' + b.cls; };
  const paws = n => `<div class="paws">${`<i>${Art.ui('paw')}</i>`.repeat(n)}</div>`;
  const chordName = id => `${id} <small>${SHAPES[id].ru}</small>`;
  const ringing = (id, when = 0) => { A.strum(L.CHORDS[id], when); [0, 1, 2, 3].forEach(i => setTimeout(() => wobble(i), i * 17)); };
  const FINGER = { 1: 'указательный', 2: 'средний', 3: 'безымянный', 4: 'мизинец' };
  const neckOf = (id, cls = '') => Art.neck({ dots: SHAPES[id].dots, cls });

  // Ритм словами: «D» шаг кота, «DU» бег мышки, «-» тишина, «-U» рука вниз мимо струн и удар вверх, «X» чик ладошкой; «|» делит такты.
  const parse = pat => {
    const beats = pat.replace(/\|/g, ' ').trim().split(/\s+/), ev = [];
    beats.forEach((t, b) => { if (t[0] === '-') { ev.push({ b, type: 'rest', skip: t.length > 1 }); if (t[1]) ev.push({ b: b + .5, type: t[1], pair: true }); } else [...t].forEach((x, k) => ev.push({ b: b + (x === 'U' ? .5 : k * .5), type: x, pair: t.length > 1 })); });
    return { events: ev, beats: beats.length };
  };
  const ARROW = { D: 'down', U: 'up', X: 'chuck', '-': 'skip' };
  const tokens = (pat, arrows) => pat.replace(/\|/g, ' ').trim().split(/\s+/).map(t => t === '-' ? `<i>${Art.token('moon')}</i>` : arrows ? `<i>${[...t].map(x => Art.token(ARROW[x])).join('')}</i>` : `<i>${t === 'DU' ? Art.token('mouse').repeat(2) : Art.token('cat')}</i>`).join('');
  const hitSound = (e, when, opt) => e.type === 'X' ? A.chuck(when, .9) : A.strum(L.CHORDS[e.chord || 'C'], when, { up: e.type === 'U', ...opt });
  async function playRhythm(c, pat, bpm = 84) {
    const { events, beats } = parse(pat), spb = 60 / bpm, t0 = A.now() + .1;
    events.forEach(e => { if (e.type !== 'rest') hitSound(e, t0 + e.b * spb, { gain: .5, stopAfter: .4 }); });
    await c.wait(beats * spb * 1000 + 150);
  }

  // Что услышал микрофон и что поправить: чужой аккорд называем, а если не хватает одного пальца, говорим какого.
  const STRING = ['соль', 'до', 'ми', 'ля'];
  const advice = (r, id) => {
    if (r.score < .5) return 'Слышу тебя, но аккорд не разобрать. Проведи по всем струнам';
    if (r.name === 'open') return 'Слышу пустые струны. Прижми крепче';
    const want = L.CHORDS[id], got = L.CHORDS[r.name] || L.OTHERS[r.name], diff = want.map((f, i) => i).filter(i => want[i] !== got[i]);
    if (diff.length !== 1) return L.CHORDS[r.name] ? `Слышу ${r.name}, а нужен ${id}` : `Почти ${id}! Сверь пальцы с картинкой`;
    const [i] = diff, own = SHAPES[id].dots.find(d => d[0] === i);
    return want[i] ? `Почти ${id}! Палец ${own[2]}: струна ${STRING[i]}, лад ${want[i]}` : `Почти ${id}! На струне ${STRING[i]} палец не нужен`;
  };
  // Строка «что я слышу» под картинкой.
  function hearing(c, id, cb) {
    if (!micOn()) return;
    $('.below', c.el).insertAdjacentHTML('beforeend', '<p class="heard">Слушаю</p>');
    const box = $('.heard', c.el), put = (x, ok) => { box.textContent = x; box.classList.toggle('ok', !!ok); };
    c.local(A.listen((t, r) => { if (t !== 'chord' || !box.isConnected) return; const need = id(), ok = L.fits(r, need); put(ok ? `Слышу ${need}!` : advice(r, need), ok); cb(ok, r); }));
  }

  // n ударов по всем струнам: жест, микрофон или честное «Сыграла!».
  function strums(c, svg, n, { id, dir } = {}) {
    let k = 0, last = 0, bad = 0;
    return new Promise(done => {
      const hit = () => {
        if (performance.now() - last < 330 || k >= n) return;
        last = performance.now(); $$('.paws i', c.el)[k++].classList.add('on'); joy(500);
        if (k === n) { c.foot.innerHTML = ''; setTimeout(() => { if (!c.dead) done(); }, 650); }
      };
      c.local(playable(svg, null, { frets: () => id ? L.CHORDS[id] : OPEN, onStrum: d => { if (dir && d !== dir) c.text(dir === 'U' ? 'Теперь снизу вверх!' : 'Веди сверху вниз!'); else hit(); } }));
      const key = e => { if (e.code === 'Space' && !e.repeat && !$('.veil')) { e.preventDefault(); if (id) ringing(id); else A.strum(OPEN, 0, { up: dir === 'U' }); hit(); } };
      addEventListener('keydown', key); c.local(() => removeEventListener('keydown', key));
      if (id) hearing(c, () => id, (ok, r) => { if (ok) hit(); else if (r.score >= .5 && (++bad === 2 || bad === 6)) c.say(r.name === 'open' ? 'c_open' : 'c_almost'); });
      else c.local(A.listen(t => { if (t === 'strike') { [0, 1, 2, 3].forEach(i => wobble(i)); hit(); } }));
      c.button(`${Art.ui('check')} Сыграла!`, hit, micOn() ? 'quiet' : '');
    });
  }

  // Перебор: какие струны щипать, номера струн по порядку. Раскладываем бой или перебор по тактам песни.
  // Аккорд 'open' значит открытые струны: левая рука отдыхает.
  const fretsOf = id => L.CHORDS[id] || OPEN, real = id => id && id !== 'open';
  const midi = (id, s) => L.STRINGS[s].midi + fretsOf(id)[s];
  const arrange = (bars, how) => {
    const seq = how.seq, M = how.meter || 4;
    const cell = seq ? Array.from({ length: M * how.per }, (_, j) => ({ b: j / how.per, type: 'P', s: seq[j % seq.length] })) : parse(how.pat).events.filter(e => e.type !== 'rest' || e.skip);
    return { events: bars.flatMap((bar, i) => cell.map(e => ({ ...e, first: !e.b, b: i * M + e.b, pair: false, chord: bar.ch[bar.ch.length > 1 && e.b >= M / 2 ? 1 : 0] }))), beats: bars.length * M, meter: M, tab: !!seq, arrows: !seq };
  };
  const rowY = s => 13.5 + 18.5 * Art.TOP_DOWN.indexOf(s);
  const rows = () => Art.TOP_DOWN.map(s => `<u style="top:${rowY(s)}%;background:${Art.COL[s]}"></u>`).join('');
  const tabNote = e => el(`<div class="nt tb" data-s="${e.s}">${e.first && real(e.chord) ? `<b>${e.chord}</b>` : ''}${e.s.map(s => `<i style="top:${rowY(s)}%">${Art.icon(s, 40)}</i>`).join('')}</div>`);
  const stringKeys = () => `<div class="skeys">${Art.TOP_DOWN.map(s => `<button data-s="${s}" style="--c:${Art.COL[s]}">${Art.icon(s, 30)}<b>${Art.NAME[s]}</b></button>`).join('')}</div>`;
  // Щипки: кнопки струн, дорожка по высоте, клавиши 1–4.
  function onStrings(c, box, f) {
    $$('.skeys button', c.el).forEach(b => b.addEventListener('pointerdown', () => f(+b.dataset.s)));
    box.addEventListener('pointerdown', e => { const r = box.getBoundingClientRect(), y = (e.clientY - r.top) / r.height * 100; f(Art.TOP_DOWN.slice().sort((a, b) => Math.abs(rowY(a) - y) - Math.abs(rowY(b) - y))[0]); });
    const key = e => { const k = '1234'.indexOf(e.key); if (k >= 0 && !e.repeat && !$('.veil')) f(Art.TOP_DOWN[k]); }; addEventListener('keydown', key); c.local(() => removeEventListener('keydown', key));
  }
  const heardRight = (e, levels) => { const v = levels([0, 1, 2, 3].map(s => midi(e.chord, s))), top = v.indexOf(Math.max(...v)); return { ok: e.s.every(s => v[s] >= (e.s.length > 1 ? .2 : .5)), top }; };
  // Пустые струны: вместо аккорда показываем правую руку. Подсвечиваем струну, которую сейчас щипать, и палец для неё.
  const pluckHand = () => `<div class="handbox small pluck">${Art.rhand().replace('20 40 214 242', '14 44 212 152')}</div>`;
  const light = (c, e) => { $$('.skeys button', c.el).forEach(b => b.classList.toggle('want', !!e && e.s.includes(+b.dataset.s))); $$('.pluck [data-f]', c.el).forEach(g => g.classList.toggle('now', !!e && e.s.includes(+g.dataset.f))); };
  const needs = e => e.s.map(s => STRING[s]).join(' и ');

  const beatIcon = (e, arrows) => e.type === 'X' ? Art.token('chuck') : e.skip ? Art.token('skip') : e.type === 'rest' ? Art.token('moon') : arrows || e.chord ? Art.token(e.type === 'U' ? 'up' : 'down') : `${Art.token(e.pair ? 'mouse' : 'cat')}<em>${Art.token(e.type === 'U' ? 'up' : 'down')}</em>`;
  const spaceKey = (c, f) => { const key = e => { if ((e.code === 'Space' || e.key === 'ArrowDown') && !e.repeat && !$('.veil')) { e.preventDefault(); f(); } }; addEventListener('keydown', key); c.local(() => removeEventListener('keydown', key)); };

  // Что значат картинки: кот один удар, две мышки два быстрых.
  async function legend(c) {
    show(c, `<div class="legend">${[['D', 'Один удар'], ['DU', 'Два быстрых']].map(([p, t]) => `<button class="lg">${parse(p).events.map(e => `<i>${beatIcon(e)}</i>`).join('')}<b>${t}</b></button>`).join('')}</div>`);
    const cards = $$('.lg', c.el), play = async k => { cards[k].classList.add('on'); await playRhythm(c, k ? 'DU' : 'D', 64); cards[k].classList.remove('on'); };
    let busy = true;
    const demo = async () => { busy = true; await play(0); await play(1); busy = false; };
    cards.forEach((b, k) => b.onclick = async () => { if (busy) return; busy = true; await play(k); busy = false; });
    await c.say('r_learn'); await demo();
    c.button(`${Art.ui('replay')} Ещё раз`, () => { if (!busy) demo(); }, 'quiet');
    await c.next(`${Art.ui('play')} Играть`, '', true); A.stopMusic(); c.foot.innerHTML = '';
  }

  // Без спешки: картинка стоит в круге, пока по струнам не ударят.
  async function waitLane(c, spec, ask) {
    const tab = spec.tab, id = spec.events.find(e => real(e.chord))?.chord;
    show(c, `<div class="lane ${tab ? 'tab' : ''}">${tab ? rows() : ''}<b class="ringt"></b><div class="run"></div></div>`, { top: id ? `<div class="frame flat now" data-c="${id}">${neckOf(id)}</div>` : tab ? pluckHand() : '', bottom: `<p class="hush"></p>${tab ? stringKeys() : ''}`, cls: 'laned' });
    const box = $('.lane', c.el), run = $('.run', c.el), hint = tab ? $('.talk p', c.el) : $('.hush', c.el);
    const notes = spec.events.map(e => { const n = tab ? tabNote(e) : el(`<div class="nt step ${e.type} ${e.pair ? 'pair' : ''}">${beatIcon(e, spec.arrows)}</div>`); run.append(n); return { ...e, n }; });
    let cur = 0, last = 0, end, shown = id, idle;
    const nudge = () => { clearTimeout(idle); if (tab) idle = setTimeout(() => { if (!c.dead && box.isConnected) hint.textContent = 'Не слышно? Нажми на цветную кнопку струны'; }, 12000); }; c.local(() => clearTimeout(idle));
    const over = new Promise(r => { end = r; });
    const draw = () => {
      const e = notes[cur], x0 = box.clientWidth * .2, pps = Math.max(box.clientWidth / 5.2, 112);
      notes.forEach(q => { q.n.style.transform = `translate(${x0 + (q.b - (e || notes[cur - 1]).b) * pps}px,0)`; });
      if (tab) { light(c, e); nudge(); }
      if (!e) return end();
      if (real(e.chord) && e.chord !== shown) { shown = e.chord; const f = $('.frame.now', c.el); f.dataset.c = shown; f.innerHTML = neckOf(shown); joy(300); }
      if (!tab) hint.textContent = e.skip ? 'Рука вниз мимо струн' : e.type === 'rest' ? 'Тихо, молчим' : e.type === 'X' ? 'Чик! Ладошка гасит струны' : e.type === 'U' ? 'Удар вверх' : 'Удар вниз';
      if (e.type === 'rest') c.wait(e.skip ? 650 : 900).then(() => { e.n.classList.add('yes'); cur++; draw(); });
    };
    const hit = s => {
      const e = notes[cur], t = performance.now();
      if (!e || e.type === 'rest' || t - last < 120) return;
      if (tab && !e.s.includes(s)) { hint.textContent = s === 'half' ? 'Щипни обе струны вместе' : c.gentle ? `Красиво! А теперь ${needs(e)}` : `Это струна ${STRING[s]}, а нужна ${needs(e)}`; return; }
      last = t; e.n.classList.add('yes'); box.classList.remove('hit'); void box.offsetWidth; box.classList.add('hit');
      if (tab) { if (!micOn()) e.s.forEach(q => A.pluck(midi(e.chord, q), 0, .7)); } else if (!micOn()) hitSound(e, 0, { gain: .5, stopAfter: .5 });
      cur++; draw();
    };
    draw();
    if (tab) {
      onStrings(c, box, hit);
      c.local(A.listen((t, x) => { const e = notes[cur]; if (t !== 'plucks' || !e) return; const h = heardRight(e, x.levels); hit(h.ok ? e.s[0] : e.s.includes(h.top) ? 'half' : h.top); }));
    } else {
      const plain = () => hit(); spaceKey(c, plain); box.addEventListener('pointerdown', plain); c.local(A.listen(t => { if (t === 'strike') hit(); }));
      c.button(`${Art.ui('paw')} Гладь!`, () => {}, micOn() ? 'bam quiet' : 'bam').addEventListener('pointerdown', plain);
    }
    c.say(ask || (tab ? 'k_go' : 'r_wait')); await over; if (tab) light(c); clearTimeout(idle); c.foot.innerHTML = ''; await c.wait(500);
  }
  const ladder = (ids, n = ids.length) => arrange(Array.from({ length: n }, (_, i) => ({ ch: [ids[i % ids.length]] })), PICKS.ladder);
  const firstBar = spec => ({ ...spec, events: spec.events.filter(e => e.b < (spec.meter || 4)), beats: spec.meter || 4 });

  // На сколько звук из микрофона приходит позже картинки: у каждого устройства своё, подстраиваемся по попаданиям.
  let lag = .04;

  // Дорожка: ритм или песня едет к кругу. mode: tap, mic, watch.
  function lane(c, spec, mode) {
    const spb = 60 / spec.bpm, M = spec.meter || 4, tab = spec.tab, song = spec.song, judged = mode !== 'watch', loud = mode !== 'mic';
    const chords = [...new Set(spec.events.map(e => e.chord).filter(real))];
    const many = chords.length > (tab ? 2 : 4), byKey = chords.length > 1 && !tab;
    show(c, `<div class="lane ${tab ? 'tab' : song || chords.length ? 'short' : ''}">${tab ? rows() : ''}<b class="ringt"></b><div class="run"></div><div class="ready"></div><p class="word"></p></div>`,
      { top: `${song ? '<div class="lyr" aria-live="off"></div>' : ''}${many ? `<div class="twoch"><figure class="now frame flat"></figure><figure class="then frame flat"></figure></div>${tab ? '' : `<div class="letters allch">${chords.map(id => `<button class="chkey" data-c="${id}"><b>${id}</b></button>`).join('')}</div>`}` : chords.length > 1 ? `<div class="allch n${chords.length}">${chords.map(id => `<button class="chkey" data-c="${id}"><b>${id}</b>${neckOf(id, 'mini')}</button>`).join('')}</div>` : chords.length ? `<div class="frame flat now">${neckOf(chords[0])}</div>` : tab ? pluckHand() : ''}`, bottom: tab ? '' : mode === 'mic' ? '<p class="hush">Играю без звука, чтобы слышать тебя</p>' : judged && byKey ? '<p class="hush">Нажимай нужный аккорд в такт</p>' : '', cls: 'laned' });
    const box = $('.lane', c.el), run = $('.run', c.el), ready = $('.ready', c.el), lyr = $('.lyr', c.el), nowBox = $('.now', c.el) || $('.allch', c.el);
    const notes = spec.events.map(e => {
      const n = tab ? tabNote(e) : el(`<div class="nt ${e.type} ${e.pair ? 'pair' : ''}" ${e.chord ? `data-c="${e.chord}"` : ''}>${beatIcon(e, spec.arrows)}${e.chord && e.type !== 'rest' ? `<b>${e.chord}</b>` : ''}</div>`);
      run.append(n); return { ...e, n, state: 0 };
    });
    const t0 = A.now() + .4 + M * spb, end = t0 + spec.beats * spb, mel = song ? verses(song) : [];
    for (let i = 0; i < M; i++) A.chuck(t0 - (M - i) * spb, .7);
    let nextEv = 0, nextMel = 0, hits = 0, line = -1, shown = chords[0], beatNo = -9;
    const word = $('.word', c.el), tell = (k, x) => { word.className = 'word'; void word.offsetWidth; word.textContent = x; word.className = 'word on ' + k; };
    const score = e => { e.state = 1; e.n.classList.remove('wait'); e.n.classList.add('yes'); hits++; tell('ok', 'Есть!'); };
    // По микрофону попадание в такт засчитывается, только когда узнан аккорд; кнопкой ребёнок выбирает аккорд сам.
    const strike = (at, id) => {
      const heard = typeof at === 'number', t = heard ? at - lag : A.now(), near = notes.filter(e => e.type !== 'rest' && !e.state).map(e => [Math.abs(t0 + e.b * spb - t), e]).sort((a, b) => a[0] - b[0])[0];
      if (t < t0 - .5 * spb) return;
      box.classList.remove('hit'); void box.offsetWidth; box.classList.add('hit');
      if (near && near[0] < Math.min(.3, spb * .45)) {
        const e = near[1], need = e.type === 'X' ? null : e.chord;
        if (tab && !heard) { if (e.s.includes(id)) score(e); else tell('', `${c.gentle ? 'Сейчас' : 'Нужна'} ${needs(e)}`); }
        else if (heard && need) { e.state = 3; e.at = at; e.n.classList.add('wait'); }
        else if (need && byKey && id !== need) { if (id) { e.state = 2; e.n.classList.add('late'); } tell('', `Нужен ${need}`); }
        else score(e);
        if (heard) lag = Math.min(.25, Math.max(-.05, lag + .2 * (t - t0 - e.b * spb)));
      }
      else if (near && !c.gentle) tell('', t < t0 + near[1].b * spb ? 'Рано' : 'Поздно');
    };
    const judgeString = ({ at, levels }) => {
      const e = notes.find(q => q.state === 3 && q.at === at); if (!e) return;
      const h = heardRight(e, levels); if (h.ok) return score(e);
      e.state = 0; e.n.classList.remove('wait'); tell('', e.s.includes(h.top) ? 'Щипни обе струны' : c.gentle ? `Сейчас ${needs(e)}` : `Это ${STRING[h.top]}, нужна ${needs(e)}`);
    };
    const judge = ({ at, chord: r }) => {
      const e = notes.find(q => q.state === 3 && q.at === at); if (!e || tab) return;
      if (r && L.fits(r, e.chord, e.type === 'U')) return score(e);
      e.state = 0; e.n.classList.remove('wait');
      tell('', !r || r.score < .5 ? 'Не расслышал' : r.name === 'open' ? 'Прижми струны' : L.CHORDS[r.name] && r.name !== e.chord ? `Это ${r.name}, нужен ${e.chord}` : `Почти! Нужен ${e.chord}`);
    };
    return new Promise(done => {
      let over = false, lit;
      const total = notes.filter(e => e.type !== 'rest').length, stop = v => { if (over || c.dead) return; over = true; A.stopMusic(); c.foot.innerHTML = ''; done(v); };
      c.local(() => { over = true; });
      if (judged) {
        const plain = () => strike();
        if (tab) { $('.below', c.el).insertAdjacentHTML('beforeend', stringKeys()); onStrings(c, box, s => strike(null, s)); }
        else { spaceKey(c, plain); box.addEventListener('pointerdown', plain); }
        if (byKey) {
          $$('.chkey', c.el).forEach(b => b.addEventListener('pointerdown', () => strike(null, b.dataset.c)));
          const key = e => { const id = chords['1234'.indexOf(e.key)]; if (id && !e.repeat && !$('.veil')) strike(null, id); }; addEventListener('keydown', key); c.local(() => removeEventListener('keydown', key));
        } else if (!tab) c.button(`${Art.ui('paw')} Гладь!`, () => {}, mode === 'mic' ? 'bam quiet' : 'bam').addEventListener('pointerdown', plain);
      }
      if (mode === 'mic') c.local(A.listen((t, x) => { if (t === 'strike') strike(x); else if (t === 'verdict') judge(x); else if (t === 'plucks' && tab) judgeString(x); }));
      c.button(judged ? 'Стоп' : `Пропустить`, () => stop(judged ? hits / total : null), 'quiet small');
      const tick = () => {
        if (over || c.dead) return;
        const t = A.now(), beat = (t - t0) / spb, W = box.clientWidth, x0 = W * .2, pps = Math.max(W / 5.2, 112);
        ready.textContent = beat < 0 ? Math.min(M, Math.ceil(-beat)) : '';
        notes.forEach(e => {
          const x = x0 + (e.b - beat) * pps; e.n.style.transform = `translate(${x}px,0)`; e.n.style.visibility = x < -90 || x > W + 90 ? 'hidden' : '';
          if (e.type !== 'rest' && !e.state) { if (!judged && beat >= e.b) { e.state = 1; e.n.classList.add('yes'); } else if (judged && beat > e.b + .5) { e.state = 2; e.n.classList.add('late'); } }
        });
        if (tab && judged && c.gentle) { const e = notes.find(q => !q.state); if (e !== lit) light(c, lit = e); }
        const fb = Math.floor(beat); if (fb !== beatNo) { beatNo = fb; box.classList.toggle('odd', !!(fb & 1)); $('.who', c.el).classList.toggle('sway', !!(fb & 1)); }
        if (loud) {
          const lim = beat + .35 / spb;
          while (nextEv < notes.length && notes[nextEv].b < lim) { const e = notes[nextEv++]; if (e.type === 'P') e.s.forEach(s => A.pluck(midi(e.chord, s), t0 + e.b * spb, .5)); else if (e.type !== 'rest') hitSound(e, t0 + e.b * spb, { gain: song ? .34 : .42, stopAfter: song || spec.ring ? 1.9 * spb : .45 }); }
          while (nextMel < mel.length && mel[nextMel].b < lim) { const m = mel[nextMel++]; if (m.midi) A.meow(m.midi + 12, t0 + m.b * spb, m.d * spb); }
        }
        if (song) {
          const ln = (mel.find(m => m.s && m.b + m.d > beat) || { line }).line;
          if (ln !== line) { line = ln; lyr.innerHTML = mel.filter(m => m.line === line && m.s).map(m => `<span data-b="${m.b}">${m.s.replace(/-$/, '')}</span>${/-$/.test(m.s) ? '' : ' '}`).join(''); }
          $$('span', lyr).forEach(s => s.classList.toggle('sung', beat >= +s.dataset.b));
        }
        if (nowBox) { const cur = (notes.find(e => e.chord && e.b > beat - .35) || notes[notes.length - 1]).chord; if (cur) shown = cur; nowBox.dataset.c = shown;
          if (many && nowBox.dataset.on !== shown + fb) { nowBox.dataset.on = shown + fb; const next = (notes.find(e => e.b > beat && e.chord && e.chord !== shown) || {}).chord, th = $('.then', c.el); if (nowBox.dataset.id !== shown) { nowBox.dataset.id = shown; nowBox.innerHTML = `<figcaption>${shown}</figcaption>${neckOf(shown)}`; } if (th.dataset.id !== (next || '')) { th.dataset.id = next || ''; th.dataset.c = next || ''; th.innerHTML = next ? `<figcaption>Потом ${next}</figcaption>${neckOf(next)}` : ''; } } $$('.chkey', c.el).forEach(b => b.classList.toggle('cur', b.dataset.c === shown)); }
        if (t > end + .3 && (t > end + .9 || !notes.some(e => e.state === 3))) return stop(judged ? hits / total : null);
        requestAnimationFrame(tick);
      };
      tick();
    });
  }
  // Слоги песни по строчкам; слово, которое не поместилось в свои такты, остаётся целым.
  const verses = (sg, per = 2) => {
    const M = sg.meter || 4, mel = []; let open = false, line = 0;
    sg.bars.forEach((b, i) => { let p = i * M; b.mel.forEach(([n, d, s]) => { if (s && !open) line = Math.floor(i / per); if (s) open = /-$/.test(s); mel.push({ b: p, midi: n, d, s: s || '', bar: i, line }); p += d; }); });
    return mel;
  };
  // pat: бой строкой или готовый узор из STRUMS и PICKS.
  const songArr = (sg, pat) => arrange(sg.bars, pat && pat.seq ? pat : { pat: (pat && pat.pat) || pat || (sg.meter === 3 ? 'D - -' : 'D - D -'), meter: sg.meter });
  const songEvents = (sg, pat) => songArr(sg, pat).events;
  const songSpec = (id, pat, k) => { const sg = SONGS[id]; return { ...songArr(sg, pat), bpm: sg.bpm * k, song: sg }; };

  // Играем песню, пока не захочется дальше.
  async function songLoop(c, id, pat, { intro, end = 'sg_done', first = .75, top = 1 } = {}) {
    const sg = SONGS[id]; let k = first;
    for (;;) {
      if (intro) await c.say(intro); intro = null;
      const r = await lane(c, songSpec(id, pat, k), micOn() ? 'mic' : 'tap'), slow = r < .35 && k > (top < .65 ? .3 : .65);
      joy(2000); A.fanfare(); await c.wait(1100); c.say(slow ? 'slow' : end);
      if (slow) k -= .12; else k = Math.max(k, top);
      show(c, `<div class="card"><h2>${sg.title}</h2><p>${sg.note}</p><p class="big2">${Math.round(r * 100) >= 75 ? 'Почти каждая лапка в круге!' : r > .35 ? 'Песня получается!' : 'Попробуй ещё, я сыграю медленнее'}</p></div>`);
      const w = await Promise.race([c.next(`${Art.ui('replay')} Ещё раз`, 'quiet', true).then(() => 0), c.next(`Дальше ${Art.ui('next')}`, '', true).then(() => 1)]);
      c.foot.innerHTML = ''; if (w) return true;
    }
  }

  // Выбор одной карточки из нескольких.
  function choose(c, cards, ans, { again, reveal } = {}) {
    let miss = 0, locked = false;
    if (again) c.button(`${Art.ui('replay')} Послушать ещё`, () => { if (!locked) { hush(); again(); } }, 'quiet');
    return new Promise(done => $$('.pickme', c.el).forEach((b, i) => b.onclick = async () => {
      if (locked) return; locked = true; hush(); A.stopMusic();
      if (cards[i] === ans) { b.classList.add('yes'); await c.right(); return done(!miss); }
      miss++; b.classList.add('no'); b.disabled = true; await c.wrong();
      if (miss > 1) $$('.pickme', c.el)[cards.indexOf(ans)].classList.add('hint');
      if (reveal) reveal(); if (again) again(); locked = false;
    }));
  }
  const cardRow = (cards, draw) => `<div class="picks n${cards.length}">${cards.map(x => `<button class="pickme">${draw(x)}</button>`).join('')}</div>`;

  Object.assign(STEPS, {
    async hello(c, { say }) {
      c.layout('whiskers'); joy(1400);
      await c.say(say || pick(['hi_a', 'hi_b', 'hi_c'])); return true;
    },

    async part(c, { id, ask }) {
      show(c, frame(Art.parts(), 'wide'));
      if (ask) await c.say(ask); c.say('q_' + id);
      const svg = $('.uke', c.el); let miss = 0, locked = false;
      return new Promise(done => svg.onclick = async e => {
        if (locked) return;
        const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), z = $(`[data-z="${id}"]`, svg);
        locked = true; hush();
        if (Art.ZONE[id][0](q.x, q.y)) { z.classList.remove('hint'); z.classList.add('found'); if (id === 'hole') A.tap(); await c.right(); return done(!miss); }
        miss++; await c.wrong(); if (miss > 1) z.classList.add('hint'); locked = false;
      });
    },

    async hold(c) {
      for (const [say, ring] of [['h_sit', ''], ['h_hug', 'hug'], ['h_neck', 'grip']]) {
        show(c, frame(Art.holding(c.cat, c.wear, ring), 'tall'), { cls: 'solo' }); $('.scene', c.el).classList.add('alone');
        c.say(say); await c.next(`${Art.ui('check')} Готово`);
      }
      return true;
    },
    async statue(c) {
      c.layout('whiskers'); await c.say('h_statue');
      const cat = $('.who .cat', c.el); cat.classList.add('still');
      for (let i = 1; i <= 10; i++) { c.text(String(i)); $('.talk', c.el).classList.add('huge'); A.chuck(0, .5); await c.wait(1000); }
      cat.classList.remove('still'); $('.talk', c.el).classList.remove('huge'); A.good(); joy(1500); await c.say('h_done'); return true;
    },

    async tuner(c, { why = true, solo, force }) {
      // Недавно настроили: не просим снова в каждом уроке.
      if (!why && !solo && !force && c.tuned()) return true;
      let gone = false, leave; const skipped = new Promise(r => { leave = r; });
      const chips = `<div class="tpick">${[0, 1, 2, 3].map(i => `<button data-t="${i}" style="--c:${Art.COL[i]}">${Art.icon(i, 34)}<b>${Art.NAME[i]}${solo ? ` <small>${'GCEA'[i]}</small>` : ''}</b></button>`).join('')}</div>`;
      show(c, `<div class="frame head">${solo ? '<small class="hz"></small>' : ''}${Art.uke({ view: [1170, 100, 430, 360], extra: Art.POST.map((p, i) => `<circle class="post" data-p="${i}" cx="${p[0]}" cy="${p[1]}" r="34"/>`).join('') })}</div>`,
        { top: chips, bottom: '<div class="gauge"><b></b><span>Низко</span><span>Высоко</span><i></i></div><p class="tmsg" role="status"></p>' + (solo ? '' : '<button class="link" id="skip">Уже настроена, пропустить</button>'), cls: 'tuning' });
      if (!solo) $('#skip', c.el).onclick = () => { gone = busy = true; hush(); leave(); };
      const msg = $('.tmsg', c.el), gauge = $('.gauge', c.el), needle = $('.gauge i', c.el), hz = $('.hz', c.el), ready = [0, 0, 0, 0], told = {};
      let cur = 0, held = 0, hist = [], silent = 0, busy = true, finish; const all = new Promise(r => finish = r);
      const paint = () => { $$('.tpick button', c.el).forEach((b, i) => { b.classList.toggle('want', i === cur); b.classList.toggle('done', !!ready[i]); }); $$('.post', c.el).forEach((p, i) => p.classList.toggle('want', i === cur)); $$('.frame .str', c.el).forEach(s => s.classList.toggle('want', +s.dataset.s === cur)); };
      const take = i => { if (gone) return; cur = i; hist = []; held = 0; busy = false; gauge.className = 'gauge'; needle.style.left = '50%'; if (hz) hz.textContent = `${Math.round(L.hz(L.STRINGS[i].midi))} Гц`; msg.textContent = micOn() ? `Дёрни струну ${Art.NAME[i].toLowerCase()} и подожди` : `Послушай меня и свою струну ${Art.NAME[i].toLowerCase()}`; paint(); foot(); };
      const good = async () => {
        if (busy) return; busy = true; ready[cur] = 1; paint(); gauge.className = 'gauge in'; A.good(); joy(900); await c.wait(450);
        if (gone) return; const n = ready.findIndex(x => !x); if (n < 0) { await c.say('t_done'); return finish(); }
        await c.say('t_ok'); take(n);
      };
      const foot = () => {
        c.foot.innerHTML = '';
        c.button(`${Art.ui('replay')} Мой звук`, () => { hush(); pluck(cur); }, 'quiet');
        c.button(`${Art.ui('check')} ${micOn() ? 'Готово' : 'Звучит так же'}`, good, micOn() ? 'quiet' : '');
      };
      $$('.tpick button', c.el).forEach((b, i) => b.onclick = () => { if (busy) return; ready[i] = 0; take(i); pluck(i); });
      // Короткие струны быстро гаснут, поэтому верные замеры копятся и между щипками, а один неверный сбрасывает счёт.
      c.local(A.listen((t, f) => {
        if (t !== 'pitch' || busy) return;
        if (!f) { if (++silent > 14) { hist = []; gauge.classList.remove('live'); } return; }
        const ref = L.hz(L.STRINGS[cur].midi); silent = 0; hist.push(L.foldOctave(f, ref)); if (hist.length > 5) hist.shift(); if (hist.length < 3) return;
        const m = hist.slice().sort((a, b) => a - b)[hist.length >> 1], cents = L.centsBetween(m, ref), near = L.nearestString(m), low = cents < 0;
        needle.style.left = 50 + Math.sign(cents) * Math.min(1, Math.pow(Math.abs(cents) / 200, .6)) * 44 + '%';
        if (hz) hz.textContent = `${m.toFixed(1)} из ${L.hz(L.STRINGS[cur].midi).toFixed(1)} Гц`;
        const ok = Math.abs(cents) <= 9; gauge.className = 'gauge live' + (ok ? ' in' : '');
        if (ok) { msg.textContent = 'Вот так! Держим…'; if (++held >= 5) good(); return; }
        held = 0;
        if (near.index !== cur && Math.abs(near.cents) < 60 && Math.abs(cents) > 150) msg.textContent = `Похоже на струну ${Art.NAME[near.index].toLowerCase()}. Нужна ${Art.NAME[cur].toLowerCase()}.`;
        else { msg.textContent = cents > 150 ? 'Стоп, слишком туго! Ослабь струну.' : Math.abs(cents) < 30 ? (low ? 'Почти! Капельку туже' : 'Почти! Капельку слабее') : low ? 'Низко. Крути туже' : 'Высоко. Ослабь'; const k = low ? 't_up' : 't_down'; if (!told[k] && hist.length === 5) { told[k] = 1; c.say(k); } }
      }));
      const run = async () => {
      if (why) await c.say('t_why');
      if (gone) return;
      if (!micOn() && (solo || A.mic.state !== 'no')) {
        c.say('ears');
        const yes = await Promise.race([c.next(`${Art.ui('mic')} Включить ушки`, '', true).then(() => 1), c.next('Без ушек', 'quiet', true).then(() => 0)]); c.foot.innerHTML = '';
        if (yes) await c.micOn();
      }
      if (gone) return;
      take(0); await c.say(micOn() ? 't_go' : 't_nomic'); if (!busy) take(cur);
      await all;
      };
      await Promise.race([run(), skipped]); c.tuned(true); if (!solo) return true;
      c.foot.innerHTML = ''; msg.textContent = 'Готово, можно играть!';
      const again = await Promise.race([c.next(`${Art.ui('replay')} Ещё раз`, 'quiet', true).then(() => 1), c.next(`${Art.ui('check')} На карту`, '', true).then(() => 0)]);
      return again ? STEPS.tuner(c, { why: false, solo }) : true;
    },

    async names(c, { seq, ask = 'names' }) {
      c.layout('strings', { plain: true }); if (ask) await c.say(ask);
      c.dots(seq.length); let miss = 0;
      for (let k = 0; k < seq.length; k++) {
        const i = seq[k]; let bad = 0; c.badge(i); c.say('f' + i); c.badge(i);
        await new Promise(done => {
          let over = false;
          c.strings(async s => {
            if (over) return;
            if (s === i) { over = true; const d = $$('.dots i', c.el)[k]; d.className = 'yes'; d.style.background = Art.COL[i]; joy(500); hush(); A.good(); await c.wait(500); done(); } else if (++bad === 1) { miss++; c.say('wrong'); } else c.want(i);
          }, true);
        });
        c.want(-1);
      }
      c.strings(null); await c.right(); return miss < 2;
    },

    async strum(c, { n = 5, up, id, ask }) {
      show(c, id ? frame(neckOf(id), 'flat') : frame(Art.uke({ near: true }) + `<b class="sweep ${up ? 'up' : ''}">${Art.token(up ? 'up' : 'down')}</b>`), { top: id ? `<h2 class="ch">${chordName(id)}</h2>` : '', bottom: paws(n) });
      if (ask) c.say(ask);
      await strums(c, $('.frame svg', c.el), n, { id, dir: up ? 'U' : 'D' }); await c.right(); return true;
    },

    async lane(c, { pat, bpm = 76, arrows, chords, meter, ask, say, learn, cards }) {
      const base = parse(pat); if (chords) base.events.forEach(e => { e.chord = chords[Math.floor(e.b / (meter || 4)) % chords.length]; }); if (meter) base.meter = meter;
      if (cards) await legend(c);
      if (ask) for (const q of [].concat(ask)) await c.say(q);
      if (learn) { await waitLane(c, firstBar({ ...base, arrows })); await c.say('r_time'); }
      for (let k = 0, v = bpm; ; k++, v *= .82) {
        const r = await lane(c, { ...base, arrows, bpm: v }, micOn() ? 'mic' : 'tap');
        if (r < .5 && k > 1) { c.text('Пойдём дальше, а сюда ещё вернёмся'); await c.wait(1800); return true; }
        if (r >= .5) { if (say) { joy(); A.good(); await c.say(say); } else await c.right(); return true; }
        await c.say('slow'); if (!k && !chords) await waitLane(c, firstBar({ ...base, arrows }));
      }
    },
    async dance(c, s) { $('.scene', c.el).dataset.party = 1; const r = await STEPS.lane(c, { ...s, ask: 'dance' }); delete $('.scene', c.el).dataset.party; return r; },

    async rear(c, { opts, ans, ask, arrows }) {
      const cards = mix(opts); show(c, cardRow(cards, p => `<span class="tok">${tokens(p, arrows)}</span>`));
      if (ask) await c.say('b_ear'); else c.text(Content.SAY.b_ear);
      const go = () => playRhythm(c, ans); go(); return choose(c, cards, ans, { again: go });
    },

    async rbuild(c, { arrows, song }) {
      const kinds = ['D', 'DU', '-'], slots = [], N = 4;
      show(c, `<div class="slots">${'<button class="slot"></button>'.repeat(N)}</div>`, { bottom: `<div class="palette">${kinds.map(k => `<button data-k="${k}" aria-label="${{ D: 'Кот', DU: 'Мышка', '-': 'Тишина' }[k]}"><span class="tok">${tokens(k, arrows)}</span></button>`).join('')}</div>` });
      c.say(song ? 'own' : 'b_make');
      const ready = c.button(`Готово ${Art.ui('next')}`, () => {}); ready.disabled = true;
      const paint = () => { $$('.slot', c.el).forEach((s, i) => { s.innerHTML = slots[i] ? `<span class="tok">${tokens(slots[i], arrows)}</span>` : ''; }); ready.disabled = slots.filter(Boolean).length < N || slots.every(x => x === '-'); };
      $$('.palette button', c.el).forEach(b => b.onclick = () => { const i = [...Array(N).keys()].find(k => !slots[k]); if (i === undefined) return; slots[i] = b.dataset.k; A.strum(L.CHORDS.C, 0, { stopAfter: .3 }); paint(); });
      $$('.slot', c.el).forEach((s, i) => s.onclick = () => { slots[i] = null; paint(); });
      await new Promise(r => ready.onclick = r); hush(); c.foot.innerHTML = '';
      const pat = slots.join(' ');
      if (song) return songLoop(c, song, pat, { intro: 'sg_with' });
      c.say('b_play'); await c.wait(600); await c.idle(); await playRhythm(c, pat); await c.wait(300);
      return STEPS.lane(c, { pat: `${pat} ${pat} ${pat}`, arrows });
    },

    async fing(c) {
      show(c, `<div class="handbox">${Art.hand()}</div>`); await c.say('f_hand'); let miss = 0;
      for (const f of mix([1, 2, 3])) {
        c.say('f_' + f);
        await new Promise(done => $$('.hand [data-f]', c.el).forEach(g => g.onclick = async () => {
          if (+g.dataset.f === f) { $$('.hand [data-f]', c.el).forEach(x => { x.onclick = null; }); g.classList.add('yes'); A.good(); joy(500); await c.wait(600); g.classList.remove('yes'); done(); } else { miss++; A.oops(); }
        }));
      }
      await c.right(); return miss < 2;
    },
    async press(c, { dots = [[3, 3, 3]] }) {
      show(c, frame(Art.neck({ dots }), 'flat')); c.local(playable($('.neck', c.el), null, { frets: () => dots.reduce((a, d) => (a[d[0]] = d[1], a), [0, 0, 0, 0]) }));
      c.say('f_put'); await c.next(`${Art.ui('check')} Прижала!`); return true;
    },

    async chord(c, { id, n = 3, skip }) {
      const d = SHAPES[id].dots;
      show(c, frame(Art.pressed(d), 'flat press'), { top: `<h2 class="ch">${chordName(id)}</h2>`, bottom: `<div class="fingers"><div class="handbox small">${Art.hand(d.map(x => x[2]))}</div><ul>${d.slice().sort((a, b) => a[2] - b[2]).map(([s, f, k]) => `<li><b>${k}</b>${FINGER[k]}: ${STRING[s]}, ${f} лад</li>`).join('')}</ul></div>` });
      const off = playable($('.neck', c.el), null, { frets: () => L.CHORDS[id] }); c.local(off);
      c.say('c_' + id.toLowerCase());
      c.button(`${Art.ui('replay')} Послушать`, () => { hush(); ringing(id); }, 'quiet');
      const old = skip && c.next('Уже знаю', 'quiet', true).then(() => true), go = c.next(`Пробую ${Art.ui('next')}`, '', true), sure = await Promise.race([go, old].filter(Boolean)); c.foot.innerHTML = ''; off(); if (sure) return true;
      await waitLane(c, ladder([id]));
      if (!c.gentle) {
        show(c, frame(neckOf(id), 'flat'), { top: `<h2 class="ch">${chordName(id)}</h2>`, bottom: paws(n) });
        c.say('c_try'); await strums(c, $('.neck', c.el), n, { id });
      }
      joy(1200); A.good(); await c.wait(250); await c.say('c_yes'); return true;
    },
    async rest(c) { c.layout('whiskers'); await c.say('c_rest'); joy(1500); await c.wait(1200); return true; },

    // Аккорд по памяти: точки ставит ребёнок.
    async place(c, { id }) {
      const want = SHAPES[id].dots, put = new Set(); let miss = 0;
      show(c, frame(Art.neck(), 'flat'), { top: `<h2 class="ch">${chordName(id)}</h2>` }); c.say('pl_' + id.toLowerCase());
      const svg = $('.neck', c.el), g = $('.dots2', svg);
      return new Promise(done => {
        let over = false, timer;
        const ghosts = () => want.forEach((d, i) => { if (!put.has(i) && !$(`.ghost[data-s="${d[0]}"]`, g)) g.insertAdjacentHTML('beforeend', Art.dot(d, 'ghost')); });
        // 30 секунд без верной точки: предлагаем подсказку.
        const arm = () => { clearTimeout(timer); timer = setTimeout(() => { if (over || c.dead || $('.ghost', g) || $('.tip', c.el)) return; joy(900); c.button(`${Art.ui('paw')} Подсказка`, () => { miss++; ghosts(); c.foot.innerHTML = ''; joy(600); }, 'tip'); }, 30000); };
        arm(); c.local(() => clearTimeout(timer));
        const end = async () => { over = true; clearTimeout(timer); c.foot.innerHTML = ''; await c.wait(350); ringing(id); await c.wait(700); await c.right(); done(!miss); };
        c.local(playable(svg, (s, f) => {
          if (over || !f) return;
          const k = want.findIndex(d => d[0] === s && d[1] === f);
          if (k < 0) { if (++miss === 1 || miss % 3 === 0) c.say(pick(['no1', 'no2', 'no3'])); if (miss > 1) { ghosts(); $('.tip', c.el)?.remove(); } return; }
          if (put.has(k)) return; put.add(k); arm(); $$(`.ghost[data-s="${s}"]`, g).forEach(x => x.remove()); g.insertAdjacentHTML('beforeend', Art.dot(want[k])); joy(400);
          if (put.size === want.length) end();
        }));
        hearing(c, () => id, ok => { if (!over && ok) { g.innerHTML = want.map(d => Art.dot(d)).join(''); end(); } });
      });
    },

    async cell(c, { frets, ask = 'm_num' }) {
      show(c, frame(Art.neck({ cls: 'nonum' }), 'flat'), { top: '<b class="num"></b>' }); if (ask) await c.say(ask); let miss = 0;
      for (const f of frets) {
        const num = $('.num', c.el); num.textContent = f; let bad = 0;
        await new Promise(done => { let over = false; const off = playable($('.neck', c.el), async (s, x) => {
          if (over) return;
          if (x === f) { over = true; off(); num.classList.add('yes'); joy(500); A.good(); await c.wait(650); num.classList.remove('yes'); done(); } else { miss++; A.oops(); if (++bad > 1) $('.neck', c.el).classList.remove('nonum'); }
        }); c.local(off); });
      }
      await c.right(); return miss < 2;
    },

    // Прыжки между аккордами; fast: сколько успеешь за 30 секунд.
    async jump(c, { pair, n = 6, keep, fast }) {
      if (c.gentle && !fast) { if (keep) { c.layout('whiskers'); await c.say('j_keep'); } await waitLane(c, ladder(pair, n), 'j_go'); await c.right(); return true; }
      const N = fast ? 99 : n; let k = 0, last = 0, over = false, done;
      show(c, `<div class="frame flat now"></div>`, { top: '<h2 class="ch"></h2>', bottom: fast ? '<div class="clock"><i></i></div><p class="score">0</p>' : paws(n) });
      const now = $('.now', c.el), want = () => pair[k % pair.length];
      const paint = () => { now.innerHTML = neckOf(want()); now.dataset.c = want(); $('.ch', c.el).innerHTML = chordName(want()); bind(); };
      let off = () => {}; const bind = () => { off(); off = playable($('.neck', now), null, { frets: () => L.CHORDS[want()], onStrum: () => ok() }); }; c.local(() => off());
      const ok = () => {
        if (over || performance.now() - last < 380) return; last = performance.now(); k++; joy(400);
        if (fast) $('.score', c.el).textContent = k; else $$('.paws i', c.el)[k - 1].classList.add('on');
        if (k >= N) { over = true; setTimeout(done, 500); } else setTimeout(() => { if (!over && !c.dead) paint(); }, 260);
      };
      paint(); if (keep) await c.say('j_keep'); c.say(fast ? 'j_fast' : 'j_go'); if (fast) { await c.wait(500); await c.idle(); }
      hearing(c, want, yes => { if (yes) ok(); });
      const key = e => { if (e.code === 'Space' && !e.repeat && !$('.veil')) { e.preventDefault(); ringing(want()); ok(); } };
      addEventListener('keydown', key); c.local(() => removeEventListener('keydown', key));
      c.button(`${Art.ui('check')} Сыграла!`, ok, micOn() ? 'quiet' : '');
      const game = new Promise(r => done = r);
      if (fast) { $('.clock i', c.el).classList.add('go'); await Promise.race([game, c.wait(30000)]); over = true; c.foot.innerHTML = ''; c.text(`Прыжков за полминуты: ${k}`); A.fanfare(); joy(1500); await c.wait(2200); return true; }
      await game; c.foot.innerHTML = ''; await c.right(); return true;
    },

    async gchord(c, { opts, ans, ask }) {
      const cards = mix(opts); show(c, cardRow(cards, id => `<b>${chordName(id)}</b>${neckOf(id, 'mini')}`));
      if (ask) await c.say('g_ear'); else c.text(Content.SAY.g_ear);
      const go = () => A.strum(L.CHORDS[ans]); go(); return choose(c, cards, ans, { again: go });
    },
    async mood(c, { ans, ask }) {
      const cards = ['C', 'Am']; show(c, cardRow(cards, id => `<span class="face">${id === 'C' ? '☀️' : '🌧️'}</span><b>${id === 'C' ? 'Весёлый' : 'Грустный'}</b>`));
      if (ask) await c.say('g_mood'); else c.text(Content.SAY.g_mood);
      const go = () => A.strum(L.CHORDS[ans]); go(); return choose(c, cards, ans, { again: go });
    },

    async tune(c, { id, pat, pk, intro, soft, tempo = [.75, 1] }) {
      const sg = SONGS[id]; if (pk) pat = PICKS[pk]; if (intro) { c.layout('whiskers'); joy(); await c.say(intro); }
      show(c, `<div class="card"><h2>${sg.title}</h2><p>${sg.note}</p><div class="need n${sg.chords.length}">${sg.chords.map(x => `<figure>${neckOf(x, 'mini')}<figcaption>${chordName(x)}</figcaption></figure>`).join('')}</div></div>`);
      await c.say('sg_ear'); await lane(c, songSpec(id, pat, tempo[1] * .9), 'watch');
      return songLoop(c, id, pat, { intro: soft ? 'sg_lull' : pat ? 'sg_with' : 'sg_go', first: tempo[0], top: tempo[1] });
    },

    // Мелодия по нотам: сначала ждём каждую ноту, потом концерт вместе.
    async mel(c, { id, ask }) {
      const M = MELS[id], flat = M.lines.flat(), at = []; M.lines.forEach((l, i) => l.forEach(() => at.push(i)));
      show(c, frame(Art.neck(), 'flat'), { top: '<div class="lyr" aria-live="off"></div>' });
      const lyr = $('.lyr', c.el), g = $('.dots2', c.el); let n = 0;
      const draw = k => {
        const li = at[Math.max(0, Math.min(k, flat.length - 1))], base = at.indexOf(li);
        lyr.innerHTML = M.lines[li].map((s, j) => `<span class="${base + j === k ? 'now' : base + j < k ? 'sung' : ''}" style="--c:${Art.COL[s[1]]}">${s[0]}${s[4] ? '<em>-</em>' : ''}</span>`).join('');
        const x = flat[k]; g.innerHTML = x ? Art.dot([x[1], x[2], x[2] || '○'], 'call') : '';
      };
      draw(0); await c.say(ask);
      await new Promise(done => {
        const step = () => { n++; if (n === flat.length) { g.innerHTML = ''; joy(900); A.good(); setTimeout(done, 800); } else draw(n); };
        c.local(playable($('.neck', c.el), (s, f) => { const x = flat[n]; if (x && s === x[1] && f === x[2]) step(); else if (x && f !== x[2]) $('.dot', g)?.classList.add('shake'); }));
        c.local(A.listen((t, f) => {
          const x = flat[n]; if (t !== 'note' || !x) return;
          const ref = L.hz(L.STRINGS[x[1]].midi + x[2]); if (Math.abs(L.centsBetween(L.foldOctave(f, ref), ref)) < 80) { wobble(x[1]); step(); }
        }));
        c.button(`${Art.ui('check')} Сыграла!`, () => { const x = flat[n]; if (x) { pluck(x[1], .8, x[2]); step(); } }, 'quiet');
      });
      for (let slow = true; ;) {
        c.foot.innerHTML = ''; draw(0); if (slow) await c.say('sg_with'); await c.countdown();
        const spb = 60 / (M.bpm * (slow ? .75 : 1)), t0 = A.now() + .15; let b = 0;
        const ev = flat.map(x => { const e = { x, b }; b += x[3]; A.meow(L.STRINGS[x[1]].midi + x[2] + 12, t0 + e.b * spb, x[3] * spb, .12); return e; });
        if (M.back) for (let q = 0; q < b; q += 2) A.strum(M.back, t0 + q * spb, { gain: .18, stopAfter: 1.7 * spb });
        await new Promise(r => { let k = -1; const f = () => { if (c.dead) return; const p = (A.now() - t0) / spb; while (k + 1 < ev.length && p >= ev[k + 1].b - .06) { k++; draw(k); wobble(ev[k].x[1]); } if (p >= b) return r(); requestAnimationFrame(f); }; f(); });
        g.innerHTML = ''; joy(1800); A.fanfare(); await c.wait(1000); c.say('sg_done');
        const w = await Promise.race([c.next(`${Art.ui('replay')} ${slow ? 'Ещё раз, быстрее' : 'Ещё раз'}`, 'quiet', true).then(() => 0), c.next(`Дальше ${Art.ui('next')}`, '', true).then(() => 1)]);
        c.foot.innerHTML = ''; if (w) return true; slow = false; hush();
      }
    },

    // Одна нота сыграна неверно: поймай её.
    async fix(c, { id, line = 0, bad, by = 2, ask }) {
      const M = MELS[id], notes = M.lines[line], spb = 60 / (M.bpm * .9);
      show(c, `<div class="catch">${notes.map((x, i) => `<button class="pickme" style="--c:${Art.COL[x[1]]}" data-n="${i}">${x[0]}${x[4] ? '-' : ''}</button>`).join('')}</div>`);
      const play = async wrong => { const t0 = A.now() + .1; let b = 0; for (const [i, x] of notes.entries()) { const w = t0 + b * spb; A.pluck(L.STRINGS[x[1]].midi + x[2] + (wrong && i === bad ? by : 0), w); b += x[3]; setTimeout(() => { const q = $(`.catch [data-n="${i}"]`, c.el); if (q && !c.dead) { q.classList.remove('beat'); void q.offsetWidth; q.classList.add('beat'); } }, (w - A.now()) * 1000); } await c.wait(b * spb * 1000 + 250); };
      if (ask) { await c.say('sg_ear'); } else c.text('Сначала правильно');
      await play(false); if (ask) await c.say('x_how'); else c.text('А теперь с ошибкой'); await play(true);
      let miss = 0, locked = false; c.button(`${Art.ui('replay')} Послушать ещё`, () => { if (!locked) { hush(); A.stopMusic(); play(true); } }, 'quiet');
      return new Promise(done => $$('.catch button', c.el).forEach((b, i) => b.onclick = async () => {
        if (locked) return; locked = true; hush(); A.stopMusic();
        if (i === bad) { b.classList.add('yes'); joy(); A.good(); await c.say('x_yes'); return done(!miss); }
        miss++; b.classList.add('no'); await c.wrong(); if (miss > 1) $$('.catch button', c.el)[bad].classList.add('hint'); locked = false;
      }));
    },

    async reh(c) {
      c.layout('whiskers'); await c.say('reh'); await c.next(`Зритель здесь ${Art.ui('next')}`);
      const id = await choice(c, ['ny', 'star', 'tail']); return songLoop(c, id, null, { intro: 'sg_with', first: 1 });
    },
    // big: последний концерт, две песни на выбор и все десять котов в зале.
    async concert(c, { big }) {
      let set = big ? ['blues', 'saint', 'bday', 'birch'] : ['ny', 'snow', 'palm'];
      for (let k = 0; k < (big ? 2 : 1); k++) {
        if (k) { joy(2500); A.fanfare(); c.text('Бис! Сыграй ещё одну!'); await c.wait(1800); }
        const id = await choice(c, set); set = set.filter(x => x !== id);
        c.el.dataset.hall = 1; c.layout('whiskers'); if (!k) await c.say('con');
        await lane(c, songSpec(id, null, big ? .85 : 1), micOn() ? 'mic' : 'tap');
      }
      const crowd = Object.keys(Content.CATS).filter(k => big || Content.CATS[k].world < 6);
      show(c, `<div class="hall n${crowd.length}">${crowd.map(k => Art.cat(k)).join('')}</div>`); joy(6000); A.fanfare(); await c.wait(900); A.fanfare(); await c.wait(1500);
      c.gold();
      if (big) diploma(c, 'играет на укулеле 12 аккордов, 6 боёв, 4 перебора и настоящий блюз', 'десять морских котов');
      else diploma(c, 'играет на укулеле аккорды C, Am, F и G7 и знает десять песен', 'шесть морских котов');
      c.say(big ? 'my_end' : 'con_end'); await c.next(`Ура! ${Art.ui('next')}`); delete c.el.dataset.hall; return true;
    },

    // Кот угадывает: ребёнок играет любой аккорд с картинок, кот называет его.
    async spy(c, { chords, n = 4 }) {
      n = Math.min(n, chords.length); const got = new Set(); let over = false, done, last = 0, prev;
      show(c, `<div class="spy n${chords.length}">${chords.map(id => `<button class="pickme" data-c="${id}"><b>${chordName(id)}</b>${neckOf(id, 'mini')}</button>`).join('')}</div>`, { bottom: paws(n) });
      $('.who', c.el).innerHTML = Art.cat(c.cat, { wear: ['sleep'], rays: true });
      const all = new Promise(r => { done = r; }); c.local(() => { over = true; });
      const name = id => {
        if (over || performance.now() - last < (id === prev ? 1900 : 500)) return; last = performance.now(); prev = id; hush();
        if (!chords.includes(id)) return c.text(`Это ${id}! А теперь аккорд с картинок`);
        if (got.has(id)) return c.text(`Снова ${id}! Сыграй другой`);
        got.add(id); $(`.pickme[data-c="${id}"]`, c.el).classList.add('yes'); $$('.paws i', c.el)[got.size - 1].classList.add('on'); c.text(`Это ${id}! ${SHAPES[id].ru}`); joy(700);
        if (got.size >= n) { over = true; setTimeout(() => { if (!c.dead) done(); }, 1100); }
      };
      $$('.pickme', c.el).forEach(b => b.onclick = () => { ringing(b.dataset.c); setTimeout(() => name(b.dataset.c), 450); });
      c.local(A.listen((t, r) => {
        if (t !== 'chord' || over) return;
        const id = [r.name, ...r.all.map(x => x.name)].find(x => L.CHORDS[x] && L.fits(r, x));
        if (id) name(id); else c.text(r.name === 'open' && r.score >= .5 ? 'Это пустые струны. Поставь пальчики' : 'Не разобрал. Проведи по всем струнам');
      }));
      c.say('spy_how'); await all; $('.who', c.el).innerHTML = Art.cat(c.cat, { wear: c.wear, rays: true }); await c.right(); return true;
    },

    // Ритм-эхо: кот играет такт, ребёнок повторяет. Скорость любая, важен рисунок.
    async call(c, { pats, bpm = 72, id = 'C', arrows }) {
      show(c, `<div class="call"><span class="tok"></span></div>`, { top: `<div class="frame flat now" data-c="${id}">${neckOf(id)}</div>`, bottom: '<div class="dots"></div>' });
      await c.say('call_how'); let miss = 0;
      for (const [k, pat] of pats.entries()) {
        const ev = parse(pat).events.filter(e => e.type !== 'rest'), tok = $('.tok', c.el); tok.innerHTML = tokens(pat, arrows); tok.dataset.p = pat;
        for (let turn = 0; ; turn++) {
          c.foot.innerHTML = ''; $('.dots', c.el).innerHTML = '<i></i>'.repeat(ev.length); c.text(turn ? 'Слушай ещё раз' : 'Слушай'); await c.wait(500);
          tok.classList.add('on'); await playRhythm(c, pat, bpm); tok.classList.remove('on'); if (k || turn) c.text(Content.SAY.your); else { c.say('your'); await c.idle(); }
          const at = await new Promise(done => {
            const t = []; let timer, off = false;
            const stop = () => { if (off || c.dead) return; off = true; ends.forEach(f => f()); done(t); }, arm = ms => { clearTimeout(timer); timer = setTimeout(stop, ms); };
            const hit = when => { if (off) return; if (!micOn()) hitSound(ev[t.length], 0, { gain: .5, stopAfter: .4 }); $$('.dots i', c.el)[t.length].className = 'yes'; t.push(typeof when === 'number' ? when : A.now()); joy(250); t.length === ev.length ? arm(350) : arm(3500); };
            const box = $('.call', c.el), tap = () => hit(), key = e => { if (e.code === 'Space' && !e.repeat && !$('.veil')) { e.preventDefault(); hit(); } };
            const ends = [A.listen((q, x) => { if (q === 'strike') hit(x); }), () => box.removeEventListener('pointerdown', tap), () => removeEventListener('keydown', key), () => clearTimeout(timer)]; ends.forEach(c.local);
            box.addEventListener('pointerdown', tap); addEventListener('keydown', key); c.button(`${Art.ui('paw')} Гладь!`, () => {}, micOn() ? 'bam quiet' : 'bam').addEventListener('pointerdown', tap); arm(15000);
          });
          const want = ev.map(e => e.b - ev[0].b), z = (at[at.length - 1] - at[0]) / (want[want.length - 1] || 1), ok = at.length === ev.length && z > 0 && want.every((b, i) => Math.abs((at[i] - at[0]) / z - b) < .34);
          if (ok) { A.good(); joy(900); c.text('Точно!'); await c.wait(900); break; }
          miss++; $$('.dots i', c.el).forEach(x => { x.className = 'no'; }); if (turn > 1) { c.text('Хитрый ритм! Идём дальше'); await c.wait(1300); break; }
          A.oops(); c.text(at.length < ev.length ? 'Почти! Ударов было больше' : 'Почти! Послушай, где пауза'); await c.wait(1400);
        }
      }
      c.foot.innerHTML = ''; await c.right(); return miss < 2;
    },

    // Джем: коты играют круг аккордов, ребёнок импровизирует на открытых струнах. До, ми, соль и ля подходят к любому аккорду круга.
    async jam(c, { chords = ['C', 'Am', 'F', 'G7'], bars = 12, bpm = 84 }) {
      show(c, `${frame(Art.uke({ near: true }), 'jam')}`); c.strings(null); await c.say('jam_how');
      const HINTS = ['Дёргай любые струны!', 'Тихо, как мышка', 'Громко, как Тайфун!', 'Только соль и ля', 'Медленно, как волна', 'А теперь как хочешь!'], box = $('.frame', c.el);
      await c.next(`${Art.ui('play')} Играть`);
      for (;;) {
        const spb = 60 / bpm, t0 = A.now() + .3; let n = 0, was = -1;
        for (let i = 0; i < bars; i++) { const f = L.CHORDS[chords[i % chords.length]], t = t0 + i * 4 * spb; A.strum(f, t, { gain: .26, stopAfter: 1.8 * spb }); A.strum(f, t + 2 * spb, { gain: .2, stopAfter: 1.8 * spb }); [1, 3].forEach(b => A.chuck(t + b * spb, .22)); }
        const fly = i => { n++; const e = document.createElement('b'); e.className = 'fly'; e.innerHTML = Art.icon(i, 46); e.style.cssText = `left:${12 + Math.random() * 76}%;top:${30 + Math.random() * 50}%`; box.append(e); setTimeout(() => e.remove(), 1500); if (n % 4 === 1) joy(500); };
        c.strings(fly);
        await new Promise(done => { const tick = () => { if (c.dead) return; const b = (A.now() - t0) / spb; if (b >= bars * 4) return done(); const k = Math.max(0, Math.floor(b / 8)); if (k !== was) { was = k; c.text(HINTS[k % HINTS.length]); } $('.who', c.el).classList.toggle('sway', !!(Math.floor(b) & 1)); requestAnimationFrame(tick); }; tick(); });
        c.strings(null); c.strings(() => {}); joy(1600); A.fanfare(); await c.wait(800); c.say('ok8');
        const w = await Promise.race([c.next(`${Art.ui('replay')} Ещё раз`, 'quiet', true).then(() => 0), c.next(`Дальше ${Art.ui('next')}`, '', true).then(() => 1)]); c.foot.innerHTML = ''; hush(); if (w) return true;
      }
    },

    // Правая рука: у каждой струны свой палец.
    async rhand(c) {
      show(c, `<div class="handbox">${Art.rhand()}</div>`); await c.say('k_hand'); let miss = 0;
      for (const s of mix([0, 1, 2, 3])) {
        c.text(''); c.badge(s); $('.talk p', c.el).lastChild.textContent = ` Каким пальцем играть ${STRING[s]}?`;
        await new Promise(done => $$('.hand [data-f]', c.el).forEach(g => g.onclick = async () => {
          if (+g.dataset.f === s) { $$('.hand [data-f]', c.el).forEach(x => { x.onclick = null; }); g.classList.add('yes'); pluck(s); joy(500); await c.wait(650); g.classList.remove('yes'); done(); } else { miss++; A.oops(); }
        }));
      }
      await c.right(); return miss < 2;
    },
    async picks(c, { pk, chords, bpm = 60, bars = 4, ask, learn }) {
      const how = PICKS[pk], base = arrange(Array.from({ length: bars }, (_, i) => ({ ch: [chords[i % chords.length]] })), how);
      if (ask) await c.say(ask);
      if (learn) { await waitLane(c, firstBar(base)); await c.say('r_time'); }
      for (let k = 0, v = bpm; ; k++, v *= .82) {
        const r = await lane(c, { ...base, bpm: v }, micOn() ? 'mic' : 'tap');
        if (r >= (c.gentle ? .35 : .5)) { await c.right(); return true; }
        if (k > (c.gentle ? 0 : 1)) { c.text('Пойдём дальше, а сюда ещё вернёмся'); await c.wait(1800); return true; }
        await c.say('slow'); if (!k) await waitLane(c, firstBar(base));
      }
    },

    // Песня с буквами: где в словах менять аккорд.
    async code(c, { id, ask, bars = 4 }) {
      const sg = SONGS[id], half = (sg.meter || 4) / 2; let on = '';
      const all = sg.bars.flatMap((bar, i) => { let b = 0; return bar.mel.map(([, d, s]) => { const o = { s, now: bar.ch[bar.ch.length > 1 && b >= half ? 1 : 0], bar: i }; b += d; return o; }); }).filter(w => w.s);
      let end = all.findIndex(w => w.bar >= bars); if (end < 0) end = all.length; while (end < all.length && /-$/.test(all[end - 1].s)) end++;
      const words = all.slice(0, end);
      words.forEach((w, i) => { w.row = i && /-$/.test(words[i - 1].s) ? words[i - 1].row : Math.min(w.bar, bars - 1) >> 1; });
      // Буква стоит там, где аккорд меняется.
      words.forEach(w => { w.ch = w.now === on ? null : w.now; on = w.now; });
      const sheet = `<div class="sheet">${[...Array(Math.ceil(bars / 2)).keys()].map(l => `<p><i>${words.filter(w => w.row === l).map(w => `<span data-w="${words.indexOf(w)}">${w.ch ? `<b>${w.ch}</b>` : ''}${w.s.replace(/-$/, '')}</span>${/-$/.test(w.s) ? '' : '</i> <i>'}`).join('')}</i></p>`).join('')}</div>`;
      show(c, sheet, { top: `<h2 class="ch">${sg.title}</h2>` }); if (ask) await c.say('cd_how');
      let miss = 0; const hit = new Set();
      for (const w of mix(words.filter(w => w.ch)).slice(0, 3)) {
        c.text(`Нажми на слог, где начинается ${w.ch}`); let bad = 0;
        await new Promise(done => $$('.sheet span', c.el).forEach(x => x.onclick = async () => {
          const got = words[+x.dataset.w]; if (got.ch === w.ch && !hit.has(got)) { hit.add(got); $$('.sheet span', c.el).forEach(y => { y.onclick = null; }); x.classList.add('yes'); ringing(w.ch); joy(600); await c.wait(900); x.classList.remove('yes'); done(); } else { miss++; A.oops(); if (++bad > 1) $(`.sheet [data-w="${words.findIndex(q => q.ch === w.ch && !hit.has(q))}"]`, c.el).classList.add('hint'); }
        }));
        $$('.sheet .hint', c.el).forEach(x => x.classList.remove('hint'));
      }
      await c.right(); if (ask) await c.say('cd_one'); return miss < 2;
    },

    // Песенник: аккорды любой песни, свой бой или перебор, и играем.
    async mysong(c, { ask, solo, final }) {
      if (ask) { c.layout('whiskers'); joy(); await c.say(ask); }
      const view = { top: 0 };
      for (let cur = null; ;) {
        cur = cur || await shelf(c, solo, view); if (cur === 'out') return true;
        if (cur.song) { await root.Kit.song(c, cur.song); cur = null; continue; }
        if (await editor(c, cur) === 'back') { cur = null; continue; }
        await c.meet(cur.ch);
        const how = STRUMS[cur.how] || PICKS[cur.how]; let bars = cur.ch.map(id => ({ ch: [id] })); while (bars.length < 8) bars = bars.concat(bars); bars = bars.slice(0, 48);
        for (let again = true; again;) {
          c.text('');
          const r = await lane(c, { ...arrange(bars, how), bpm: TEMPO[cur.tempo][1], ring: true }, micOn() ? 'mic' : 'tap');
          joy(2000); A.fanfare(); c.say('sg_done');
          show(c, `<div class="card"><h2>${esc(cur.name || 'Моя песня')}</h2><p>${how.name}. ${[...new Set(cur.ch)].join(', ')}</p><p class="big2">${r >= .75 ? 'Почти каждая лапка в круге!' : r > .35 ? 'Песня получается!' : 'Попробуй медленнее'}</p></div>`);
          const w = await Promise.race([c.next(`${Art.ui('replay')} Ещё раз`, 'quiet', true).then(() => 0), c.next('Изменить', 'quiet', true).then(() => 1), c.next(solo ? `К песням ${Art.ui('next')}` : `Дальше ${Art.ui('next')}`, '', true).then(() => 2)]);
          c.foot.innerHTML = ''; hush(); again = !w; if (w !== 2) continue;
          if (solo) { cur = null; continue; }
          if (final) { c.gold(); diploma(c, 'играет на укулеле 9 аккордов, 6 боёв, 4 перебора и может сыграть любую песню', 'восемь морских котов'); c.say('my_end'); await c.next(`Ура! ${Art.ui('next')}`); }
          return true;
        }
      }
    },
  });
  root.Kit = { show, alone: c => alone(c), advice, ringing, FINGER, STRING, micOn, lane, songSpec, arrange, hitSound, midi, neckOf, verses };
  const TEMPO = [['Медленно', 60], ['Средне', 80], ['Быстро', 104]], esc = x => x.replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));
  const PAL = ['C', 'G', 'Am', 'F', 'G7', 'Em', 'Dm', 'D', 'A', 'A7', 'C7', 'E7'], PICKHAND = seq => seq.slice(0, 4).map(a => `<i>${a.map(s => Art.icon(s, 22)).join('')}</i>`).join('');
  function diploma(c, what, who) {
    const d = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    show(c, `<div class="diploma"><h2>Грамота</h2><input maxlength="24" placeholder="Напиши своё имя" aria-label="Имя" autocomplete="off"><p>${what}</p><div class="goldy">${Art.uke({ near: false, plain: true })}</div><small>${d} Подписали лапами ${who}</small></div>`);
    const inp = $('.diploma input', c.el); inp.value = c.name() || ''; inp.oninput = () => c.name(inp.value);
  }
  const alone = c => $('.scene', c.el).classList.add('alone');
  // Полка песенника: свои песни и готовые последовательности.
  async function shelf(c, solo, view) {
    const mine = c.songs(), row = (s, k, own) => `<div class="tune"><button data-k="${k}"><b>${esc(s.name || 'Моя песня')}</b><small>${s.ch.slice(0, 8).join(' ')}${s.ch.length > 8 ? '…' : ''}</small></button>${own ? `<button class="round" data-del="${k}" aria-label="Убрать песню">${Art.ui('close')}</button>` : ''}</div>`;
    // Готовые песни: сначала послушать, потом играть. В уроке про свою песню их не показываем.
    const ready = solo ? SHELVES.map(([t, ids]) => `<h3>${t}</h3><div class="rack">${ids.map(id => `<div class="tune song"><button data-song="${id}"><b>${SONGS[id].title}</b><small>${SONGS[id].chords.join(' ')}</small></button></div>`).join('')}</div>`).join('') : '';
    show(c, `<div class="book shelf">${ready}${ready ? '<h3>Свои песни</h3>' : ''}<div class="tune new"><button data-k="new"><b>+ Новая песня</b><small>Впиши или собери аккорды</small></button></div>${mine.length ? `<h3>Мои песни</h3>${mine.map((s, i) => row(s, 'm' + i, true)).join('')}` : ''}<h3>Известные песни: аккорды по порядку</h3>${FAMOUS.map((s, i) => row(s, 'f' + i)).join('')}<h3>Готовые круги: на них держатся тысячи песен</h3>${ROUNDS.map((s, i) => row(s, 'r' + i)).join('')}</div>`, { cls: 'booked' }); alone(c); if (solo) c.text('Выбери песню: сначала послушай, потом играй'); else c.say('pick');
    const box = $('.book', c.el); if (view) box.scrollTop = view.top;
    return new Promise(done => {
      $$('[data-song]', c.el).forEach(b => b.onclick = () => { hush(); view.top = box.scrollTop; done({ song: b.dataset.song }); });
      if (solo) c.button(`${Art.ui('back')} На карту`, () => done('out'), 'quiet');
      $$('.tune [data-k]', c.el).forEach(b => b.onclick = () => { hush(); if (view) view.top = box.scrollTop; const k = b.dataset.k; done(k === 'new' ? { name: '', ch: [], how: 'walk', tempo: 0 } : k[0] === 'm' ? { tempo: 0, ...mine[k.slice(1)], at: +k.slice(1) } : (s => ({ tempo: 0, ...s, ch: s.ch.slice() }))((k[0] === 'f' ? FAMOUS : ROUNDS)[k.slice(1)])); });
      $$('[data-del]', c.el).forEach(b => b.onclick = () => { if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'Точно?'; return; } c.songs(mine.filter((_, i) => 'm' + i !== b.dataset.del)); shelf(c, solo, view).then(done); });
    });
  }
  function editor(c, cur) {
    const hows = [['Бой', STRUMS], ['Перебор', PICKS]]; let sel = -1;
    show(c, `<div class="book"><input class="bname" maxlength="40" placeholder="Название песни" aria-label="Название песни" autocomplete="off">
      <details class="paste" ${cur.ch.length ? '' : 'open'}><summary>Вписать аккорды из интернета</summary><p>Набери в поиске название песни и слово «аккорды», скопируй сюда буквы. Можно вместе со словами.</p><textarea rows="3" placeholder="Например: Am F C G" aria-label="Аккорды песни" spellcheck="false" autocapitalize="off"></textarea><p class="note" role="status"></p></details>
      <h3>Аккорды по порядку, каждый на один такт</h3><div class="bars"></div><div class="tools"></div><button class="hear" disabled></button><div class="chpal">${PAL.map(id => `<button data-a="${id}"><b>${id}</b>${neckOf(id, 'mini')}</button>`).join('')}</div>
      ${hows.map(([t, set]) => `<h3>${t}</h3><div class="hows">${Object.entries(set).map(([k, h]) => `<button data-h="${k}"><b>${h.name}</b><span class="tok">${h.seq ? PICKHAND(h.seq) : tokens(h.pat, true)}</span><small>${h.note}</small></button>`).join('')}</div>`).join('')}
      <h3>Скорость</h3><div class="hows tempo">${TEMPO.map(([t], i) => `<button data-v="${i}"><b>${t}</b></button>`).join('')}</div></div>`, { cls: 'booked' }); alone(c); c.text('Впиши аккорды или собери из кнопок');
    const name = $('.bname', c.el), area = $('textarea', c.el), note = $('.note', c.el); name.value = cur.name || ''; name.oninput = () => { cur.name = name.value; };
    return new Promise(done => {
      c.button(`${Art.ui('back')} Назад`, () => done('back'), 'quiet');
      const keep = c.button('Сохранить', () => { const all = c.songs().slice(), s = { name: cur.name, ch: cur.ch, how: cur.how, tempo: cur.tempo }; if (cur.at === undefined) { cur.at = all.length; all.push(s); } else all[cur.at] = s; c.songs(all); keep.innerHTML = `${Art.ui('check')} Сохранено`; A.good(); }, 'quiet');
      const go = c.button(`${Art.ui('play')} Играть`, () => done('play'));
      const ear = $('.hear', c.el), off = () => { player.stop(); ear.innerHTML = `${Art.ui('play')} Послушать`; }, player = root.Kit.player(off); c.local(player.stop); off();
      ear.onclick = () => { if (player.on()) { A.stopMusic(); return off(); } hush(); A.stopMusic(); ear.innerHTML = 'Стоп'; player.play({ bars: cur.ch.map(id => ({ ch: [id], mel: [] })), bpm: TEMPO[cur.tempo][1], how: STRUMS[cur.how] || PICKS[cur.how] }); };
      const paint = () => {
        if (player.on()) { A.stopMusic(); off(); }
        $('.bars', c.el).innerHTML = cur.ch.map((id, i) => `<button data-i="${i}" class="${i === sel ? 'on' : ''}" data-c="${id}">${id}</button>`).join('') || '<p>Нажимай аккорды ниже</p>';
        $('.tools', c.el).innerHTML = cur.ch.length ? (sel < 0 ? '<button data-t="undo">Убрать последний</button>' : '<button data-t="twice">Повторить</button><button data-t="cut">Убрать</button><button data-t="end">Готово</button>') : '';
        $$('.bars button', c.el).forEach(b => b.onclick = () => { sel = +b.dataset.i === sel ? -1 : +b.dataset.i; ringing(cur.ch[+b.dataset.i]); paint(); });
        $$('.tools button', c.el).forEach(b => b.onclick = () => { const t = b.dataset.t; if (t === 'undo') cur.ch.pop(); if (t === 'twice') cur.ch.splice(sel, 0, cur.ch[sel]); if (t === 'cut') { cur.ch.splice(sel, 1); sel = -1; } if (t === 'end') sel = -1; paint(); });
        $$('[data-h]', c.el).forEach(b => b.classList.toggle('on', b.dataset.h === cur.how)); $$('[data-v]', c.el).forEach(b => b.classList.toggle('on', +b.dataset.v === cur.tempo));
        ear.disabled = go.disabled = keep.disabled = !cur.ch.length; if (!keep.innerHTML.includes('<')) keep.textContent = 'Сохранить'; else keep.textContent = 'Сохранить';
      };
      $$('[data-a]', c.el).forEach(b => b.onclick = () => { const id = b.dataset.a; ringing(id); if (sel >= 0) cur.ch[sel] = id; else if (cur.ch.length < 48) cur.ch.push(id); paint(); });
      $$('[data-v]', c.el).forEach(b => b.onclick = () => { cur.tempo = +b.dataset.v; paint(); });
      $$('[data-h]', c.el).forEach(b => b.onclick = () => {
        cur.how = b.dataset.h; paint(); A.stopMusic(); const h = STRUMS[cur.how] || PICKS[cur.how], spb = 60 / 84, t0 = A.now() + .12;
        arrange([{ ch: [cur.ch[0] || 'C'] }, { ch: [cur.ch[1] || cur.ch[0] || 'C'] }], h).events.forEach(e => { if (e.type === 'P') e.s.forEach(s => A.pluck(midi(e.chord, s), t0 + e.b * spb, .6)); else if (e.type !== 'rest') hitSound(e, t0 + e.b * spb, { gain: .45, stopAfter: 1.2 * spb }); });
      });
      area.oninput = () => {
        const r = fromText(area.value); if (!r) { note.textContent = area.value.trim() ? 'Пока не вижу аккордов. Нужны буквы: C, Am, F, G7' : ''; return; }
        const capo = (12 - r.shift) % 12, full = r.chords.length > 48; cur.ch = r.chords.slice(0, 48); sel = -1; paint();
        note.textContent = `Вижу аккорды: ${r.chords.length}.` + (r.shift ? ` Кот сдвинул песню, чтобы аккорды были лёгкими. ${capo && capo < 6 ? `Чтобы играть вместе с записью, нужен каподастр на ${capo} ладу.` : 'С записью вместе не совпадёт, а петь можно.'}` : '') + (full ? ' Взял первые 48.' : '');
      };
      paint();
    });
  }
  async function choice(c, ids) {
    show(c, cardRow(ids, id => `<b>${SONGS[id].title}</b><small>${SONGS[id].chords.join(', ')}</small>`), { cls: 'songs' }); c.say('pick');
    const i = await new Promise(r => $$('.pickme', c.el).forEach((b, k) => b.onclick = () => r(k))); hush(); return ids[i];
  }
  // Какие аккорды надо уметь ставить, чтобы выполнить задание.
  const FOUR = ['C', 'Am', 'F', 'G7'], NEED = { place: s => [s.id], strum: s => s.id ? [s.id] : [], jump: s => s.pair, gchord: s => s.opts, lane: s => s.chords || [], dance: s => s.chords || [], picks: s => s.chords.filter(real), tune: s => SONGS[s.id].chords, rbuild: s => s.song ? SONGS[s.song].chords : [], reh: () => FOUR, concert: s => s.big ? ['C', 'F', 'G7', 'C7', 'Am', 'Dm', 'E7'] : FOUR, spy: s => s.chords, call: s => [s.id || 'C'] };
  root.Lesson.chordsOf = s => NEED[s.t] ? NEED[s.t](s) : [];
  ['part', 'names', 'rear', 'fing', 'place', 'cell', 'gchord', 'mood', 'fix', 'rhand', 'code'].forEach(t => QUIZ.add(t));
  root.Steps = { parse, songEvents, arrange };
})(window);
