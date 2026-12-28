// ===== Winter: soft snow + ready-made snowmen =====
(function () {
  const c = document.createElement('canvas'); c.id = 'snow';
  const bar = document.createElement('div'); bar.id = 'snow-bar';
  bar.innerHTML = '<button type="button" title="Snow">❄</button>';
  document.body.append(c, bar);
  const x = c.getContext('2d'), btn = bar.firstChild;
  const SEL = '.panel:not(.module-card),.timetable-wrap,.announcement-card,.semester-panel';
  const STEP = 6, heaps = new Map(), crews = new Map();
  const mouse = { x: -999, y: -999 };
  let W, H, flakes = [], surf = [], on = true, pressed = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const flake = y => ({ x: rnd(0, W), y: y ?? rnd(0, H), r: rnd(.6, 1.9), s: rnd(.25, .7), p: rnd(0, 6) });
  function resize() {
    W = c.width = innerWidth; H = c.height = innerHeight;
    flakes = Array.from({ length: Math.min(80, W / 22 | 0) }, () => flake());
  }

  // who lives where: intro card 3, semester titles 2 or 1, some module cards 1 or 2
  function crew(el, i) {
    let spots = [];
    if (el.matches('section.panel[lang=fr]')) spots = [[.55, 1], [.63, .7], [.82, .8]];
    else if (el.matches('.semester-panel')) spots = i % 2 ? [[.12, .75], [.19, .55], [.8, .65]] : [[.18, .7], [.78, .75]];
    else if (el.matches('.deck-card,.log-panel,.timetable-wrap,.announcement-card')) spots = i % 2 ? [[.8, .6]] : [[.25, .55], [.75, .65]];
    return spots.map(([q, k], n) => ({ q, k, scarf: n % 2 === 0, z: 0, v: 0, lx: 0, ly: 0 }));
  }
  function scan() {
    surf = [];
    document.querySelectorAll(SEL).forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      if (!crews.has(el)) crews.set(el, crew(el, i));
      if (r.bottom < -100 || r.top > H + 100) return;
      const n = Math.ceil(el.offsetWidth / STEP), intro = el.matches('section.panel[lang=fr]');
      let h = heaps.get(el);
      if (!h || h.length !== n) heaps.set(el, h = Float32Array.from({ length: n }, (_, j) =>
        9 + Math.sin(j * .21) * 2 + Math.random() + (intro && j > n * .85 ? 26 * Math.sin((j / n - .85) / .15 * 3) : 0)));
      surf.push({ el, l: r.left, t: r.top, w: r.width, h, max: intro ? 40 : 16, pals: crews.get(el) });
    });
  }
  function circle(px, py, r, color) { x.fillStyle = color; x.beginPath(); x.arc(px, py, r, 0, 6.3); x.fill(); }
  function line(a, b, d, e, color, w) { x.strokeStyle = color; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); }
  function soft(px, py, r) {
    const g = x.createRadialGradient(px - r * .35, py - r * .4, r * .2, px, py, r);
    g.addColorStop(0, '#fdfdfb'); g.addColorStop(.7, '#ebebe9'); g.addColorStop(1, '#c9cdd2');
    circle(px, py, r, g);
  }
  function snowman(s, p) {
    const k = p.k, px = s.l + s.w * p.q, base = s.t - 6;
    // spring: squats while pressed, bounces back when released
    p.v += ((p === pressed ? .34 : 0) - p.z) * .2; p.v *= .78; p.z += p.v;
    const dx = mouse.x - px, dy = mouse.y - (base - 60 * k), d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / 80);
    p.lx += (dx / d * f - p.lx) * .12; p.ly += (dy / d * f - p.ly) * .12;
    x.save(); x.translate(px, base); x.scale(k * (1 + p.z * .7), k * (1 - p.z));
    soft(0, -24, 28);
    for (const side of [-1, 1]) {
      line(side * 14, -54, side * 34, -66, '#3d3a37', 3);
      line(side * 34, -66, side * 35, -76, '#3d3a37', 2);
    }
    const hx = p.lx * 5, hy = -68 + p.ly * 3;
    soft(hx, hy, 19);
    for (const side of [-1, 1]) circle(hx + side * 7 + p.lx * 5, hy - 4 + p.ly * 4, 2.6, '#2b2a29');
    line(hx + p.lx * 6, hy + 3 + p.ly * 3, hx + p.lx * 20 + 3, hy + 6 + p.ly * 9, '#d97757', 5);
    if (p.scarf) { line(-13, -50, 13, -50, '#d97757', 8); line(7, -48, 10, -31, '#c4603f', 7); }
    x.restore();
  }
  function draw() {
    requestAnimationFrame(draw);
    x.clearRect(0, 0, W, H);
    if (!on) return;
    scan(); // every frame, so the snow moves with the page
    for (const f of flakes) {
      // flakes drift away from the mouse like a light wind
      const dx = f.x - mouse.x, dy = f.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 90 && d > 0) { f.x += dx / d * 1.5; f.y += dy / d; }
      f.y += f.s; f.p += .02; f.x = (f.x + Math.sin(f.p) * .3 + W) % W;
      if (f.y > H) Object.assign(f, flake(-5));
      circle(f.x, f.y, f.r, 'rgba(235,240,245,.55)');
    }
    for (const s of surf) {
      const v = s.h, g = x.createLinearGradient(0, s.t - 24, 0, s.t + 4);
      g.addColorStop(0, '#f7f7f4'); g.addColorStop(1, '#d3d6d9');
      x.fillStyle = g; x.beginPath(); x.moveTo(s.l + 14, s.t + 2);
      v.forEach((h, i) => { const px = s.l + i * STEP + 3, edge = Math.min(1, (px - s.l - 14) / 40, (s.l + s.w - 14 - px) / 40); if (edge > 0) x.lineTo(px, s.t + 1 - edge * ((v[i - 1] ?? 0) + 2 * h + (v[i + 1] ?? 0)) / 4); });
      x.lineTo(s.l + s.w - 14, s.t + 2); x.fill();
      s.pals.forEach(p => snowman(s, p));
    }
  }
  addEventListener('pointerdown', e => {
    if (!on) return;
    for (const s of surf) for (const p of s.pals)
      if (Math.hypot(e.clientX - s.l - s.w * p.q, e.clientY - (s.t - 6 - 45 * p.k)) < 42 * p.k) { pressed = p; e.preventDefault(); return; }
  });
  addEventListener('pointerup', () => { pressed = null; });
  addEventListener('pointercancel', () => { pressed = null; });
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  addEventListener('resize', resize);
  btn.onclick = () => { on = !on; btn.setAttribute('aria-pressed', on); };
  resize(); btn.setAttribute('aria-pressed', true);
  draw();
})();
