(function () {
  const { $, $$, playable, joy, say, hush } = window.Stage, A = window.Sound, { CATS, ITEMS } = window.Content, Sky = window.Sky, { WORLDS, LESSONS, GENTLE } = window.Program;
  const KEY = 'morskie-koty', app = $('#app');
  let S = { cat: 'ginger', wear: [], items: [], done: 0, all: false, resume: null, place: null, gold: false, name: '', songs: [], days: [], seen: {} };
  try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
  // Выученные аккорды. В старых сохранениях их нет: берём из пройденных уроков.
  if (!Array.isArray(S.known)) S.known = window.PROBA ? [] : LESSONS.filter(l => S.items.includes(l.item)).flatMap(l => l.steps.filter(s => s.t === 'chord').map(s => s.id));
  // Порядок уроков поменялся: пройденное узнаём по подаркам, а открытые острова и коты остаются открытыми.
  const has = n => S.items.includes(LESSONS[n].item), forward = () => { while (S.done < LESSONS.length && has(S.done)) S.done++; };
  if (!Array.isArray(S.days)) S.days = []; if (!S.seen || typeof S.seen !== 'object') S.seen = {};
  const ORDER = 2;
  if (S.order !== ORDER) { S.peak = Math.max(S.peak || 0, S.done); S.done = 0; forward(); S.place = null; S.resume = null; S.order = ORDER; }
  if (window.PROBA && !S.tour) { S.tour = true; S.all = true; }
  // place: где остановились внутри урока. Если уроки с тех пор поменялись, лучше начать урок заново, чем сломаться.
  const place = n => { const p = S.place, L = p && LESSONS[p.n]; return L && Array.isArray(p.redo) && p.redo.every(i => L.steps[i]) && p.step > 0 && p.step < L.steps.length + p.redo.length && (n === undefined || n === p.n) ? p : null; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  let stop = null;
  const leave = () => { if (unmap) unmap(); if (stop) stop(); stop = null; hush(); };
  const show = (html, cls) => { app.className = cls; app.innerHTML = html; scrollTo(0, 0); };
  const voice = () => window.VOICE ? Promise.resolve() : new Promise(r => { const t = setInterval(() => { if (window.VOICE) { clearInterval(t); r(); } }, 60); setTimeout(() => { clearInterval(t); r(); }, 12000); });
  // Весь голос большой: берём его, когда страница с поздравлением уже собрана.
  addEventListener('load', () => { $$('script[type=later]').forEach(x => { const s = document.createElement('script'); s.src = x.src; document.body.append(s); }); });
  const setCat = id => { S.cat = id; A.say.rate = CATS[id].rate; save(); };
  setCat(CATS[S.cat] ? S.cat : 'ginger');

  // Имя для поздравления берём из адреса после решётки: в коде и на сервере его нет.
  const nick = () => { try { return decodeURIComponent(location.hash.slice(1)).replace(/[^\p{L} -]/gu, '').trim().slice(0, 20); } catch (e) { return ''; } };
  // Новогоднее поздравление: подарок открывается, коты выходят по одному под «Дзынь-дзынь».
  const CREW = [['siam', 'snowglasses'], ['brit', 'party'], ['tux', 'santa'], ['calico', 'holly'], ['ginger', 'santa'], ['coon', 'antlers'], ['bengal', 'stars'], ['moon', 'party']];
  const NOTES = ['до', 'ре', 'ми', 'фа', 'соль', 'ля', 'си', 'до'];
  const JINGLE = [[64, 0], [64, 1], [64, 2], [64, 4], [64, 5], [64, 6], [64, 8], [67, 9], [60, 10], [62, 11.5], [64, 12]];
  // Коты стоят по нотам до мажора, поэтому на них можно сыграть «Дзынь-дзынь» целиком.
  const SCALE = [60, 62, 64, 65, 67, 69, 71, 72], SING = [2, 2, 2, 2, 2, 2, 2, 4, 0, 1, 2, 3, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 2, 1, 4];
  function greet(back = false) {
    leave(); const who = nick() || S.name;
    show(`<div class="bg eve"></div><canvas class="sky" aria-hidden="true"></canvas><main class="greet"><h1><span>${who ? 'С Новым годом,' : 'С Новым'}</span> <span class="who1"></span></h1><button class="open" id="open"><b>Тебе подарок!</b>${Art.gift()}<small>Нажми, чтобы открыть</small></button><div class="crew">${CREW.map(([id, w], i) => `<i role="button" tabindex="-1" aria-label="${CATS[id].name}, ${NOTES[i]}">${Art.cat(id, { wear: [w] })}</i>`).join('')}</div><div class="talk"><p role="status"></p></div><div class="choice"></div></main>`, 'scr-greet');
    $('.who1').textContent = who ? `${who}!` : 'годом!';
    const sky = Sky.start($('.sky')); let over = false, off = null, at = -1; stop = () => { over = true; sky.stop(); A.stopMusic(); if (off) { off(); A.micStop(); } };
    const cats = $$('.crew i'), hop = i => { cats[i].classList.remove('hop'); void cats[i].offsetWidth; cats[i].classList.add('hop'); }, lead = () => cats.forEach((x, i) => x.classList.toggle('next', at >= 0 && i === SING[at]));
    const sing = i => { A.pluck(SCALE[i], 0, .8); hop(i); sky.burst(1); if (at < 0 || i !== SING[at]) return; at = (at + 1) % SING.length; if (at === 11) sky.burst(4); if (!at) { sky.burst(10); confetti(); joy(1800); } lead(); };
    cats.forEach((x, i) => { x.addEventListener('pointerdown', () => x.classList.contains('in') && sing(i)); x.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); sing(i); } }; });
    const pause = ms => new Promise(r => setTimeout(r, ms));
    $('#open').onclick = async () => {
      $('#open').disabled = true; if (!window.VOICE) $('#open small').textContent = 'Открываем…'; await Promise.all([A.init(), voice()]); if (over) return;
      $('.greet').classList.add('opened'); A.fanfare(); sky.burst(6); confetti(); await pause(1500); if (over) return;
      $('.greet').classList.add('party');
      const spb = .3, t0 = A.now() + .15, was = A.say.rate;
      JINGLE.forEach(([m, b]) => A.pluck(m + 12, t0 + b * spb, .75)); [0, 4, 8, 12].forEach(b => A.strum([0, 0, 0, 3], t0 + b * spb, { gain: .3 }));
      for (let i = 0, b = 0; i < CREW.length; i++) { await pause(Math.max(0, (t0 + JINGLE[i][1] * spb - A.now()) * 1000)); if (over) return; $$('.crew i')[i].classList.add('in'); }
      await pause(1900); if (over) return; sky.party(true); joy(1800);
      const button = (html, cls, f) => { const x = document.createElement('button'); x.className = 'big ' + cls; x.innerHTML = html; x.onclick = f; $('.choice').append(x); };
      button(`${Art.ui('play')} Играть`, '', async () => { hush(); A.say.rate = was; S.greet = true; if (nick()) S.name = S.hello = nick(); save(); if (back === 'map') return map(); if (back || S.done || S.place) return start(); await soundCheck(); map(); });
      A.say.rate = 1; for (const id of ['ny_a', 'ny_b', 'ny_c']) { await say(id, $('.talk p')); if (over) return; joy(1200); await pause(350); if (over) return; }
      sky.party(false); at = 0; lead(); cats.forEach(x => { x.tabIndex = 0; });
      const tell = t => { const p = $('.talk p'); hush(); p.textContent = t; p.parentElement.classList.add('pop'); };
      button(`${Art.ui('mic')} С укулеле`, 'quiet', async e => {
        const b = e.currentTarget; b.disabled = true;
        if (!await A.micStart()) return tell('Микрофон выключен. Играй на котиках!');
        if (over) return A.micStop();
        b.remove(); let n = 0; off = A.listen(type => { if (type === 'strike') { sky.burst(2); hop(n++ % 8); } });
        tell('Дёргай струны укулеле: будет салют!');
      });
      $('.choice').prepend($('.choice').lastChild); await say('ny_d', $('.talk p')); A.say.rate = was;
    };
  }

  function start() {
    leave(); const here = place();
    show(`<div class="bg"></div><main class="start"><h1>Морские коты и укулеле</h1><div class="hero">${Art.cat(S.cat, { wear: S.wear, rays: true })}</div>${here ? `<p class="stopped">Урок ${here.n + 1}: ${LESSONS[here.n].name}</p>` : ''}<div class="choice">${here ? '<button class="big quiet" id="tomap">На карту</button>' : ''}<button class="big" id="go">${Art.ui('play')} ${here ? 'Продолжить' : 'Играть'}</button></div><p class="by">Голос: <a href="https://elevenlabs.io" target="_blank" rel="noopener">ElevenLabs</a> <button class="link" id="wish">Поздравление</button></p></main>`, 'scr-start');
    stop = playable($('.hero .cat'));
    $('.hero').addEventListener('pointerdown', () => A.init(), { capture: true });
    const go = async on => {
      $$('.start .big').forEach(b => b.disabled = true); if (!window.VOICE) $('#go').textContent = 'Коты плывут…'; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      await Promise.all([A.init(), voice()]);
      const r = S.resume; S.resume = null; save();
      if (!r && !heard) await soundCheck();
      if (r && Date.now() - r.t < 120000) { await A.micStart(); TOOL[r.n] ? TOOL[r.n]() : r.n === 'warm' ? warm() : lesson(r.n); }
      else if (on && here) { if (here.mic) await A.micStart(); lesson(here.n); } else map();
    };
    $('#wish').onclick = () => greet(true);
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

  const MAX = LESSONS.length, top = () => Math.max(S.done, S.peak || 0), worldOpen = w => S.all || top() >= w * 6, catOpen = id => worldOpen(CATS[id].world);
  const free = n => S.all || n <= S.done || has(n);
  // Одна карта: острова стоят столбиком, дорожка идёт снизу вверх. at остров на экране, aim урок, к которому вернуться, spot место прокрутки.
  let at = null, aim = null, spot = null, unmap = null;
  const GAP = 190, SIZE = WORLDS.map(W => W.size || [1000, 1490]), TALL = SIZE.map(([w, h]) => h / w * 1000), LONG = TALL.reduce((a, h) => a + h + GAP, 0), FOOT = WORLDS.map((_, i) => GAP * (i + 1) + TALL.slice(0, i).reduce((a, h) => a + h, 0));
  const SHORE = [['#a9cec8', '#407d81'], ['#6ba3b4', '#3b8396'], ['#8ab1b0', '#19677e'], ['#619cb2', '#3c7b88'], ['#9bbebd', '#468894'], ['#333d7f', '#15618e'], ['#2d96be', '#53a0ac'], ['#0f2d5d', '#113f71'], ['#288bba', '#5c9493'], ['#f89b73', '#236174']];
  const nodeAt = n => { const w = n / 6 | 0, [x, y] = WORLDS[w].nodes[n % 6]; return [x / SIZE[w][0] * 1000, FOOT[w] + TALL[w] - y / SIZE[w][0] * 1000]; };
  // Следы лапок от последнего урока острова к первому уроку следующего.
  function trail(w) {
    const [x0, y0] = nodeAt(w * 6 - 1), [x1, y1] = nodeAt(w * 6), len = Math.hypot(x1 - x0, y1 - y0), n = Math.floor((len - 200) / 95), mid = FOOT[w] - GAP / 2, deg = Math.atan2(x1 - x0, y1 - y0) * 180 / Math.PI;
    return Array.from({ length: n + 1 }, (_, k) => {
      const t = (112 + k * (len - 224) / n) / len, x = x0 + (x1 - x0) * t + (k % 2 ? 16 : -16), y = y0 + (y1 - y0) * t;
      return Math.abs(y - mid) < 78 ? '' : `<i class="step" style="left:${x / 10}%;bottom:${y / LONG * 100}%;transform:translate(-50%,50%) rotate(${deg}deg)">${Art.ui('paw')}</i>`;
    }).join('');
  }
  function isle(W, w, now) {
    const [mw, mh] = SIZE[w], open = worldOpen(w), [up, down] = SHORE[w], [cx, cy] = W.nodes[now % 6];
    const nodes = W.nodes.map(([x, y], i) => { const n = w * 6 + i, st = has(n) || n < S.done ? 'done' : n === S.done ? 'now' : 'shut'; return `<button class="node ${st}" data-n="${n}" style="left:${x / mw * 100}%;top:${y / mh * 100}%" aria-label="Урок ${n + 1}: ${W.lessons[i].name}${free(n) ? '' : ', закрыт'}">${st === 'done' ? Art.ui('check') : st === 'shut' && !S.all ? Art.ui('lock') : n + 1}</button>`; }).join('');
    const walker = LESSONS[now].world === w ? `<div class="walker" style="left:${(cx > mw / 2 ? cx - mw * .38 : cx + mw * .34) / mw * 100}%;top:${(cy + 40) / mh * 100}%">${Art.cat(S.cat, { wear: S.wear })}</div>` : '';
    return `<section class="joint" style="--a:${down};--b:${w ? SHORE[w - 1][0] : down}"><h2 class="sign">${open ? '' : Art.ui('lock')}${w + 1}. ${W.name}</h2></section>
      <section class="isle" data-isle="${w}" style="aspect-ratio:${mw}/${mh};--a:${up};--b:${down}"><i class="seapic"></i><img src="img/map${w + 1}.webp" alt="" draggable="false" loading="lazy" decoding="async">${nodes}${walker}</section>`;
  }
  function map(w) {
    leave();
    const now = place() ? place().n : Math.min(S.done, MAX - 1), cur = LESSONS[now], half = place(now), back = typeof w !== 'number' && spot !== null;
    const to = typeof w !== 'number' ? aim ?? now : cur.world === w ? now : S.done > w * 6 + 5 ? w * 6 + 5 : w * 6;
    show(`<div class="sea"></div><main class="map"><div class="isles">${WORLDS.map((W, i) => isle(W, i, now)).join('')}${WORLDS.map((_, i) => i ? trail(i) : '').join('')}</div></main>
      <aside class="board"><button class="round" id="me" aria-label="К моему уроку" hidden>${Art.ui('paw')}</button><div class="worlds"><button class="round" id="prev" aria-label="Предыдущий остров">${Art.ui('back')}</button><h1 aria-live="polite"></h1><button class="round" id="next" aria-label="Следующий остров">${Art.ui('fwd')}</button></div>
      <p>Урок ${now + 1}: ${cur.name}</p><button class="big" id="play">${Art.ui('play')} ${half ? 'Продолжить урок' : has(now) || now < S.done ? 'Повторить урок' : 'Начать урок'}</button>${half ? '<button class="link" id="anew">Начать урок сначала</button>' : S.done || S.tuned ? '' : '<button class="link" id="first">Сначала настройте укулеле</button>'}${S.done >= WARM || S.all ? `<button class="big quiet" id="warm">${Art.ui(warmed() ? 'check' : 'replay')} Разминка дня</button>` : ''}<div class="pair"><button class="big quiet" id="cats">${Art.ui('paw')} Коты</button><button class="big quiet" id="wear">${Art.ui('hat')} Наряды</button><button class="big quiet" id="tuner">${Art.ui('fork')} Тюнер</button><button class="big quiet" id="book">${Art.ui('note')} Песенник</button></div></aside><button class="round" id="again" aria-label="Новогоднее поздравление ещё раз" title="Новогоднее поздравление">${Art.gift()}</button>`, 'scr-map' + (S.gold ? ' gold' : ''));
    $('#play').onclick = () => lesson(now); if ($('#first')) $('#first').onclick = tuner; if (half) $('#anew').onclick = () => { S.place = null; save(); lesson(now); }; $('#cats').onclick = catsDialog; if ($('#warm')) $('#warm').onclick = warm; $('#wear').onclick = wearDialog; $('#tuner').onclick = tuner; $('#book').onclick = book; $('#again').onclick = () => greet('map');
    const box = $('.map'), strip = $('.isles'), panel = $('.board'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Панель снизу не должна закрывать урок: середина считается по видимой части.
    const low = () => panel.offsetWidth > innerWidth * .9 ? panel.offsetHeight : 0, half2 = () => (innerHeight - low()) / 2, fit = () => { box.style.setProperty('--bh', `${low()}px`); document.documentElement.style.scrollPaddingBottom = `${low()}px`; };
    const slide = (part, smooth) => { const r = strip.getBoundingClientRect(); scrollTo({ top: r.bottom + scrollY - part * r.height - half2(), behavior: smooth && !calm ? 'smooth' : 'instant' }); }, go = (n, smooth) => slide(nodeAt(n)[1] / LONG, smooth);
    const look = () => {
      const r = strip.getBoundingClientRect(); spot = (r.bottom - half2()) / r.height;
      const i = Math.max(0, FOOT.filter(f => f - GAP / 2 <= spot * LONG).length - 1), y = r.bottom - nodeAt(now)[1] / LONG * r.height;
      $('#me').hidden = y > 0 && y < half2() * 2; if (box.dataset.w === String(i)) return;
      at = i; box.dataset.w = i; box.classList.toggle('far', !worldOpen(i)); $('.worlds h1').textContent = WORLDS[i].name; $('#prev').disabled = !i; $('#next').disabled = i === WORLDS.length - 1;
    };
    fit(); if (back) slide(spot); else go(to); look();
    const near = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; $('.seapic', e.target).style.backgroundImage = `url(img/sea${+e.target.dataset.isle + 1}.webp)`; near.unobserve(e.target); }), { rootMargin: '100% 0px' });
    if (innerWidth > 640) $$('.isle').forEach(e => near.observe(e));
    let due = 0, goal = null, rest = 0;
    const roll = () => { if (!due) due = requestAnimationFrame(() => { due = 0; if (box.isConnected) look(); }); }, turn = () => { const keep = spot; fit(); slide(keep); };
    addEventListener('scroll', roll, { passive: true }); addEventListener('resize', turn);
    unmap = () => { unmap = null; removeEventListener('scroll', roll); removeEventListener('resize', turn); near.disconnect(); };
    const hop = d => { goal = Math.max(0, Math.min(WORLDS.length - 1, (goal ?? at) + d)); go(cur.world === goal ? now : goal * 6 + 2, true); clearTimeout(rest); rest = setTimeout(() => { goal = null; }, 900); };
    $('#prev').onclick = () => hop(-1); $('#next').onclick = () => hop(1); $('#me').onclick = () => go(now, true);
    // Мышью карту можно тянуть, как пальцем.
    let grab = null, moved = false;
    box.onpointerdown = e => { moved = false; if (e.pointerType === 'mouse' && !e.button) grab = e.clientY; };
    box.onpointermove = e => { if (grab === null || !(e.buttons & 1)) { grab = null; return; } if (!moved && Math.abs(e.clientY - grab) < 6) return; moved = true; scrollBy({ top: grab - e.clientY, behavior: 'instant' }); grab = e.clientY; };
    $$('.node').forEach(b => b.onclick = () => { if (moved) { moved = false; return; } const n = +b.dataset.n; if (free(n)) lesson(n); else toast(`Сначала пройди урок ${S.done + 1}`); });
  }

  function toast(t) { $$('.toast').forEach(e => e.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2600); }

  // Настройка держится: три часа не просим её заново.
  const tuned = v => { if (v) { S.tunedAt = Date.now(); save(); } return Date.now() - (S.tunedAt || 0) < 108e5; };
  const songs = v => { if (v !== undefined) { S.songs = v; save(); } return S.songs; };
  const known = id => S.known.includes(id), learn = id => { if (!known(id)) { S.known.push(id); save(); } };
  async function lesson(n = Math.min(S.done, MAX - 1)) {
    leave(); await A.init(); app.className = 'scr-lesson' + (S.gold ? ' gold' : ''); app.dataset.w = LESSONS[n].world; aim = n; spot = null;
    stop = Lesson.start(app, {
      cat: S.cat, wear: S.wear, steps: LESSONS[n].steps, gentle: n < GENTLE, from: place(n), onExit: () => map(), onDone: r => finish(n, r),
      remember: step => { S.resume = step === null ? null : { n, t: Date.now() }; save(); },
      progress: p => { if (p.step) S.place = { n, ...p, redo: p.redo.slice(), mic: A.mic.state === 'on' }; save(); },
      gold: () => { S.gold = true; save(); app.classList.add('gold'); confetti(); },
      songs, known, learn, tuned,
      name: v => { if (v !== undefined) { S.name = v; save(); } return S.name; },
    });
  }

  // Отдельно от уроков: тюнер и песенник.
  async function tool(name, step, done = () => map()) {
    leave(); await A.init(); app.className = `scr-lesson ${name === 'warm' ? '' : 'solo-tuner'}` + (S.gold ? ' gold' : ''); delete app.dataset.w;
    stop = Lesson.start(app, {
      cat: S.cat, wear: S.wear, steps: Array.isArray(step) ? step : [{ ...step, solo: true }], gentle: !S.all && S.done < GENTLE, songs, known, learn, tuned, store: (k, v) => { if (v !== undefined) { S[k] = v; save(); } return S[k]; }, onExit: () => map(), onDone: () => { stop = null; done(); },
      remember: step => { S.resume = step === null ? null : { n: name, t: Date.now() }; save(); },
    });
    // Соседние инструменты: вкладки вместо полоски урока.
    const pair = TABS.find(t => t.some(x => x[0] === name)); if (!pair) return;
    $('.lesson .bar').insertAdjacentHTML('afterend', `<nav class="tabs">${pair.map(([k, t]) => `<button data-tab="${k}" ${k === name ? 'class="on" aria-current="true"' : ''}>${t}</button>`).join('')}</nav>`);
    $$('.tabs button').forEach(b => b.onclick = () => { if (b.dataset.tab !== name) TOOL[b.dataset.tab](); });
  }
  const tuner = () => { S.tuned = true; save(); return tool('tuner', { t: 'tuner', why: false }); }, book = () => tool('book', { t: 'mysong' });
  const TABS = [[['tuner', 'Тюнер'], ['metro', 'Метроном']], [['book', 'Песни'], ['lib', 'Аккорды']]], TOOL = { tuner, book, metro: () => tool('metro', { t: 'metro' }), lib: () => tool('lib', { t: 'lib' }) };

  // Разминка дня: пять коротких заданий из пройденного. Аккорд берём тот, который дольше всех не повторяли.
  const today = () => new Date().toLocaleDateString('sv'), WARM = 3, warmed = () => S.days.includes(today());
  function plan() {
    const past = LESSONS.filter(l => has(l.n) || l.n < S.done).flatMap(l => l.steps), any = ts => { const a = past.filter(s => ts.includes(s.t)); return a.length ? { ...a[Math.random() * a.length | 0], ask: undefined, learn: false, intro: undefined, cards: false } : null; };
    const old = S.known.slice().sort((a, b) => (S.seen[a] || '').localeCompare(S.seen[b] || '')), two = old.slice(0, 2);
    const tune = any(['tune']) || { t: 'song' };
    return { two, steps: [{ t: 'tuner', why: false }, any(['mel', 'cell', 'fing']) || any(['names', 'echo']), two[0] && { t: 'place', id: two[0] }, two[1] ? { t: 'jump', pair: two, n: 6 } : any(['bub']), any(old.length > 3 ? ['picks', 'spy', 'call'] : ['picks', 'echo']), tune].filter(Boolean) };
  }
  function warm() {
    const { two, steps } = plan();
    return tool('warm', steps, () => {
      if (!warmed()) S.days = S.days.concat(today()).slice(-400); two.forEach(id => { S.seen[id] = today(); }); save();
      show(`<div class="bg"></div><main class="win"><div class="hero">${Art.cat(S.cat, { wear: S.wear })}</div><div class="talk"><p role="status">Разминка сделана!</p></div><div class="after"><ul class="sum"><li>Дней с укулеле: <b>${S.days.length}</b></li></ul><div class="choice"><button class="big quiet" id="tomap">На карту</button><button class="big" id="go">Урок ${Art.ui('next')}</button></div></div></main>`, 'scr-win');
      joy(2200); A.fanfare(); confetti(); $('#tomap').onclick = () => map(); $('#go').onclick = () => lesson(place() ? place().n : Math.min(S.done, MAX - 1));
    });
  }

  async function finish(n, r) {
    stop = aim = spot = null; const gift = LESSONS[n].item, fresh = !S.items.includes(gift), was = top();
    if (fresh) S.items.push(gift);
    if (S.done === n) { S.done = n + 1; forward(); }
    const friend = Object.keys(CATS).find(id => CATS[id].world * 6 > was && CATS[id].world * 6 <= top()), next = n + 1 < MAX && free(n + 1) && !(has(n + 1) && S.done > n + 1) ? n + 1 : S.done;
    S.place = null;
    save();
    show(`<div class="bg"></div><main class="win"><div class="hero">${Art.cat(S.cat, { wear: S.wear })}</div><div class="talk"><p role="status"></p></div><button class="gift" aria-label="Открыть ракушку">${Art.shell()}<img src="img/${gift}.webp" alt=""></button><div class="after"></div></main>`, 'scr-win');
    const pause = ms => new Promise(r => setTimeout(r, ms)), gone = () => !$('.win'), box = () => $('.talk p');
    joy(2200); A.fanfare(); pause(900).then(() => { if ($('.gift:not(.open)')) say('shell', box()); });
    $('.gift').onclick = async () => {
      const g = $('.gift'); if (g.classList.contains('open')) return;
      g.classList.add('open'); hush(); A.fanfare(); confetti(); wearItem(gift, true);
      await pause(1300); if (gone()) return;
      g.remove(); $('.hero').innerHTML = Art.cat(S.cat, { wear: S.wear }); joy(1800);
      $('.after').innerHTML = `<ul class="sum"><li>${ITEMS[gift].name}</li>${r.tasks ? `<li><b>${r.first}</b> из ${r.tasks} с первого раза</li>` : ''}<li>Урок <b>${n + 1}</b> из ${MAX}</li></ul><div class="choice"></div>`;
      await say(n ? ['gift2', 'gift3'][n % 2] : 'gift', box()); if (gone()) return;
      if (friend) {
        A.fanfare(); confetti(); await say('newcat', box()); if (gone()) return;
        $('.hero').innerHTML = `<div class="duo">${Art.cat(S.cat, { wear: S.wear })}${Art.cat(friend)}</div>`; const rate = A.say.rate; A.say.rate = CATS[friend].rate; joy(1500);
        await say('cat_' + friend, box()); A.say.rate = rate; if (gone()) return;
      }
      if (n === MAX - 1 || next >= MAX) { $('.choice').innerHTML = `<button class="big" id="more">На карту ${Art.ui('next')}</button>`; $('#more').onclick = () => map(); return; }
      $('.choice').innerHTML = `<button class="big quiet" id="enough">Всё</button><button class="big" id="more">Дальше ${Art.ui('next')}</button>`;
      $('#more').onclick = () => { hush(); if (friend) map(LESSONS[next].world); else lesson(next); };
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
      if (S.place && !free(S.place.n)) S.place = null; aim = spot = null;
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
      b.innerHTML = `<div class="wearbox"><div class="mirror">${Art.cat(S.cat, { wear: S.wear })}</div><div class="items">${Object.entries(ITEMS).map(([id, t]) => { const has = S.all || S.items.includes(id); return `<button data-w="${id}" ${has ? '' : 'disabled'} class="${S.wear.includes(id) ? 'on' : ''}" aria-pressed="${S.wear.includes(id)}"><img src="img/${id}.webp" alt=""><small>${has ? t.name : `Урок ${LESSONS.findIndex(l => l.item === id) + 1}`}</small></button>`; }).join('')}</div></div>${gate()}`;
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
  // По ссылке с именем поздравление показываем, даже если в этом браузере уже играли.
  const gift = () => nick() && nick() !== S.hello;
  if (S.resume && Date.now() - S.resume.t < 120000 || S.greet && !gift()) start(); else greet();
  addEventListener('hashchange', () => { if (gift()) greet(); });
  window.__v2 = { greet, get S() { return S; }, soundCheck, save, map, lesson, tuner, book, warm, plan, finish, catsDialog, wearDialog };
})();
