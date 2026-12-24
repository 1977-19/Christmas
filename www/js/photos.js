/* 实拍照片：先用本地缓存，没有就直接用网络地址，同时在后台下载给下次离线用 */
(function () {
  const list = window.XMAS.pictures, N = window.Native || null, local = {}, imgs = {};
  const remote = p => 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(p.file) + '?width=1280';
  const find = id => list.find(p => p.id === id);
  const url = id => local[id] || remote(find(id));
  const listeners = [];
  function image(id) {
    let im = imgs[id];
    if (!im) { im = imgs[id] = new Image(); im.onload = () => listeners.forEach(f => f(id)); im.src = url(id); }
    return im.complete && im.naturalWidth ? im : null;
  }
  async function cache(p) {
    const path = `photos/${p.id}.jpg`, opt = { path, directory: 'DATA' };
    try {
      let s = await N.Filesystem.stat(opt).catch(() => null);
      if (!s || s.size < 5000) {
        await N.Filesystem.downloadFile({ url: remote(p), ...opt, recursive: true, headers: { 'User-Agent': 'ChristmasSoloApp/1.1 (https://github.com/1977-19/Christmas)' } });
        s = await N.Filesystem.stat(opt);
        if (s.size < 5000) return N.Filesystem.deleteFile(opt);
      }
      const { uri } = await N.Filesystem.getUri(opt);
      local[p.id] = N.convert(uri);
      delete imgs[p.id]; image(p.id);
    } catch (e) { /* 没网时保持网络地址，下次打开再试 */ }
  }
  const retry = () => list.forEach(p => { const im = imgs[p.id]; if (im && im.complete && !im.naturalWidth) delete imgs[p.id]; if (N && !local[p.id]) cache(p); });
  window.addEventListener('online', () => { retry(); listeners.forEach(f => f()); });
  if (N) list.forEach(cache);
  window.Photos = { url, image, onload: f => listeners.push(f) };
})();
