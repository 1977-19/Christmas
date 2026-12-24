/* 实拍照片做背景，上面叠飘雪、暖光闪烁和进度灯串 */
(function () {
  const cv = document.getElementById('scene'), g = cv.getContext('2d');
  const R = Math.random, ids = window.XMAS.pictures.map(p => p.id).filter(i => i !== 'drink');
  let W = 0, H = 0, lit = 0, total = 1, last = 0, burst = 0;
  let mode = 'auto', cur = 'room', prev = null, since = 0;
  const flakes = Array.from({ length: 120 }, () => ({ x: R(), y: R(), r: .5 + R() * 2, s: .02 + R() * .05, p: R() * 6 }));
  const bokeh = Array.from({ length: 16 }, () => ({ x: R(), y: R(), r: 8 + R() * 26, p: R() * 6 }));

  new ResizeObserver(() => {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * d; cv.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  }).observe(cv);

  const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  function glow(x, y, r, c) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function photo(id, t, alpha) {
    const im = Photos.image(id);
    if (!im) return false;
    const k = Math.max(W / im.naturalWidth, H / im.naturalHeight) * (1.04 + .035 * Math.sin(t / 14));
    const w = im.naturalWidth * k, h = im.naturalHeight * k;
    g.globalAlpha = alpha;
    g.drawImage(im, (W - w) / 2 + Math.sin(t / 19) * (w - W) * .3, (H - h) / 2, w, h);
    g.globalAlpha = 1;
    return true;
  }
  function show(id, t) { if (id !== cur) { prev = cur; cur = id; since = t; } }

  function garland() {
    const n = total, y0 = Math.min(44, H * .14);
    g.strokeStyle = 'rgba(30,60,40,.9)'; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 40; i++) { const u = i / 40; g.lineTo(u * W, y0 + Math.abs(Math.sin(u * Math.PI * 3)) * 12); }
    g.stroke();
    const colors = ['#ff5d5d', '#ffd24a', '#6fc3ff', '#ff9ad5', '#9dffb0'];
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n, x = u * W, y = y0 + Math.abs(Math.sin(u * Math.PI * 3)) * 12 + 5;
      if (i < lit) { glow(x, y, 15, colors[i % 5] + 'cc'); dot(x, y, 4, colors[i % 5]); }
      else dot(x, y, 3, 'rgba(255,255,255,.35)');
    }
  }

  function draw(ms) {
    requestAnimationFrame(draw);
    if (document.hidden || ms - last < 33 || !W) return;
    last = ms; const t = ms / 1000;
    if (mode === 'auto') show(ids[Math.floor(t / 24) % ids.length], t);
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#101a2e'); bg.addColorStop(1, '#2a1516');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const fade = Math.min(1, (t - since) / 1.6);
    if (prev && fade < 1) photo(prev, t, 1);
    if (!photo(cur, t, fade)) {
      for (const b of bokeh) glow(b.x * W, b.y * H, b.r * 2, `rgba(255,200,110,${.18 + .1 * Math.sin(t + b.p)})`);
      g.fillStyle = 'rgba(255,255,255,.7)'; g.textAlign = 'center'; g.font = '12px sans-serif';
      g.fillText('照片加载中…（第一次打开需要联网）', W / 2, H * .5);
    }
    if (cur === 'fire' || cur === 'candle') glow(W * .5, H * .8, W * .8, `rgba(255,120,30,${.14 + .05 * Math.sin(t * 7) + .03 * Math.sin(t * 17)})`);
    else for (const b of bokeh.slice(0, 7)) glow(b.x * W, b.y * H, b.r, `rgba(255,215,130,${Math.max(0, .22 * Math.sin(t * .9 + b.p))})`);
    const k = burst > 0 ? 6 : 1;
    for (const f of flakes) dot(f.x * W + Math.sin(t * .8 + f.p) * 7, ((f.y + t * f.s * k) % 1) * H, f.r * (burst > 0 ? 1.6 : 1), 'rgba(255,255,255,.7)');
    if (burst > 0) burst--;
    const shade = g.createLinearGradient(0, H * .75, 0, H);
    shade.addColorStop(0, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,0,.6)');
    g.fillStyle = shade; g.fillRect(0, H * .75, W, H * .25);
    garland();
  }
  requestAnimationFrame(draw);

  window.Scene = {
    next() {
      const all = ['auto', ...ids];
      mode = all[(all.indexOf(mode) + 1) % all.length];
      if (mode !== 'auto') show(mode, last / 1000);
      return mode === 'auto' ? '🖼 自动轮播' : '🖼 ' + window.XMAS.pictures.find(p => p.id === mode).name;
    },
    progress(a, b) { lit = a; total = Math.max(1, b); },
    burst() { burst = 90; }
  };
})();
