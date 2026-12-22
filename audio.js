// Звук: голос кота, настоящая укулеле, «мяу»-мелодия, микрофон.
(function (root) {
  const L = root.Listen;
  let ac, master, music, voiceGain, quietAt = 0, voiceNode = null, voiceDone = null;
  const smp = {}, voiceCache = {};
  const bytes = b64 => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
  const decode = b64 => new Promise((ok, no) => ac.decodeAudioData(bytes(b64), ok, no));
  const noisy = until => { quietAt = Math.max(quietAt, until); };

  async function init() {
    if (ac) { if (ac.state !== 'running') await ac.resume().catch(() => {}); return; }
    ac = new (root.AudioContext || root.webkitAudioContext)();
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    master = ac.createGain();
    const lim = ac.createDynamicsCompressor();
    lim.threshold.value = -8; lim.ratio.value = 6;
    master.connect(lim).connect(ac.destination);
    voiceGain = ac.createGain(); voiceGain.connect(master);
    newMusic();
    ac.resume().catch(() => {});
    await Promise.all(Object.entries(root.SAMPLES).map(async ([k, v]) => { smp[k] = await decode(v); }));
  }
  function newMusic() { if (music) music.disconnect(); music = ac.createGain(); music.connect(master); }
  const now = () => ac ? ac.currentTime : 0;

  function buffer(name, rate, when, gain, stopAfter) {
    if (!smp[name]) return;
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = smp[name]; s.playbackRate.value = rate; g.gain.value = gain;
    s.connect(g).connect(music);
    const t = Math.max(when, ac.currentTime);
    s.start(t);
    const len = Math.min(smp[name].duration / rate, stopAfter || 9);
    if (stopAfter) { g.gain.setValueAtTime(gain, t + len); g.gain.linearRampToValueAtTime(0, t + len + .08); s.stop(t + len + .1); }
    noisy(t + Math.min(len, 1.3));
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
  const tap = (when = 0, gain = .5) => ac && buffer('body-tap', 1, when || now(), gain);
  const chuck = (when = 0, gain = .6) => ac && buffer('chuck', 1, when || now(), gain);

  // Кошачий голос для мелодии: пила через две форманты, «м-и-а-у».
  function meow(midi, when, dur, gain = .22) {
    const t = Math.max(when, now()), end = t + dur * .92;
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
    noisy(end);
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
    if (!root.VOICE || !root.VOICE[id]) { await new Promise(r => setTimeout(r, 1500)); return; }
    const buf = voiceCache[id] || (voiceCache[id] = await decode(root.VOICE[id]));
    if (say.cur !== mine) return;
    const s = ac.createBufferSource();
    s.buffer = buf; s.connect(voiceGain); s.start(); voiceNode = s;
    noisy(now() + buf.duration);
    return new Promise(r => {
      const end = () => { if (voiceNode === s) voiceNode = null; if (voiceDone === end) voiceDone = null; clearTimeout(tm); r(); };
      const tm = setTimeout(end, buf.duration * 1000 + 400);
      voiceDone = end; s.onended = end;
    });
  }

  // ——— Микрофон ———
  const mic = { state: 'off', subs: new Set() };
  let stream, fast, long, raf, strikeAt = 0, noteDue = 0, chordDue = 0, det, lastPitch = 0;
  async function micStart() {
    if (mic.state === 'on') return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { mic.state = 'no'; return false; }
    try {
      try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) {}
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) { mic.state = 'no'; mic.error = e.name; return false; }
    await ac.resume().catch(() => {});
    const src = ac.createMediaStreamSource(stream);
    fast = ac.createAnalyser(); fast.fftSize = 4096;
    long = ac.createAnalyser(); long.fftSize = 16384;
    src.connect(fast); src.connect(long);
    mic.src = src;
    stream.getAudioTracks()[0].onended = () => micStop();
    det = L.onsetDetector();
    mic.state = 'on';
    loop();
    return true;
  }
  function micStop() {
    if (stream) stream.getTracks().forEach(t => t.stop());
    cancelAnimationFrame(raf); stream = null;
    if (mic.state === 'on') mic.state = 'off';
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  }
  const emit = (type, data) => mic.subs.forEach(f => f(type, data));
  const fb = new Float32Array(4096), lb = new Float32Array(16384);
  function loop() {
    raf = requestAnimationFrame(loop);
    const t = performance.now();
    fast.getFloatTimeDomainData(fb);
    const level = L.rms(fb, 4096 - 900);
    const hit = det(level, t);
    mic.level = level;
    // Пока звучит сама игра, не слушаем: иначе кот услышит себя.
    if (now() < quietAt + .2) { noteDue = chordDue = 0; return; }
    if (hit) { strikeAt = t; noteDue = t + 130; chordDue = t + 350; emit('strike', t); }
    if (noteDue && t >= noteDue) {
      noteDue = 0;
      const p = L.pitch(fb, ac.sampleRate);
      if (p && p.clarity > .85) emit('note', p.f);
    }
    if (chordDue && t >= chordDue) {
      chordDue = 0;
      long.getFloatTimeDomainData(lb);
      emit('chord', L.chord(lb.slice(16384 - Math.round(ac.sampleRate * .29)), ac.sampleRate));
    }
    if (t - lastPitch > 55) {
      lastPitch = t;
      const p = level > .002 ? L.pitch(fb, ac.sampleRate) : null;
      emit('pitch', p && p.clarity > .85 && t - strikeAt > 90 ? p.f : null);
    }
  }
  const listen = fn => { mic.subs.add(fn); return () => mic.subs.delete(fn); };

  root.Sound = { init, now, pluck, strum, tap, chuck, meow, good, oops, fanfare, say, stopSay, stopMusic: () => { if (ac) { newMusic(); quietAt = Math.min(quietAt, now() + .15); } }, mic, micStart, micStop, listen, get ctx() { return ac; } };
})(window);
