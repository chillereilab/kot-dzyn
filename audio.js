// Звук: голос кота, настоящая укулеле, «мяу»-мелодия, микрофон.
(function (root) {
  const L = root.Listen;
  let ac, master, music, voiceGain, quietAt = 0, voiceNode = null, voiceDone = null, shift = 0, waking = null;
  const smp = {}, voiceCache = {};
  const bytes = b64 => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
  const decode = b64 => new Promise((ok, no) => ac.decodeAudioData(bytes(b64), ok, no));
  const noisy = until => { quietAt = Math.max(quietAt, until); };

  const nap = ms => new Promise(r => setTimeout(r, ms));
  const session = type => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) {} };
  // resume() в Safari может не ответить никогда, поэтому ждём не дольше полусекунды.
  const resume = () => Promise.race([ac.resume().catch(() => {}), nap(500)]);

  // iPhone глушит Web Audio переключателем «без звука», пока на странице не играет обычный плеер.
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  let hum;
  function unmute() {
    if (!IOS) return;
    if (!hum) {
      const n = 44100, v = new DataView(new ArrayBuffer(44 + n * 2)), str = (o, s) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
      str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 44100, true); v.setUint32(28, 88200, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
      hum = document.createElement('audio'); hum.src = URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' })); hum.loop = true; hum.setAttribute('playsinline', ''); hum.disableRemotePlayback = true;
    }
    if (hum.paused) hum.play().catch(() => {});
  }

  function build() {
    ac = new (root.AudioContext || root.webkitAudioContext)();
    master = ac.createGain();
    const lim = ac.createDynamicsCompressor();
    lim.threshold.value = -8; lim.ratio.value = 6;
    master.connect(lim).connect(ac.destination);
    voiceGain = ac.createGain(); voiceGain.connect(master);
    newMusic();
  }
  async function init() {
    if (ac) { const w = wake(); if (ac.state !== 'running') await w; return; }
    session('playback'); unmute(); build();
    ac.resume().catch(() => {});
    await Promise.all(Object.entries(root.SAMPLES).map(async ([k, v]) => { smp[k] = await decode(v); }));
  }
  function newMusic() { if (music) music.disconnect(); music = ac.createGain(); music.connect(master); }
  const now = () => ac ? ac.currentTime + shift : 0;

  const alive = async () => { const t = ac.currentTime; await nap(160); return ac.state === 'running' && ac.currentTime > t; };
  // После звонка или другой вкладки контекст бывает остановлен или заморожен: будим, а если не проснулся, собираем заново.
  function wake() {
    if (!ac || document.hidden) return Promise.resolve();
    unmute();
    if (ac.state !== 'running') ac.resume().catch(() => {});
    return waking = waking || (async () => {
      if (!await alive()) { await resume(); if (!await alive()) { rebuild(); await resume(); } }
      waking = null;
    })();
  }
  function rebuild() {
    const t = now(), old = ac;
    stopSay(); build(); shift = t; old.close().catch(() => {});
    if (mic.state === 'on') hear();
  }
  function sleep() { if (hum) hum.pause(); if (ac) ac.suspend().catch(() => {}); }

  function buffer(name, rate, when, gain, stopAfter) {
    if (!smp[name]) return;
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = smp[name]; s.playbackRate.value = rate; g.gain.value = gain;
    s.connect(g).connect(music);
    const t = Math.max(when - shift, ac.currentTime);
    s.start(t);
    const len = Math.min(smp[name].duration / rate, stopAfter || 9);
    if (stopAfter) { g.gain.setValueAtTime(gain, t + len); g.gain.linearRampToValueAtTime(0, t + len + .08); s.stop(t + len + .1); }
    noisy(t + shift + Math.min(len, 1.3));
  }
  const KEYS = [60, 62, 64, 66, 67, 69, 71, 73, 75];
  function pluck(midi, when = 0, gain = .8, stopAfter) {
    if (!ac) return;
    const k = KEYS.reduce((a, b) => Math.abs(b - midi) < Math.abs(a - midi) ? b : a);
    buffer(k, Math.pow(2, (midi - k) / 12), when || now(), gain, stopAfter);
  }
  function strum(frets, when = 0, { up = false, gain = .5, stopAfter } = {}) {
    if (!ac) return;
    const t = when || now(), order = up ? [3, 2, 1, 0] : [0, 1, 2, 3];
    order.forEach((i, n) => pluck(L.STRINGS[i].midi + frets[i], t + n * .017, gain * (up ? .8 : 1), stopAfter));
  }
  // Песня для прослушивания: отдельные записи на каждую ноту и немного звука комнаты. until: когда струну глушит следующая нота.
  const rich = {}; let room = null, hall = null;
  async function loadRich() {
    for (let i = 0; !root.UKE && i < 50; i++) await nap(100);
    if (root.UKE) await Promise.all(Object.entries(root.UKE).filter(([k]) => !rich[k]).map(async ([k, v]) => { rich[k] = await decode(v); }));
  }
  function echo() {
    if (hall && hall.to === music) return hall;
    if (!room || room.sampleRate !== ac.sampleRate) {
      const n = Math.round(ac.sampleRate * .5); room = ac.createBuffer(1, n, ac.sampleRate); const d = room.getChannelData(0); let v = 0;
      for (let i = Math.round(n * .024); i < n; i++) { v += .45 * (Math.random() * 2 - 1 - v); d[i] = v * Math.exp(-i / (ac.sampleRate * .11)); }
    }
    const send = ac.createGain(), conv = ac.createConvolver(); send.gain.value = .22; conv.buffer = room; send.connect(conv).connect(music); send.to = music; return hall = send;
  }
  function note(midi, when, gain, until) {
    const all = Object.keys(rich); if (!ac || !all.length) return pluck(midi, when, gain);
    const k = all.reduce((a, b) => Math.abs(b - midi) < Math.abs(a - midi) ? b : a), s = ac.createBufferSource(), g = ac.createGain(), t = Math.max(when - shift, ac.currentTime);
    s.buffer = rich[k]; s.playbackRate.value = Math.pow(2, (midi - k) / 12); g.gain.setValueAtTime(gain, t); s.connect(g); g.connect(music); g.connect(echo()); s.start(t);
    if (until) { const e = Math.max(t + .03, until - shift); g.gain.setValueAtTime(gain, e); g.gain.linearRampToValueAtTime(0, e + .05); s.stop(e + .06); }
    noisy(t + shift + 1.3);
  }
  const tap = (when = 0, gain = .5) => ac && buffer('body-tap', 1, when || now(), gain);
  // Щелчок метронома: первая доля выше и громче.
  function tick(when, first) {
    if (!ac) return; const t = Math.max(when - shift, ac.currentTime), o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(first ? 1760 : 1175, t); o.frequency.exponentialRampToValueAtTime(first ? 1320 : 880, t + .04);
    g.gain.setValueAtTime(first ? .9 : .5, t); g.gain.exponentialRampToValueAtTime(.001, t + .07); o.connect(g).connect(music); o.start(t); o.stop(t + .08);
  }
  const chuck = (when = 0, gain = .6) => ac && buffer('chuck', 1, when || now(), gain, .16);

  // Кошачий голос для мелодии: пила через две форманты, «м-и-а-у».
  function meow(midi, when, dur, gain = .22) {
    const t = Math.max(when - shift, ac.currentTime), end = t + dur * .92;
    const o = ac.createOscillator(), vib = ac.createOscillator(), vg = ac.createGain(), out = ac.createGain();
    const f = L.hz(midi);
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .94, t); o.frequency.exponentialRampToValueAtTime(f, t + .06);
    vib.frequency.value = 5.5; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .009, t + Math.min(.35, dur * .6));
    vib.connect(vg).connect(o.frequency);
    [[420, 950, 620, 5, 1], [1900, 1350, 900, 7, .6]].forEach(([a, b, c, q, g]) => {
      const bp = ac.createBiquadFilter(), gg = ac.createGain();
      bp.type = 'bandpass'; bp.Q.value = q; gg.gain.value = g;
      bp.frequency.setValueAtTime(a, t); bp.frequency.linearRampToValueAtTime(b, t + Math.min(.16, dur * .4)); bp.frequency.linearRampToValueAtTime(c, end);
      o.connect(bp).connect(gg).connect(out);
    });
    const lo = ac.createGain(); lo.gain.value = .12; o.connect(lo).connect(out);
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(gain, t + .035);
    out.gain.setValueAtTime(gain, Math.max(t + .04, end - .07)); out.gain.linearRampToValueAtTime(0, end + .03);
    out.connect(music);
    o.start(t); vib.start(t); o.stop(end + .06); vib.stop(end + .06);
    noisy(end + shift);
  }
  const good = () => { [72, 76, 79].forEach((m, i) => pluck(m, now() + i * .07, .4)); };
  const oops = () => { pluck(64, 0, .3, .15); pluck(61, now() + .14, .3, .3); };
  const fanfare = () => { [[60, 0], [64, .14], [67, .28], [72, .42]].forEach(([m, d]) => pluck(m, now() + d, .6)); strum([0, 0, 0, 3], now() + .75, { gain: .6 }); };

  function stopSay() {
    if (voiceNode) { try { voiceNode.stop(); } catch (e) {} voiceNode = null; }
    quietAt = Math.min(quietAt, now() + .15);
    if (voiceDone) { const d = voiceDone; voiceDone = null; d(); }
  }
  async function say(id) {
    if (!ac) return;
    stopSay();
    const mine = {}; say.cur = mine;
    id = root.VOICE && !root.VOICE[id] && root.Content.VOICE_AS[id] || id;
    if (!root.VOICE || !root.VOICE[id]) { await new Promise(r => { const t = setTimeout(r, Math.min(4200, 900 + 48 * (root.Content.SAY[id] || '').length)); voiceDone = () => { clearTimeout(t); r(); }; }); return; }
    const buf = voiceCache[id] || (voiceCache[id] = await decode(root.VOICE[id]));
    if (say.cur !== mine) return;
    const s = ac.createBufferSource();
    s.buffer = buf; s.playbackRate.value = say.rate || 1; s.connect(voiceGain); s.start(); voiceNode = s;
    const dur = buf.duration / s.playbackRate.value;
    noisy(now() + dur);
    return new Promise(r => {
      const end = () => { if (voiceNode === s) voiceNode = null; if (voiceDone === end) voiceDone = null; clearTimeout(tm); r(); };
      const tm = setTimeout(end, dur * 1000 + 400);
      voiceDone = end; s.onended = end;
    });
  }

  // ——— Микрофон ———
  const mic = { state: 'off', subs: new Set() };
  let stream, fast, long, raf, strikeAt = 0, picked = null, noteDue = 0, chordDue = 0, struck = null, det, heardAt = 0, lastPitch = 0;
  async function micStart() {
    if (mic.state === 'on') return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { mic.state = 'no'; return false; }
    try {
      session('play-and-record');
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) { mic.state = 'no'; mic.error = e.name; session('playback'); return false; }
    await resume();
    hear();
    stream.getAudioTracks()[0].onended = () => micStop();
    mic.state = 'on';
    loop();
    return true;
  }
  function hear() {
    const src = ac.createMediaStreamSource(stream);
    fast = ac.createAnalyser(); fast.fftSize = 4096;
    long = ac.createAnalyser(); long.fftSize = 16384;
    src.connect(fast); src.connect(long);
    mic.src = src; det = L.strikeDetector(ac.sampleRate); heardAt = ac.currentTime;
  }
  function micStop() {
    if (stream) stream.getTracks().forEach(t => t.stop());
    cancelAnimationFrame(raf); stream = null;
    if (mic.state === 'on') mic.state = 'off';
    session('playback');
  }
  const emit = (type, data) => mic.subs.forEach(f => f(type, data));
  const fb = new Float32Array(4096), lb = new Float32Array(16384);
  // Какой аккорд звучал после удара. from, to: секунды назад от текущего кадра.
  const chordOf = (from, to = 0) => { long.getFloatTimeDomainData(lb); const sr = ac.sampleRate; return L.chord(lb.slice(Math.max(0, 16384 - Math.round(sr * from)), 16384 - Math.round(sr * to)), sr); };
  // Каждый удар получает ответ «verdict»: аккорд или null, если расслышать не вышло.
  const verdict = r => { if (struck === null) return; const at = struck; struck = null; emit('verdict', { at, chord: r }); };
  // Перебор: спустя 130 мс после щипка можно спросить, какие из четырёх высот прибавились.
  const plucks = () => {
    if (picked === null) return; const at = picked, back = Math.round((now() - at) * ac.sampleRate), sr = ac.sampleRate; picked = null;
    long.getFloatTimeDomainData(lb); const o = 16384 - back, w = Math.round(sr * .1), g = Math.round(sr * .008), pre = lb.slice(Math.max(0, o - g - w), Math.max(0, o - g)), post = lb.slice(o + 2 * g, Math.min(16384, o + 2 * g + w));
    if (pre.length > w / 2 && post.length > w / 2) emit('plucks', { at, levels: midis => L.plucked(pre, post, sr, midis) });
  };
  function loop() {
    raf = requestAnimationFrame(loop);
    const t = performance.now();
    fast.getFloatTimeDomainData(fb);
    const level = L.rms(fb, 4096 - 900);
    long.getFloatTimeDomainData(lb); // длинный кадр: на слабом телефоне кадры редкие, удар между ними не теряется
    const age = det(lb, Math.round((ac.currentTime - heardAt) * ac.sampleRate)); heardAt = ac.currentTime;
    mic.level = level;
    // Пока звучит сама игра, не слушаем: иначе кот услышит себя.
    if (now() < quietAt + .2) { noteDue = chordDue = 0; picked = null; verdict(null); return; }
    if (age !== null && now() - age > quietAt + .1) {
      if (struck !== null) { const from = now() - struck - .05, to = age + .015; verdict(from - to > .15 ? chordOf(from, to) : null); }
      plucks(); struck = picked = now() - age; strikeAt = t; noteDue = t + 130; chordDue = t + 350; emit('strike', struck);
    }
    if (picked !== null && now() - picked > .13) plucks();
    if (noteDue && t >= noteDue) {
      noteDue = 0;
      const p = L.pitch(fb, ac.sampleRate);
      if (p && p.clarity > .85) emit('note', p.f);
    }
    if (chordDue && t >= chordDue) {
      chordDue = 0;
      const r = chordOf(.29); verdict(r); emit('chord', r);
    }
    if (t - lastPitch > 55) {
      lastPitch = t;
      const p = level > .002 ? L.pitch(fb, ac.sampleRate) : null;
      emit('pitch', p && p.clarity > .85 && t - strikeAt > 90 ? p.f : null);
    }
  }
  const listen = fn => { mic.subs.add(fn); return () => mic.subs.delete(fn); };

  ['click', 'touchend', 'keydown'].forEach(e => addEventListener(e, () => { if (ac) wake(); }, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => document.hidden ? sleep() : wake());

  root.Sound = { init, wake, alive, rebuild, now, pluck, strum, note, loadRich, tap, tick, chuck, meow, good, oops, fanfare, say, stopSay, stopMusic: () => { if (ac) { newMusic(); quietAt = Math.min(quietAt, now() + .15); } }, mic, micStart, micStop, listen, get ctx() { return ac; } };
})(window);
