// Праздничное небо: снег и салют на холсте.
(function (root) {
  const COLORS = ['#ffd95e', '#ff8fa3', '#8fe3ff', '#b6f28f', '#d9a8ff', '#ffffff'];
  function start(cv) {
    const g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, raf = 0, last = 0, on = false, due = 0, sparks = [], flakes = [];
    const size = () => { const k = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * k; cv.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); flakes = Array.from({ length: Math.min(90, W * H / 9000 | 0) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1.2 + Math.random() * 3, v: 16 + Math.random() * 30, p: Math.random() * 7 })); };
    const boom = (x = W * (.08 + Math.random() * .84), y = H * (.06 + Math.random() * .26)) => {
      const col = COLORS[Math.random() * COLORS.length | 0], n = 46, v = 70 + Math.min(W, H) * .16;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, s = v * (i % 2 ? 1 : .6) * (.9 + Math.random() * .2); sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: 1.1 + Math.random() * .6, col }); }
    };
    const draw = t => {
      raf = requestAnimationFrame(draw); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; g.clearRect(0, 0, W, H);
      g.fillStyle = '#ffffffd9'; for (const f of flakes) { f.y += f.v * dt; f.p += dt; if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; } g.beginPath(); g.arc(f.x + Math.sin(f.p) * 12, f.y, f.r, 0, 7); g.fill(); }
      if (on && t > due) { boom(); due = t + 700 + Math.random() * 900; }
      g.lineCap = 'round'; sparks = sparks.filter(s => (s.t += dt) < s.life);
      for (const s of sparks) { s.vx *= 1 - 1.6 * dt; s.vy = s.vy * (1 - 1.6 * dt) + 46 * dt; const x = s.x, y = s.y; s.x += s.vx * dt; s.y += s.vy * dt; g.globalAlpha = Math.max(0, 1 - s.t / s.life); g.strokeStyle = s.col; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x - s.vx * .05, y - s.vy * .05); g.lineTo(s.x, s.y); g.stroke(); }
      g.globalAlpha = 1;
    };
    size(); addEventListener('resize', size);
    if (calm) { g.fillStyle = '#ffffffd9'; flakes.forEach(f => { g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); }); } else raf = requestAnimationFrame(draw);
    return { burst(n) { if (!calm) for (let i = 0; i < n; i++) setTimeout(boom, i * 170); }, party(v) { on = v && !calm; }, stop() { cancelAnimationFrame(raf); removeEventListener('resize', size); } };
  }
  root.Sky = { start };
})(window);
