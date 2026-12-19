/* 小红书排版手机简版的离线缓存（V1.4）：装到桌面后没网也能打开、排版。
   页面和脚本先走网络（有新版就用新版），没网用缓存；字体用过一次就存下，之后一直用缓存。 */
const V = 'xhs-m-v1';
const CORE = ['/', '/textures.js', '/decor.js', '/paper.js', '/md.js', '/photo-frames.js', '/photos.js', '/localfonts.js', '/colorpick.js',
  '/m.webmanifest', '/icon-180.png', '/icon-192.png', '/icon-512.png'];
const FONTS = ['/fonts/Caveat.woff2', '/fonts/LongCang.woff2'];   // 默认字体（钢笔行书）先存好，其他字体用到时再存
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE).then(() => Promise.all(FONTS.map(f => c.add(f).catch(() => {}))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('xhs-m-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const path = u.pathname;
  if (path.startsWith('/fonts/')) {   // 字体：缓存优先
    e.respondWith(caches.match(path).then(r => r || fetch(e.request).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(path, cp)); } return res; })));
    return;
  }
  const key = (e.request.mode === 'navigate' && (path === '/' || path === '/index.html')) ? '/' : path;
  if (CORE.includes(key)) {   // 页面和脚本：网络优先，没网用缓存
    e.respondWith(fetch(e.request).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(key, cp)); } return res; }).catch(() => caches.match(key)));
  }
});
