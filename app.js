(function () {
  const { $, $$, playable, joy, say, hush } = window.Stage, A = window.Sound, { CATS, ITEMS } = window.Content, { WORLDS, LESSONS } = window.Program;
  const KEY = 'morskie-koty', app = $('#app');
  let S = { cat: 'ginger', wear: [], items: [], done: 0, all: false, resume: null, place: null, gold: false, name: '', songs: [] };
  try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
  // Выученные аккорды. В старых сохранениях их нет: берём из пройденных уроков.
  if (!Array.isArray(S.known)) S.known = window.PROBA ? [] : LESSONS.slice(0, S.done).flatMap(l => l.steps.filter(s => s.t === 'chord').map(s => s.id));
  if (window.PROBA && !S.tour) { S.tour = true; S.all = true; }
  // place: где остановились внутри урока. Если уроки с тех пор поменялись, лучше начать урок заново, чем сломаться.
  const place = n => { const p = S.place, L = p && LESSONS[p.n]; return L && Array.isArray(p.redo) && p.redo.every(i => L.steps[i]) && p.step > 0 && p.step < L.steps.length + p.redo.length && (n === undefined || n === p.n) ? p : null; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  let stop = null;
  const leave = () => { if (stop) stop(); stop = null; hush(); };
  const show = (html, cls) => { app.className = cls; app.innerHTML = html; scrollTo(0, 0); };
  const voice = () => window.VOICE ? Promise.resolve() : new Promise(r => { const t = setInterval(() => { if (window.VOICE) { clearInterval(t); r(); } }, 60); setTimeout(() => { clearInterval(t); r(); }, 8000); });
  const setCat = id => { S.cat = id; A.say.rate = CATS[id].rate; save(); };
  setCat(CATS[S.cat] ? S.cat : 'ginger');

  function start() {
    leave(); const here = place();
    show(`<div class="bg"></div><main class="start"><h1>Морские коты и укулеле</h1><div class="hero">${Art.cat(S.cat, { wear: S.wear, rays: true })}</div>${here ? `<p class="stopped">Урок ${here.n + 1}: ${LESSONS[here.n].name}</p>` : ''}<div class="choice">${here ? '<button class="big quiet" id="tomap">На карту</button>' : ''}<button class="big" id="go">${Art.ui('play')} ${here ? 'Продолжить' : 'Играть'}</button></div><p class="by">Голос: <a href="https://elevenlabs.io" target="_blank" rel="noopener">ElevenLabs</a></p></main>`, 'scr-start');
    stop = playable($('.hero .cat'));
    $('.hero').addEventListener('pointerdown', () => A.init(), { capture: true });
    const go = async on => {
      $$('.start .big').forEach(b => b.disabled = true); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      await Promise.all([A.init(), voice()]);
      const r = S.resume; S.resume = null; save();
      if (!r && !heard) await soundCheck();
      if (r && Date.now() - r.t < 120000) { await A.micStart(); r.n === 'tuner' ? tuner() : r.n === 'book' ? book() : lesson(r.n); }
      else if (on && here) { if (here.mic) await A.micStart(); lesson(here.n); } else map();
    };
    $('#go').onclick = () => go(true); if (here) $('#tomap').onclick = () => go(false);
  }

  // Перед игрой: слышно ли кота. Без звука уроки не имеют смысла.
  let heard = false;
  function soundCheck() {
    leave();
    show(`<div class="bg"></div><main class="start check"><h1>Слышно кота?</h1><div class="hero">${Art.cat(S.cat, { wear: S.wear })}</div><div class="tips" hidden><ol><li>Прибавь громкость кнопкой сбоку, пока кот говорит.</li><li>iPhone: выключи беззвучный режим.</li><li>Выключи Bluetooth: звук мог уйти в наушники или колонку.</li><li>Открой игру в Safari или Chrome, не внутри другого приложения.</li></ol></div><div class="choice"><button class="big quiet" id="mute">${Art.ui('replay')} Не слышно</button><button class="big" id="heard">${Art.ui('check')} Слышно!</button></div></main>`, 'scr-start');
    const talk = () => { A.strum([0, 0, 0, 3], A.now() + .05, { gain: .7 }); joy(900); setTimeout(() => { if ($('.check')) say('cat_' + S.cat); }, 900); };
    talk();
    return new Promise(r => {
      $('#heard').onclick = () => { heard = true; hush(); r(); };
      $('#mute').onclick = async () => { hush(); $('.tips').hidden = false; $('.check').classList.add('help'); $('#mute').innerHTML = `${Art.ui('replay')} Ещё раз`; A.rebuild(); await A.wake(); talk(); };
    });
  }

  const MAX = LESSONS.length, worldOpen = w => S.all || S.done >= w * 6, catOpen = id => S.all || S.done >= CATS[id].world * 6;
  let at = null;
  function map(w) {
    leave();
    const now = place() ? place().n : Math.min(S.done, MAX - 1);
    at = typeof w === 'number' ? w : at ?? LESSONS[now].world;
    const W = WORLDS[at], [mw, mh] = W.size || [1000, 1490], open = worldOpen(at), here = LESSONS[now].world === at ? now % 6 : S.done > at * 6 ? 5 : 0, [cx, cy] = W.nodes[here], left = cx > mw / 2 ? cx - mw * .38 : cx + mw * .34;
    const cur = LESSONS[at * 6 + here], half = place(cur.n), can = open && (S.all || cur.n <= S.done);
    show(`<div class="sea"></div><main class="map ${open ? '' : 'far'}" data-w="${at}"><div class="isles"><i class="seapic" style="--pic:url(img/sea${at + 1}.webp)"></i><img src="img/map${at + 1}.webp" style="aspect-ratio:${mw}/${mh}" alt="" draggable="false">
      ${W.nodes.map(([x, y], i) => { const n = at * 6 + i, st = n < S.done ? 'done' : n === S.done ? 'now' : 'shut'; return `<button class="node ${st}" data-n="${n}" style="left:${x / mw * 100}%;top:${y / mh * 100}%" aria-label="Урок ${n + 1}: ${W.lessons[i].name}${n > S.done ? ', закрыт' : ''}">${st === 'done' ? Art.ui('check') : st === 'shut' && !S.all ? Art.ui('lock') : n + 1}</button>`; }).join('')}
      ${open ? `<div class="walker" style="left:${left / mw * 100}%;top:${(cy + 40) / mh * 100}%">${Art.cat(S.cat, { wear: S.wear })}</div>` : ''}</div></main>
      <aside class="board"><div class="worlds"><button class="round" id="prev" aria-label="Предыдущий остров" ${at ? '' : 'disabled'}>${Art.ui('back')}</button><h1>${W.name}</h1><button class="round" id="next" aria-label="Следующий остров" ${at < WORLDS.length - 1 ? '' : 'disabled'}>${Art.ui('fwd')}</button></div>
      <p>${can ? `Урок ${cur.n + 1}: ${cur.name}` : `Откроется после урока ${at * 6}`}</p><button class="big" id="play" ${can ? '' : 'disabled'}>${Art.ui(can ? 'play' : 'lock')} ${half ? 'Продолжить урок' : cur.n < S.done ? 'Повторить урок' : 'Начать урок'}</button>${half ? '<button class="link" id="anew">Начать урок сначала</button>' : ''}<div class="pair"><button class="big quiet" id="cats">${Art.ui('paw')} Коты</button><button class="big quiet" id="wear">${Art.ui('hat')} Наряды</button><button class="big quiet" id="tuner">${Art.ui('fork')} Тюнер</button><button class="big quiet" id="book">${Art.ui('note')} Песенник</button></div></aside>`, 'scr-map' + (S.gold ? ' gold' : ''));
    $('#play').onclick = () => lesson(cur.n); if (half) $('#anew').onclick = () => { S.place = null; save(); lesson(cur.n); }; $('#cats').onclick = catsDialog; $('#wear').onclick = wearDialog; $('#tuner').onclick = tuner; $('#book').onclick = book;
    $('#prev').onclick = () => map(at - 1); $('#next').onclick = () => map(at + 1);
    $$('.node').forEach(b => b.onclick = () => { const n = +b.dataset.n; if (S.all || n <= S.done) lesson(n); else toast(`Сначала пройди урок ${S.done + 1}`); });
    $$('.node')[here].scrollIntoView({ block: 'center' });
  }

  function toast(t) { $$('.toast').forEach(e => e.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2600); }

  const songs = v => { if (v !== undefined) { S.songs = v; save(); } return S.songs; };
  const known = id => S.known.includes(id), learn = id => { if (!known(id)) { S.known.push(id); save(); } };
  async function lesson(n = Math.min(S.done, MAX - 1)) {
    leave(); await A.init(); app.className = 'scr-lesson' + (S.gold ? ' gold' : ''); app.dataset.w = LESSONS[n].world; at = LESSONS[n].world;
    stop = Lesson.start(app, {
      cat: S.cat, wear: S.wear, steps: LESSONS[n].steps, from: place(n), onExit: () => map(), onDone: r => finish(n, r),
      remember: step => { S.resume = step === null ? null : { n, t: Date.now() }; save(); },
      progress: p => { if (p.step) S.place = { n, ...p, redo: p.redo.slice(), mic: A.mic.state === 'on' }; save(); },
      gold: () => { S.gold = true; save(); app.classList.add('gold'); confetti(); },
      songs, known, learn,
      name: v => { if (v !== undefined) { S.name = v; save(); } return S.name; },
    });
  }

  // Отдельно от уроков: тюнер и песенник.
  async function tool(name, step) {
    leave(); await A.init(); app.className = 'scr-lesson solo-tuner' + (S.gold ? ' gold' : ''); delete app.dataset.w;
    stop = Lesson.start(app, {
      cat: S.cat, wear: S.wear, steps: [{ ...step, solo: true }], songs, known, learn, onExit: () => map(), onDone: () => { stop = null; map(); },
      remember: step => { S.resume = step === null ? null : { n: name, t: Date.now() }; save(); },
    });
  }
  const tuner = () => tool('tuner', { t: 'tuner', why: false }), book = () => tool('book', { t: 'mysong' });

  async function finish(n, r) {
    stop = null; const gift = LESSONS[n].item, fresh = !S.items.includes(gift), first = S.done === n;
    const friend = first && n % 6 === 5 && Object.keys(CATS).find(id => CATS[id].world === LESSONS[n].world + 1);
    if (fresh) S.items.push(gift);
    if (first) S.done = n + 1;
    S.place = null;
    save();
    show(`<div class="bg"></div><main class="win"><div class="hero">${Art.cat(S.cat, { wear: S.wear })}</div><div class="talk"><p role="status"></p></div><button class="gift" aria-label="Открыть ракушку">${Art.shell()}<img src="img/${gift}.webp" alt=""></button><div class="after"></div></main>`, 'scr-win');
    const pause = ms => new Promise(r => setTimeout(r, ms)), gone = () => !$('.win'), box = () => $('.talk p');
    joy(2200); A.fanfare(); await pause(900);
    if ($('.gift')) say('shell', box());
    $('.gift').onclick = async () => {
      const g = $('.gift'); if (g.classList.contains('open')) return;
      g.classList.add('open'); hush(); A.fanfare(); confetti(); wearItem(gift, true);
      await pause(1300); if (gone()) return;
      g.remove(); $('.hero').innerHTML = Art.cat(S.cat, { wear: S.wear }); joy(1800);
      $('.after').innerHTML = `<ul class="sum"><li>${ITEMS[gift].name}</li>${r.tasks ? `<li><b>${r.first}</b> из ${r.tasks} с первого раза</li>` : ''}<li>Урок <b>${n + 1}</b> из ${MAX}</li></ul><div class="choice"></div>`;
      await say(n ? ['gift2', 'gift3'][n % 2] : 'gift', box()); if (gone()) return;
      if (friend) {
        A.fanfare(); confetti(); await say('newcat', box()); if (gone()) return;
        $('.hero').innerHTML = `<div class="duo">${Art.cat(S.cat, { wear: S.wear })}${Art.cat(friend)}</div>`; const was = A.say.rate; A.say.rate = CATS[friend].rate; joy(1500);
        await say('cat_' + friend, box()); A.say.rate = was; if (gone()) return;
      }
      if (n === MAX - 1) { $('.choice').innerHTML = `<button class="big" id="more">На карту ${Art.ui('next')}</button>`; $('#more').onclick = () => map(); return; }
      $('.choice').innerHTML = `<button class="big quiet" id="enough">Всё</button><button class="big" id="more">Дальше ${Art.ui('next')}</button>`;
      $('#more').onclick = () => { hush(); if (friend) map(LESSONS[n + 1].world); else lesson(n + 1); };
      $('#enough').onclick = async () => { $('.choice').remove(); await say('bye', box()); if (!gone()) map(LESSONS[Math.min(S.done, MAX - 1)].world); };
      say('more', box());
    };
  }

  function wearItem(w, on) { S.wear = S.wear.filter(x => ITEMS[x].slot !== ITEMS[w].slot).concat(on ? w : []); save(); }

  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const d = document.createElement('div'); d.className = 'confetti'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = Array.from({ length: 40 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${[...Art.COL, '#fff'][i % 5]};animation-delay:${Math.random() * .8}s;animation-duration:${2 + Math.random() * 1.6}s"></i>`).join('');
    document.body.append(d); setTimeout(() => d.remove(), 4600);
  }

  function dialog(title, html) {
    hush(); const back = document.activeElement, d = document.createElement('div'); d.className = 'veil';
    d.innerHTML = `<div class="dlg" role="dialog" aria-modal="true" aria-label="${title}"><header><h2>${title}</h2><button class="round" aria-label="Закрыть">${Art.ui('close')}</button></header><div class="body">${html}</div></div>`;
    document.body.append(d);
    const esc = e => { if (e.key === 'Escape') close(); };
    const close = () => { hush(); d.remove(); removeEventListener('keydown', esc); map(); back && back.isConnected && back.focus(); };
    addEventListener('keydown', esc); $('.round', d).onclick = close; d.onclick = e => { if (e.target === d) close(); }; $('.round', d).focus();
    return $('.body', d);
  }
  // «Открыть всё» для взрослых. В коде только отпечаток пароля, самого пароля здесь нет.
  const LOCK = '498b199a6c685d93d79d9411009569135a607546961367cbf5553a14ff617ea0';
  async function opens(word) {
    const enc = new TextEncoder(), clean = word.toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9]/g, '');
    const key = await crypto.subtle.importKey('raw', enc.encode(clean), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('morskie-koty'), iterations: 200000 }, key, 256);
    return [...new Uint8Array(bits)].map(x => x.toString(16).padStart(2, '0')).join('') === LOCK;
  }
  function setAll(on) {
    S.all = on;
    if (!on) {
      S.wear = S.wear.filter(w => S.items.includes(w)); if (!catOpen(S.cat)) setCat('ginger');
      if (S.place && S.place.n > S.done) S.place = null; if (at !== null && !worldOpen(at)) at = null;
    }
    save();
  }
  const gate = () => S.all ? '<div class="gate"><span>Открыто всё</span><button class="link" data-g="shut">Снова по порядку</button></div>' : `<div class="gate"><button class="link" data-g="ask">${Art.ui('lock')} Для взрослых: открыть всё</button></div>`;
  function onGate(b, draw) {
    const box = $('.gate', b), shut = $('[data-g=shut]', box); if (shut) { shut.onclick = () => { setAll(false); draw(); }; return; }
    $('[data-g=ask]', box).onclick = () => {
      box.innerHTML = '<form><input aria-label="Пароль" placeholder="Пароль" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button class="big">Открыть</button></form><p role="status"></p>';
      const form = $('form', box), inp = $('input', box), go = $('button', box); inp.focus(); box.scrollIntoView({ block: 'nearest' });
      form.onsubmit = async e => {
        e.preventDefault(); if (go.disabled) return; go.disabled = true; const ok = await opens(inp.value).catch(() => false); go.disabled = false;
        if (ok) { setAll(true); draw(); A.fanfare(); } else { $('p', box).textContent = 'Пароль не подошёл'; inp.select(); }
      };
    };
  }

  function catsDialog() {
    const b = dialog('Кто ведёт урок?', '');
    const draw = () => {
      b.innerHTML = `<div class="cats">${Object.entries(CATS).map(([id, c]) => { const open = catOpen(id); return `<button data-id="${id}" class="${id === S.cat ? 'on' : ''} ${open ? '' : 'shut'}" ${open ? '' : 'disabled'}>${Art.cat(id, { wear: open ? S.wear : [] })}<b>${c.name}</b><small>${open ? c.breed : `Откроется после острова «${WORLDS[c.world - 1].name}»`}</small></button>`; }).join('')}</div>${gate()}`;
      $$('.cats button', b).forEach(x => x.onclick = () => { setCat(x.dataset.id); $$('.cats button', b).forEach(y => y.classList.toggle('on', y === x)); hush(); say('cat_' + S.cat); });
      onGate(b, draw);
    };
    draw();
  }

  function wearDialog() {
    const b = dialog('Наряды', '');
    const draw = () => {
      b.innerHTML = `<div class="wearbox"><div class="mirror">${Art.cat(S.cat, { wear: S.wear })}</div><div class="items">${Object.entries(ITEMS).map(([id, t]) => { const has = S.all || S.items.includes(id); return `<button data-w="${id}" ${has ? '' : 'disabled'} class="${S.wear.includes(id) ? 'on' : ''}" aria-pressed="${S.wear.includes(id)}"><img src="img/${id}.webp" alt=""><small>${has ? t.name : `Урок ${t.lesson}`}</small></button>`; }).join('')}</div></div>${gate()}`;
      $$('.items button', b).forEach(x => x.onclick = () => { const w = x.dataset.w, on = !S.wear.includes(w); wearItem(w, on); A.pluck([60, 64, 67, 69][Math.random() * 4 | 0]); draw(); if (on) joy(700); $(`[data-w="${w}"]`, b).focus(); });
      onGate(b, draw);
    };
    draw();
  }

  document.addEventListener('visibilitychange', () => { if (!document.hidden) return; hush(); if (stop && S.place) { S.place.mic = A.mic.state === 'on'; save(); } });
  // Если звук остановился сам, показываем кнопку: Safari включает его только по касанию.
  setInterval(async () => {
    if (!A.ctx || document.hidden) return;
    const ok = await A.alive(), b = $('#unmute');
    if (ok) { if (b) b.remove(); return; }
    if (b || document.hidden) return;
    const n = document.createElement('button'); n.id = 'unmute'; n.className = 'big'; n.innerHTML = `${Art.ui('play')} Включить звук`; n.onclick = () => { A.wake(); n.remove(); }; document.body.append(n);
  }, 1500);
  start();
  window.__v2 = { get S() { return S; }, soundCheck, save, map, lesson, tuner, book, finish, catsDialog, wearDialog };
})();
