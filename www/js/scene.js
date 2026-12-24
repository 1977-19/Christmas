/* 全部用代码画的场景：壁炉、雪窗、圣诞树、烛光。不依赖网络和图片素材。 */
(function () {
  const cv = document.getElementById('scene');
  const g = cv.getContext('2d');
  let W = 0, H = 0, mode = 'room', lit = 0, total = 1, last = 0, burst = 0;
  const R = Math.random;
  const flakes = Array.from({ length: 140 }, () => ({ x: R(), y: R(), r: .6 + R() * 2.2, s: .02 + R() * .06, p: R() * 6 }));
  let flames = [];

  function size() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * d; cv.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  }
  new ResizeObserver(size).observe(cv);

  const rect = (x, y, w, h, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  function glow(x, y, r, c) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function snow(x, y, w, h, t, k) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    for (const f of flakes) {
      const fy = y + ((f.y + t * f.s * k) % 1) * h;
      const fx = x + f.x * w + Math.sin(t * .8 + f.p) * 7;
      dot(fx, fy, f.r, 'rgba(255,255,255,.75)');
    }
    g.restore();
  }

  function windowView(x, y, w, h, t) {
    const sky = g.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, '#0b1a3a'); sky.addColorStop(1, '#31507a');
    rect(x, y, w, h, sky, 8);
    glow(x + w * .76, y + h * .22, w * .2, 'rgba(255,240,200,.45)');
    dot(x + w * .76, y + h * .22, Math.min(w, h) * .07, '#fff3cf');
    g.fillStyle = '#e8eef8';
    g.beginPath(); g.moveTo(x, y + h * .82);
    g.quadraticCurveTo(x + w * .3, y + h * .68, x + w * .6, y + h * .82);
    g.quadraticCurveTo(x + w * .8, y + h * .9, x + w, y + h * .76);
    g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.fill();
    for (const [px, s] of [[.14, .22], [.3, .15], [.86, .18]]) {
      const bx = x + w * px, by = y + h * .83, sh = h * s;
      g.fillStyle = '#14342b'; g.beginPath();
      g.moveTo(bx, by - sh); g.lineTo(bx - sh * .32, by); g.lineTo(bx + sh * .32, by); g.fill();
    }
    snow(x, y, w, h, t, 1);
    g.strokeStyle = '#6b4128'; g.lineWidth = Math.max(5, w * .03);
    g.strokeRect(x, y, w, h);
    g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke();
  }

  function fireplace(cx, base, w, h, t) {
    const x = cx - w / 2, y = base - h;
    glow(cx, base - h * .3, w * 1.25, `rgba(255,130,40,${.3 + .05 * Math.sin(t * 7) + .03 * Math.sin(t * 17)})`);
    rect(x, y, w, h, '#6e2f27', 6);
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1.5;
    for (let r = 0, yy = y; yy < base; yy += h / 10, r++) {
      g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke();
      for (let xx = x + (r % 2 ? w / 14 : 0); xx < x + w; xx += w / 7) {
        g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, Math.min(base, yy + h / 10)); g.stroke();
      }
    }
    rect(x - w * .07, y - h * .09, w * 1.14, h * .11, '#8a5a36', 4);
    const ow = w * .62, oh = h * .62, ox = cx - ow / 2, oy = base - oh;
    rect(ox, oy, ow, oh, '#130b09', [ow * .3, ow * .3, 0, 0]);
    g.save(); g.beginPath(); g.roundRect(ox, oy, ow, oh, [ow * .3, ow * .3, 0, 0]); g.clip();
    for (let i = 0; i < 4; i++) flames.push({ x: (R() - .5) * ow * .55, y: 0, v: oh * (.35 + R() * .55), a: 1, r: ow * (.04 + R() * .09) });
    g.globalCompositeOperation = 'lighter';
    const dt = 1 / 30;
    for (const f of flames) {
      f.a -= dt * (1.1 + R()); f.y += f.v * dt; f.x *= .97;
      if (f.a > 0) dot(cx + f.x, base - h * .07 - f.y, f.r * f.a, `rgba(255,${Math.round(60 + 150 * f.a * f.a)},20,${f.a * .42})`);
    }
    flames = flames.filter(f => f.a > 0);
    g.globalCompositeOperation = 'source-over';
    g.restore();
    g.save(); g.translate(cx, base - h * .055);
    for (const a of [.16, -.16]) { g.rotate(a); rect(-ow * .34, -h * .03, ow * .68, h * .06, '#4a2a17', 6); g.rotate(-a); }
    g.restore();
    for (const [px, c] of [[.14, '#b3261e'], [.5, '#1f6b46'], [.86, '#b3261e']]) {
      const sx = x + w * px, sy = y + h * .02, s = w * .055;
      rect(sx - s, sy, s * 2, s * .8, '#f4ead8', 3);
      rect(sx - s * .8, sy + s * .8, s * 1.6, s * 2.2, c, 2);
      rect(sx - s * .8, sy + s * 2.2, s * 2.4, s * 1.2, c, s * .6);
    }
  }

  function tree(cx, base, h, t) {
    rect(cx - h * .05, base - h * .12, h * .1, h * .12, '#5a3a22');
    const tiers = [[.1, .36, .42], [.3, .3, .4], [.5, .23, .34]];
    for (const [off, half, th] of tiers) {
      g.fillStyle = '#1d5c41'; g.beginPath();
      g.moveTo(cx, base - h * (off + th));
      g.quadraticCurveTo(cx - h * half * .5, base - h * off - h * th * .3, cx - h * half, base - h * off);
      g.quadraticCurveTo(cx, base - h * off + h * .05, cx + h * half, base - h * off);
      g.quadraticCurveTo(cx + h * half * .5, base - h * off - h * th * .3, cx, base - h * (off + th));
      g.fill();
    }
    const colors = ['#ff5d5d', '#ffd24a', '#6fc3ff', '#ff9ad5', '#9dffb0'];
    // 小彩灯一直闪；大装饰球代表完成的活动
    for (let i = 0; i < 26; i++) {
      const u = (i + .5) / 26, yy = base - h * (.13 + u * .66), half = h * .31 * (1 - u * .85);
      const xx = cx + Math.sin(i * 2.4) * half;
      const on = .5 + .5 * Math.sin(t * 2 + i * 1.7);
      glow(xx, yy, h * .03, `rgba(255,225,150,${.3 + .4 * on})`); dot(xx, yy, h * .006, '#fff6cf');
    }
    for (let i = 0; i < total; i++) {
      const u = (i + .5) / total, yy = base - h * (.15 + u * .62), half = h * .27 * (1 - u * .85);
      const xx = cx + Math.cos(i * 2.39996) * half;
      if (i < lit) { glow(xx, yy, h * .06, 'rgba(255,220,140,.35)'); dot(xx, yy, h * .024, colors[i % 5]); dot(xx - h * .007, yy - h * .008, h * .006, 'rgba(255,255,255,.8)'); }
      else { g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1; g.beginPath(); g.arc(xx, yy, h * .02, 0, 7); g.stroke(); }
    }
    const sy = base - h * .86, full = lit >= total;
    glow(cx, sy, h * (full ? .25 : .09), full ? 'rgba(255,215,90,.8)' : 'rgba(255,215,90,.25)');
    g.fillStyle = full ? '#ffe27a' : '#a9925a'; g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = h * (i % 2 ? .025 : .06);
      g.lineTo(cx + Math.cos(a) * r, sy + Math.sin(a) * r);
    }
    g.fill();
    for (const [dx, c, s] of [[-.24, '#b3261e', .12], [.22, '#d9a441', .1], [.34, '#2f6db3', .075]]) {
      const bx = cx + h * dx - h * s / 2, by = base - h * s * .8;
      rect(bx, by, h * s, h * s * .8, c, 3);
      rect(bx + h * s * .43, by, h * s * .14, h * s * .8, '#f7e7c1');
    }
  }

  function candle(x, base, h, t) {
    const w = h * .28;
    rect(x - w / 2, base - h, w, h, '#efe2c4', 5);
    const fy = base - h - h * .2, f = Math.sin(t * 9) * 1.5 + Math.sin(t * 23);
    glow(x, fy, h * 2.6, `rgba(255,170,70,${.34 + .03 * Math.sin(t * 8)})`);
    g.fillStyle = '#ffb43b'; g.beginPath(); g.moveTo(x + f, fy - h * .2);
    g.quadraticCurveTo(x + w * .45, fy + h * .08, x, fy + h * .14);
    g.quadraticCurveTo(x - w * .45, fy + h * .08, x + f, fy - h * .2); g.fill();
    dot(x, fy + h * .06, w * .12, '#fff5c8');
  }

  function draw(ms) {
    requestAnimationFrame(draw);
    if (document.hidden || ms - last < 33 || !W) return;
    last = ms; const t = ms / 1000;
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#101a2e'); bg.addColorStop(1, '#2a1516');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const floor = H * .86;
    rect(0, floor, W, H - floor, '#3b2317');
    if (mode === 'room') {
      windowView(W * .08, H * .08, W * .36, H * .3, t);
      fireplace(W * .29, floor, Math.min(W * .46, H * .66), Math.min(W * .42, H * .42), t);
      tree(W * .75, floor + H * .04, Math.min(H * .74, W * .7), t);
    } else if (mode === 'fire') {
      const w = Math.min(W * .86, H * 1.05);
      fireplace(W / 2, floor, w, Math.min(w * .82, H * .72), t);
    } else if (mode === 'window') {
      windowView(W * .06, H * .06, W * .88, H * .8, t);
    } else if (mode === 'tree') {
      tree(W / 2, floor + H * .04, Math.min(H * .84, W * 1.15), t);
    } else {
      for (const [px, s] of [[.34, .22], [.5, .34], [.66, .26]]) candle(W * px, floor, Math.min(H, W) * s, t);
    }
    snow(0, 0, W, H, t, burst > 0 ? 6 : .45);
    if (burst > 0) { snow(0, 0, W, H, t + 7, 4); burst--; }
  }
  requestAnimationFrame(draw);

  window.Scene = {
    set mode(m) { mode = m; }, get mode() { return mode; },
    progress(a, b) { lit = a; total = Math.max(1, b); },
    burst() { burst = 90; }
  };
})();
