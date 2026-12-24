(function () {
  const D = window.XMAS, N = window.Native || null, $ = s => document.querySelector(s);
  const KEY = 'xmas2026';
  let S = { done: {}, notes: {}, hunt: {}, photos: [], goals: [{}, {}, {}], word: '', letter: null, orient: 'landscape', music: true, fire: true, live: true, mvol: .7, fvol: .5 };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('存不下了，请删掉一张照片再试'); } };
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let toastT;
  function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, ms); }

  /* ---------- 声音 ---------- */
  const music = new Audio(), fire = new Audio('audio/fireplace.mp3'), chime = new Audio('audio/chime.mp3');
  fire.loop = true;
  let track = new Date().getDate() === 25 ? 2 : 0;
  const load = i => { track = (i + D.songs.length) % D.songs.length; music.src = `audio/${D.songs[track].file}.mp3`; };
  load(track);
  music.onended = () => { load(track + 1); syncAudio(); if (tab === 'sound') render(); };
  function syncAudio() {
    music.volume = S.mvol; fire.volume = S.fvol;
    for (const [a, on] of [[music, S.music], [fire, S.fire]]) {
      if (on && !document.hidden) a.play().catch(() => toast('轻触屏幕任意处，开启音乐'));
      else a.pause();
    }
    $('#musicBtn').textContent = S.music ? '♪ 音乐开' : '♪ 音乐关';
  }
  document.addEventListener('pointerdown', () => { if ((S.music && music.paused) || (S.fire && fire.paused)) syncAudio(); });
  document.addEventListener('visibilitychange', syncAudio);
  const ding = () => { chime.currentTime = 0; chime.play().catch(() => {}); };

  /* ---------- 横屏 ---------- */
  async function applyOrient() {
    if (N) { try { await N.ScreenOrientation.lock({ orientation: S.orient }); } catch (e) {} }
    else document.body.classList.toggle('rotate', S.orient === 'landscape' && matchMedia('(max-width: 700px)').matches);
  }

  async function openLink(url) {
    if (url === '#movies') { close(); go('movies'); return; }
    music.pause(); fire.pause();
    if (N) await N.Browser.open({ url }); else window.open(url, '_blank', 'noopener');
  }

  /* ---------- 进度与时间 ---------- */
  const acts = d => D.activities.filter(a => a.day === d);
  const mins = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  function isNow(a) {
    const n = new Date(), m = n.getHours() * 60 + n.getMinutes();
    return n.getMonth() === 11 && n.getDate() === a.day && m >= mins(a.from) && m < mins(a.to);
  }
  function progress() {
    const req = D.activities.filter(a => !a.optional);
    Scene.progress(D.activities.filter(a => S.done[a.id]).length, req.length);
  }
  function tick() {
    const n = new Date();
    $('#clock').textContent = `${n.getMonth() + 1}月${n.getDate()}日 ${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`;
    const xmas = new Date(n.getFullYear(), 11, 25);
    let txt = '';
    if (n.getMonth() === 11 && n.getDate() === 25) txt = '🎄 圣诞节快乐';
    else {
      if (n > xmas) xmas.setFullYear(n.getFullYear() + 1);
      const s = Math.floor((xmas - n) / 1000);
      txt = s < 86400 ? `距圣诞 ${Math.floor(s / 3600)}时${Math.floor(s / 60) % 60}分` : `距圣诞 ${Math.ceil(s / 86400)} 天`;
    }
    $('#countdown').textContent = txt;
  }

  /* ---------- 页面 ---------- */
  const today = new Date();
  let tab = today.getMonth() === 11 && today.getDate() === 25 ? '25' : '24';
  function go(t) { tab = t; render(); $('#view').scrollTop = 0; }

  function dayView(d) {
    const list = acts(d), n = list.filter(a => S.done[a.id]).length;
    return `<h2>${D.days[d].name}</h2><div class="sub">${D.days[d].sub} · 已完成 ${n}/${list.length}，每完成一项就亮一盏灯</div><button class="live" data-act="live">📌 灵动岛／通知栏常驻显示：${S.live ? '开' : '关'}</button>` +
      list.map(a => `<button class="item ${isNow(a) ? 'now' : ''} ${S.done[a.id] ? 'done' : ''}" data-open="${a.id}">
        <span class="th" style="background-image:url('${Photos.url(a.img)}')">${a.icon}</span><span class="tx"><b>${a.title}${a.isNew ? '<span class="tag">新</span>' : ''}</b>
        <small>${a.from} – ${a.to}${isNow(a) ? ' · 现在' : ''}</small></span><span>${S.done[a.id] ? '✅' : '›'}</span></button>`).join('');
  }
  function movieView() {
    return `<h2>私人放映厅</h2><div class="sub">免费区是公版老片（Internet Archive，多为英语或默片，需联网）。点开后音乐会暂停。</div>` +
      D.movies.map((m, i) => `<button class="item" data-movie="${i}"><span class="ic">${m.paid ? '🏠' : '🎞️'}</span><span class="tx">
        <b>${m.title}<span class="tag ${m.paid ? 'paid' : ''}">${m.paid ? '付费正版' : '免费'}</span></b>
        <small>${m.en} · ${m.len}<br>${m.note}</small></span><span>▶</span></button>`).join('');
  }
  function soundView() {
    return `<h2>圣诞音乐盒</h2><div class="sub">公版旋律的原创编曲，离线可听。</div>` +
      D.songs.map((s, i) => `<button class="item ${i === track && S.music ? 'now' : ''}" data-song="${i}"><span class="ic">🎵</span><span class="tx"><b>${s.name}</b></span><span>▶</span></button>`).join('') +
      `<label class="check"><input type="checkbox" data-set="music" ${S.music ? 'checked' : ''}>音乐</label>
       <input type="range" min="0" max="1" step=".05" value="${S.mvol}" data-vol="mvol" style="width:100%">
       <label class="check"><input type="checkbox" data-set="fire" ${S.fire ? 'checked' : ''}>壁炉柴火声</label>
       <input type="range" min="0" max="1" step=".05" value="${S.fvol}" data-vol="fvol" style="width:100%">
       <div class="sub">iPhone 上音量请用机身按键调节。</div>
      <h3>实拍照片来源（维基共享资源）</h3>` + D.pictures.map(p => `<button class="credit" data-link="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.file)}">${p.name}：${p.by}</button>`).join('');
  }
  const unlock = new Date(2027, 11, 24);
  function yearView() {
    const l = S.letter;
    return `<h2>让 2027 更好一点</h2><div class="sub">只写「开始做什么」，配上「如果…就…」。</div>
      <label class="f">我的年度关键词（一个词）</label><input type="text" data-word value="${esc(S.word)}" placeholder="例如：松弛、勇敢、健康">
      ${S.goals.map((x, i) => `<h3>小目标 ${i + 1}</h3>
        <input type="text" data-goal="${i}.g" value="${esc(x.g)}" placeholder="${['每周去公园走两次', '睡前读 10 页书', '每月约一个朋友'][i]}">
        <label class="f">如果…就…</label><input type="text" data-goal="${i}.p" value="${esc(x.p)}" placeholder="${['如果周六吃完早餐，我就出门走 30 分钟', '如果我躺上床，我就先拿起书', '如果是每月 1 号，我就发出邀约'][i]}">`).join('')}
      <h3>时间胶囊：写给 2027 平安夜的自己</h3>
      ${l ? (new Date() >= unlock ? `<div class="note">${esc(l.text)}</div>` : `<div class="note">🔒 已封存。2027 年 12 月 24 日打开。\n封存于 ${l.date}</div>`)
          : `<textarea rows="5" id="letter" placeholder="现在的你过得怎样？希望那时的你……"></textarea><div class="row"><button class="gold" data-act="seal">封存这封信</button></div>`}
      <h3>不让它只停在圣诞</h3>
      <div class="row"><button class="gold" data-act="remind">重新设置提醒</button><button data-act="export">导出我的记录</button></div>
      <div class="sub">提醒包括：这两天的活动时间、元旦、2027 年每月 1 号回顾目标、明年开信日。记录只存在这台手机里，删掉 App 会一起删掉。</div>`;
  }
  function render() {
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    $('#view').innerHTML = tab === 'movies' ? movieView() : tab === 'sound' ? soundView() : tab === 'year' ? yearView() : dayView(+tab);
  }

  /* ---------- 活动详情 ---------- */
  let cur = null, timer = null;
  function sheet(html) { $('#card').innerHTML = html; $('#sheet').hidden = false; $('#card').scrollTop = 0; }
  function close() { $('#sheet').hidden = true; cur = null; render(); }
  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  function openAct(id) {
    const a = D.activities.find(x => x.id === id); cur = a;
    let h = `<div class="banner" style="background-image:url('${Photos.url(a.img)}')"></div><header><h2>${a.icon} ${a.title}</h2><button data-act="close">✕</button></header><div class="sub">${D.days[a.day].name} ${a.from} – ${a.to}</div>`;
    if (a.reveal) {
      const note = S.notes[a.reveal];
      const early = new Date() < new Date(2026, 11, 25, 5);
      h += `<div class="note">${early ? '🎁 嘘——明天早上 5 点以后才能拆。' : note ? esc(note) : '昨晚没有写纸条？那就现在对自己说一句：圣诞快乐，今天慢慢来。'}</div>`;
    }
    h += `<ol>${a.steps.map(s => `<li>${s}</li>`).join('')}</ol>`;
    if (a.hunt) h += a.hunt.map((t, i) => `<label class="check"><input type="checkbox" data-hunt="${i}" ${S.hunt[i] ? 'checked' : ''}>${t}</label>`).join('');
    if (a.photos) h += `<div class="photos">${[0, 1, 2].map(i => `<label>${S.photos[i] ? `<img src="${S.photos[i]}" alt="照片">` : '📷 添加'}<input type="file" accept="image/*" data-photo="${i}"></label>`).join('')}</div>`;
    (a.inputs || []).forEach(f => h += `<label class="f">${f.label}</label><textarea rows="${f.rows}" data-note="${f.key}">${esc(S.notes[f.key])}</textarea>`);
    if (a.why) h += `<div class="why">为什么这样做：${a.why}</div>`;
    h += '<div class="row">';
    if (a.timer) h += `<span class="timer" id="tm">${timer && timer.id === id ? fmt(Math.max(0, Math.ceil((timer.end - Date.now()) / 1000))) : fmt(a.timer * 60)}</span><button data-act="timer">开始/停止计时</button>`;
    if (a.link) h += `<button data-link="${a.link.url}">${a.link.label}</button>`;
    if (a.inputs && a.inputs.some(f => f.key === 'hello')) h += '<button data-act="copy">复制这句话</button>';
    if (a.card) h += '<button data-act="memo">生成纪念卡</button>';
    h += `<button class="gold" data-act="done">${S.done[id] ? '取消完成' : '完成，点亮一盏 ✨'}</button></div><div id="memoBox"></div>`;
    sheet(h);
  }

  setInterval(() => {
    if (!timer) return;
    const left = Math.ceil((timer.end - Date.now()) / 1000);
    if (cur && cur.id === timer.id && $('#tm')) $('#tm').textContent = fmt(Math.max(0, left));
    if (left <= 0) { timer = null; ding(); toast('⏰ 时间到啦', 5000); }
  }, 500);

  function addPhoto(i, file) {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = img.width * k; c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      S.photos[i] = c.toDataURL('image/jpeg', .72); URL.revokeObjectURL(url); save();
      if (cur) openAct(cur.id);
    };
    img.src = url;
  }

  /* ---------- 纪念卡 ---------- */
  async function memo() {
    const c = document.createElement('canvas'); c.width = 1200; c.height = 900;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 1200, 900); bg.addColorStop(0, '#14392a'); bg.addColorStop(1, '#5a1c20');
    g.fillStyle = bg; g.fillRect(0, 0, 1200, 900);
    for (let i = 0; i < 220; i++) { g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(Math.random() * 1200, Math.random() * 900, Math.random() * 3, 0, 7); g.fill(); }
    g.strokeStyle = '#f3cd73'; g.lineWidth = 6; g.strokeRect(30, 30, 1140, 840);
    g.textAlign = 'center'; g.fillStyle = '#f3cd73'; g.font = 'bold 64px serif'; g.fillText('我的 2026 圣诞', 600, 130);
    const imgs = await Promise.all(S.photos.filter(Boolean).map(src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; })));
    const ok = imgs.filter(Boolean);
    ok.forEach((im, i) => {
      const w = 320, h = 260, x = 600 - (ok.length * 350) / 2 + i * 350 + 15, y = 180;
      const k = Math.max(w / im.width, h / im.height), sw = w / k, sh = h / k;
      g.fillStyle = '#fff'; g.fillRect(x - 10, y - 10, w + 20, h + 20);
      g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w, h);
    });
    let y = ok.length ? 520 : 260;
    const line = (label, text) => {
      if (!text || y > 780) return;
      g.fillStyle = '#f3cd73'; g.font = '28px sans-serif'; g.fillText(label, 600, y); y += 42;
      g.fillStyle = '#fff8e8'; g.font = '32px sans-serif';
      let s = String(text).replace(/\s+/g, ' '); if (s.length > 32) s = s.slice(0, 31) + '…';
      g.fillText(s, 600, y); y += 58;
    };
    line('扛过去的事', S.notes.hard); line('还不错的瞬间', S.notes.good); line('明年的小决定', S.notes.next);
    line('2027 关键词', S.word);
    g.fillStyle = '#f7efe0'; g.font = '30px serif';
    g.fillText(`点亮了 ${Object.values(S.done).filter(Boolean).length} 颗灯 · 辛苦了，也谢谢你`, 600, 840);
    const data = c.toDataURL('image/png');
    $('#memoBox').innerHTML = `<img class="memo" src="${data}" alt="圣诞纪念卡"><div class="row"><button class="gold" data-act="shareMemo">保存 / 分享</button></div>`;
    $('#memoBox').scrollIntoView({ behavior: 'smooth' });
    memo.data = data;
  }
  async function shareFile(name, data, isText) {
    try {
      if (N) {
        const r = await N.Filesystem.writeFile({ path: name, data: isText ? data : data.split(',')[1], directory: 'CACHE', ...(isText ? { encoding: 'utf8' } : {}) });
        await N.Share.share({ files: [r.uri] });
      } else {
        const a = document.createElement('a'); a.download = name;
        a.href = isText ? URL.createObjectURL(new Blob([data], { type: 'text/plain;charset=utf-8' })) : data; a.click();
      }
    } catch (e) { toast('没有保存成功，可以直接截图'); }
  }
  function exportText() {
    let t = '我的 2026 圣诞记录\n\n';
    const labels = {}; D.activities.forEach(a => (a.inputs || []).forEach(f => labels[f.key] = f.label));
    Object.entries(S.notes).forEach(([k, v]) => v && (t += `【${labels[k] || k}】\n${v}\n\n`));
    t += `【2027 关键词】${S.word}\n` + S.goals.map((x, i) => `目标${i + 1}：${x.g || ''}\n  ${x.p || ''}`).join('\n');
    if (S.letter) t += `\n\n【给 2027 的信】\n${S.letter.text}`;
    shareFile('christmas-2026.txt', t, true);
  }

  /* ---------- 提醒、灵动岛、常驻通知 ---------- */
  // 还没结束、还没打勾的活动，按时间排好
  function upcoming() {
    const at = (day, hm) => { const [h, m] = hm.split(':').map(Number); return new Date(2026, 11, day, h, m).getTime(); };
    return D.activities.filter(a => !S.done[a.id]).map(a => ({ start: at(a.day, a.from), end: at(a.day, a.to), icon: a.icon, title: a.title }))
      .filter(a => a.end > Date.now()).sort((p, q) => p.start - q.start);
  }
  async function syncLive() {
    if (!N) return;
    try {
      const items = upcoming();
      if (!S.live || !items.length) return await N.XmasLive.stop();
      const r = await N.XmasLive.show({ items });
      if (r && r.ok === false && r.reason) toast(r.reason, 5000);
    } catch (e) { toast('常驻显示没开成功：' + e.message, 5000); }
  }
  async function remind(loud) {
    if (!N) return loud && toast('浏览器版没有提醒功能，请用安装包版本');
    try {
      const p = await N.LocalNotifications.requestPermissions();
      if (p.display !== 'granted') return loud && toast('没有通知权限，可以到系统设置里打开');
      const old = await N.LocalNotifications.getPending();
      if (old.notifications.length) await N.LocalNotifications.cancel({ notifications: old.notifications.map(n => ({ id: n.id })) });
      const list = [], add = (id, at, title, body) => at > new Date() && list.push({ id, title, body, schedule: { at, allowWhileIdle: true } });
      D.activities.forEach((a, i) => { const [h, m] = a.from.split(':').map(Number); if (!S.done[a.id]) add(100 + i, new Date(2026, 11, a.day, h, m), `${a.icon} ${a.title}`, `${a.from} – ${a.to}，点开看看怎么做`); });
      add(1, new Date(2027, 0, 1, 10), '🎆 新年快乐', '看一眼你的关键词和三个小目标');
      for (let m = 1; m < 12; m++) add(10 + m, new Date(2027, m, 1, 20), '🌱 每月小回顾', '目标走到哪了？做到一点点也算');
      add(99, new Date(2027, 11, 24, 17), '💌 时间胶囊解锁', '去年的你给你写了一封信');
      if (list.length) await N.LocalNotifications.schedule({ notifications: list });
      if (loud) toast(`已设好 ${list.length} 个提醒`);
    } catch (e) { if (loud) toast('提醒设置失败：' + e.message); }
  }

  /* ---------- 事件 ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.tab) return go(d.tab);
    if (d.open) return openAct(d.open);
    if (d.movie) return openLink(D.movies[d.movie].url);
    if (d.link) return openLink(d.link);
    if (d.song) { load(+d.song); S.music = true; save(); syncAudio(); return render(); }
    switch (d.act) {
      case 'close': return close();
      case 'scene': b.textContent = Scene.next(); return;
      case 'live': S.live = !S.live; save(); syncLive(); return render();
      case 'full': document.body.classList.toggle('full'); b.textContent = document.body.classList.contains('full') ? '✕ 退出全屏' : '⛶ 全屏氛围'; return;
      case 'music': { const on = !(S.music || S.fire); S.music = on; S.fire = on; save(); syncAudio(); if (tab === 'sound') render(); return; }
      case 'surprise': Scene.burst(); ding(); return sheet(`<header><h2>🎲 圣诞盲盒</h2><button data-act="close">✕</button></header><div class="note">${D.surprises[Math.floor(Math.random() * D.surprises.length)]}</div><div class="row"><button class="gold" data-act="surprise">再抽一个</button></div>`);
      case 'rotate': S.orient = S.orient === 'landscape' ? 'portrait' : 'landscape'; save(); return applyOrient();
      case 'done': {
        S.done[cur.id] = !S.done[cur.id]; save(); progress();
        if (S.done[cur.id]) {
          ding(); Scene.burst();
          const all = D.activities.filter(a => !a.optional).every(a => S.done[a.id]);
          toast(all ? '🌟 整串灯都亮了！这两天，你把自己照顾得很好' : '✨ 又亮了一盏');
        }
        syncLive();
        return close();
      }
      case 'timer': timer = timer && timer.id === cur.id ? null : { id: cur.id, end: Date.now() + cur.timer * 60000 }; $('#tm').textContent = fmt(cur.timer * 60); return;
      case 'copy': navigator.clipboard?.writeText(S.notes.hello || '刚刚想到你，平安夜快乐，不用急着回。').then(() => toast('已复制'), () => toast('复制失败，请长按文字复制')); return;
      case 'memo': return memo();
      case 'shareMemo': return shareFile('christmas-2026.png', memo.data, false);
      case 'seal': {
        const text = $('#letter').value.trim(); if (!text) return toast('先写几句吧');
        S.letter = { text, date: new Date().toLocaleDateString('zh-CN') }; save(); ding(); return render();
      }
      case 'remind': return remind(true);
      case 'export': return exportText();
    }
  });
  document.addEventListener('input', e => {
    const t = e.target, d = t.dataset;
    if (d.note) S.notes[d.note] = t.value;
    else if (d.goal) { const [i, k] = d.goal.split('.'); S.goals[i][k] = t.value; }
    else if ('word' in d) S.word = t.value;
    else if (d.vol) { S[d.vol] = +t.value; music.volume = S.mvol; fire.volume = S.fvol; }
    else return;
    save();
  });
  document.addEventListener('change', e => {
    const t = e.target, d = t.dataset;
    if (d.set) { S[d.set] = t.checked; save(); syncAudio(); }
    if (d.hunt) { S.hunt[d.hunt] = t.checked; save(); if (t.checked) ding(); }
    if (d.photo && t.files[0]) addPhoto(+d.photo, t.files[0]);
  });
  $('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') close(); });

  if (N) {
    N.KeepAwake.keepAwake().catch(() => {});
    N.App.addListener('backButton', () => {
      if (!$('#sheet').hidden) close();
      else if (document.body.classList.contains('full')) $('[data-act=full]').click();
      else N.App.minimizeApp();
    });
    N.Browser.addListener('browserFinished', () => { syncAudio(); applyOrient(); });
    N.App.addListener('resume', () => { applyOrient(); syncAudio(); syncLive(); });
  }
  applyOrient(); progress(); render(); tick(); syncAudio();
  remind(false).then(syncLive);
  setInterval(syncLive, 60000);
  setInterval(tick, 15000);
  setInterval(() => { if ($('#sheet').hidden && (tab === '24' || tab === '25')) { const s = $('#view').scrollTop; render(); $('#view').scrollTop = s; } }, 60000);
})();
