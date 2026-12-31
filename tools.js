// Справочник аккордов и карточка песни в песеннике, метроном рядом с тюнером.
(function (root) {
  const { $, $$, playable, joy, hush, wobble } = root.Stage, A = root.Sound, L = root.Listen, { ALL, SHAPES, frets } = root.Songs, { STEPS } = root.Lesson, { show, alone, advice, ringing, FINGER, STRING, micOn, lane, songSpec, arrange, hitSound, midi, neckOf, verses } = root.Kit, { SONGS, PICKS } = root.Songs;
  const MAJ = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], MIN = ['Cm', 'C#m', 'Dm', 'Ebm', 'Em', 'Fm', 'F#m', 'Gm', 'G#m', 'Am', 'Bbm', 'Bm'], SEV = MAJ.map(x => x + '7'), KIND = [MAJ, MIN, SEV];
  const HEAD = [['Светлые', 'мажор'], ['Грустные', 'минор'], ['Вопросы', 'септ']], FEEL = ['Звучит светло и уверенно.', 'Звучит мягко и немножко грустно.', 'Звучит как вопрос: после него хочется сыграть ответ.'];
  const LEVEL = ['Все', 'Лёгкие', 'Средние', 'Сложные'], LIST = Object.keys(ALL).map(frets);
  const kindOf = id => KIND.findIndex(k => k.includes(id));
  const barre = id => [1, 2, 3, 4].map(n => ALL[id].dots.filter(d => d[2] === n)).find(g => g.length > 1);
  const level = id => { const f = new Set(ALL[id].dots.map(d => d[2])); return barre(id) || f.has(4) ? 3 : f.size < 3 ? 1 : 2; };
  const TIP = {
    C: 'Работает один безымянный палец, остальные отдыхают в воздухе.', 'C#': 'Указательный лежит на трёх струнах, мизинец тянется на четвёртый лад. Аккорд редкий, не спеши.', D: 'Три пальца в ряд на одном ладу. Если тесно, поставь их чуть наискосок.',
    Eb: 'Указательный держит струну ля, два других стоят рядышком на третьем ладу.', E: 'Самый упрямый из частых аккордов. Пока трудно, играй вместо него E7.', F: 'Поставь Am и добавь указательный на струну ми. Средний остаётся на месте.',
    'F#': 'Указательный лежит поперёк первого лада, а средний прижимает струну ми на втором.', G: 'Треугольник: два пальца на втором ладу, безымянный между ними на третьем.', Ab: 'Заняты все четыре пальца. Сначала поставь указательный, потом остальные по одному.',
    A: 'Средний стоит как в Am, указательный добавляется на струну до.', Bb: 'Указательный прижимает сразу ми и ля. Часто встречается в песнях, выучи его первым из сложных.', B: 'Та же форма, что у Bb, только на лад дальше.',
    Cm: 'Три пальца на третьем ладу. Можно прижать все три струны одним указательным.', 'C#m': 'Струна ми звенит сама, а мизинец тянется на четвёртый лад.', Dm: 'Поставь F и добавь безымянный на струну до.',
    Ebm: 'Ставь пальцы по порядку: первый, второй, третий, четвёртый.', Em: 'Лесенка: каждый следующий палец на соседней струне и на лад дальше.', Fm: 'Два пальца на первом ладу, мизинец на третьем.',
    'F#m': 'Указательный на струне до, а средний и безымянный по бокам от него.', Gm: 'Струна соль звенит сама, она и даёт аккорду имя.', 'G#m': 'Все четыре пальца стоят близко друг к другу. Встречается редко, можно оставить на потом.',
    Am: 'Один средний палец, остальные струны поют сами.', Bbm: 'Указательный держит три струны, безымянный помогает на струне соль.', Bm: 'Та же форма, что у Bbm, только на лад дальше.',
    C7: 'Один указательный на струне ля. Самый лёгкий способ сказать «а что дальше?».', 'C#7': 'Указательный лежит на первом ладу, средний добавляет струну ля на втором.', D7: 'Та же форма, что у C#7, только на лад дальше.',
    Eb7: 'Та же форма, что у D7, только на лад дальше.', E7: 'Похож на G7: указательный переходит со струны ми на струну соль.', F7: 'Поставь F и добавь безымянный на струну до, третий лад.',
    'F#7': 'Все четыре пальца рядом. Ставь их по одному и не торопись.', G7: 'Указательный на струне ми, а средний и безымянный по бокам от него.', Ab7: 'Это G7, который сдвинули на лад: указательный встал на струну соль, остальные на лад дальше.',
    A7: 'Один указательный на струне до, и аккорд готов.', Bb7: 'Это A7, который сдвинули на лад, а указательный лёг поперёк грифа.', B7: 'Та же форма, что у Bb7, только на лад дальше.',
  };
  const TWIN = { 'C#': 'Db', Eb: 'D#', 'F#': 'Gb', Ab: 'G#', 'G#': 'Ab', Bb: 'A#' };
  const alias = id => { const [, n, q] = /^([A-G][#b]?)(.*)$/.exec(id); return n === 'B' ? `На русских сайтах его пишут H${q}.` : TWIN[n] ? `Его пишут и так: ${TWIN[n]}${q}.` : ''; };
  const friends = id => { const k = kindOf(id), r = KIND[k].indexOf(id), at = (set, d) => set[(r + d) % 12]; return k === 0 ? [at(MAJ, 5), at(MAJ, 7), at(MIN, 9)] : k === 1 ? [at(MAJ, 3), at(MAJ, 8), at(MIN, 5)] : [at(MAJ, 5), at(MIN, 5)]; };
  const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' и ' + a[a.length - 1];
  const paws = n => `<i class="lv" role="img" aria-label="Сложность ${n} из 3">${Art.ui('paw').repeat(n)}</i>`;
  const steps = id => {
    const d = ALL[id].dots, by = [1, 2, 3, 4].map(n => [n, d.filter(x => x[2] === n)]).filter(x => x[1].length), free = [0, 1, 2, 3].filter(s => !d.some(x => x[0] === s));
    return by.map(([n, g]) => `<li><b>${n}</b><span>${FINGER[n]}: ${g.length > 1 ? `лежит сразу на струнах ${and(g.map(x => STRING[x[0]]))}` : `струна ${STRING[g[0][0]]}`}, ${g[0][1]} лад</span></li>`).join('') + (free.length ? `<li class="free"><b>0</b><span>${free.length > 1 ? 'струны' : 'струна'} ${and(free.map(s => STRING[s]))} ${free.length > 1 ? 'звенят сами' : 'звенит сама'}</span></li>` : '');
  };
  const hears = (r, id) => SHAPES[id] ? L.fits(r, id) : L.matches(r, frets(id), LIST);
  // Чего не хватает: если с пустой струной похоже больше, значит палец её не прижал.
  const advise = (r, id) => {
    if (SHAPES[id]) return advice(r, id);
    if (r.score < .5) return 'Слышу тебя, но аккорд не разобрать. Проведи по всем струнам';
    const fr = frets(id), own = r.of(fr), loose = ALL[id].dots.find(([s]) => r.of(fr.map((f, i) => i === s ? 0 : f)) > own);
    return loose ? `Почти ${id}! Прижми крепче струну ${STRING[loose[0]]}, палец ${loose[2]}` : `Почти ${id}! Сверь пальцы с картинкой`;
  };

  function list(c, view) {
    const done = c.store('lib') || [], cell = id => `<button data-a="${id}" class="k${kindOf(id)} ${done.includes(id) ? 'got' : ''}" aria-label="${id}, ${ALL[id].ru}"><b>${id}${paws(level(id))}</b>${Art.neck({ dots: ALL[id].dots, cls: 'mini' })}</button>`;
    show(c, `<div class="book lib"><div class="lvl" role="group" aria-label="Сложность">${LEVEL.map((t, i) => `<button data-l="${i}">${t}</button>`).join('')}</div><div class="chgrid"></div></div>`, { cls: 'booked' }); alone(c); c.text('Выбери аккорд, и я покажу, как его ставить');
    const box = $('.book', c.el), grid = $('.chgrid', c.el);
    return new Promise(pick => {
      const paint = () => {
        $$('[data-l]', c.el).forEach(b => b.classList.toggle('on', +b.dataset.l === view.level)); const ids = MAJ.flatMap((_, i) => KIND.map(k => k[i]));
        grid.innerHTML = view.level ? ids.filter(id => level(id) === view.level).map(cell).join('') : HEAD.map(([a, b]) => `<h3>${a}<small>${b}</small></h3>`).join('') + ids.map(cell).join('');
        $$('[data-a]', grid).forEach(b => b.onclick = () => { view.top = box.scrollTop; hush(); pick(b.dataset.a); });
      };
      $$('[data-l]', c.el).forEach(b => b.onclick = () => { view.level = +b.dataset.l; box.scrollTop = 0; paint(); }); paint(); box.scrollTop = view.top || 0;
      c.button(`${Art.ui('back')} На карту`, () => pick('out'), 'quiet');
    });
  }

  function card(c, id, view) {
    const all = MAJ.flatMap((_, i) => KIND.map(k => k[i])).filter(x => !view.level || level(x) === view.level || x === id), at = all.indexOf(id), near = d => all[(at + d + all.length) % all.length], N = 4;
    show(c, `<div class="book lib one"><div class="chead"><button class="round" data-go="${near(-1)}" aria-label="Предыдущий аккорд">${Art.ui('back')}</button><h2>${id} <small>${ALL[id].ru}</small></h2><button class="round" data-go="${near(1)}" aria-label="Следующий аккорд">${Art.ui('fwd')}</button></div>
      <div class="look"><div class="frame flat press">${Art.pressed(ALL[id].dots)}</div><div class="try" hidden><div class="paws">${`<i>${Art.ui('paw')}</i>`.repeat(N)}</div><p class="heard" role="status"></p></div><div class="hearit"><button data-p="strum">${Art.ui('play')} Послушать</button><button data-p="slow">${Art.ui('note')} По струнам</button></div></div>
      <div class="how"><div class="fingers"><ul>${steps(id)}</ul></div><p>${paws(level(id))} ${FEEL[kindOf(id)]} ${TIP[id]}</p>${alias(id) ? `<p class="aka">${alias(id)}</p>` : ''}<h3>${kindOf(id) === 2 ? 'Ведёт к аккордам' : 'Дружит с аккордами'}</h3><div class="pals">${friends(id).map(x => `<button data-go="${x}">${x}</button>`).join('')}</div>
      <h3>Если дребезжит</h3><ul class="fix"><li>Прижимай кончиком пальца, ноготки должны быть короткими.</li><li>Ставь палец у самой металлической полоски лада.</li><li>Большой палец держи сзади грифа.</li></ul></div></div>`, { cls: 'booked' }); alone(c);
    const svg = $('.neck.press', c.el), fr = frets(id), box = $('.try', c.el), heard = $('.heard', c.el); let k = -1, last = 0, slow = [];
    const still = () => { slow.forEach(clearTimeout); slow = []; }; c.local(still);
    const ring = () => { still(); hush(); A.stopMusic(); A.strum(fr); [0, 1, 2, 3].forEach(i => wobble(i)); };
    if (SHAPES[id]) c.say('c_' + id.toLowerCase()); else { c.text(`${ALL[id].ru}. ${FEEL[kindOf(id)]}`); ring(); }
    return new Promise(leave => {
      $$('[data-go]', c.el).forEach(b => b.onclick = () => { hush(); leave(b.dataset.go); });
      $('[data-p=strum]', c.el).onclick = ring;
      $('[data-p=slow]', c.el).onclick = () => { still(); hush(); A.stopMusic(); slow = [0, 1, 2, 3].map(i => setTimeout(() => { A.pluck(L.STRINGS[i].midi + fr[i], 0, .8); wobble(i); }, i * 480)); };
      const idle = () => {
        k = -1; box.hidden = true; $('.hearit', c.el).hidden = false; c.foot.innerHTML = ''; c.button(`${Art.ui('back')} Все аккорды`, () => { hush(); leave(null); }, 'quiet'); c.button(`Пробую ${Art.ui('next')}`, go);
      };
      const hit = () => {
        if (k < 0 || k >= N || performance.now() - last < 330) return; last = performance.now(); $$('.paws i', box)[k++].classList.add('on'); joy(500); if (k < N) return;
        const got = c.store('lib') || []; if (!got.includes(id)) c.store('lib', got.concat(id)); c.foot.innerHTML = ''; A.good(); joy(1500); heard.textContent = 'Получилось!'; heard.classList.add('ok'); setTimeout(() => { if (!c.dead && box.isConnected) { idle(); c.text(`${id} получился! Попробуй следующий или повтори`); } }, 1500);
      };
      const go = () => {
        still(); hush(); A.stopMusic(); k = 0; box.hidden = false; $('.hearit', c.el).hidden = true; $$('.paws i', box).forEach(x => x.classList.remove('on')); heard.classList.remove('ok'); $('.book', c.el).scrollTop = 0;
        heard.textContent = micOn() ? 'Слушаю' : 'Проведи по струнам своей укулеле'; c.text(micOn() ? `Поставь пальцы и сыграй ${id} четыре раза` : A.mic.state === 'no' ? `Поставь пальцы и сыграй ${id} четыре раза` : 'Сыграй четыре раза. Нажми микрофон наверху, и я послушаю');
        c.foot.innerHTML = ''; c.button('Стоп', () => { idle(); }, 'quiet'); c.button(`${Art.ui('check')} Сыграла!`, hit, micOn() ? 'quiet' : '');
      };
      c.local(playable(svg, null, { frets: () => fr, onStrum: hit }));
      c.local(A.listen((t, r) => { if (t !== 'chord' || k < 0 || k >= N) return; const ok = hears(r, id); heard.textContent = ok ? `Слышу ${id}!` : advise(r, id); heard.classList.toggle('ok', ok); if (ok) hit(); }));
      idle();
    });
  }

  STEPS.lib = async c => {
    const view = { level: 0, top: 0 };
    for (let id = null; ;) { if (!id) { id = await list(c, view); if (id === 'out') return true; } id = await card(c, id, view); }
  };

  // Песня целиком: ноты уходят в звук понемногу, чтобы «Стоп» и смена экрана срабатывали сразу. how: бой или перебор, как в игре.
  const LOOSE = x => x * (1 + (Math.random() - .5) * .14);
  root.Kit.player = done => {
    let run = null;
    const stop = () => { if (run) clearInterval(run.id); run = null; };
    const play = async ({ bars, bpm, how }) => {
      stop(); const me = run = { beat: () => -1 }; await A.loadRich(); if (run !== me) return;
      const meter = how.meter || 4, spb = 60 / bpm, q = [], t0 = A.now() + .25, end = bars.length * meter, put = (b, late, n, g, v) => q.push({ t: t0 + b * spb + late, n, g, v });
      arrange(bars, how).events.forEach(e => {
        if (e.type === 'P') e.s.forEach(s => put(e.b, 0, midi(e.chord, s), LOOSE(e.first ? .4 : .27), s));
        else if (e.type === 'X') q.push({ t: t0 + e.b * spb, chuck: true });
        else if (e.type !== 'rest') (e.type === 'U' ? [3, 2, 1] : [0, 1, 2, 3]).forEach((s, i) => put(e.b, i * (e.type === 'U' ? .011 : .017), midi(e.chord, s), LOOSE(e.type === 'U' ? .15 : e.first ? .3 : .22), s));
      });
      let p = 0; bars.forEach(b => b.mel.forEach(([n, d]) => { if (n) put(p, 0, n + 12, LOOSE(.95), 'm'); p += d; }));
      const last = bars[bars.length - 1].ch.slice(-1)[0]; [0, 1, 2, 3].forEach(s => put(end, s * .045, midi(last, s), .45, s));
      q.sort((a, b) => a.t - b.t); const next = {}; for (let i = q.length - 1; i >= 0; i--) if (q[i].v !== undefined) { q[i].until = next[q[i].v]; next[q[i].v] = q[i].t; }
      let k = 0; me.beat = () => (A.now() - t0) / spb;
      const feed = () => { if (run !== me) return; for (; k < q.length && q[k].t < A.now() + .5; k++) q[k].chuck ? A.chuck(q[k].t, .5) : A.note(q[k].n, q[k].t, q[k].g, q[k].until); if (A.now() > t0 + end * spb + 1.6) { stop(); done(); } };
      feed(); me.id = setInterval(feed, 60);
    };
    return { play, stop, on: () => !!run, beat: () => run ? run.beat() : -1 };
  };

  // Карточка песни: слова с аккордами, «Послушать», потом «Играть».
  root.Kit.song = async (c, id) => {
    const sg = SONGS[id], M = sg.meter || 4; let how = 'pick';
    // Быстрому вальсу хватает трёх щипков в такте.
    const PK = M === 4 ? PICKS.ladder : sg.bpm < 125 ? PICKS.waves : { ...PICKS.waves, seq: [[0], [2], [3]], per: 1 };
    // Короткую песню слушаем дважды.
    const twice = sg.bars.length < 10, WAY = { pick: 'Перебор', strum: 'Простой бой' };
    const card = () => {
      let prev, slot = -1; const lines = [];
      verses(sg, M === 3 ? 4 : 2).forEach(({ b, s, bar, line, midi: n }) => {
        const ch = sg.bars[bar].ch, k = Math.min(ch.length - 1, Math.floor((b - bar * M) * ch.length / M)), mark = bar * 2 + k !== slot && ch[k] !== prev; if (!s && !mark) return;
        slot = bar * 2 + k; prev = ch[k]; const row = lines[line] = lines[line] || ['']; row[row.length - 1] += `<span data-b="${b}">${mark ? `<b>${ch[k]}</b>` : ''}${s.replace(/-$/, '') || '<u></u>'}</span>`; if (s ? !/-$/.test(s) : !n) row.push('');
      });
      show(c, `<div class="book one songcard"><div class="chead"><h2>${sg.title}<small>${sg.note}</small></h2></div><div class="words">${lines.map(r => `<p>${r.filter(Boolean).map(w => `<i>${w}</i>`).join(' ')}</p>`).join('')}</div>
        <div class="how"><div class="need n${sg.chords.length}">${sg.chords.map(x => `<figure>${neckOf(x, 'mini')}<figcaption>${x}</figcaption></figure>`).join('')}</div><div class="ways" role="group" aria-label="Как играть">${Object.entries(WAY).map(([k, w]) => `<button data-w="${k}">${w}</button>`).join('')}</div></div></div>`, { cls: 'booked' }); alone(c); c.text('Сначала послушай, потом играй');
      const box = $('.book', c.el), spans = $$('.words span', c.el); let ear, raf;
      const quiet = () => { cancelAnimationFrame(raf); spans.forEach(s => s.classList.remove('sung')); ear.innerHTML = `${Art.ui('play')} Послушать`; }, player = root.Kit.player(quiet); c.local(() => { player.stop(); cancelAnimationFrame(raf); });
      const halt = () => { if (player.on()) { player.stop(); A.stopMusic(); quiet(); } };
      const follow = () => {
        if (!player.on()) return; raf = requestAnimationFrame(follow); const b = Math.min(player.beat(), (twice ? 2 : 1) * sg.bars.length * M - .01) % (sg.bars.length * M); let cur;
        spans.forEach(s => { const on = b >= +s.dataset.b; s.classList.toggle('sung', on); if (on) cur = s; });
        const line = cur && cur.closest('p'); if (line && line !== follow.line) { follow.line = line; const r = line.getBoundingClientRect(), v = box.getBoundingClientRect(); if (r.bottom > v.bottom - 40 || r.top < v.top) box.scrollBy({ top: r.top - v.top - 20, behavior: 'smooth' }); }
      };
      return new Promise(leave => {
        $$('[data-w]', c.el).forEach(b => { b.classList.toggle('on', b.dataset.w === how); b.onclick = () => { halt(); how = b.dataset.w; $$('[data-w]', c.el).forEach(x => x.classList.toggle('on', x === b)); }; });
        c.button(`${Art.ui('back')} К песням`, () => { halt(); leave(false); }, 'quiet');
        ear = c.button(`${Art.ui('play')} Послушать`, () => {
          if (player.on()) return halt(); hush(); A.stopMusic(); ear.innerHTML = 'Стоп'; box.scrollTop = 0; follow.line = null;
          const bars = twice ? sg.bars.concat(sg.bars) : sg.bars; player.play({ bars, bpm: sg.bpm, how: how === 'pick' ? PK : { pat: M === 3 ? 'D - DU' : 'D - D DU', meter: M } }); follow();
        });
        c.button(`${Art.ui('paw')} Играть`, () => { halt(); leave(true); });
      });
    };
    while (await card()) {
      await c.meet(sg.chords); let k = .75;
      for (let again = true; again;) {
        c.text(''); const r = await lane(c, songSpec(id, how === 'pick' ? PK : undefined, k), micOn() ? 'mic' : 'tap'), slow = r < .35 && k > .55;
        joy(2000); A.fanfare(); c.say(slow ? 'slow' : 'sg_done'); k = slow ? k - .12 : Math.max(k, 1);
        show(c, `<div class="card"><h2>${sg.title}</h2><p>${sg.note}</p><p class="big2">${r >= .75 ? 'Почти каждая лапка в круге!' : r > .35 ? 'Песня получается!' : 'Попробуй ещё, я сыграю медленнее'}</p></div>`);
        again = await Promise.race([c.next(`${Art.ui('replay')} Ещё раз`, 'quiet', true).then(() => true), c.next(`Дальше ${Art.ui('next')}`, '', true).then(() => false)]); c.foot.innerHTML = ''; hush();
      }
    }
  };

  const WORD = [[60, 'Очень медленно: для новых аккордов'], [80, 'Медленно: для разучивания'], [104, 'Спокойно: как шаг'], [132, 'Бодро: как танец'], [168, 'Быстро'], [999, 'Очень быстро: только для смелых']], LOW = 40, TOP = 208;
  STEPS.metro = async c => {
    const s = { bpm: 72, meter: 4, ...c.store('metro') }; let run = null, taps = [];
    show(c, `<div class="metro"><svg class="mtr" viewBox="0 0 300 250" aria-hidden="true"><path d="M112 14H188L236 232Q150 246 64 232Z" fill="#c8702f" stroke="#6b3512" stroke-width="6" stroke-linejoin="round"/><path d="M122 34H178L208 180H92Z" fill="#fff3d6"/><g stroke="#c9a877" stroke-width="4">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${140 - i * 2} ${56 + i * 20}H${160 + i * 2}"/>`).join('')}</g>
      <g class="arm"><path d="M150 206V30" stroke="#0b3a44" stroke-width="7" stroke-linecap="round"/><g class="fish"><path d="M128 0Q150-26 176 0Q150 26 128 0ZM132 0L112-15V15Z" fill="#ff5a5f" stroke="#8f2b30" stroke-width="4" stroke-linejoin="round"/><circle cx="162" cy="-5" r="3.5" fill="#fff"/></g></g><path d="M78 182H222L236 232Q150 246 64 232Z" fill="#a8562a" stroke="#6b3512" stroke-width="6" stroke-linejoin="round"/></svg>
      <div class="mside"><div class="beats" role="img"></div><div class="mnum"><button class="round" data-d="-1" aria-label="Медленнее">−</button><p><b></b><small>ударов в минуту</small></p><button class="round" data-d="1" aria-label="Быстрее">+</button></div><input type="range" min="${LOW}" max="${TOP}" aria-label="Скорость"><p class="mword"></p>
      <div class="meters" role="group" aria-label="Сколько ударов в такте">${[[2, 'На 2'], [3, 'На 3, вальс'], [4, 'На 4'], [6, 'На 6']].map(([m, t]) => `<button data-m="${m}">${t}</button>`).join('')}</div></div></div>`, { cls: 'metroed' }); alone(c); c.text('Играй ровно вместе со щелчками. Громкий щелчок: начало такта');
    const box = $('.metro', c.el), arm = $('.arm', box), fish = $('.fish', box), num = $('.mnum b', box), bar = $('input', box);
    const paint = () => {
      num.textContent = s.bpm; bar.value = s.bpm; $('.mword', box).textContent = WORD.find(w => s.bpm < w[0])[1]; fish.setAttribute('transform', `translate(0 ${56 + (s.bpm - LOW) / (TOP - LOW) * 100})`);
      const b = $('.beats', box); if (b.children.length !== s.meter) b.innerHTML = Array.from({ length: s.meter }, (_, i) => `<i>${i + 1}</i>`).join(''); b.setAttribute('aria-label', `Ударов в такте: ${s.meter}`); $$('[data-m]', box).forEach(x => x.classList.toggle('on', +x.dataset.m === s.meter)); c.store('metro', s);
    };
    const set = v => { s.bpm = Math.max(LOW, Math.min(TOP, Math.round(v))); paint(); };
    const stop = () => { if (!run) return; clearInterval(run.id); cancelAnimationFrame(run.raf); run = null; A.stopMusic(); arm.removeAttribute('transform'); $$('.beats i', box).forEach(x => x.classList.remove('on')); };
    const start = () => {
      const r = run = { next: A.now() + .1, n: 0, q: [] };
      const feed = () => { if (r.next < A.now() - .2) r.next = A.now() + .05; while (r.next < A.now() + .15) { const first = r.n % s.meter === 0; A.tick(r.next, first); r.q.push({ t: r.next, i: r.n % s.meter, n: r.n, d: 60 / s.bpm }); r.next += 60 / s.bpm; r.n++; } };
      feed(); r.id = setInterval(feed, 30);
      const draw = () => {
        if (run !== r) return; r.raf = requestAnimationFrame(draw); const t = A.now(); while (r.q.length > 1 && r.q[1].t <= t) r.q.shift();
        const e = r.q[0]; if (!e || e.t > t) return; if (r.shown !== e.n) { r.shown = e.n; $$('.beats i', box).forEach((x, i) => x.classList.toggle('on', i === e.i)); }
        arm.setAttribute('transform', `rotate(${(e.n % 2 ? -1 : 1) * 22 * Math.cos(Math.PI * Math.min(1, (t - e.t) / e.d))} 150 206)`);
      }; draw();
    };
    c.local(stop); paint();
    $$('[data-d]', box).forEach(b => { let id; const off = () => clearInterval(id); b.onclick = e => { if (!e.detail) set(s.bpm + +b.dataset.d); }; b.onpointerdown = () => { off(); set(s.bpm + +b.dataset.d); const t0 = performance.now(); id = setInterval(() => { if (performance.now() - t0 > 450) set(s.bpm + +b.dataset.d); }, 70); }; b.onpointerup = b.onpointerleave = b.onpointercancel = off; c.local(off); });
    bar.oninput = () => set(+bar.value); $$('[data-m]', box).forEach(b => b.onclick = () => { s.meter = +b.dataset.m; if (run) run.n = 0; paint(); });
    c.button(`${Art.ui('paw')} Настучать`, () => {}, 'quiet').onpointerdown = () => { const t = performance.now(); if (t - taps[taps.length - 1] > 1800) taps = []; taps.push(t); if (taps.length > 5) taps.shift(); if (taps.length > 1) set(60000 * (taps.length - 1) / (t - taps[0])); else c.text('Стучи ровно, я поймаю скорость'); };
    const main = c.button('', () => { run ? stop() : start(); label(); }), label = () => { main.innerHTML = run ? 'Стоп' : `${Art.ui('play')} Старт`; }; label();
    await new Promise(() => {});
  };
})(window);
