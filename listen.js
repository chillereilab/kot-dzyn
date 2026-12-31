// Распознавание укулеле: высота одной струны, момент удара, аккорд.
// Чистые функции без DOM, их же гоняют тесты в test/.
(function (root) {
  const STRINGS = [
    { id: 'g', name: 'Соль', midi: 67 },
    { id: 'c', name: 'До', midi: 60 },
    { id: 'e', name: 'Ми', midi: 64 },
    { id: 'a', name: 'Ля', midi: 69 },
  ];
  const CHORDS = {
    C: [0, 0, 0, 3], Am: [2, 0, 0, 0], F: [2, 0, 1, 0], G7: [0, 2, 1, 2],
    G: [0, 2, 3, 2], Em: [0, 4, 3, 2], Dm: [2, 2, 1, 0], D: [2, 2, 2, 0], A: [2, 1, 0, 0], A7: [0, 1, 0, 0], C7: [0, 0, 0, 1], E7: [1, 2, 0, 2],
  };
  // Частые промахи: распознаём их отдельно, чтобы не засчитать за верный аккорд.
  const OTHERS = {
    open: [0, 0, 0, 0], C_2: [0, 0, 0, 2], C_4: [0, 0, 0, 4], C_s: [0, 0, 3, 0],
    Am_1: [1, 0, 0, 0], Am_3: [3, 0, 0, 0], Am_s: [0, 2, 0, 0], F_i: [0, 0, 1, 0], F_2: [2, 0, 2, 0],
    G_noA: [0, 2, 1, 0], G_noC: [0, 0, 1, 2], G_noE: [0, 2, 0, 2], Em_noC: [0, 0, 3, 2], D_noE: [2, 2, 0, 0],
  };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const centsBetween = (f, ref) => 1200 * Math.log2(f / ref);

  function rms(b, from = 0, to = b.length) {
    let s = 0;
    for (let i = from; i < to; i++) s += b[i] * b[i];
    return Math.sqrt(s / (to - from));
  }

  // McLeod Pitch Method. Возвращает {f, clarity} или null.
  function pitch(buf, sr, fmin = 160, fmax = 600) { // выше 600 Гц открытые струны не звучат: так затухающая ля не превращается в октаву
    const n = buf.length, maxT = Math.min(Math.ceil(sr / fmin) + 2, n >> 1), W = n - maxT;
    let mean = 0;
    for (let i = 0; i < n; i++) mean += buf[i];
    mean /= n;
    const x = new Float32Array(n);
    for (let i = 0; i < n; i++) x[i] = buf[i] - mean;
    const d = new Float32Array(maxT);
    let e0 = 0, eT = 0;
    for (let i = 0; i < W; i++) e0 += x[i] * x[i];
    if (e0 < 1e-9) return null;
    eT = e0;
    for (let t = 0; t < maxT; t++) {
      let ac = 0;
      for (let i = 0; i < W; i++) ac += x[i] * x[i + t];
      d[t] = 2 * ac / (e0 + eT);
      eT += x[W + t] * x[W + t] - x[t] * x[t];
    }
    const peaks = [], minT = Math.floor(sr / fmax);
    let t = 1;
    while (t < maxT - 1 && d[t] > 0) t++;
    while (t < maxT - 1) {
      while (t < maxT - 1 && d[t] <= 0) t++;
      let best = -1;
      while (t < maxT - 1 && d[t] > 0) {
        if (d[t] > d[t - 1] && d[t] >= d[t + 1] && (best < 0 || d[t] > d[best])) best = t;
        t++;
      }
      if (best >= minT) peaks.push(best);
    }
    if (!peaks.length) return null;
    const top = Math.max(...peaks.map(p => d[p]));
    const p = peaks.find(q => d[q] >= 0.9 * top);
    const a = d[p - 1], b = d[p], c = d[p + 1], den = a - 2 * b + c;
    const shift = den ? 0.5 * (a - c) / den : 0;
    return { f: sr / (p + shift), clarity: b - 0.25 * (a - c) * shift };
  }

  // Открытая струна не может звучать почти на октаву выше нужного: значит, мы услышали вторую гармонику.
  const foldOctave = (f, target) => f > target * 1.6 ? f / 2 : f;

  function nearestString(f) {
    if (f > 495) f /= 2;
    let best = null;
    STRINGS.forEach((s, i) => {
      const c = centsBetween(f, hz(s.midi));
      if (!best || Math.abs(c) < Math.abs(best.cents)) best = { index: i, cents: c };
    });
    return best;
  }

  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a), h = len >> 1;
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = i; k < i + h; k++) {
          const xr = re[k + h] * cr - im[k + h] * ci, xi = re[k + h] * ci + im[k + h] * cr;
          re[k + h] = re[k] - xr; im[k + h] = im[k] - xi; re[k] += xr; im[k] += xi;
          const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  }

  const LO = 53, HI = 88, SHIFTS = [0, -0.12, 0.12, -0.24, 0.24, -0.36, 0.36];
  function spectrum(buf, sr) {
    const N = 16384, re = new Float32Array(N), im = new Float32Array(N), n = Math.min(buf.length, N), mag = new Float32Array(Math.ceil(hz(HI + 1) * N / sr) + 2);
    for (let i = 0; i < n; i++) re[i] = buf[i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n));
    fft(re, im);
    for (let k = 0; k < mag.length; k++) mag[k] = Math.hypot(re[k], im[k]);
    return { mag, N, sr };
  }
  // Амплитуда по полутонам LO..HI, сжатая корнем. shift: на сколько полутона весь инструмент выше нормы.
  function semitones({ mag, N, sr }, shift = 0) {
    const v = new Float32Array(HI - LO + 1);
    for (let m = LO; m <= HI; m++) {
      const a = Math.ceil(hz(m + shift - 0.38) * N / sr), b = Math.floor(hz(m + shift + 0.38) * N / sr);
      let pk = 0;
      for (let k = a; k <= b; k++) pk = Math.max(pk, mag[k]);
      v[m - LO] = Math.sqrt(pk);
    }
    return v;
  }
  const HARM = [[0, 1], [12, 0.7], [19, 0.5], [24, 0.35]];
  // weak: глухая струна. low: четвёртая струна соль на октаву ниже, так тоже бывает.
  function template(frets, weak = -1, low = false) {
    const p = new Float32Array(HI - LO + 1);
    frets.forEach((f, i) => HARM.forEach(([h, g]) => {
      const k = STRINGS[i].midi - (low && !i ? 12 : 0) + f + h - LO;
      if (k < p.length) p[k] += (i === weak ? 0.02 : 1) * g * g;
    }));
    return p.map(Math.sqrt);
  }
  const unit = v => {
    let m = 0, s = 0;
    for (const x of v) m += x;
    m /= v.length;
    const o = Array.from(v, x => x - m);
    for (const x of o) s += x * x;
    s = Math.sqrt(s) || 1;
    return o.map(x => x / s);
  };
  // Глухая струна у детей обычное дело, поэтому у каждого аккорда есть и такие образцы, чуть дешевле полного.
  const T = Object.entries({ ...CHORDS, ...OTHERS }).map(([name, fr]) => ({ name, t: [-1, ...(CHORDS[name] || name === 'open' ? [0, 1, 2, 3] : [])].flatMap(w => [false, true].map(low => ({ v: unit(template(fr, w, low)), cost: w < 0 ? 0 : 0.03 }))) }));

  // buf: примерно 0.2–0.35 с звука после удара.
  function chord(buf, sr) {
    const sp = spectrum(buf, sr), vs = SHIFTS.map(d => ({ v: unit(semitones(sp, d)), cost: Math.abs(d) * 0.1 }));
    const r = T.map(({ name, t }) => {
      let score = -1;
      for (const a of vs) for (const b of t) { let s = -a.cost - b.cost; for (let i = 0; i < b.v.length; i++) s += a.v[i] * b.v[i]; if (s > score) score = s; }
      return { name, score };
    }).sort((a, b) => b.score - a.score);
    // Сила отдельных нот при лучшей настройке: по ней разводим аккорды, которые отличаются одной струной.
    let top = -1, best = vs[0];
    const own = T.find(x => x.name === r[0].name);
    for (const a of vs) for (const b of own.t) { let s = -a.cost - b.cost; for (let i = 0; i < b.v.length; i++) s += a.v[i] * b.v[i]; if (s > top) { top = s; best = a; } }
    const raw = semitones(sp, SHIFTS[vs.indexOf(best)]);
    return { name: r[0].name, score: r[0].score, margin: r[0].score - r[1].score, all: r, amp: m => raw[m - LO] || 0, of: fr => { let top = -1; for (const w of [-1, 0, 1, 2, 3]) for (const low of [false, true]) { const v = unit(template(fr, w, low)), cost = w < 0 ? 0 : 0.03; for (const a of vs) { let s = -a.cost - cost; for (let i = 0; i < v.length; i++) s += a.v[i] * v[i]; if (s > top) top = s; } } return top; } };
  }

  // Аккорды, которые отличаются одной струной и легко сходят друг за друга.
  const TWINS = { G: ['Em', 'G7'], A: ['A7'] };
  // Тот ли это аккорд: нужный должен быть первым или почти вровень с первым. Удар вверх задевает не все струны, ему запас больше.
  // Аккорды-близнецы отличаются одной струной. Если слышна нота соседа, которой в нужном аккорде нет, или нет своей, это не он.
  const notesOf = id => CHORDS[id].map((f, i) => STRINGS[i].midi + f), sings = id => new Set(notesOf(id).flatMap(m => HARM.map(([h]) => m + h)));
  function twin(r, id) {
    if (!r.amp || !CHORDS[r.name] || r.name === id) return false;
    const mine = notesOf(id), other = notesOf(r.name), d = [0, 1, 2, 3].filter(i => mine[i] !== other[i]); if (d.length !== 1) return false;
    const x = mine[d[0]], y = other[d[0]], ref = mine.filter((m, i) => i !== d[0]).reduce((a, m) => a + r.amp(m), 0) / 3;
    return (!sings(id).has(y) && r.amp(y) > ref * NEAR) || (!sings(r.name).has(x) && r.amp(x) < ref * FAR);
  }
  let NEAR = .45, FAR = .45;
  function fits(r, id, up) {
    if (twin(r, id)) return false;
    const own = r.all.find(x => x.name === id).score;
    return own >= 0.5 && own >= r.score - (up ? 0.1 : (TWINS[r.name] || []).includes(id) ? 0.01 : 0.03);
  }

  // Проверка любого аккорда из справочника: нужный должен звучать не хуже всех соседей по списку и промахов на одну струну.
  function matches(r, fr, list) {
    const near = fr.flatMap((f, i) => [0, f - 1, f + 1].filter(x => x >= 0 && x !== f).map(x => fr.map((v, j) => j === i ? x : v))), same = x => x.every((v, i) => v === fr[i]);
    const own = r.of(fr); if (own < .5) return false;
    if ([...list, [0, 0, 0, 0]].some(x => !same(x) && r.of(x) >= own)) return false;
    return !near.some(x => r.of(x) > own + 0.02);
  }

  // Перебор: какие из струн щипнули. Сравниваем спектр до и после щипка на высотах четырёх струн.
  // Струна ниже на октаву сама даёт обертон на высоте верхней, поэтому её долю вычитаем.
  function plucked(pre, post, sr, midis) {
    const amp = (buf, m) => {
      let best = 0;
      for (const d of [-0.3, 0, 0.3]) {
        const w = 2 * Math.PI * hz(m + d) / sr, n = buf.length; let a = 0, b = 0;
        for (let i = 0; i < n; i++) { const h = buf[i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n)); a += h * Math.cos(w * i); b += h * Math.sin(w * i); }
        best = Math.max(best, Math.hypot(a, b) / n);
      }
      return best;
    };
    const up = midis.map(m => Math.max(0, amp(post, m) - amp(pre, m)));
    const own = up.map((v, i) => midis.reduce((x, m, j) => m === midis[i] - 12 ? Math.max(0, x - 0.8 * up[j]) : x, v)), top = Math.max(...own, 1e-9);
    return own.map(v => v / top);
  }

  // Щипок возбуждает обертоны заново, поэтому виден в спектре, даже когда струны ещё звенят и общая громкость не растёт.
  // Кадр: последние отсчёты и сколько из них новых. Ответ: давность удара в секундах или null.
  function strikeDetector(sr, { delta = 0.14, min = 0.0025, gap = 0.2 } = {}) {
    const N = 1024, HOP = 512, LO = 6, HI = 128, BACK = 10, win = new Float32Array(N), rev = new Uint16Array(N), cs = new Float32Array(N / 2), sn = new Float32Array(N / 2), re = new Float32Array(N), im = new Float32Array(N);
    for (let i = 0; i < N; i++) { win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N); for (let b = 0; b < 10; b++) if (i >> b & 1) rev[i] |= 1 << (9 - b); }
    for (let i = 0; i < N / 2; i++) { cs[i] = Math.cos(2 * Math.PI * i / N); sn[i] = Math.sin(2 * Math.PI * i / N); }
    const noise = new Float32Array(HI + 1).fill(-1), mags = [], flux = [];
    let due = 0, hops = 0, last = -1e9, quiet = 0.002;
    function hop(x, o) {
      let e = 0;
      for (let i = 0; i < N; i++) { const v = x[o + i]; e += v * v; re[rev[i]] = v * win[i]; im[i] = 0; }
      for (let s = 2; s <= N; s <<= 1) for (let h = s >> 1, st = N / s, i = 0; i < N; i += s) for (let j = 0; j < h; j++) {
        const a = i + j, b = a + h, c = cs[j * st], d = sn[j * st], tr = re[b] * c + im[b] * d, ti = im[b] * c - re[b] * d;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
      const m = mags.length > 3 ? mags.shift() : new Float32Array(HI + 1), p = mags[mags.length - 3];
      let f = 0;
      for (let k = 0; k <= HI; k++) {
        m[k] = Math.hypot(re[k], im[k]);
        noise[k] = noise[k] < 0 ? m[k] + 1e-6 : noise[k] + (m[k] - noise[k]) * (m[k] < noise[k] ? 0.15 : 0.004);
        if (p && k >= LO && k < HI) { const n = noise[k] + 1e-6, was = Math.max(p[k - 1], p[k], p[k + 1]); if (m[k] > was) f += Math.log2((n + 0.5 * m[k]) / (n + 0.5 * was)); }
      }
      f /= HI - LO; mags.push(m); hops++;
      const level = Math.sqrt(e / N), base = flux.slice().sort((a, b) => a - b)[flux.length >> 1], t = hops * HOP / sr;
      quiet += (level - quiet) * (level < quiet ? 0.2 : 0.002);
      const hit = flux.length === BACK && f > base + delta && level > Math.max(min, quiet * 1.6) && t - last > gap;
      flux.push(f); if (flux.length > BACK) flux.shift();
      if (hit) last = t;
      return hit;
    }
    return function (x, fresh) {
      let age = null;
      due = Math.min(due + fresh, x.length - N);
      for (; due >= HOP; due -= HOP) if (hop(x, x.length - N - due + HOP)) age = (due - HOP + N / 2) / sr;
      return age;
    };
  }
  const api = { STRINGS, CHORDS, OTHERS, hz, centsBetween, rms, pitch, foldOctave, nearestString, chord, fits, matches, plucked, strikeDetector };
  if (typeof module !== 'undefined') module.exports = api; else root.Listen = api;
})(this);
