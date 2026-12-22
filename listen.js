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
  };
  // Частые промахи: распознаём их отдельно, чтобы не засчитать за верный аккорд.
  const OTHERS = {
    open: [0, 0, 0, 0], C_2: [0, 0, 0, 2], C_1: [0, 0, 0, 1], C_4: [0, 0, 0, 4], C_s: [0, 0, 3, 0],
    Am_1: [1, 0, 0, 0], Am_3: [3, 0, 0, 0], Am_s: [0, 2, 0, 0], F_i: [0, 0, 1, 0], F_2: [2, 0, 2, 0],
    G_noA: [0, 2, 1, 0], G_noC: [0, 0, 1, 2], G_noE: [0, 2, 0, 2], G: [0, 2, 3, 2],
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

  const LO = 58, HI = 88;
  // Амплитуда по полутонам LO..HI, сжатая корнем.
  function semitones(buf, sr) {
    const N = 16384, re = new Float32Array(N), im = new Float32Array(N);
    const n = Math.min(buf.length, N);
    for (let i = 0; i < n; i++) re[i] = buf[i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n));
    fft(re, im);
    const v = new Float32Array(HI - LO + 1);
    for (let m = LO; m <= HI; m++) {
      const a = Math.ceil(hz(m - 0.38) * N / sr), b = Math.floor(hz(m + 0.38) * N / sr);
      let pk = 0;
      for (let k = a; k <= b; k++) pk = Math.max(pk, Math.hypot(re[k], im[k]));
      v[m - LO] = Math.sqrt(pk);
    }
    return v;
  }
  const HARM = [[0, 1], [12, 0.7], [19, 0.5], [24, 0.35]];
  function template(frets) {
    const p = new Float32Array(HI - LO + 1);
    frets.forEach((f, i) => HARM.forEach(([h, g]) => {
      const k = STRINGS[i].midi + f + h - LO;
      if (k < p.length) p[k] += g * g;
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
  const T = Object.entries({ ...CHORDS, ...OTHERS }).map(([name, fr]) => ({ name, t: unit(template(fr)) }));

  // buf: примерно 0.2–0.35 с звука после удара.
  function chord(buf, sr) {
    const v = unit(semitones(buf, sr));
    const r = T.map(({ name, t }) => ({ name, score: t.reduce((s, x, i) => s + x * v[i], 0) }))
      .sort((a, b) => b.score - a.score);
    return { name: r[0].name, score: r[0].score, margin: r[0].score - r[1].score, all: r };
  }

  // Удар: быстрый рост громкости над недавним фоном. Кормить блоками ~10 мс.
  function onsetDetector({ min = 0.0025, ratio = 1.9, gapMs = 170 } = {}) {
    let slow = 0, prev = 0, last = -1e9, noise = 0.002;
    return function (level, tMs) {
      const floor = Math.max(min, noise * 2.5);
      const hit = level > floor && level > slow * ratio && level > prev * 1.15 && tMs - last > gapMs;
      noise += (level - noise) * (level < noise ? 0.2 : 0.002);
      slow += (level - slow) * (level > slow ? 0.35 : 0.08);
      prev = level;
      if (hit) last = tMs;
      return hit;
    };
  }

  const api = { STRINGS, CHORDS, OTHERS, hz, centsBetween, rms, pitch, foldOctave, nearestString, chord, semitones, onsetDetector };
  if (typeof module !== 'undefined') module.exports = api; else root.Listen = api;
})(this);
