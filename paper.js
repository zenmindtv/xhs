/* 小红书版 xhs —— 纸张：把 写信 Letter 的纸（纸色 × 材质 × 线格 + 纸张版式 + 装饰）画到 canvas 上。
   纸张预设、颜色、墨色与 letter 的 app.js 保持一致；材质来自 textures.js，装饰与纸张版式来自 decor.js。
   坐标：装饰按 letter 的 CSS 像素尺寸（如 3:4 = 720×960）计算，画的时候整体放大 Q 倍到导出尺寸。 */
(function (root) {
'use strict';

/* ---------- 尺寸（与 letter 的 FORMATS 一致，另补 4:3 横版；q = 导出倍率） ---------- */
var FORMATS = {
  p34:   { n: '竖版 3:4', d: '小红书笔记 / 封面', w: 720, h: 960, q: 1.5, g: '小红书' },
  sq:    { n: '方形 1:1', d: '小红书方图', w: 720, h: 720, q: 1.5, g: '小红书' },
  l43:   { n: '横版 4:3', d: '小红书横图', w: 960, h: 720, q: 1.5, g: '小红书' },
  story: { n: '故事 9:16', d: '竖屏视频封面', w: 540, h: 960, q: 2, g: '小红书' },
  wide:  { n: '宽屏 16:9', d: '横屏视频封面', w: 960, h: 540, q: 2, g: '小红书' },
  a4:    { n: 'A4', d: '', w: 794, h: 1123, q: 2, g: '纸张（与写信 Letter 相同）' },
  a5:    { n: 'A5', d: '', w: 559, h: 794, q: 2, g: '纸张（与写信 Letter 相同）' },
  letter:{ n: 'Letter', d: '', w: 816, h: 1056, q: 2, g: '纸张（与写信 Letter 相同）' },
  a4l:   { n: 'A4 横版', d: '', w: 1123, h: 794, q: 2, g: '纸张（与写信 Letter 相同）' },
  a5l:   { n: 'A5 横版', d: '', w: 794, h: 559, q: 2, g: '纸张（与写信 Letter 相同）' }
};

/* ---------- 纸张预设（letter V3.2 的全部 31 款） ---------- */
var PRESETS = [
  { id: 'sage',     n: '青瓷',   c: '#e0e9de', mat: 'cotton',     rule: 'none' },
  { id: 'plain',    n: '素白',   c: '#fbfaf6', mat: 'smooth',     rule: 'none' },
  { id: 'cream',    n: '米色信笺', c: '#f6f0e1', mat: 'cotton',     rule: 'lines' },
  { id: 'red',      n: '红线信笺', c: '#f8f3e8', mat: 'xuan',       rule: 'red' },
  { id: 'xuan',     n: '宣纸',   c: '#f3eee0', mat: 'xuan',       rule: 'none' },
  { id: 'kblue',    n: '素蓝',   c: '#e6ebf0', mat: 'smooth',     rule: 'none' },
  { id: 'kgreen',   n: '素绿',   c: '#e7ece3', mat: 'smooth',     rule: 'none' },
  { id: 'kgray',    n: '暖灰',   c: '#eeebe5', mat: 'smooth',     rule: 'none' },
  { id: 'kivory',   n: '米白',   c: '#f6f2ea', mat: 'smooth',     rule: 'none' },
  { id: 'rose',     n: '胭脂',   c: '#f4e3dc', mat: 'cotton',     rule: 'lines' },
  { id: 'linen',    n: '亚麻',   c: '#ece6d8', mat: 'linen',      rule: 'none' },
  { id: 'recycled', n: '再生纸',  c: '#e9e6dd', mat: 'recycled',   rule: 'lines' },
  { id: 'kraft',    n: '牛皮纸',  c: '#d6bd96', mat: 'kraft',      rule: 'none' },
  { id: 'parch',    n: '羊皮纸',  c: '#ead9b5', mat: 'parchment',  rule: 'none' },
  { id: 'night',    n: '夜色',   c: '#1c1e22', mat: 'smooth',     rule: 'lines' },
  { id: 'airmail',  n: '航空信纸', c: '#f3f0e7', mat: 'laid',       rule: 'none', orn: 'airmail' },
  { id: 'postcard', n: '明信片',  c: '#f1e8d6', mat: 'cotton',     rule: 'none', orn: 'postcard', landscape: true },
  { id: 'notebook', n: '笔记本',  c: '#fbfaf6', mat: 'smooth',     rule: 'lines', orn: 'notebook' },
  { id: 'onion',    n: '葱皮打字纸', c: '#eeebe2', mat: 'laid',     rule: 'none' },
  { id: 'laid',     n: '直纹信纸', c: '#f5f0e4', mat: 'laid',       rule: 'none' },
  { id: 'deckle',   n: '毛边手工纸', c: '#f2ecdf', mat: 'deckle',   rule: 'none' },
  { id: 'goldred',  n: '洒金红笺', c: '#a8322a', mat: 'gold',       rule: 'none' },
  { id: 'washi',    n: '和纸',   c: '#f0ebe0', mat: 'washi',      rule: 'none' },
  { id: 'mpink',    n: '灰粉',   c: '#e8d7d1', mat: 'cotton',     rule: 'none' },
  { id: 'mblue',    n: '雾蓝',   c: '#d6dee4', mat: 'cotton',     rule: 'none' },
  { id: 'cny',      n: '新春红笺', c: '#b3271f', mat: 'gold',      rule: 'none', orn: 'cny', decor: 'none' },
  { id: 'xmas',     n: '圣诞夜',  c: '#1f4a3a', mat: 'snow',       rule: 'none', orn: 'xmas', decor: 'none' },
  { id: 'moonfest', n: '中秋月夜', c: '#1f2a44', mat: 'stars',     rule: 'none', orn: 'moonfest', decor: 'none' },
  { id: 'birthday', n: '生日派对', c: '#fdf1ec', mat: 'confetti',  rule: 'none', orn: 'birthday', decor: 'none' },
  { id: 'love',     n: '情人节',  c: '#f8e4e6', mat: 'cotton',     rule: 'none', orn: 'love', decor: 'none' },
  { id: 'newyear',  n: '新年烟花', c: '#151a2e', mat: 'stars',     rule: 'none', orn: 'fireworks', decor: 'none' }
];
var PAPER_COLORS = ['#fbfaf6', '#f6f2ea', '#eeebe5', '#f6f0e1', '#ead9b5', '#d6bd96', '#e0e9de', '#e7ece3', '#e6ebf0', '#e4e2f0', '#f4e3dc', '#e8d7d1', '#d6dee4', '#e3dccf', '#d9dfd3', '#a8322a', '#2b3a4a', '#1c1e22'];
var RULES = [['none', '无'], ['lines', '横线'], ['red', '红线'], ['grid', '方格'], ['dots', '点阵'], ['gaozhi', '稿纸']];
var INKS = [
  { n: '海军蓝', c: '#2b4c8c' }, { n: '墨黑', c: '#1d1b18' }, { n: '褐', c: '#4b3324' }, { n: '绛红', c: '#7b2430' },
  { n: '松绿', c: '#23453a' }, { n: '黛紫', c: '#3d2f55' }, { n: '月白', c: '#f1ece0' }
];

function lum(hex) { var n = parseInt(hex.slice(1), 16); var f = function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(n >> 16 & 255) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); }
function isDark(hex) { return lum(hex) < .18; }
function hexA(hex, a) { var h = hex.replace('#', ''); var n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
function presetById(id) { for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === id) return PRESETS[i]; return null; }

/** 墨色：空 = 随纸；深色纸配深色墨时自动换月白，浅色纸配月白时换回海军蓝（同 letter） */
function inkFor(s) {
  var dark = isDark(s.paperColor), ink = /^#[0-9a-f]{6}$/i.test(s.ink || '') ? s.ink : '';
  if (!ink) return dark ? '#f1ece0' : '#2b4c8c';
  if (dark && lum(ink) < .3) return '#f1ece0';
  if (!dark && lum(ink) > .6) return '#2b4c8c';
  return ink;
}
function ruleColor(s, ink) {
  var dark = isDark(s.paperColor);
  return s.rule === 'gaozhi' ? 'rgba(196,72,50,.45)' : s.rule === 'red' ? 'rgba(196,66,44,.4)' : s.rule === 'grid' ? hexA(ink, .13) : s.rule === 'dots' ? hexA(ink, .28) : hexA(ink, dark ? .16 : .2);
}

/* ---------- 图片层（decor.js 给的是 CSS background 的写法，这里翻成 canvas） ---------- */
var IMG = {};
function urlOf(l) { var m = /^url\("(.*)"\)$/.exec(l.img || ''); return m ? m[1] : ''; }
function geometry(s, F, m) {
  var dark = isDark(s.paperColor), D = root.LetterDecor;
  var decor = D ? D.decorFor(s.decor || 'none', F.w, F.h, m, dark, s.paperColor) : { layers: [] };
  var orn = (s.orn && D) ? D.ornament(s.orn, F.w, F.h, m, dark) : { layers: [] };
  return { decor: decor, orn: orn, padT: orn.padT || 0, padL: orn.padL || 0, padR: orn.padR || 0, rb: Math.round(decor.reserveBottom || 0) };
}
function urls(geo) { var out = []; geo.orn.layers.concat(geo.decor.layers).forEach(function (l) { var u = urlOf(l); if (u && out.indexOf(u) < 0) out.push(u); }); return out; }
function pending(geo) {
  var out = [];
  geo.orn.layers.concat(geo.decor.layers).forEach(function (l) { var u = urlOf(l); if (u && !IMG[u] && out.indexOf(u) < 0) out.push(u); });
  return out;
}
function load(urls) {
  return Promise.all(urls.map(function (u) {
    if (IMG[u] && IMG[u].p) return IMG[u].p;
    var im = new Image(), o = IMG[u] = { im: im, ok: false };
    o.p = new Promise(function (res) { im.onload = function () { o.ok = true; res(); }; im.onerror = function () { o.ok = false; o.bad = true; res(); }; });
    im.src = u; return o.p;
  }));
}
function sizeVal(v, total) {
  if (typeof v === 'number') return v;
  v = String(v).trim();
  var m = /^calc\(100% - ([\d.]+)px\)$/.exec(v); if (m) return total - (+m[1]);
  if (/%$/.test(v)) return total * parseFloat(v) / 100;
  return parseFloat(v) || total;
}
function posVal(t, total, size, axis) {
  if (t === 'left' || t === 'top') return 0;
  if (t === 'right' || t === 'bottom') return total - size;
  if (t === 'center') return (total - size) / 2;
  if (/%$/.test(t)) return (total - size) * parseFloat(t) / 100;
  return parseFloat(t) || 0;
}
function position(pos, W, H, w, h) {
  var t = String(pos || '0 0').trim().split(/\s+/);
  if (t.length === 4) {
    return [t[0] === 'right' ? W - w - parseFloat(t[1]) : parseFloat(t[1]), t[2] === 'bottom' ? H - h - parseFloat(t[3]) : parseFloat(t[3])];
  }
  if (t.length === 1) t = t[0] === 'center' ? ['center', 'center'] : [t[0], 'center'];
  if (t[0] === 'top' || t[0] === 'bottom' || t[1] === 'left' || t[1] === 'right') t = [t[1], t[0]];
  return [posVal(t[0], W, w, 'x'), posVal(t[1], H, h, 'y')];
}
function fade(hex, a) { return hexA(hex, a); }
function drawLayer(ctx, l, W, H) {
  var w = sizeVal(l.w, W), h = sizeVal(l.h, H), p = position(l.pos, W, H, w, h), x = p[0], y = p[1];
  if (!(w > 0 && h > 0)) return;
  if (l.color) { ctx.fillStyle = fade(l.color, .42); ctx.fillRect(x, y, w, h); return; }
  var g = String(l.img || '');
  if (/^linear-gradient/.test(g)) {
    var m = /to right,\s*transparent ([\d.]+)px,\s*(rgba?\([^)]*\)|#[0-9a-f]+) [\d.]+px,\s*\S+ ([\d.]+)px/i.exec(g);
    if (m) { ctx.fillStyle = m[2]; ctx.fillRect(x + (+m[1]), y, (+m[3]) - (+m[1]), h); return; }
    m = /^linear-gradient\((rgba?\([^)]*\)|#[0-9a-f]+),/i.exec(g);
    if (m) { ctx.fillStyle = m[1]; ctx.fillRect(x, y, w, h); }
    return;
  }
  var o = IMG[urlOf(l)]; if (!o || !o.ok) return;
  var rep = l.rep || 'no-repeat', xs = [x], ys = [y], i;
  if (rep === 'repeat-x' || rep === 'repeat') { xs = []; for (i = x - Math.ceil(x / w) * w; i < W; i += w) xs.push(i); }
  if (rep === 'repeat-y' || rep === 'repeat') { ys = []; for (i = y - Math.ceil(y / h) * h; i < H; i += h) ys.push(i); }
  ys.forEach(function (yy) { xs.forEach(function (xx) { ctx.drawImage(o.im, xx, yy, w, h); }); });
}

/* ---------- 毛边 / 手撕边（letter 里是 CSS 遮罩，这里画成路径） ---------- */
function edgePath(W, H, e, torn, Q) {
  var seed = torn ? 71 : 13, R = function () { return (seed = seed * 16807 % 2147483647) / 2147483647; };
  function edge(len) {
    var n = Math.max(8, Math.round(len / (torn ? 4 : 5))), pts = [], w = .5;
    for (var i = 0; i <= n; i++) {
      var d;
      if (torn) { w = Math.min(1, Math.max(0, w + (R() - .5) * .55)); d = e * (.06 + w * .62 + R() * .3); }
      else d = e * (.15 + R() * .7);
      pts.push([len * i / n, d]);
    }
    return pts;
  }
  var top = edge(W), right = edge(H), bottom = edge(W), left = edge(H), p = new Path2D(), cr = e * .62;
  top.forEach(function (q, i) { var x = Math.min(W - cr, Math.max(cr, q[0])); i ? p.lineTo(x * Q, q[1] * Q) : p.moveTo(x * Q, q[1] * Q); });
  right.forEach(function (q) { var y = Math.min(H - cr, Math.max(cr, q[0])); p.lineTo((W - q[1]) * Q, y * Q); });
  bottom.slice().reverse().forEach(function (q) { var x = Math.min(W - cr, Math.max(cr, q[0])); p.lineTo(x * Q, (H - q[1]) * Q); });
  left.slice().reverse().forEach(function (q) { var y = Math.min(H - cr, Math.max(cr, q[0])); p.lineTo(q[1] * Q, y * Q); });
  p.closePath();
  return p;
}

/** 画整张纸（文字之下）。s = 纸张设置；F = 尺寸；m = 边距（CSS 像素）；Q = 导出倍率；返回 canvas */
function paint(s, F, m, Q, geo) {
  var W = F.w, H = F.h, c = document.createElement('canvas');
  c.width = Math.round(W * Q); c.height = Math.round(H * Q);
  var ctx = c.getContext('2d'), L = root.LetterTextures, M = (L && L.MATERIALS[s.material]) || (L ? L.MATERIALS.smooth : {}), dark = isDark(s.paperColor);
  var p = document.createElement('canvas'); p.width = c.width; p.height = c.height;
  var x = p.getContext('2d');
  x.save(); x.scale(Q, Q);
  x.fillStyle = s.paperColor; x.fillRect(0, 0, W, H);
  // 暗角（letter：radial-gradient(ellipse at 50% 45%, transparent 60%, vign 100%)）
  var vk = M.vign || 1, rx = W / 2 * Math.SQRT2, ry = H * .55 * Math.SQRT2;
  x.save(); x.translate(W / 2, H * .45); x.scale(rx, ry);
  var vg = x.createRadialGradient(0, 0, 0, 0, 0, 1);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(.6, dark ? 'rgba(0,0,0,0)' : 'rgba(110,80,35,0)'); vg.addColorStop(1, dark ? 'rgba(0,0,0,' + (.35 * vk) + ')' : 'rgba(110,80,35,' + (.1 * vk) + ')');
  x.fillStyle = vg; x.fillRect(-1.5, -1.5, 3, 3); x.restore();
  // 材质
  if (L) { var pat = x.createPattern(L.textureCanvas(s.material), 'repeat'); x.fillStyle = pat; x.fillRect(0, 0, W, H); }
  // 纸张自带版式，再上面是装饰（与 letter 的层次一致）
  geo.orn.layers.forEach(function (l) { drawLayer(x, l, W, H); });
  geo.decor.layers.forEach(function (l) { drawLayer(x, l, W, H); });
  x.restore();
  if (M.mask) {
    var torn = M.mask === 'torn', e = torn ? Math.max(10, Math.round(m * .2)) : Math.max(6, Math.round(m * .12));
    var path = edgePath(W, H, e, torn, Q);
    ctx.fillStyle = dark ? '#2a2a2c' : '#faf9f6'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.save();
    ctx.shadowColor = torn ? 'rgba(60,40,20,.28)' : 'rgba(60,40,20,.18)'; ctx.shadowBlur = 6 * Q; ctx.shadowOffsetY = 1.5 * Q;
    ctx.fillStyle = s.paperColor; ctx.fill(path); ctx.restore();
    ctx.save(); ctx.clip(path); ctx.drawImage(p, 0, 0); ctx.restore();
  } else ctx.drawImage(p, 0, 0);
  return c;
}

/** 线格：在正文区里按行高 G 画满（输出像素） */
function rules(ctx, s, ink, box, opt) {
  var r = s.rule; if (!r || r === 'none') return;
  opt = opt || {};
  if (opt.cover && (r === 'lines' || r === 'red' || r === 'gaozhi')) return;
  var G = box.G, x0 = box.x0, x1 = box.x1, y0 = box.y0, y1 = box.y1, fs = box.fs, lw = Math.max(1, box.Q);
  ctx.save(); ctx.strokeStyle = ctx.fillStyle = ruleColor(s, ink); ctx.lineWidth = lw;
  var n = Math.floor((y1 - y0) / G + .001), i;
  if (r === 'lines' || r === 'red') {
    var off = G / 2 + fs * .66;
    for (i = 0; i < n; i++) { var yy = Math.round(y0 + i * G + off) + .5; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke(); }
  } else if (r === 'grid' || r === 'gaozhi') {
    var cols = Math.floor((x1 - x0) / G + .001), yb = y0 + n * G, xr = x0 + cols * G;
    if (r === 'grid') { yb = y1; xr = x1; n = Math.floor((y1 - y0) / G); cols = Math.floor((x1 - x0) / G); }
    for (i = 0; i <= n; i++) { var y = Math.round(y0 + i * G) + .5; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(r === 'gaozhi' ? x0 + cols * G : x1, y); ctx.stroke(); }
    for (i = 0; i <= cols; i++) { var xx = Math.round(x0 + i * G) + .5; ctx.beginPath(); ctx.moveTo(xx, y0); ctx.lineTo(xx, r === 'gaozhi' ? y0 + n * G : y1); ctx.stroke(); }
  } else if (r === 'dots') {
    var rr = Math.max(1, box.Q * 1.1);
    for (var yd = y0; yd <= y1 + .5; yd += G) for (var xd = x0; xd <= x1 + .5; xd += G) { ctx.beginPath(); ctx.arc(xd + box.Q, yd + box.Q, rr, 0, 6.3); ctx.fill(); }
  }
  ctx.restore();
}

var API = { FORMATS: FORMATS, PRESETS: PRESETS, PAPER_COLORS: PAPER_COLORS, RULES: RULES, INKS: INKS,
  isDark: isDark, hexA: hexA, lum: lum, presetById: presetById, inkFor: inkFor, ruleColor: ruleColor,
  geometry: geometry, pending: pending, urls: urls, load: load, paint: paint, rules: rules };
root.XhsPaper = API;
})(this);
