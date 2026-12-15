/* 50_ui.js — G.Scenes : titre, intro, cartes de niveau, dialogues, client, bilan, boutique, mot de passe,
   fin de partie, scores, pause. Tout est dessiné dans le canvas 416×224 (style jeu PC 1992). */
(function () {
  'use strict';
  var G = window.G;
  var W = G.W || 416, H = G.H || 224;
  var THEMES = ['openspace', 'datacenter', 'firewall', 'cloud', 'board'];
  var THEME_COL = {
    openspace: ['#3a5a8a', '#0e1a33'], datacenter: ['#1a5a46', '#03130d'], firewall: ['#8a2a10', '#1e0603'],
    cloud: ['#5a8ad0', '#16264e'], board: ['#5a3a7a', '#150a25']
  };
  var CATCH = ['Ça, c\'est bien.', 'Ça, c\'est plutôt bon.'];

  /* ================= utilitaires défensifs ================= */
  function slice(a, n) { return Array.prototype.slice.call(a, n || 0); }
  function call(obj, fn) {
    if (!obj || typeof obj[fn] !== 'function') return undefined;
    try { return obj[fn].apply(obj, slice(arguments, 2)); } catch (e) { console.error('[UI] ' + fn, e); return undefined; }
  }
  function S(fn) { // appel G.Sprites ; renvoie false si absent
    if (G.Sprites && typeof G.Sprites[fn] === 'function') {
      try { G.Sprites[fn].apply(G.Sprites, slice(arguments, 1)); return true; } catch (e) { console.error('[UI] Sprites.' + fn, e); }
    }
    return false;
  }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function fmtF(n) { return G.fmtF ? G.fmtF(n) : Math.round(n || 0) + ' F'; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function catchphrase() {
    var c = G.Levels && G.Levels.catchphrases;
    return pick(c && c.length ? c : CATCH);
  }

  /* ---- entrées ---- */
  function pr(k) { return !!(G.Input && G.Input.pressed && G.Input.pressed(k)); }
  function dn(k) { return !!(G.Input && G.Input.down && G.Input.down(k)); }
  function okP() { return pr('start') || pr('jump'); }
  function setMode(m) { call(G.Input, 'setMode', m); }
  var hold = { up: 0, down: 0, left: 0, right: 0 }, repHit = {};
  function tickHold(dt) {
    for (var k in hold) {
      if (dn(k)) {
        var b = hold[k]; hold[k] += dt;
        repHit[k] = pr(k) || (hold[k] > 0.38 && Math.floor((hold[k] - 0.38) / 0.09) > Math.floor((b - 0.38) / 0.09));
      } else { hold[k] = 0; repHit[k] = false; }
    }
  }
  function rep(k) { return !!repHit[k]; }

  /* ---- toucher/clic sur le canvas (menus, choix) ---- */
  var tapPt = null, tapFresh = null, gestureHook = null, tapBound = false;
  function bindTap() {
    if (tapBound || !G.canvas || !G.canvas.addEventListener) return;
    tapBound = true;
    G.canvas.addEventListener('click', function (e) {
      var r = G.canvas.getBoundingClientRect(); if (!r.width) return;
      var x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
      call(G.Audio, 'unlock');
      if (gestureHook) { try { gestureHook(x, y); } catch (err) { console.error(err); } }
      tapPt = { x: x, y: y };
    });
  }
  function tap() { var t = tapFresh; tapFresh = null; return t; }
  function inR(p, r) { return !!(p && r && p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h); }

  /* ---- audio ---- */
  var A = {
    sfx: function (n, o) { call(G.Audio, 'sfx', n, o); },
    music: function (t) { call(G.Audio, 'playMusic', t); },
    stop: function () { call(G.Audio, 'stopMusic'); },
    amb: function (t) { call(G.Audio, 'setAmbience', t); },
    speak: function (txt, o) {
      if (G.Audio && typeof G.Audio.speak === 'function') { try { G.Audio.speak(txt, o); return true; } catch (e) { console.error(e); } }
      return false;
    },
    hush: function () { call(G.Audio, 'stopSpeak'); }
  };
  function isMuted() { return G.Audio && G.Audio.muted !== undefined ? !!G.Audio.muted : !!(G.store && G.store.muted); }

  /* ---- texte ---- */
  function txt(ctx, s, x, y, o) {
    o = o || {}; s = String(s);
    var oo = { color: o.color || '#fff', align: o.align || 'left', scale: o.scale || 1, shadow: o.shadow === undefined ? '#000' : o.shadow };
    if (G.Font && typeof G.Font.draw === 'function') {
      try { G.Font.draw(ctx, s, Math.round(x), Math.round(y), oo); return; } catch (e) { console.error(e); }
    }
    ctx.save(); ctx.font = (8 * oo.scale) + 'px monospace'; ctx.textBaseline = 'top'; ctx.textAlign = oo.align;
    if (oo.shadow) { ctx.fillStyle = oo.shadow; ctx.fillText(s, x + oo.scale, y + oo.scale); }
    ctx.fillStyle = oo.color; ctx.fillText(s, x, y); ctx.restore();
  }
  function meas(s, sc) {
    sc = sc || 1;
    if (G.Font && G.Font.measure) { try { var m = G.Font.measure(String(s), sc); if (typeof m === 'number' && isFinite(m)) return m; } catch (e) {} }
    return String(s).length * 6 * sc;
  }
  function lh(sc) {
    sc = sc || 1;
    if (G.Font && G.Font.lineHeight) { try { var v = G.Font.lineHeight(sc); if (v > 0) return v; } catch (e) {} }
    return 9 * sc;
  }
  function wrap(s, mw, sc) {
    var out = [];
    String(s).split('\n').forEach(function (par) {
      var line = '';
      par.split(' ').forEach(function (w) {
        var t = line ? line + ' ' + w : w;
        if (!line || meas(t, sc) <= mw) line = t; else { out.push(line); line = w; }
      });
      out.push(line);
    });
    return out;
  }
  function fit(s, mw, sc) {
    s = String(s); if (meas(s, sc) <= mw) return s;
    while (s.length > 1 && meas(s + '…', sc) > mw) s = s.slice(0, -1);
    return s + '…';
  }
  function para(ctx, s, x, y, mw, o) { // paragraphe ; renvoie y suivant
    o = o || {}; var L = lh(o.scale || 1) + (o.gap || 0);
    wrap(s, mw, o.scale || 1).forEach(function (l) {
      var xx = o.align === 'center' ? x + mw / 2 : x;
      txt(ctx, l, xx, y, o); y += L;
    });
    return y;
  }

  /* ---- couleurs, fenêtres pixel ---- */
  function hex(c) {
    c = String(c).replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)];
  }
  function mix(a, b, t) {
    var A1 = hex(a), B1 = hex(b);
    return 'rgb(' + Math.round(A1[0] + (B1[0] - A1[0]) * t) + ',' + Math.round(A1[1] + (B1[1] - A1[1]) * t) + ',' + Math.round(A1[2] + (B1[2] - A1[2]) * t) + ')';
  }
  function bands(ctx, x, y, w, h, c1, c2, n) {
    n = n || 8;
    for (var i = 0; i < n; i++) {
      var y0 = y + Math.floor(h * i / n), y1 = y + Math.floor(h * (i + 1) / n);
      ctx.fillStyle = mix(c1, c2, n > 1 ? i / (n - 1) : 0); ctx.fillRect(x, y0, w, y1 - y0);
    }
  }
  function frame(ctx, x, y, w, h, o) {
    o = o || {}; x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    var hi = o.hi || '#c8d4ff', lo = o.lo || '#141c50';
    ctx.fillStyle = '#000'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = hi; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = lo; ctx.fillRect(x + 1, y + 1, w - 1, h - 1);
    ctx.fillStyle = o.mid || '#5868c8'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    ctx.fillStyle = lo; ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
    ctx.fillStyle = o.hi2 || '#8090e8'; ctx.fillRect(x + 4, y + 4, w - 7, h - 7);
    if (o.bg2) bands(ctx, x + 4, y + 4, w - 8, h - 8, o.bg || '#18206a', o.bg2, o.n || 6);
    else { ctx.fillStyle = o.bg || '#18206a'; ctx.fillRect(x + 4, y + 4, w - 8, h - 8); }
  }
  function win(ctx, x, y, w, h, title, o) { // fenêtre avec barre de titre ; renvoie y du contenu
    o = o || {}; frame(ctx, x, y, w, h, o);
    if (!title) return y + 6;
    bands(ctx, x + 4, y + 4, w - 8, 11, o.t1 || '#000080', o.t2 || '#1084d0', 8);
    txt(ctx, fit(title, w - (o.noClose ? 14 : 28), 1), x + 8, y + 6, { color: '#fff' });
    if (!o.noClose) {
      ctx.fillStyle = '#c0c0c0'; ctx.fillRect(x + w - 15, y + 5, 9, 9);
      ctx.fillStyle = '#fff'; ctx.fillRect(x + w - 15, y + 5, 9, 1); ctx.fillRect(x + w - 15, y + 5, 1, 9);
      ctx.fillStyle = '#404040'; ctx.fillRect(x + w - 13, y + 9, 5, 1);
    }
    return y + 17;
  }
  function arrow(ctx, x, y, col, t) { // curseur clignotant ▶
    if (t !== undefined && Math.floor(t * 4) % 2) return;
    ctx.fillStyle = col || '#ffd24a';
    for (var i = 0; i < 4; i++) ctx.fillRect(x + i, y + i, 1, 7 - 2 * i);
  }
  function downArrow(ctx, x, y, col) {
    ctx.fillStyle = col || '#ffd24a';
    for (var i = 0; i < 4; i++) ctx.fillRect(x + i, y + i, 7 - 2 * i, 1);
  }
  function dim(ctx, a) { ctx.fillStyle = 'rgba(0,0,10,' + a + ')'; ctx.fillRect(0, 0, W, H); }
  function scanlines(ctx, a) { ctx.fillStyle = 'rgba(0,0,0,' + (a || 0.18) + ')'; for (var y = 0; y < H; y += 2) ctx.fillRect(0, y, W, 1); }
  var STARS = (function () { var r = G.rng ? G.rng(99) : Math.random, s = []; for (var i = 0; i < 70; i++) s.push([r() * W | 0, r() * H | 0, r()]); return s; })();
  function stars(ctx, t) {
    for (var i = 0; i < STARS.length; i++) {
      var s = STARS[i], b = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + s[2] * 9));
      ctx.fillStyle = 'rgba(200,220,255,' + b.toFixed(2) + ')'; ctx.fillRect(s[0], s[1], 1, 1);
      if (s[2] > 0.9) { ctx.fillRect(s[0] - 1, s[1], 3, 1); ctx.fillRect(s[0], s[1] - 1, 1, 3); }
    }
  }

  /* ---- sprites (avec replis) ---- */
  var fbPortraits = {};
  function portrait(key) {
    var p = call(G.Sprites, 'portrait', key);
    if (p && (p.width || p.naturalWidth)) return p;
    if (!fbPortraits[key]) {
      var c = document.createElement('canvas'); c.width = c.height = 48; var x = c.getContext('2d');
      x.fillStyle = '#304080'; x.fillRect(0, 0, 48, 48);
      x.fillStyle = '#f0c8a0'; x.fillRect(14, 10, 20, 26);
      x.fillStyle = /fabrice/.test(key) ? '#bbb' : '#542'; x.fillRect(13, 7, 22, 6);
      x.fillStyle = '#28a'; x.fillRect(18, 19, 3, 2); x.fillRect(27, 19, 3, 2);
      x.fillStyle = '#833'; x.fillRect(20, 29, 8, 2);
      x.fillStyle = '#eee'; x.fillRect(8, 38, 32, 10);
      fbPortraits[key] = c;
    }
    return fbPortraits[key];
  }
  function drawPortrait(ctx, key, x, y) {
    ctx.fillStyle = '#000'; ctx.fillRect(x - 2, y - 2, 52, 52);
    ctx.fillStyle = '#c8d4ff'; ctx.fillRect(x - 1, y - 1, 50, 50);
    ctx.fillStyle = '#101848'; ctx.fillRect(x, y, 49, 49);
    ctx.fillStyle = '#202860'; ctx.fillRect(x, y, 48, 48);
    var p = portrait(key); if (p) { try { ctx.drawImage(p, x, y, 48, 48); } catch (e) {} }
  }
  function player(ctx, x, y, o) {
    o = o || {}; if (!o.suit) o.suit = (G.state && G.state.suit) || 'white';
    if (!S('drawPlayer', ctx, Math.round(x), Math.round(y), o)) {
      ctx.fillStyle = o.suit === 'navy' ? '#203070' : '#eee'; ctx.fillRect(x - 5, y - 28, 10, 22);
      ctx.fillStyle = '#ccc'; ctx.fillRect(x - 4, y - 34, 8, 6);
      ctx.fillStyle = '#333'; ctx.fillRect(x - 9, y - 2, 18, 2);
    }
  }
  function npc(ctx, k, x, y, o) {
    if (!S('drawNPC', ctx, k, Math.round(x), Math.round(y), o || {})) {
      ctx.fillStyle = '#865'; ctx.fillRect(x - 7, y - 30, 14, 30); ctx.fillStyle = '#fc9'; ctx.fillRect(x - 4, y - 28, 8, 7);
    }
  }
  function bg(ctx, theme, cx) {
    if (!S('drawBackground', ctx, theme, Math.round(cx || 0), 0)) {
      var c = THEME_COL[theme] || THEME_COL.openspace; bands(ctx, 0, 0, W, H, c[0], c[1], 12);
    }
  }
  function logo(ctx, x, y, sc) {
    if (!S('drawLogo', ctx, x, y, sc)) {
      txt(ctx, 'FABRICE,', x, y, { align: 'center', scale: sc * 2, color: '#ffd24a' });
      txt(ctx, 'LA VENTE', x, y + lh(sc * 2), { align: 'center', scale: sc * 2, color: '#ff6a3a' });
    }
  }
  var logoCrop = null;
  function getLogoCrop() { // logo à l'échelle 1, recadré sur ses pixels visibles
    if (logoCrop) return logoCrop;
    var c = document.createElement('canvas'); c.width = 1200; c.height = 500;
    var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    logo(g, 600, 0, 1);
    var d, x0 = 1200, y0 = 500, x1 = -1, y1 = -1;
    try { d = g.getImageData(0, 0, 1200, 500).data; } catch (e) { return null; }
    for (var y = 0; y < 500; y++) for (var x = 0; x < 1200; x++) if (d[(y * 1200 + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    var o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
    o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
    logoCrop = o; return o;
  }
  function fitLogo(ctx, cx, y, maxW, maxH) { // dessine le logo centré, contenu dans maxW×maxH ; renvoie le bas
    var L = getLogoCrop();
    if (!L) { logo(ctx, cx, y, 1); return y + 40; }
    var sc = Math.min(maxW / L.width, maxH / L.height, 3);
    if (sc >= 1) sc = Math.floor(sc);
    var w = Math.round(L.width * sc), h = Math.round(L.height * sc);
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(L, Math.round(cx - w / 2), Math.round(y), w, h); ctx.restore();
    return y + h;
  }
  function icon(ctx, n, x, y) { if (!S('drawIcon', ctx, n, x, y)) { ctx.fillStyle = '#ffd24a'; ctx.fillRect(x + 1, y + 1, 6, 6); } }

  /* ---- confettis (particules locales) ---- */
  var CONF_COL = ['#ffd24a', '#ff5a5a', '#5ad0ff', '#7aff7a', '#ff9af0', '#ffffff'];
  function confetti(arr, n, x, y) {
    for (var i = 0; i < n; i++) arr.push({ x: x !== undefined ? x : Math.random() * W, y: y !== undefined ? y : -Math.random() * 60,
      vx: (Math.random() - 0.5) * (x !== undefined ? 160 : 30), vy: x !== undefined ? -60 - Math.random() * 120 : 20 + Math.random() * 40,
      c: pick(CONF_COL), l: 3 + Math.random() * 2, w: Math.random() < 0.5 ? 2 : 3 });
  }
  function updParts(arr, dt) {
    for (var i = arr.length - 1; i >= 0; i--) {
      var p = arr[i]; p.vy += 90 * dt; if (p.vy > 60) p.vy = 60; p.vx *= 0.98;
      p.x += (p.vx + Math.sin(p.y * 0.1) * 15) * dt; p.y += p.vy * dt; p.l -= dt;
      if (p.l <= 0 || p.y > H + 4) arr.splice(i, 1);
    }
  }
  function drawParts(ctx, arr) { for (var i = 0; i < arr.length; i++) { var p = arr[i]; ctx.fillStyle = p.c; ctx.fillRect(p.x | 0, p.y | 0, p.w, 2); } }

  /* ================= niveaux / état ================= */
  function levelCount() { return (G.Levels && G.Levels.count) || 5; }
  var lvCache = {};
  function getLevel(i) {
    var lv = null;
    if (G.Levels && typeof G.Levels.get === 'function') { try { lv = G.Levels.get(i); } catch (e) { console.error(e); } }
    if (lv) return lv;
    if (!lvCache[i]) {
      lvCache[i] = { index: i, theme: THEMES[i % 5], name: 'Q' + (i + 1) + ' — Trimestre ' + (i + 1), subtitle: '', product: 'SaaS',
        quota: 300000 * (i + 1), password: '', screens: 60, music: 'level' + (i + 1), ambience: THEMES[i % 5],
        client: { name: 'Le client', company: 'SA Client', portrait: 'client' + (i + 1), npc: 'client' + (i + 1) } };
    }
    return lvCache[i];
  }
  function quotaSum(n) { var s = 0; for (var i = 0; i < n; i++) s += (getLevel(i).quota || 0); return s; }
  function targetTotal() { return (G.Levels && G.Levels.targetTotal) || quotaSum(levelCount()) || 1; }
  function st() { if (!G.state) G.newGame(); return G.state; }
  function clientInfo(lv) {
    var c = lv.client || {};
    return { name: c.name || 'Le client', company: c.company || '', portrait: c.portrait || ('client' + (lv.index + 1)), npc: c.npc || ('client' + (lv.index + 1)) };
  }
  function evalCond(cond) {
    if (!cond) return true;
    var s = st(), q = getLevel(s.level).quota || 0;
    if (cond.minLevelMoneyRatio != null && !(s.levelMoney >= q * cond.minLevelMoneyRatio)) return false;
    if (cond.maxLevelMoneyRatio != null && !(s.levelMoney <= q * cond.maxLevelMoneyRatio)) return false;
    if (cond.minCred != null && !(s.cred >= cond.minCred)) return false;
    if (cond.maxCred != null && !(s.cred <= cond.maxCred)) return false;
    if (cond.minMoney != null && !(s.money >= cond.minMoney)) return false;
    if (cond.upgrade && !((s.upgrades && s.upgrades[cond.upgrade]) > 0)) return false;
    if (cond.flag && !(s.flags && s.flags[cond.flag])) return false;
    if (cond.notFlag && s.flags && s.flags[cond.notFlag]) return false;
    return true;
  }
  function subst(t) {
    var s = st(), lv = getLevel(s.level), c = clientInfo(lv);
    return String(t).replace(/\{(\w+)\}/g, function (m, k) {
      switch (k) {
        case 'quota': return fmtF(lv.quota); case 'levelMoney': return fmtF(s.levelMoney); case 'money': return fmtF(s.money);
        case 'client': return c.name; case 'company': return c.company; case 'product': return lv.product || '';
        case 'cred': return String(s.cred); case 'name': return s.name || 'Fabrice';
      }
      return m;
    });
  }
  /* mini-évaluateur d'expressions (pas d'eval) : nombres, quota, levelMoney, money, + - * / ( ) */
  function evalExpr(expr) {
    if (typeof expr === 'number') return expr;
    var s = st(), lv = getLevel(s.level);
    var vars = { quota: lv.quota || 0, levelMoney: s.levelMoney || 0, money: s.money || 0, cred: s.cred || 0 };
    var toks = String(expr).match(/\d+(?:\.\d+)?|[A-Za-z_]\w*|[-+*/()]/g) || [], p = 0;
    function prim() {
      var t = toks[p++];
      if (t === '(') { var v = add(); p++; return v; }
      if (t === '-') return -prim();
      if (/^\d/.test(t || '')) return parseFloat(t);
      if (t && vars.hasOwnProperty(t)) return vars[t];
      return 0;
    }
    function mul() { var v = prim(); while (toks[p] === '*' || toks[p] === '/') { var o = toks[p++], r = prim(); v = o === '*' ? v * r : (r ? v / r : 0); } return v; }
    function add() { var v = mul(); while (toks[p] === '+' || toks[p] === '-') { var o = toks[p++], r = mul(); v = o === '+' ? v + r : v - r; } return v; }
    var v = add();
    return isFinite(v) ? v : 0;
  }
  function setFlags(f) { var s = st(); s.flags = s.flags || {}; (Array.isArray(f) ? f : [f]).forEach(function (k) { if (k) s.flags[k] = true; }); }
  function applyStateEffects(e, mode) {
    var s = st();
    if (e.money) s.levelMoney = Math.max(0, (s.levelMoney || 0) + e.money);
    if (e.cred) s.cred = clamp((s.cred || 0) + e.cred, 0, 100);
    if (e.clients) s.levelClients = (s.levelClients || 0) + e.clients;
    if (e.meetings) s.levelMeetingsAvoided = (s.levelMeetingsAvoided || 0) + e.meetings;
    if (e.lives) s.lives = Math.max(0, s.lives + e.lives);
    if (e.health && mode !== 'client') s.health = clamp(s.health + e.health, 0, s.maxHealth);
  }
  function applyGameEffects(e) {
    var e2 = {}, n = 0;
    for (var k in e) if (k !== 'sfx' && k !== 'fx' && k !== 'sale' && k !== 'refuse') { e2[k] = e[k]; n++; }
    if (!n) return;
    if (G.Game && typeof G.Game.applyEffects === 'function') call(G.Game, 'applyEffects', e2);
    else applyStateEffects(e2, 'game');
  }

  /* ================= petit encart d'effet (fx) ================= */
  function drawFxBox(ctx, kind, t, x, y) {
    frame(ctx, x, y, 72, 54, { bg: '#000010' });
    ctx.save(); ctx.beginPath(); ctx.rect(x + 4, y + 4, 64, 46); ctx.clip();
    bands(ctx, x + 4, y + 4, 64, 46, '#203060', '#0a1030', 5);
    var f = Math.floor(t * 10), cx = x + 36, by = y + 48, ok = true;
    switch (kind) {
      case 'door': {
        var dt0 = t < 0.35 ? 1 - t / 0.35 : 0;
        ok = S('drawProp', ctx, 'door', cx - 14, by, { t: dt0 });
        player(ctx, cx + 12, by, { anim: t > 0.35 ? 'hurt' : 'idle', frame: f, facing: -1 });
        if (t > 0.35) S('drawFX', ctx, 'stars', cx + 12, by - 34, { t: (t - 0.35) % 1, frame: f });
        break;
      }
      case 'explode':
        if (t < 0.6) ok = S('drawNPC', ctx, 'manager_slide', cx, by, { frame: f, state: 'idle' });
        else ok = S('drawFX', ctx, 'explosion', cx, by - 14, { t: Math.min(1, (t - 0.6) / 0.9), frame: f });
        break;
      case 'brawl': ok = S('drawNPC', ctx, 'brawlers', cx, by, { frame: f }); break;
      case 'tickets':
        S('drawNPC', ctx, 'intern_drowning', cx, by, { frame: f });
        ok = S('drawProp', ctx, 'ticket_pile', cx, by, { t: Math.min(1, t / 1.2) });
        break;
      case 'rain':
        S('drawEnemy', ctx, 'cloud', cx, by - 28, { frame: f, facing: 1, state: 'walk' });
        ctx.fillStyle = '#8cf';
        for (var i = 0; i < 8; i++) ctx.fillRect(cx - 14 + i * 4, by - 26 + ((t * 80 + i * 9) % 26), 1, 3);
        break;
      case 'spamstorm':
        for (var j = 0; j < 6; j++) ok = S('drawProjectile', ctx, 'spam', x + 10 + j * 10, y + 8 + ((t * 50 + j * 13) % 40), { frame: f, facing: 1 }) && ok;
        break;
      case 'popupwall':
        for (var k = 0; k < 3; k++) ok = S('drawEnemy', ctx, 'popup', x + 16 + k * 20, by - 8 - (k % 2) * 16, { frame: f + k, facing: 1, state: 'walk' }) && ok;
        break;
      case 'meeting': ok = S('drawProp', ctx, 'meeting_table', cx, by, { t: 1, frame: f }); icon(ctx, 'meeting', cx - 4, y + 8); break;
      default: ok = S('drawFX', ctx, kind, cx, by - 16, { t: (t % 1.2) / 1.2, frame: f });
    }
    if (!ok) txt(ctx, String(kind).toUpperCase(), cx, y + 22, { align: 'center', color: '#ffd24a' });
    ctx.restore();
  }

  /* ================= MOTEUR DE DIALOGUE ================= */
  function Dialog(id, opt) {
    this.opt = opt || {}; this.mode = this.opt.mode || 'game';
    var def = typeof id === 'string' ? (G.Dialogs && G.Dialogs[id]) : id;
    this.def = def; this.done = false; this.t = 0; this.fx = null; this.hold = 0; this.flash = 0;
    this.res = { sale: null, refuse: false, clients: 0 };
    if (!def || !def.nodes) { this.done = true; return; }
    var start = def.start; if (!start || !def.nodes[start]) start = Object.keys(def.nodes)[0];
    this.goto(start);
  }
  var DP = Dialog.prototype;
  DP.goto = function (id) {
    var n = id != null && this.def.nodes[id];
    if (!n) { this.done = true; return; }
    this.node = n; this.id = id;
    this.speaker = n.speaker || '';
    this.pkey = n.portrait || (/fabrice/i.test(this.speaker) ? 'fabrice' : null);
    this.text = subst(n.text || '');
    this.choices = (n.choices || []).map(function (c, i) {
      return { c: c, key: c.key || 'ABC'.charAt(i) || String(i + 1), ok: evalCond(c.cond), text: subst(c.text || '') };
    });
    this.sel = 0;
    for (var i = 0; i < this.choices.length; i++) if (this.choices[i].ok) { this.sel = i; break; }
    this.shown = 0; this.rects = [];
    this.layoutCalc();
    if (n.effects) this.apply(n.effects);
  };
  DP.layoutCalc = function () {
    var x = 4, w = W - 8, tx = this.pkey ? x + 64 : x + 10, tw = x + w - 10 - tx, L = lh(1);
    var lines = wrap(this.text, tw, 1), self = this;
    var ch = this.choices.map(function (c) { return wrap(c.text + (c.ok ? '' : ' (verrouillé)'), tw - 16, 1); });
    var chH = 0; ch.forEach(function (cl) { chH += cl.length * L + 3; });
    var h = 7 + (this.speaker ? 11 : 0) + lines.length * L + (ch.length ? 4 + chH : 0) + 8;
    h = clamp(Math.max(h, this.pkey ? 64 : 40), 40, H - 8);
    this.L = { x: x, w: w, h: h, y: H - h - 4, tx: tx, tw: tw, lines: lines, ch: ch, total: lines.join('').length };
    void self;
  };
  DP.apply = function (e) {
    if (!e) return;
    if (e.sfx) A.sfx(e.sfx);
    if (e.fx) this.fx = { kind: e.fx, t: 0 };
    if (e.flag) setFlags(e.flag);
    if (e.sale != null && e.sale !== false) this.res.sale = e.sale;
    if (e.refuse) this.res.refuse = true;
    if (e.clients) this.res.clients += e.clients;
    if (this.mode === 'client') applyStateEffects(e, 'client'); else applyGameEffects(e);
    if (this.opt.onEffects) this.opt.onEffects(e);
  };
  DP.choose = function (i) {
    var c = this.choices[i]; if (!c) return;
    if (!c.ok) { A.sfx('cancel'); this.flash = 0.35; this.sel = i; return; }
    this.sel = i; A.sfx('confirm');
    if (c.c.effects) this.apply(c.c.effects);
    this.next(c.c.next);
  };
  DP.next = function (id) {
    if ((id == null || !this.def.nodes[id]) && this.fx && this.fx.t < 1.4) { this.hold = 1.5 - this.fx.t; this.pending = id; return; }
    this.goto(id);
  };
  DP.move = function (d) {
    var n = this.choices.length;
    for (var k = 1; k <= n; k++) {
      var i = ((this.sel + d * k) % n + n) % n;
      if (this.choices[i].ok) { if (i !== this.sel) { this.sel = i; A.sfx('select'); } return; }
    }
  };
  DP.update = function (dt) {
    if (this.done) return;
    this.t += dt; if (this.flash > 0) this.flash -= dt;
    if (this.fx) { this.fx.t += dt; if (this.fx.t > 2.6) this.fx = null; }
    if (this.hold > 0) { this.hold -= dt; if (this.hold <= 0) this.goto(this.pending); return; }
    var L = this.L, tp = tap();
    if (this.shown < L.total) {
      var b = this.shown; this.shown = Math.min(L.total, this.shown + dt * 50);
      if (Math.floor(this.shown / 3) > Math.floor(b / 3)) A.sfx('blip', { vol: 0.3 });
      if (this.t > 0.12 && (okP() || tp)) this.shown = L.total;
      return;
    }
    if (!this.choices.length) {
      if (okP() || tp || pr('A')) { A.sfx('select'); this.next(this.node.next); }
      return;
    }
    var anyOk = this.choices.some(function (c) { return c.ok; });
    if (!anyOk) { if (okP() || tp) this.next(null); return; }
    if (rep('up')) this.move(-1);
    if (rep('down')) this.move(1);
    var keys = ['A', 'B', 'C'];
    for (var k = 0; k < 3; k++) if (pr(keys[k])) {
      for (var i = 0; i < this.choices.length; i++) if (this.choices[i].key === keys[k]) { this.choose(i); return; }
    }
    if (tp) { for (var j = 0; j < this.rects.length; j++) if (inR(tp, this.rects[j])) { this.choose(j); return; } }
    if (okP()) this.choose(this.sel);
  };
  DP.render = function (ctx) {
    if (this.done) return;
    var L = this.L, y0 = L.y, LH = lh(1);
    frame(ctx, L.x, y0, L.w, L.h, { bg: '#0c1450', bg2: '#1c2a84', n: 6 });
    if (this.pkey) {
      drawPortrait(ctx, this.pkey, L.x + 9, y0 + 8);
    }
    var y = y0 + 7;
    if (this.speaker) { txt(ctx, this.speaker, L.tx, y, { color: '#ffd24a' }); y += 11; }
    var left = Math.floor(this.shown);
    for (var i = 0; i < L.lines.length; i++) {
      var s = L.lines[i]; if (left <= 0) break;
      txt(ctx, s.substr(0, left), L.tx, y + i * LH, { color: '#ffffff' }); left -= s.length;
    }
    y += L.lines.length * LH;
    var typed = this.shown >= L.total;
    this.rects = [];
    if (this.choices.length) {
      y += 4;
      for (var c = 0; c < this.choices.length; c++) {
        var ch = this.choices[c], cl = L.ch[c], hh = cl.length * LH + 1;
        this.rects.push({ x: L.tx - 4, y: y - 2, w: L.tw + 8, h: hh + 2 });
        if (typed) {
          var sel = c === this.sel;
          if (sel) bands(ctx, L.tx - 4, y - 2, L.tw + 8, hh + 2, ch.ok ? '#2c54d8' : '#602020', '#183090', 3);
          ctx.fillStyle = ch.ok ? '#ffd24a' : '#59607a'; ctx.fillRect(L.tx, y - 1, 10, 9);
          ctx.fillStyle = '#000'; ctx.fillRect(L.tx + 1, y, 8, 7);
          txt(ctx, ch.key, L.tx + 2, y, { color: ch.ok ? '#ffd24a' : '#7880a0', shadow: null });
          var col = ch.ok ? (sel ? '#fff' : '#c8d4ff') : (sel && this.flash > 0 ? '#ff7070' : '#7880a0');
          for (var li = 0; li < cl.length; li++) txt(ctx, cl[li], L.tx + 14, y + li * LH, { color: col });
          if (sel && ch.ok) arrow(ctx, L.tx - 9, y, '#ffd24a', this.t);
        }
        y += hh + 2;
      }
    } else if (typed && Math.floor(this.t * 3) % 2 === 0) downArrow(ctx, L.x + L.w - 16, y0 + L.h - 11);
    if (this.fx) drawFxBox(ctx, this.fx.kind, this.fx.t, L.x + L.w - 80, Math.max(2, y0 - 58));
  };

  /* ================= MENU générique ================= */
  function Menu(items) { this.items = items; this.sel = 0; this.rects = []; this.t = 0; }
  Menu.prototype.label = function (i) { var l = this.items[i].label; return typeof l === 'function' ? l() : l; };
  Menu.prototype.update = function (dt) {
    this.t += dt || 0;
    var n = this.items.length;
    if (rep('up')) { this.sel = (this.sel + n - 1) % n; A.sfx('select'); }
    if (rep('down')) { this.sel = (this.sel + 1) % n; A.sfx('select'); }
    var tp = tap();
    if (tp) for (var i = 0; i < this.rects.length; i++) if (inR(tp, this.rects[i])) { this.sel = i; return this.fire(); }
    if (okP()) return this.fire();
    return null;
  };
  Menu.prototype.fire = function () { var it = this.items[this.sel]; if (it.act) it.act(); return it; };
  Menu.prototype.render = function (ctx, x, y, w, rowH) {
    rowH = rowH || 12; this.rects = [];
    for (var i = 0; i < this.items.length; i++) {
      var ry = y + i * rowH, sel = i === this.sel;
      this.rects.push({ x: x, y: ry - 2, w: w, h: rowH });
      if (sel) { bands(ctx, x, ry - 2, w, rowH - 1, '#2c54d8', '#183090', 3); arrow(ctx, x + 3, ry, '#ffd24a', this.t); }
      txt(ctx, fit(this.label(i), w - 16, 1), x + 12, ry, { color: sel ? '#fff' : '#b8c4f0' });
    }
  };

  /* ================= cinématique (plans + voix off) ================= */
  function Cine(shots, onDone) { this.shots = shots; this.i = -1; this.T = 0; this.onDone = onDone; this.next(); }
  Cine.prototype.next = function () {
    this.i++; A.hush();
    if (this.i >= this.shots.length) { this.finished = true; if (this.onDone) this.onDone(); return; }
    var s = this.shots[this.i], self = this, idx = this.i;
    this.t = 0; this.spoken = false;
    if (s.sfx) A.sfx(s.sfx);
    if (s.enter) s.enter.call(this);
    if (!s.say || !A.speak(s.say, { onend: function () { if (self.i === idx) self.spoken = true; } })) this.spoken = true;
  };
  Cine.prototype.update = function (dt) {
    if (this.finished) return;
    this.T += dt; this.t += dt;
    var s = this.shots[this.i];
    if (s.tick) s.tick.call(this, dt);
    if (this.T > 1 && (okP() || tap())) { this.skip(); return; }
    if (this.t >= s.min && (this.spoken || this.t >= s.min + 3)) this.next();
  };
  Cine.prototype.skip = function () { if (this.finished) return; this.finished = true; A.hush(); if (this.onDone) this.onDone(); };
  Cine.prototype.render = function (ctx) {
    var s = this.shots[Math.min(this.i, this.shots.length - 1)]; if (!s) return;
    if (s.draw) s.draw.call(this, ctx, this.t);
    if (s.sub) {
      var n = Math.floor(this.t * 32), sub = s.sub.substr(0, n), lines = wrap(s.sub, W - 40, 1);
      var hh = lines.length * lh(1) + 8;
      ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, H - hh - 6, W, hh + 6);
      var left = sub.length, y = H - hh - 1;
      lines.forEach(function (l) { if (left > 0) txt(ctx, l.substr(0, left), W / 2 - meas(l, 1) / 2, y, { color: '#ffe9a0' }); left -= l.length + 1; y += lh(1); });
    }
    if (this.T > 1) txt(ctx, 'OK : passer', W - 4, 3, { align: 'right', color: 'rgba(255,255,255,0.45)', shadow: null });
  };

  /* ================= GESTIONNAIRE DE SCÈNES ================= */
  var scenes = {}, cur = null, curName = null, trans = null, inited = false, shake = 0;
  function switchTo(name, params) {
    if (cur && cur.leave) { try { cur.leave(); } catch (e) { console.error(e); } }
    G.typing = null; gestureHook = null; tapFresh = tapPt = null;
    cur = scenes[name]; curName = name; G.Scenes.current = name;
    try { cur.enter(params || {}); } catch (e) { console.error('[UI] enter ' + name, e); }
  }
  function go(name, params) { G.Scenes.go(name, params); }

  function initOnce() {
    if (inited) return; inited = true;
    bindTap();
    G.on('dialog', function (d) { if (curName === 'play' && scenes.play.openDialog) scenes.play.openDialog(d && d.id, d && d.then); });
    G.on('goal', function () { if (curName === 'play' && !scenes.play.leaving) scenes.play.goal(); });
    G.on('death', function (d) { if (curName === 'play' && !scenes.play.leaving) scenes.play.death(d); });
    G.on('fired', function () { if (curName === 'play' && !scenes.play.leaving) { scenes.play.leaving = true; go('gameover', { reason: 'fired' }); } });
    G.on('pause', function (d) { if (curName === 'play' && !trans) scenes.play.togglePause(d || {}); });
  }

  G.Scenes = {
    current: null,
    go: function (name, params) {
      initOnce();
      if (!scenes[name]) { console.warn('[UI] scène inconnue', name); return; }
      params = params || {};
      if (!cur) { switchTo(name, params); trans = { phase: 'in', t: 0, dur: 0.4, kind: 'fade' }; return; }
      if (trans && trans.phase === 'out') { trans.next = name; trans.params = params; return; }
      trans = { phase: 'out', t: 0, dur: params.fast ? 0.15 : 0.32, kind: params.trans || 'fade', next: name, params: params };
    },
    update: function (dt) {
      initOnce();
      tapFresh = tapPt; tapPt = null;
      tickHold(dt);
      if (shake > 0) shake = Math.max(0, shake - dt);
      if (trans) {
        trans.t += dt;
        if (trans.phase === 'out') {
          if (trans.t >= trans.dur) { var k = trans.kind; switchTo(trans.next, trans.params); trans = { phase: 'in', t: 0, dur: 0.32, kind: k }; }
          return;
        }
        if (trans.t >= trans.dur) trans = null;
      }
      if (cur && cur.update) cur.update(dt);
    },
    render: function (ctx) {
      ctx.imageSmoothingEnabled = false;
      if (!cur) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
      ctx.save();
      if (shake > 0) ctx.translate(Math.round((Math.random() - 0.5) * 6 * shake * 3), Math.round((Math.random() - 0.5) * 4 * shake * 3));
      cur.render(ctx);
      ctx.restore();
      if (trans) {
        var a = clamp(trans.t / trans.dur, 0, 1); if (trans.phase === 'in') a = 1 - a;
        if (trans.kind === 'curtain') { // stores vénitiens rouges
          var bh = 16;
          for (var y = 0; y < H; y += bh) {
            var hh = Math.ceil(bh * a);
            bands(ctx, 0, y, W, hh, '#a01818', '#400404', 2);
          }
        } else { ctx.fillStyle = 'rgba(0,0,0,' + a.toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
      }
    },
    shake: function (s) { shake = Math.max(shake, s || 0.3); },
    // exposés pour réutilisation / tests
    Dialog: Dialog, _evalCond: evalCond, _evalExpr: evalExpr,
    _scene: function (n) { return scenes[n || curName]; }
  };

  /* ================= 1. TITRE ================= */
  var picker = null, lastPick = -1e9, customName = '', armed = false;
  function openPicker() {
    lastPick = now();
    try {
      if (!picker) {
        picker = document.createElement('input');
        picker.type = 'file'; picker.accept = 'audio/*';
        picker.style.cssText = 'position:fixed;left:-1000px;top:0;width:1px;height:1px;opacity:0';
        picker.addEventListener('change', function () {
          var f = picker.files && picker.files[0];
          if (f) {
            call(G.Audio, 'setCustomTheme', URL.createObjectURL(f));
            customName = f.name || 'MP3';
            if (curName === 'title') { A.music('title'); scenes.title.say('Musique chargée : ' + customName); }
          }
          picker.value = '';
        });
        document.body.appendChild(picker);
      }
      picker.click();
    } catch (e) { console.error(e); }
  }
  function okGesture(e) {
    if (e.type === 'keydown' && !(e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space' || e.code === 'KeyK')) return;
    if (curName === 'title' && scenes.title.menu && scenes.title.menu.sel === 3) openPicker();
  }
  function arm() {
    if (armed) return; armed = true;
    var b = document.querySelector('#touch .ok'); if (b) b.addEventListener('touchend', okGesture);
    window.addEventListener('keydown', okGesture);
  }
  function disarm() {
    if (!armed) return; armed = false;
    var b = document.querySelector('#touch .ok'); if (b) b.removeEventListener('touchend', okGesture);
    window.removeEventListener('keydown', okGesture);
  }

  scenes.title = {
    enter: function () {
      var self = this;
      setMode('menu'); A.amb(null); A.music('title');
      this.t = 0; this.idle = 0; this.msg = ''; this.msgT = 0;
      this.menu = new Menu([
        { label: 'Nouvelle partie', act: function () { A.sfx('confirm'); G.newGame(); go('intro', { trans: 'curtain' }); } },
        { label: 'Mot de passe', act: function () { A.sfx('confirm'); go('password'); } },
        { label: 'Meilleurs scores', act: function () { A.sfx('confirm'); go('scores'); } },
        { label: function () { return 'Musique perso (MP3)' + (customName ? ' : chargée' : ''); },
          act: function () { if (now() - lastPick > 900) openPicker(); self.say('Choisissez un fichier audio : il remplace la musique.'); } },
        { label: function () { return 'Son : ' + (isMuted() ? 'non' : 'oui'); }, act: function () { G.emit('mute'); A.sfx('select'); } }
      ]);
      gestureHook = function (x, y) { if (self.menu.rects[3] && inR({ x: x, y: y }, self.menu.rects[3])) openPicker(); };
    },
    say: function (m) { this.msg = m; this.msgT = 4; },
    leave: function () { disarm(); },
    update: function (dt) {
      this.t += dt; this.idle += dt; if (this.msgT > 0) this.msgT -= dt;
      if (G.Input && G.Input.any && G.Input.any()) this.idle = 0;
      this.menu.update(dt);
      if (this.menu.sel === 3) arm(); else disarm();
      if (this.idle > 30) { this.idle = 0; go('scores', { attract: true }); }
    },
    render: function (ctx) {
      var t = this.t;
      bg(ctx, 'openspace', t * 25);
      ctx.fillStyle = 'rgba(8,12,40,0.45)'; ctx.fillRect(0, 0, W, H);
      fitLogo(ctx, W / 2, 6, W - 16, 92);
      var mx = 118, my = 104, mw = 180;
      frame(ctx, mx, my, mw, 74, { bg: '#0c1450', bg2: '#1c2a84' });
      this.menu.render(ctx, mx + 8, my + 9, mw - 16, 12);
      var hint = this.msgT > 0 ? this.msg : (G.isTouch ? 'Pavé : choisir  -  OK : valider' : 'Flèches : choisir  -  Entrée : valider  -  M : son');
      txt(ctx, fit(hint, W - 16, 1), W / 2, 183, { align: 'center', color: this.msgT > 0 ? '#ffd24a' : '#a8b4e0' });
      var px = ((t * 70) % (W + 140)) - 70;
      player(ctx, px, H - 6, { anim: 'ride', frame: Math.floor(t * 10), facing: 1 });
      txt(ctx, 'v' + (G.VERSION || '?'), W - 3, H - 9, { align: 'right', color: '#8090c0' });
      txt(ctx, '© 1996 Trottinette Soft', 3, H - 9, { color: '#8090c0' });
    }
  };

  /* ================= 2. INTRO CINÉMATIQUE ================= */
  function nightOffice(ctx, t) {
    bg(ctx, 'openspace', 40);
    ctx.fillStyle = 'rgba(4,8,40,0.72)'; ctx.fillRect(0, 0, W, H);
    // rangées de bureaux en ombre chinoise
    ctx.fillStyle = '#04060f';
    for (var i = 0; i < 6; i++) { ctx.fillRect(10 + i * 70, 150, 56, 6); ctx.fillRect(14 + i * 70, 156, 3, 30); ctx.fillRect(62 + i * 70, 156, 3, 30); ctx.fillRect(28 + i * 70, 132, 22, 18); }
    // un seul écran allumé
    ctx.fillStyle = 'rgba(120,200,255,' + (0.5 + 0.1 * Math.sin(t * 20)) + ')'; ctx.fillRect(310, 134, 18, 14);
  }
  var INTRO_SHOTS = [
    { min: 3.4, say: 'Paris, La Défense. Mille neuf cent quatre-vingt-seize.',
      draw: function (ctx, t) {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
        var s = 'Paris, La Défense. 1996…', n = Math.floor(t * 14);
        txt(ctx, s.substr(0, n), W / 2 - meas(s, 2) / 2, 100, { scale: 2, color: '#e8e8e8' });
      } },
    { min: 4.8, say: 'Vingt-deux heures. Quatre cent quatre-vingt-onze tickets Jira plus tard, Fabrice est le dernier dans l\'open space.',
      sub: '22 h 00. Quatre cent quatre-vingt-onze tickets Jira plus tard, Fabrice est le dernier dans l\'open space.',
      tick: function () { var n = this.tickets || 0; this.tickets = Math.min(491, Math.floor(380 + 111 * Math.min(1, this.t / 3.2))); if (this.tickets !== n && this.tickets % 6 === 0) A.sfx('keyboard', { vol: 0.4 }); },
      enter: function () { this.tickets = 380; },
      draw: function (ctx, t) {
        nightOffice(ctx, t);
        // gros moniteur cathodique
        ctx.fillStyle = '#c8c0a8'; ctx.fillRect(120, 30, 176, 120); ctx.fillStyle = '#8a846e'; ctx.fillRect(120, 146, 176, 4);
        ctx.fillStyle = '#a8a088'; ctx.fillRect(180, 150, 56, 10); ctx.fillRect(160, 160, 96, 6);
        ctx.fillStyle = '#05200a'; ctx.fillRect(132, 40, 152, 96);
        txt(ctx, 'JIRA 1.0 - FILE DE TICKETS', 138, 46, { color: '#4f4', shadow: null });
        txt(ctx, 'Tickets fermés :', 138, 64, { color: '#4f4', shadow: null });
        var n = String(this.tickets || 380);
        txt(ctx, n, 208, 80, { scale: 3, color: n === '491' ? '#ff5' : '#4f4', shadow: null, align: 'center' });
        txt(ctx, 'Reste : 9 999 +', 138, 112, { color: '#2a2', shadow: null });
        if (Math.floor(t * 3) % 2) { ctx.fillStyle = '#4f4'; ctx.fillRect(138 + meas('Reste : 9 999 +', 1) + 2, 112, 5, 7); }
        ctx.fillStyle = 'rgba(120,255,140,0.06)'; for (var y = 40; y < 136; y += 2) ctx.fillRect(132, y, 152, 1);
      } },
    { min: 5, say: 'Un message de la direction. Doublez votre chiffre ce trimestre… ou c\'est la porte.',
      sub: '« Doublez votre chiffre ce trimestre… ou c\'est la porte. »', sfx: 'popup',
      draw: function (ctx, t) {
        nightOffice(ctx, t);
        var y = win(ctx, 70, 26, 276, 140, 'Messagerie - 1 nouveau message');
        txt(ctx, 'De : La Direction Générale', 80, y + 4, { color: '#ffd24a' });
        txt(ctx, 'Objet : VOTRE AVENIR (URGENT !!!)', 80, y + 14, { color: '#ffd24a' });
        ctx.fillStyle = '#8090e8'; ctx.fillRect(80, y + 25, 256, 1);
        var body = 'Fabrice,\nDoublez votre chiffre ce trimestre…\n… ou c\'est la porte.\n\nCordialement,\nLa Direction (envoyé de mon Minitel)';
        var n = Math.floor(t * 30), yy = y + 30;
        body.substr(0, n).split('\n').forEach(function (l, i) { txt(ctx, l, 80, yy + i * 10, { color: i === 2 ? '#ff7a7a' : '#fff' }); });
      } },
    { min: 5, say: 'Fabrice. Cinquante-huit ans. Un mètre quatre-vingt-dix de costard froissé. Et un dernier trimestre pour tout sauver.',
      sub: 'Fabrice. 58 ans. 1,90 m de costard froissé. Et un dernier trimestre pour tout sauver.',
      draw: function (ctx, t) {
        nightOffice(ctx, t);
        frame(ctx, 40, 40, 336, 100, { bg: '#0c1450', bg2: '#1c2a84' });
        drawPortrait(ctx, 'fabrice_tired', 58, 66);
        var lines = ['NOM : FABRICE', 'ÂGE : 58 ans', 'TAILLE : 1,90 m', 'ARMES : mallette, PC portable,', '        trottinette', 'MORAL : en mode sans échec'];
        for (var i = 0; i < lines.length && i < t * 2.5; i++) txt(ctx, lines[i], 122, 54 + i * 12, { color: i === 5 ? '#ff9a6a' : '#fff' });
      } },
    { min: 5, say: 'Il prend sa mallette, sa trottinette… et sa revanche.', sub: 'Il prend sa mallette, sa trottinette… et sa revanche.',
      tick: function () { if (this.t > 1.6 && !this.vroom) { this.vroom = true; A.sfx('scooter'); } },
      enter: function () { this.vroom = false; },
      draw: function (ctx, t) {
        nightOffice(ctx, t);
        var x = 120, anim = 'idle';
        if (t < 0.8) anim = 'crouch'; else if (t < 1.6) anim = 'idle'; else { anim = 'ride'; x = 120 + (t - 1.6) * (t - 1.6) * 20 + (t - 1.6) * 55; }
        player(ctx, x, 186, { anim: anim, frame: Math.floor(t * 10), facing: 1, suit: st().suit });
        if (t > 1.6) S('drawFX', ctx, 'dust', x - 14, 186, { t: (t * 2) % 1, frame: Math.floor(t * 10) });
        ctx.fillStyle = '#000'; ctx.fillRect(0, 186, W, 4);
        S('drawProp', ctx, 'door', 396, 186, { t: t > 2.2 ? 1 : 0 });
      } },
    { min: 4.2, say: 'Fabrice… La Vente.', sfx: 'whoosh',
      enter: function () { this.flashed = false; },
      tick: function () { if (this.t > 0.6 && !this.flashed) { this.flashed = true; A.sfx('explosion', { vol: 0.5 }); G.Scenes.shake(0.3); } },
      draw: function (ctx, t) {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
        stars(ctx, t);
        if (!this.logoCv) {
          this.logoCv = document.createElement('canvas'); this.logoCv.width = W; this.logoCv.height = H;
          var lc = this.logoCv.getContext('2d'); lc.imageSmoothingEnabled = false; fitLogo(lc, W / 2, 40, W - 24, 100);
        }
        var z = t < 0.6 ? 4 - 3 * (t / 0.6) : 1;
        ctx.save(); ctx.imageSmoothingEnabled = false;
        ctx.translate(W / 2, 90); ctx.scale(z, z); ctx.drawImage(this.logoCv, -W / 2, -90); ctx.restore();
        if (t > 0.6 && t < 1.0) { ctx.fillStyle = 'rgba(255,255,255,' + (1 - (t - 0.6) / 0.4) + ')'; ctx.fillRect(0, 0, W, H); }
        if (t > 1.2) txt(ctx, 'Une aventure à trottinette en 5 trimestres', W / 2, 170, { align: 'center', color: '#a8b4e0' });
      } }
  ];
  scenes.intro = {
    enter: function () {
      setMode('menu'); A.amb(null); A.music('intro');
      this.cine = new Cine(INTRO_SHOTS, function () { go('levelcard', { level: 0, trans: 'curtain' }); });
    },
    leave: function () { A.hush(); },
    update: function (dt) { this.cine.update(dt); },
    render: function (ctx) { this.cine.render(ctx); }
  };

  /* ================= 3. CARTE DE NIVEAU ================= */
  scenes.levelcard = {
    enter: function (p) {
      var s = st(), i = p.level != null ? p.level : s.level;
      s.level = i; s.levelMoney = 0; s.levelClients = 0; s.levelMeetingsAvoided = 0;
      if (s.health < s.maxHealth) s.health = s.maxHealth;
      this.i = i; this.lv = getLevel(i); this.t = 0;
      setMode('menu'); A.amb(null); A.stop(); A.sfx('whoosh');
    },
    update: function (dt) {
      this.t += dt;
      if ((this.t > 0.7 && (okP() || tap())) || this.t > 12) go('play', { level: this.i, intro: true });
    },
    render: function (ctx) {
      var lv = this.lv, t = this.t, c = THEME_COL[lv.theme] || THEME_COL.openspace, cl = clientInfo(lv);
      bands(ctx, 0, 0, W, H, c[0], c[1], 14);
      ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (var x = -H; x < W; x += 24) { ctx.save(); ctx.translate(x + (t * 20) % 24, 0); ctx.transform(1, 0, 0.5, 1, 0, 0); ctx.fillRect(0, 0, 10, H); ctx.restore(); }
      scanlines(ctx, 0.15);
      txt(ctx, 'TRIMESTRE ' + (this.i + 1) + ' / ' + levelCount(), W / 2, 10, { align: 'center', color: '#ffd24a' });
      var nm = lv.name || ('Q' + (this.i + 1)), sc = meas(nm, 2) > W - 20 ? 1 : 2;
      var slide = Math.max(0, 1 - t * 3) * W;
      txt(ctx, nm, W / 2 + slide, 24, { align: 'center', scale: sc, color: '#fff' });
      if (lv.subtitle) txt(ctx, fit(lv.subtitle, W - 20, 1), W / 2 - slide, 46, { align: 'center', color: '#c8d4ff' });
      var y = win(ctx, 24, 60, 368, 120, 'Fiche mission', { noClose: false });
      var rows = [['Produit à vendre', lv.product || '?'], ['Objectif trimestriel', fmtF(lv.quota)], ['Distance', (lv.screens || 60) + ' écrans de trottinette'], ['Client visé', cl.name]];
      for (var i = 0; i < rows.length; i++) {
        if (t < 0.3 + i * 0.25) break;
        txt(ctx, rows[i][0] + ' :', 36, y + 3 + i * 20, { color: '#a8b4e0' });
        txt(ctx, fit(rows[i][1], 230, 1), 44, y + 12 + i * 20, { color: i === 1 ? '#7aff7a' : '#fff' });
      }
      if (t > 1.2) {
        drawPortrait(ctx, cl.portrait, 306, y + 8);
        if (cl.company) para(ctx, cl.company, 272, y + 62, 116, { align: 'center', color: '#ffd24a' });
      }
      var px = ((t * 80) % (W + 80)) - 40;
      player(ctx, px, 210, { anim: 'ride', frame: Math.floor(t * 10), facing: 1 });
      if (t > 0.7 && Math.floor(t * 2.5) % 2 === 0) txt(ctx, 'OK pour enfourcher la trottinette', W / 2, 190, { align: 'center', color: '#fff' });
    }
  };

  /* ================= 4. JEU ================= */
  var LIFE_QUIPS = ['La batterie est à plat. On recharge et on y retourne !', 'Un ticket Jira de plus en pleine figure.',
    'Le client n\'attendra pas éternellement.', 'Nom d\'un chien de serveur ! Encore un essai.'];
  scenes.play = {
    enter: function (p) {
      var s = st(); this.i = p.level != null ? p.level : s.level; s.level = this.i;
      this.lv = getLevel(this.i); this.leaving = false; this.dialog = null; this.pause = null; this.lifeMsg = null; this.then = null; this.t = 0;
      setMode('game');
      if (G.Game) { call(G.Game, 'load', this.i); G.Game.paused = false; }
      A.music(this.lv.music || ('level' + (this.i + 1)));
      A.amb(this.lv.ambience || this.lv.theme);
      if (p.intro && this.lv.introDialog && G.Dialogs && G.Dialogs[this.lv.introDialog]) this.openDialog(this.lv.introDialog);
    },
    leave: function () { A.amb(null); if (G.Game) G.Game.paused = false; },
    openDialog: function (id, then) {
      var d = new Dialog(id, { mode: 'game' });
      if (d.done) { if (typeof then === 'function') { try { then(); } catch (e) { console.error(e); } } return; }
      this.dialog = d; this.then = then; if (G.Game) G.Game.paused = true; setMode('menu');
    },
    closeDialog: function () {
      var then = this.then; this.dialog = null; this.then = null;
      if (this.leaving) return;
      if (G.Game) G.Game.paused = !!this.pause; setMode(this.pause ? 'menu' : 'game');
      if (typeof then === 'function') { try { then(); } catch (e) { console.error(e); } }
    },
    goal: function () {
      this.leaving = true; if (G.Game) G.Game.paused = true; this.dialog = null;
      A.sfx('door_slam', { vol: 0.5 }); go('client', { trans: 'curtain' });
    },
    death: function (d) {
      var lives = d && d.lives != null ? d.lives : st().lives;
      if (lives <= 0) { this.leaving = true; go('gameover', { reason: 'lives' }); return; }
      this.lifeMsg = { t: 0, n: lives, q: pick(LIFE_QUIPS) }; if (G.Game) G.Game.paused = true; setMode('menu');
    },
    togglePause: function (d) {
      var self = this;
      if (this.pause) { if (!d.auto) this.closePause(); return; }
      if (this.leaving) return;
      A.sfx('select');
      this.pause = new Menu([
        { label: 'Reprendre', act: function () { self.closePause(); } },
        { label: function () { return 'Son : ' + (isMuted() ? 'non' : 'oui'); }, act: function () { G.emit('mute'); } },
        { label: 'Abandonner (retour au titre)', act: function () { self.leaving = true; self.pause = null; A.sfx('cancel'); go('title'); } }
      ]);
      if (G.Game) G.Game.paused = true; setMode('menu');
    },
    closePause: function () {
      this.pause = null; A.sfx('confirm');
      if (!this.dialog && !this.lifeMsg) { if (G.Game) G.Game.paused = false; setMode('game'); }
    },
    update: function (dt) {
      this.t += dt;
      if (this.leaving) return;
      if (this.pause) { this.pause.update(dt); return; }
      if (this.dialog) { this.dialog.update(dt); if (this.dialog.done) this.closeDialog(); return; }
      if (this.lifeMsg) {
        this.lifeMsg.t += dt;
        if (this.lifeMsg.t > 2.6 || (this.lifeMsg.t > 0.8 && (okP() || tap()))) {
          this.lifeMsg = null; if (G.Game) G.Game.paused = false; setMode('game'); call(G.Game, 'respawn');
        }
        return;
      }
      if (G.Game && G.Game.update) { try { G.Game.update(dt); } catch (e) { console.error(e); } }
    },
    render: function (ctx) {
      if (G.Game && G.Game.render) { try { G.Game.render(ctx); } catch (e) { console.error(e); bg(ctx, this.lv.theme, 0); } }
      else bg(ctx, this.lv.theme, 0);
      if (this.dialog) this.dialog.render(ctx);
      if (this.lifeMsg) {
        dim(ctx, 0.45);
        frame(ctx, 78, 62, 260, 84, { bg: '#300c0c', bg2: '#601818', hi: '#ffc8c8', mid: '#c05050', lo: '#400808', hi2: '#e08080' });
        drawPortrait(ctx, 'fabrice_tired', 90, 78);
        var n = this.lifeMsg.n;
        txt(ctx, 'Il reste ' + n + (n > 1 ? ' vies' : ' vie'), 148, 76, { scale: 2, color: '#ffd24a' });
        para(ctx, this.lifeMsg.q, 148, 100, 180, { color: '#fff' });
      }
      if (this.pause) {
        dim(ctx, 0.5);
        var y = win(ctx, 108, 60, 200, 84, 'PAUSE - Pause café');
        this.pause.render(ctx, 116, y + 6, 184, 13);
        txt(ctx, 'Le client, lui, n\'attend pas.', W / 2, y + 50, { align: 'center', color: '#a8b4e0' });
      }
    }
  };

  /* ================= 6. CONFRONTATION CLIENT ================= */
  function fallbackClientDialog(lv) {
    var c = clientInfo(lv);
    return { start: 'n1', nodes: {
      n1: { speaker: c.name, portrait: c.portrait, text: 'Alors, Fabrice, qu\'est-ce que vous venez me vendre ? Faites vite, j\'ai golf.',
        choices: [
          { key: 'A', text: 'Une offre honnête, chiffres à l\'appui.', cond: { minLevelMoneyRatio: 0.5 }, effects: { sale: 'quota', sfx: 'cash' }, next: null },
          { key: 'B', text: 'Bluffer : « Votre concurrent a déjà signé. »', cond: { minCred: 40 }, effects: { sale: 'levelMoney*1.2' }, next: null },
          { key: 'C', text: 'Partir en courant.', effects: { refuse: true, fx: 'door' }, next: null }
        ] } } };
  }
  scenes.client = {
    enter: function () {
      var s = st(); this.i = s.level; this.lv = getLevel(this.i); this.cl = clientInfo(this.lv);
      setMode('menu'); A.amb(null); A.music('client');
      this.t = 0; this.phase = 'dialog'; this.parts = []; this.out = null;
      var id = this.lv.clientDialog;
      this.dlg = new Dialog(id && G.Dialogs && G.Dialogs[id] ? id : fallbackClientDialog(this.lv), { mode: 'client' });
      if (this.dlg.done) this.dlg = new Dialog(fallbackClientDialog(this.lv), { mode: 'client' });
    },
    resolve: function () {
      var s = st(), lv = this.lv, r = this.dlg.res, q = lv.quota || 0;
      var signed = !r.refuse && r.sale != null;
      var sale = 0;
      if (signed) {
        sale = r.sale === 'quota' ? q : evalExpr(r.sale);
        sale = Math.round(Math.max(0, sale) * (1 + 0.1 * ((s.upgrades && s.upgrades.bonus) || 0)) / 100) * 100;
        if (sale <= 0) signed = false;
      }
      var lvl = s.levelMoney || 0, total = lvl + sale, quotaOk = total >= q;
      s.money = (s.money || 0) + total;
      var plus = signed && !r.clients ? 1 : 0; // le dialogue peut déjà donner clients:1
      s.clients = (s.clients || 0) + (s.levelClients || 0) + plus;
      s.meetingsAvoided = (s.meetingsAvoided || 0) + (s.levelMeetingsAvoided || 0);
      var dc = 0; if (!quotaOk) dc = -10; else if (signed) dc = 10;
      s.cred = clamp((s.cred || 0) + dc, 0, 100);
      var h = { level: this.i, sale: sale, signed: signed, quota: q, money: total, prospection: lvl, quotaOk: quotaOk,
        clients: (s.levelClients || 0) + plus, meetings: s.levelMeetingsAvoided || 0, cred: s.cred, credDelta: dc };
      (s.history = s.history || []).push(h);
      this.out = h; this.phase = 'result'; this.t2 = 0; this.stamped = false; this.sounded = false;
      this.bubble = signed ? catchphrase() : '';
    },
    update: function (dt) {
      this.t += dt; updParts(this.parts, dt);
      if (this.phase === 'dialog') { this.dlg.update(dt); if (this.dlg.done) this.resolve(); return; }
      this.t2 += dt;
      var o = this.out;
      if (!this.stamped && this.t2 > 0.3) { this.stamped = true; A.sfx(o.signed ? 'stamp' : 'door_slam'); G.Scenes.shake(0.25); }
      if (!this.sounded && this.t2 > 0.7) {
        this.sounded = true;
        if (o.signed) { A.sfx('cash'); confetti(this.parts, 60); confetti(this.parts, 30, 208, 70); } else A.sfx('refuse');
      }
      if (o.signed && this.t2 > 0.7 && this.t2 < 3 && Math.random() < 0.15) confetti(this.parts, 3);
      if (this.t2 > 1.2 && (okP() || tap())) {
        if (st().cred <= 0) go('gameover', { reason: 'fired' }); else go('summary');
      }
    },
    render: function (ctx) {
      var lv = this.lv, cl = this.cl, t = this.t, o = this.out, f = Math.floor(t * 10);
      bg(ctx, lv.theme, 200);
      ctx.fillStyle = 'rgba(10,10,30,0.45)'; ctx.fillRect(0, 0, W, H);
      // le bureau du client
      bands(ctx, 0, 112, W, 112, '#5a4030', '#2a1a10', 6);
      ctx.fillStyle = '#1a0e08'; ctx.fillRect(0, 112, W, 2);
      frame(ctx, 48, 4, 320, 22, { bg: '#3a2a10', bg2: '#6a4a20', hi: '#ffe0a0', mid: '#c09040', lo: '#402000', hi2: '#e0b060' });
      txt(ctx, fit('Bureau de ' + cl.name, 306, 1), W / 2, 11, { align: 'center', color: '#ffe9a0' });
      if (cl.company) txt(ctx, fit(cl.company, 200, 1), W / 2, 30, { align: 'center', color: '#c8b080' });
      // bureau en bois + écran
      npc(ctx, cl.npc, 306, 94, { frame: f, facing: -1, state: o && !o.signed ? 'attack' : 'idle' });
      ctx.fillStyle = '#6a3a1a'; ctx.fillRect(236, 86, 110, 26); ctx.fillStyle = '#8a5a2a'; ctx.fillRect(236, 84, 110, 4);
      ctx.fillStyle = '#4a2410'; ctx.fillRect(240, 92, 102, 1); ctx.fillRect(240, 100, 102, 1);
      ctx.fillStyle = '#c8c0a8'; ctx.fillRect(250, 64, 26, 20); ctx.fillStyle = '#20406a'; ctx.fillRect(253, 67, 20, 13);
      // Fabrice (éjecté si refus)
      var fx = 110, anim = 'idle';
      if (o && !o.signed) { var k = clamp(this.t2 / 0.4, 0, 1); fx = 110 - 70 * k; anim = 'hurt'; }
      if (o && o.signed && this.t2 > 0.7) anim = 'win';
      player(ctx, fx, 112, { anim: anim, frame: f, facing: 1 });
      S('drawProp', ctx, 'door', 22, 112, { t: o && !o.signed ? clamp(1 - (this.t2 - 0.35) / 0.15, 0, 1) : 0.15 });
      if (o && !o.signed && this.t2 > 0.4) S('drawFX', ctx, 'stars', 40, 80, { t: (this.t2 % 1), frame: f });
      if (this.phase === 'dialog') { this.dlg.render(ctx); drawParts(ctx, this.parts); return; }
      // bulle « Ça, c'est bien. »
      if (o.signed && this.t2 > 0.9) {
        var bw = meas(this.bubble, 1) + 16, bx = clamp(fx - bw / 2, 4, W - bw - 4);
        frame(ctx, bx, 44, bw, 16, { bg: '#ffffff', hi: '#ffffff', mid: '#d0d0d0', lo: '#808080', hi2: '#ffffff' });
        ctx.fillStyle = '#fff'; ctx.fillRect(fx - 2, 60, 5, 3); ctx.fillRect(fx - 1, 63, 3, 2);
        txt(ctx, this.bubble, bx + 6, 49, { color: '#102060', shadow: null });
      }
      // panneau de résultat
      var y = win(ctx, 70, 120, 276, 98, o.signed ? 'Bon de commande n° ' + (1000 + this.i * 37) : 'Procès-verbal de refus');
      var rows = [['Prospection (billets)', fmtF(o.prospection)], ['Vente au client' + ((st().upgrades.bonus || 0) ? ' (carte dorée)' : ''), o.signed ? fmtF(o.sale) : '0 F'],
        ['Total du trimestre', fmtF(o.money)], ['Quota', fmtF(o.quota)]];
      for (var i = 0; i < rows.length; i++) {
        txt(ctx, rows[i][0], 80, y + 3 + i * 11, { color: '#a8b4e0' });
        txt(ctx, rows[i][1], 334, y + 3 + i * 11, { align: 'right', color: i === 2 ? '#fff' : '#c8d4ff' });
      }
      var msg = o.quotaOk ? 'QUOTA ATTEINT' + (o.credDelta ? '  +10 crédibilité' : '') : 'QUOTA RATÉ  -10 crédibilité';
      txt(ctx, msg, W / 2, y + 50, { align: 'center', color: o.quotaOk ? '#7aff7a' : '#ff7a7a' });
      if (this.t2 > 1.2 && Math.floor(this.t2 * 2.5) % 2 === 0) txt(ctx, 'OK : bilan du trimestre', W / 2, y + 64, { align: 'center', color: '#fff' });
      // tampon
      if (this.t2 > 0.05) {
        var sc = Math.max(1, 3 - this.t2 * 8), word = o.signed ? 'SIGNÉ !' : 'REFUSÉ', col = o.signed ? '#20c040' : '#e02020';
        ctx.save(); ctx.translate(222, 64); ctx.rotate(-0.12); ctx.scale(sc, sc);
        var ww = meas(word, 3) + 16;
        ctx.globalAlpha = Math.min(1, this.t2 * 4);
        ctx.fillStyle = col; ctx.fillRect(-ww / 2, -18, ww, 36); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(-ww / 2 + 3, -15, ww - 6, 30);
        ctx.fillStyle = col; ctx.fillRect(-ww / 2 + 5, -13, ww - 10, 26);
        txt(ctx, word, 0, -10, { align: 'center', scale: 3, color: '#fff', shadow: null });
        ctx.restore();
      }
      drawParts(ctx, this.parts);
    }
  };

  /* ================= 7. BILAN DE FIN DE NIVEAU ================= */
  var AGENCY = ['Jean-Mi', 'Sandrine', 'Gégé', 'Bernard', 'Kévin (stag.)', 'Martine', 'Thierry'];
  var NATIONAL = ['Josiane, Lille', 'Turbo-Didier', 'Mamie Scoot', 'Ricoré, Nîmes', 'Le Gaulois'];
  function rankLists() {
    var rn = G.Levels && G.Levels.rankNames, s = st(), i = s.level, h = s.history || [];
    var quarter = (h.length && h[h.length - 1].level === i) ? h[h.length - 1].money : s.levelMoney;
    var agency, nat, natPts = false;
    if (Array.isArray(rn) && rn.length && typeof rn[0] === 'object') {
      // agence : cumul des trimestres joués ; national : chiffre du trimestre
      agency = rn.map(function (e) {
        var v = 0; for (var k = 0; k <= i; k++) v += (e.ref && e.ref[k]) || 0;
        var parts = String(e.name).split(' ');
        return { name: parts.length > 1 ? parts.slice(1).join(' ') : e.name, v: v };
      });
      nat = rn.map(function (e) {
        var parts = String(e.name).split(' '), last = parts.length > 1 ? parts.slice(1).join(' ') : e.name;
        return { name: last + (e.city ? ', ' + e.city : ''), v: (e.ref && e.ref[i]) || 0 };
      });
      nat.push({ name: 'FABRICE, La Défense', v: quarter, me: true });
    } else {
      var names = Array.isArray(rn) && rn.length >= 4 ? rn : AGENCY, r = G.rng ? G.rng(4242 + i * 77) : Math.random;
      var base = Math.max(s.money, quotaSum(i + 1) * 0.7, 10000);
      agency = names.slice(0, 7).map(function (n, k) {
        var v = /stag/i.test(n) ? base * 0.05 * r() : base * (0.4 + r() * 0.95 - k * 0.04);
        return { name: String(n), v: Math.round(v / 100) * 100 };
      });
      var q = getLevel(i).quota || 300000;
      nat = NATIONAL.map(function (n, k) { return { name: n, v: Math.round(q * (1.6 - k * 0.2) * (0.9 + r() * 0.2) / 100) * 100 }; });
      nat.push({ name: 'FABRICE (La Défense)', v: quarter, me: true });
    }
    agency.push({ name: 'FABRICE', v: s.money, me: true });
    [agency, nat].forEach(function (l) { l.sort(function (a, b) { return b.v - a.v; }); l.forEach(function (e, k) { e.rank = k + 1; }); });
    return { agency: agency, national: nat, natPts: natPts };
  }
  function drawRank(ctx, x, y, w, title, list, isPts, t) {
    var yy = win(ctx, x, y, w, 72, title, { noClose: true });
    var me = list.filter(function (e) { return e.me; })[0];
    var rows = list.slice(0, 5); if (me && me.rank > 5) rows = list.slice(0, 4).concat([me]);
    rows.forEach(function (e, i) {
      var ry = yy + 1 + i * 10;
      if (e.me) { ctx.fillStyle = Math.floor(t * 3) % 2 ? '#2c54d8' : '#1c3aa8'; ctx.fillRect(x + 5, ry - 1, w - 10, 9); }
      var col = e.me ? '#ffd24a' : '#c8d4ff', vs = isPts ? fmtF(e.v).replace(' F', ' pts') : fmtF(e.v);
      txt(ctx, e.rank + (e.rank === 1 ? 'er' : 'e'), x + 8, ry, { color: col });
      txt(ctx, fit(e.name, w - 40 - meas(vs, 1) - 6, 1), x + 32, ry, { color: col });
      txt(ctx, vs, x + w - 8, ry, { align: 'right', color: col });
    });
  }
  scenes.summary = {
    enter: function () {
      var s = st(); this.i = s.level; this.lv = getLevel(this.i);
      var h = s.history && s.history[s.history.length - 1];
      if (!h || h.level !== this.i) h = { level: this.i, sale: 0, signed: false, quota: this.lv.quota, money: s.levelMoney, quotaOk: s.levelMoney >= this.lv.quota, clients: s.levelClients, meetings: s.levelMeetingsAvoided, cred: s.cred };
      this.h = h; this.t = 0; this.stage = 0; this.stT = 0; this.count = 0; this.tick = 0;
      this.ranks = rankLists();
      var nx = this.i + 1 < levelCount() ? getLevel(this.i + 1) : null;
      this.pass = nx ? String(nx.password || '?????').toUpperCase() : '';
      this.quip = h.quotaOk ? catchphrase() : pick(['Trimestre « de transition ».', 'Le quota ? Quel quota ?', 'Au prochain, il faudra ruser.']);
      setMode('menu'); A.amb(null); A.music('summary');
    },
    update: function (dt) {
      this.t += dt; this.stT += dt;
      var target = this.h.money || 0;
      if (this.stage === 0) {
        this.count = Math.min(target, this.count + Math.max(target, 1) * dt / 1.4);
        this.tick += dt; if (this.tick > 0.07 && this.count < target) { this.tick = 0; A.sfx('franc', { vol: 0.25 }); }
        if (this.count >= target && this.stT > 0.3) { this.stage = 1; this.stT = 0; A.sfx('cash'); }
      } else if (this.stage < 7 && this.stT > 0.35) { this.stage++; this.stT = 0; A.sfx(this.stage === 6 ? 'stamp' : 'select'); }
      var go2 = okP() || tap();
      if (go2) {
        if (this.stage < 7) { this.stage = 7; this.count = target; }
        else if (this.i + 1 < levelCount()) go('shop', { next: this.i + 1 });
        else go('ending', { trans: 'curtain' });
      }
    },
    render: function (ctx) {
      var t = this.t, h = this.h, lv = this.lv, s = st();
      ctx.fillStyle = '#0a1440'; ctx.fillRect(0, 0, W, H);
      bands(ctx, 0, 0, W, 40, '#060c30', '#0a1440', 5);
      stars(ctx, t);
      txt(ctx, 'BILAN DU TRIMESTRE', W / 2, 4, { align: 'center', scale: 2, color: '#ffd24a' });
      txt(ctx, fit(lv.name || '', W - 20, 1), W / 2, 23, { align: 'center', color: '#a8b4e0' });
      drawPortrait(ctx, h.quotaOk ? 'fabrice_happy' : 'fabrice_tired', 14, 38);
      // statistiques
      var x0 = 74, x1 = 290, y = 36, L = 11;
      txt(ctx, 'Chiffre du trimestre', x0, y, { color: '#c8d4ff' }); txt(ctx, fmtF(this.count), x1, y, { align: 'right', color: '#fff' });
      if (this.stage >= 1) { txt(ctx, 'Quota', x0, y + L, { color: '#c8d4ff' }); txt(ctx, fmtF(h.quota), x1, y + L, { align: 'right', color: h.quotaOk ? '#7aff7a' : '#ff7a7a' }); }
      if (this.stage >= 2) { txt(ctx, 'Clients signés', x0, y + 2 * L, { color: '#c8d4ff' }); txt(ctx, String(h.clients || 0), x1, y + 2 * L, { align: 'right' }); }
      if (this.stage >= 3) { txt(ctx, 'Réunions évitées', x0, y + 3 * L, { color: '#c8d4ff' }); txt(ctx, String(h.meetings || 0), x1, y + 3 * L, { align: 'right' }); }
      if (this.stage >= 4) {
        txt(ctx, 'Crédibilité', x0, y + 4 * L, { color: '#c8d4ff' });
        var bx = 150, bw = 110, cr = clamp(s.cred, 0, 100);
        ctx.fillStyle = '#000'; ctx.fillRect(bx - 1, y + 4 * L - 1, bw + 2, 9);
        ctx.fillStyle = '#202850'; ctx.fillRect(bx, y + 4 * L, bw, 7);
        var cw = Math.round(bw * cr / 100); bands(ctx, bx, y + 4 * L, cw, 7, cr > 30 ? '#7aff7a' : '#ff7a7a', cr > 30 ? '#20a040' : '#a02020', 3);
        txt(ctx, String(cr), x1, y + 4 * L, { align: 'right', color: '#fff' });
      }
      // tampon de statut + réplique
      if (this.stage >= 1) {
        var col = h.quotaOk ? '#20c040' : '#e02020';
        ctx.fillStyle = col; ctx.fillRect(300, 38, 108, 26); ctx.fillStyle = '#0a1440'; ctx.fillRect(302, 40, 104, 22);
        txt(ctx, h.quotaOk ? 'QUOTA ATTEINT' : 'QUOTA RATÉ', 354, 42, { align: 'center', color: col });
        txt(ctx, h.signed ? 'vente signée' : 'vente refusée', 354, 52, { align: 'center', color: '#a8b4e0' });
        para(ctx, (h.quotaOk ? '« ' + this.quip + ' »' : this.quip), 300, 68, 108, { color: h.quotaOk ? '#ffe9a0' : '#c8d4ff' });
      }
      if (this.stage >= 5) {
        drawRank(ctx, 4, 94, 164, 'Classement de l\'agence', this.ranks.agency, false, t);
        drawRank(ctx, 174, 94, 238, 'Classement national de la trottinette', this.ranks.national, this.ranks.natPts, t);
      }
      if (this.stage >= 6) {
        frame(ctx, 6, 172, 404, 48, { bg: '#000818', hi: '#ffd24a', mid: '#a08020', lo: '#402800', hi2: '#806010' });
        if (this.pass) {
          txt(ctx, 'MOT DE PASSE', 16, 180, { color: '#ffd24a' }); txt(ctx, 'trimestre ' + (this.i + 2), 16, 190, { color: '#a8b4e0' });
          txt(ctx, 'à noter sur', 16, 200, { color: '#a8b4e0' }); txt(ctx, 'un post-it', 16, 209, { color: '#a8b4e0' });
          var n = this.pass.length, cw2 = 24, px = 104;
          for (var i = 0; i < n; i++) {
            var cx = px + i * (cw2 + 4);
            ctx.fillStyle = '#ffd24a'; ctx.fillRect(cx, 178, cw2, 32); ctx.fillStyle = '#101848'; ctx.fillRect(cx + 1, 179, cw2 - 2, 30);
            txt(ctx, this.pass[i], cx + cw2 / 2, 184, { align: 'center', scale: 3, color: '#fff' });
          }
        } else txt(ctx, 'FIN DE L\'EXERCICE : place au verdict de la direction', W / 2, 190, { align: 'center', color: '#ffd24a' });
        if (this.stage >= 7 && Math.floor(t * 2.5) % 2 === 0) txt(ctx, 'OK', 396, 190, { align: 'right', scale: 2, color: '#fff' });
      }
      scanlines(ctx, 0.16);
    }
  };

  /* ================= 8. BOUTIQUE ================= */
  var SHOP_QUIPS = ['Bienvenue à la Centrale ! Ici, tout est en promo sauf les prix.', 'Tout ce qui est vendu n\'est ni repris ni échangé, ni expliqué.',
    'Un vrai commercial investit dans son image. Et dans le café.', 'Je fais pas crédit, Fabrice. Même à toi.'];
  var BUY_QUIPS = ['Excellent choix ! Enfin… c\'est un choix.', 'Vendu ! Je vous fais pas de facture, hein.', 'Avec ça, le client ne vous reconnaîtra pas.', 'Encore un comme vous et je prends ma retraite.'];
  var POOR_QUIPS = ['Pas de francs, pas de cravate.', 'Votre budget est aussi vide que le frigo de la cafète.', 'Revenez avec des billets, pas avec des slides.'];
  function shopItems() {
    var s = st(), u = s.upgrades;
    return [
      { id: 'coffee', name: 'Café serré', f: 0.10, desc: '+1 batterie max pour le PC portable. Le carburant du commercial.',
        lvl: function () { return (s.maxHealth - 3) + '/3'; }, can: function () { return s.maxHealth < 6; }, buy: function () { s.maxHealth++; s.health = s.maxHealth; } },
      { id: 'tires', name: 'Pneus racing', f: 0.14, desc: 'Trottinette plus rapide. Attention aux radars du parvis de La Défense.',
        lvl: function () { return u.speed + '/3'; }, can: function () { return u.speed < 3; }, buy: function () { u.speed++; } },
      { id: 'tie', name: 'Cravate en soie', f: 0.07, desc: '+10 crédibilité. Le client vous prend (presque) au sérieux.',
        lvl: function () { return s.cred + ' cr.'; }, can: function () { return s.cred < 100; }, buy: function () { s.cred = Math.min(100, s.cred + 10); } },
      { id: 'ppt', name: 'PowerPoint animé', f: 0.18, desc: 'Débloque les ruses verrouillées face au client. Transitions en damier incluses.',
        lvl: function () { return u.ruse + '/2'; }, can: function () { return u.ruse < 2; }, buy: function () { u.ruse++; } },
      { id: 'card', name: 'Carte de visite dorée', f: 0.22, desc: '+10 % sur chaque vente signée. Effet bling garanti.',
        lvl: function () { return u.bonus + '/3'; }, can: function () { return u.bonus < 3; }, buy: function () { u.bonus++; } },
      { id: 'armor', name: 'Assurance mallette', f: 0.12, desc: 'Le PC portable encaisse mieux les coups. Franchise : votre dignité.',
        lvl: function () { return u.armor + '/3'; }, can: function () { return u.armor < 3; }, buy: function () { u.armor++; } },
      { id: 'suit', name: function () { return s.suit === 'navy' ? 'Costard blanc' : 'Costard bleu marine'; }, f: 0.04,
        desc: 'Changer de style. Le bleu marine fait sérieux, le blanc fait Miami Vice.',
        lvl: function () { return s.suit === 'navy' ? 'marine' : 'blanc'; }, can: function () { return true; }, buy: function () { s.suit = s.suit === 'navy' ? 'white' : 'navy'; } },
      { id: 'life', name: 'Vie supplémentaire', f: 0.16, desc: 'Une trottinette de rechange. Garantie zéro an, pièces et main-d\'œuvre exclues.',
        lvl: function () { return s.lives + ' v.'; }, can: function () { return s.lives < 9; }, buy: function () { s.lives++; } },
      { id: 'exit', name: 'Quitter la boutique', desc: 'Retour sur la route. Le trimestre suivant n\'attend pas.' }
    ];
  }
  scenes.shop = {
    enter: function (p) {
      this.next = p.next != null ? p.next : st().level + 1;
      var q = getLevel(Math.max(0, this.next - 1)).quota || 300000;
      this.items = shopItems();
      this.items.forEach(function (it) { if (it.f) it.price = Math.max(5000, Math.round(q * it.f / 1000) * 1000); });
      this.sel = 0; this.t = 0; this.quip = pick(SHOP_QUIPS); this.fab = ''; this.fabT = 0; this.rects = []; this.flash = 0;
      setMode('menu'); A.amb(null); A.music('shop');
    },
    nm: function (it) { return typeof it.name === 'function' ? it.name() : it.name; },
    buy: function (i) {
      var it = this.items[i], s = st(); this.sel = i;
      if (it.id === 'exit') { A.sfx('confirm'); go('levelcard', { level: this.next, trans: 'curtain' }); return; }
      if (!it.can()) { A.sfx('cancel'); this.quip = 'Déjà au maximum. Même moi je ne peux pas vous vendre ça deux fois.'; return; }
      if (s.money < it.price) { A.sfx('cancel'); this.quip = pick(POOR_QUIPS); this.flash = 0.4; return; }
      s.money -= it.price; it.buy(); A.sfx('buy');
      this.quip = pick(BUY_QUIPS); this.fab = catchphrase(); this.fabT = 2.2;
    },
    update: function (dt) {
      this.t += dt; if (this.fabT > 0) this.fabT -= dt; if (this.flash > 0) this.flash -= dt;
      var n = this.items.length;
      if (rep('up')) { this.sel = (this.sel + n - 1) % n; A.sfx('select'); }
      if (rep('down')) { this.sel = (this.sel + 1) % n; A.sfx('select'); }
      if (pr('C')) { this.buy(n - 1); return; }
      var tp = tap();
      if (tp) for (var i = 0; i < this.rects.length; i++) if (inR(tp, this.rects[i])) { this.buy(i); return; }
      if (okP() || pr('A')) this.buy(this.sel);
    },
    render: function (ctx) {
      var s = st(), t = this.t;
      bands(ctx, 0, 0, W, H, '#3a2a5a', '#120a20', 12);
      ctx.fillStyle = 'rgba(255,255,255,0.04)'; for (var x = 0; x < W; x += 32) ctx.fillRect(x, 0, 16, H);
      txt(ctx, 'LA CENTRALE D\'ACHATS', 8, 5, { scale: 2, color: '#ffd24a' });
      txt(ctx, 'Budget : ' + fmtF(s.money), W - 8, 9, { align: 'right', color: this.flash > 0 ? '#ff7a7a' : '#7aff7a' });
      // vendeur
      drawPortrait(ctx, 'colleague', 12, 30);
      txt(ctx, 'Momo', 66, 32, { color: '#ffd24a' }); txt(ctx, 'magasinier', 66, 42, { color: '#a8b4e0' }); txt(ctx, 'en chef', 66, 51, { color: '#a8b4e0' });
      frame(ctx, 8, 84, 124, 72, { bg: '#f0f0e0', hi: '#ffffff', mid: '#c0c0b0', lo: '#606050', hi2: '#e0e0d0' });
      ctx.fillStyle = '#f0f0e0'; ctx.fillRect(30, 80, 6, 5);
      para(ctx, this.quip, 14, 90, 112, { color: '#202040', shadow: null });
      // Fabrice et sa réplique
      player(ctx, 116, 218, { anim: this.fabT > 0 ? 'win' : 'idle', frame: Math.floor(t * 10), facing: -1 });
      if (this.fabT > 0) {
        frame(ctx, 4, 164, 96, 30, { bg: '#fff', hi: '#fff', mid: '#ccc', lo: '#888', hi2: '#fff' });
        ctx.fillStyle = '#fff'; ctx.fillRect(98, 182, 4, 3);
        para(ctx, this.fab, 9, 169, 86, { color: '#102060', shadow: null });
      } else txt(ctx, 'Fabrice', 4, 210, { color: '#8090c0' });
      // liste
      var lx = 140, ly = 26, lw = 270;
      var y = win(ctx, lx, ly, lw, 152, 'Catalogue 1996  -  ' + (G.isTouch ? 'OK : acheter' : 'Entrée : acheter'), { noClose: true });
      this.rects = [];
      for (var i = 0; i < this.items.length; i++) {
        var it = this.items[i], ry = y + 2 + i * 14, sel = i === this.sel;
        this.rects.push({ x: lx + 4, y: ry - 3, w: lw - 8, h: 14 });
        var can = !it.can || it.can(), afford = it.id === 'exit' || s.money >= it.price;
        if (sel) { bands(ctx, lx + 5, ry - 3, lw - 10, 13, '#2c54d8', '#183090', 3); arrow(ctx, lx + 7, ry, '#ffd24a', t); }
        var col = it.id === 'exit' ? '#ffd24a' : (!can ? '#7880a0' : afford ? '#fff' : '#d08080');
        txt(ctx, fit(this.nm(it), 128, 1), lx + 16, ry, { color: col });
        if (it.lvl) txt(ctx, it.lvl(), lx + 172, ry, { align: 'right', color: '#a8b4e0' });
        if (it.price) txt(ctx, can ? fmtF(it.price) : 'MAX', lx + lw - 10, ry, { align: 'right', color: col });
      }
      // description
      frame(ctx, 140, 184, 270, 36, { bg: '#0c1450' });
      para(ctx, this.items[this.sel].desc, 148, 190, 254, { color: '#e0e8ff' });
    }
  };

  /* ================= grille de lettres (mot de passe, nom) ================= */
  function LetterGrid(chars, max) { this.chars = chars; this.cols = 10; this.sel = 0; this.max = max; this.value = ''; this.rects = []; this.t = 0; }
  LetterGrid.prototype.update = function (dt) { // renvoie 'ok' | 'back' | null
    this.t += dt;
    var n = this.chars.length, c = this.cols, r = this.sel;
    if (rep('left')) this.sel = (r % c === 0) ? Math.min(n - 1, r + c - 1) : r - 1;
    if (rep('right')) this.sel = (r % c === c - 1 || r === n - 1) ? r - (r % c) : r + 1;
    if (rep('up')) { this.sel = r - c; if (this.sel < 0) { this.sel += Math.ceil(n / c) * c; if (this.sel >= n) this.sel -= c; } }
    if (rep('down')) { this.sel = r + c; if (this.sel >= n) this.sel = r % c; }
    if (this.sel !== r) A.sfx('select', { vol: 0.5 });
    if (pr('B')) this.del();
    if (pr('C')) return 'ok';
    var tp = tap();
    if (tp) for (var i = 0; i < this.rects.length; i++) if (inR(tp, this.rects[i])) { this.sel = i; return this.hit(); }
    if (okP() || pr('A')) return this.hit();
    return null;
  };
  LetterGrid.prototype.hit = function () {
    var ch = this.chars[this.sel];
    if (ch === 'OK') return 'ok';
    if (ch === 'EFF') { this.del(); return null; }
    this.add(ch === '␣' ? ' ' : ch); return null;
  };
  LetterGrid.prototype.add = function (ch) { if (this.value.length < this.max) { this.value += ch; A.sfx('keyboard', { vol: 0.5 }); } else A.sfx('cancel'); };
  LetterGrid.prototype.del = function () { if (this.value.length) { this.value = this.value.slice(0, -1); A.sfx('cancel', { vol: 0.5 }); } };
  LetterGrid.prototype.render = function (ctx, x, y) {
    var cw = 22, chh = 16; this.rects = [];
    for (var i = 0; i < this.chars.length; i++) {
      var cx = x + (i % this.cols) * cw, cy = y + Math.floor(i / this.cols) * chh, sel = i === this.sel, ch = this.chars[i];
      this.rects.push({ x: cx, y: cy, w: cw - 2, h: chh - 2 });
      ctx.fillStyle = sel ? '#ffd24a' : '#5868c8'; ctx.fillRect(cx, cy, cw - 2, chh - 2);
      ctx.fillStyle = sel ? '#2c54d8' : '#141c50'; ctx.fillRect(cx + 1, cy + 1, cw - 4, chh - 4);
      var lab = ch === '␣' ? '_' : ch === 'EFF' ? '<-' : ch;
      txt(ctx, lab, cx + (cw - 2) / 2, cy + 3, { align: 'center', color: sel ? '#fff' : (ch.length > 1 ? '#ffd24a' : '#c8d4ff') });
    }
  };
  LetterGrid.prototype.slots = function (ctx, cx, y, n) {
    var w = 20, gap = 4, x0 = cx - (n * (w + gap) - gap) / 2;
    for (var i = 0; i < n; i++) {
      var x = x0 + i * (w + gap);
      ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, 24); ctx.fillStyle = i === this.value.length ? '#ffd24a' : '#5868c8'; ctx.fillRect(x, y + 24, w, 2);
      var ch = this.value[i];
      if (ch) txt(ctx, ch, x + w / 2, y + 4, { align: 'center', scale: 2, color: '#fff' });
      else if (i === this.value.length && Math.floor(this.t * 3) % 2) { ctx.fillStyle = '#ffd24a'; ctx.fillRect(x + 6, y + 16, 8, 2); }
    }
  };
  function typingHandler(grid, onOk, onBack, allowSpace) {
    return function (e) {
      var k = e.key || '';
      if (/^[a-zA-Z0-9]$/.test(k)) { grid.add(k.toUpperCase()); return true; }
      if (allowSpace && (k === '-' || (k === ' ' && grid.value.length))) { grid.add(k); return true; }
      if (k === 'Backspace') { grid.del(); return true; }
      if (k === 'Enter') { onOk(); return true; }
      if (k === 'Escape' && onBack) { onBack(); return true; }
      return false;
    };
  }
  var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  /* ================= 9. MOT DE PASSE ================= */
  scenes.password = {
    enter: function () {
      var self = this;
      this.grid = new LetterGrid(ABC.concat(['EFF', 'OK']), 6);
      this.msg = ''; this.msgT = 0; this.bad = false; this.t = 0;
      setMode('menu'); A.amb(null);
      G.typing = typingHandler(this.grid, function () { self.check(); }, function () { go('title'); }, false);
    },
    check: function () {
      var v = this.grid.value.toUpperCase();
      if (!v) { go('title'); return; }
      var idx = -1;
      if (G.Levels && typeof G.Levels.byPassword === 'function') { var r0 = call(G.Levels, 'byPassword', v); if (typeof r0 === 'number') idx = r0; }
      else for (var j = 0; j < levelCount(); j++) { var pw = String(getLevel(j).password || '').toUpperCase(); if (pw && pw === v) idx = j; }
      if (idx >= 0 && idx < levelCount()) {
        A.sfx('confirm'); G.newGame(); var s = st();
        s.level = idx; s.money = Math.round(quotaSum(idx) * 0.8); s.cred = 50;
        this.msg = 'Accès autorisé. Bon retour, Fabrice.'; this.bad = false; this.msgT = 9;
        go('levelcard', { level: idx, trans: 'curtain' }); return;
      }
      A.sfx('refuse'); this.bad = true; this.msg = 'Accès refusé. Contactez votre administrateur.'; this.msgT = 3; this.grid.value = '';
      G.Scenes.shake(0.2);
    },
    update: function (dt) {
      this.t += dt; if (this.msgT > 0) this.msgT -= dt;
      var r = this.grid.update(dt);
      if (r === 'ok') this.check();
    },
    render: function (ctx) {
      bands(ctx, 0, 0, W, H, '#002020', '#000808', 10);
      ctx.fillStyle = 'rgba(40,255,120,0.05)'; for (var y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
      var y0 = win(ctx, 60, 6, 296, 74, 'ACCÈS SÉCURISÉ - Terminal 3270', { t1: '#004020', t2: '#10a060' });
      txt(ctx, 'Entrez le mot de passe du trimestre :', W / 2, y0 + 2, { align: 'center', color: '#a8f0c0' });
      this.grid.slots(ctx, W / 2, y0 + 16, 6);
      this.grid.render(ctx, W / 2 - 109, 88);
      if (this.msgT > 0) txt(ctx, this.msg, W / 2, 144, { align: 'center', color: this.bad ? '#ff7a7a' : '#7aff7a' });
      txt(ctx, G.isTouch ? 'OK/A : lettre   B : effacer   C : valider' : 'Tapez au clavier, Entrée : valider, Échap : retour', W / 2, 160, { align: 'center', color: '#80b090' });
      if (this.bad && this.msgT > 0) drawPortrait(ctx, 'director', 184, 172);
      else txt(ctx, 'Indice : les mots de passe sont dans le bilan de chaque trimestre.', W / 2, 200, { align: 'center', color: '#507060' });
    }
  };

  /* ================= 10. FIN DE PARTIE ================= */
  scenes.gameover = {
    enter: function (p) {
      this.reason = p.reason || 'lives'; this.t = 0;
      setMode('menu'); A.amb(null); A.music('gameover'); A.sfx('door_slam');
      A.speak('Votre badge a été désactivé.', {});
      G.Scenes.shake(0.3);
    },
    leave: function () { A.hush(); },
    update: function (dt) {
      this.t += dt;
      if (this.t > 1.5 && (okP() || tap())) go('scores', { entry: true });
    },
    render: function (ctx) {
      var t = this.t;
      bands(ctx, 0, 0, W, H, '#200008', '#000000', 10);
      txt(ctx, 'PARTIE TERMINÉE', W / 2, 12, { align: 'center', scale: 3, color: '#ff4a4a' });
      // badge barré
      var bx = 150, by = 50;
      ctx.fillStyle = '#000'; ctx.fillRect(bx - 1, by - 1, 118, 72);
      ctx.fillStyle = '#e8e8f0'; ctx.fillRect(bx, by, 116, 70);
      ctx.fillStyle = '#2040a0'; ctx.fillRect(bx, by, 116, 12);
      txt(ctx, 'BADGE COLLABORATEUR', bx + 58, by + 3, { align: 'center', color: '#fff', shadow: null });
      try { ctx.drawImage(portrait('fabrice_tired'), bx + 6, by + 16, 40, 40); } catch (e) {}
      txt(ctx, 'FABRICE', bx + 52, by + 20, { color: '#102060', shadow: null });
      txt(ctx, 'Commercial', bx + 52, by + 31, { color: '#405080', shadow: null });
      txt(ctx, 'Accès : tous', bx + 52, by + 42, { color: '#405080', shadow: null });
      ctx.fillStyle = '#304060'; for (var i = 0; i < 20; i++) ctx.fillRect(bx + 52 + i * 3, by + 56, (i * 7) % 3 + 1, 8);
      if (t > 0.4) {
        ctx.save(); ctx.translate(bx + 58, by + 35); ctx.fillStyle = 'rgba(230,20,20,0.9)';
        ctx.rotate(0.55); ctx.fillRect(-70, -4, 140, 8); ctx.rotate(-1.1); ctx.fillRect(-70, -4, 140, 8); ctx.restore();
      }
      txt(ctx, 'Votre badge a été désactivé.', W / 2, 132, { align: 'center', scale: 2, color: '#fff' });
      var why = this.reason === 'fired' ? 'Motif : crédibilité à zéro. Licencié !' : 'Motif : plus de vies, plus de trottinette.';
      txt(ctx, why, W / 2, 156, { align: 'center', color: '#ffa0a0' });
      txt(ctx, 'Total encaissé : ' + fmtF(st().money), W / 2, 170, { align: 'center', color: '#ffd24a' });
      player(ctx, 60 + Math.min(1, t / 2) * 20, 214, { anim: 'dead', frame: Math.floor(t * 10), facing: 1 });
      if (t > 1.5 && Math.floor(t * 2.5) % 2 === 0) txt(ctx, 'OK : signer le registre des sorties', W / 2, 192, { align: 'center', color: '#fff' });
    }
  };

  scenes.ending = {
    enter: function () {
      var s = st(); this.target = targetTotal(); this.ok = s.money >= this.target; this.parts = [];
      setMode('menu'); A.amb(null); A.music(this.ok ? 'victory' : 'gameover');
      var self = this, phrase = catchphrase();
      var board = { min: 4.5, say: 'Fabrice. Le conseil d\'administration a examiné vos chiffres.', sub: '« Fabrice. Le conseil d\'administration a examiné vos chiffres. »',
        draw: function (ctx, t) {
          bg(ctx, 'board', 100); ctx.fillStyle = 'rgba(0,0,20,0.4)'; ctx.fillRect(0, 0, W, H);
          npc(ctx, 'director', 290, 170, { frame: Math.floor(t * 10), facing: -1, state: 'idle' });
          player(ctx, 120, 170, { anim: 'idle', frame: Math.floor(t * 10), facing: 1 });
          frame(ctx, 20, 14, 200, 64, { bg: '#0c1450', bg2: '#1c2a84' }); drawPortrait(ctx, 'director', 30, 22);
          txt(ctx, 'Total encaissé', 86, 26, { color: '#a8b4e0' }); txt(ctx, fmtF(st().money), 86, 36, { color: '#fff' });
          txt(ctx, 'Objectif (doublé)', 86, 50, { color: '#a8b4e0' }); txt(ctx, fmtF(self.target), 86, 60, { color: self.ok ? '#7aff7a' : '#ff7a7a' });
        } };
      var shots = this.ok ? [board,
        { min: 5.5, say: 'Le chiffre est doublé. La direction vous décerne la Trottinette d\'Or… et une place de parking.',
          sub: 'Le chiffre est doublé ! La direction vous décerne la Trottinette d\'Or… et une place de parking.',
          enter: function () { confetti(self.parts, 80); A.sfx('cash'); },
          tick: function (dt) { updParts(self.parts, dt); if (Math.random() < 0.3) confetti(self.parts, 2); },
          draw: function (ctx, t) {
            bands(ctx, 0, 0, W, H, '#ffd24a', '#c05010', 12);
            player(ctx, W / 2, 160, { anim: 'win', frame: Math.floor(t * 10), facing: 1 });
            if (t > 1) { frame(ctx, W / 2 - 70, 70, 140, 18, { bg: '#fff', hi: '#fff', mid: '#ccc', lo: '#888', hi2: '#fff' }); txt(ctx, phrase, W / 2, 76, { align: 'center', color: '#102060', shadow: null }); }
            txt(ctx, 'TROTTINETTE D\'OR 1996', W / 2, 20, { align: 'center', scale: 2, color: '#fff' });
            drawParts(ctx, self.parts);
          } },
        { min: 4, say: 'Fabrice… La Vente. ' + phrase, sub: 'Fabrice : « ' + phrase + ' »', draw: function (ctx, t) { finalCard(ctx, t, true); } }
      ] : [board,
        { min: 5.5, say: 'Le chiffre n\'a pas doublé. Vous êtes muté au support. Ticket numéro quatre cent quatre-vingt-douze.',
          sub: 'Le chiffre n\'a pas doublé. Vous êtes muté au support. Ticket n° 492.',
          draw: function (ctx, t) {
            nightOffice(ctx, t);
            S('drawProp', ctx, 'ticket_pile', W / 2, 190, { t: Math.min(1, t / 4) });
            player(ctx, W / 2 + 40, 190, { anim: 'hurt', frame: Math.floor(t * 10), facing: -1 });
            txt(ctx, 'Tickets : ' + Math.min(9999, 492 + Math.floor(t * 300)), W / 2, 30, { align: 'center', scale: 2, color: '#ff7a7a' });
          } },
        { min: 4, say: 'Mais un commercial ne meurt jamais. Il rappelle demain. Ça, c\'est plutôt bon.', sub: 'Mais un commercial ne meurt jamais : il rappelle demain. « Ça, c\'est plutôt bon. »',
          draw: function (ctx, t) { finalCard(ctx, t, false); } }
      ];
      this.cine = new Cine(shots, function () { go('scores', { entry: true }); });
    },
    leave: function () { A.hush(); },
    update: function (dt) { this.cine.update(dt); },
    render: function (ctx) { this.cine.render(ctx); }
  };
  function finalCard(ctx, t, ok) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); stars(ctx, t);
    fitLogo(ctx, W / 2, 16, W - 24, 100);
    txt(ctx, ok ? 'FIN' : 'FIN… OU PRESQUE', W / 2, 130, { align: 'center', scale: 2, color: ok ? '#ffd24a' : '#ff9a6a' });
    txt(ctx, 'Total : ' + fmtF(st().money) + '   Crédibilité : ' + st().cred, W / 2, 152, { align: 'center', color: '#fff' });
    player(ctx, ((t * 90) % (W + 60)) - 30, 190, { anim: 'ride', frame: Math.floor(t * 10), facing: 1 });
  }

  /* ================= TITRES & SCORES ================= */
  var DEFAULT_TITLES = [[0, 'Stagiaire à vie'], [0.25, 'Commercial du dimanche'], [0.5, 'VRP à roulettes'], [0.75, 'Chasseur de quotas'], [1, 'Roi du SaaS'], [1.3, 'Empereur de La Défense']];
  function titleFor(total) {
    if (G.Levels && typeof G.Levels.titleFor === 'function') { var tt = call(G.Levels, 'titleFor', total); if (tt) return tt; }
    var T = G.Levels && G.Levels.titles, ratio = total / targetTotal(), best = null;
    if (Array.isArray(T) && T.length) {
      if (typeof T[0] === 'string') return T[clamp(Math.floor(ratio * (T.length - 1) / 1.3), 0, T.length - 1)];
      T.forEach(function (e) {
        if (!e) return;
        var th = e.min != null ? e.min : e.ratio != null ? e.ratio * targetTotal() : e.threshold != null ? e.threshold : 0;
        var name = e.title || e.name;
        if (name && total >= th && (!best || th >= best.th)) best = { th: th, name: name };
      });
      if (best) return best.name;
    }
    var r = DEFAULT_TITLES[0][1];
    DEFAULT_TITLES.forEach(function (d) { if (ratio >= d[0]) r = d[1]; });
    return r;
  }
  function recordScore(name) {
    var s = st(); s.name = name;
    var e = { name: name, total: Math.round(s.money), cred: s.cred, title: titleFor(s.money), date: new Date().toISOString().slice(0, 10) };
    G.store = G.store || { muted: false, scores: [] };
    var sc = (G.store.scores || []).slice(); sc.push(e);
    sc.sort(function (a, b) { return b.total - a.total; });
    sc = sc.slice(0, 10); G.store.scores = sc;
    if (G.save) G.save();
    return sc.indexOf(e);
  }
  scenes.scores = {
    enter: function (p) {
      var self = this; this.t = 0; this.attract = !!p.attract; this.hl = -1;
      setMode('menu'); A.amb(null);
      if (p.entry) {
        this.phase = 'name';
        this.grid = new LetterGrid(ABC.concat(['-', '␣', 'EFF', 'OK']), 10);
        G.typing = typingHandler(this.grid, function () { self.validate(); }, null, true);
        A.music('summary');
      } else { this.phase = 'table'; if (!this.attract) A.music('title'); }
    },
    validate: function () {
      var n = this.grid.value.trim() || 'FABRICE';
      G.typing = null; this.hl = recordScore(n); this.phase = 'table'; this.t = 0; A.sfx('confirm');
    },
    update: function (dt) {
      this.t += dt;
      if (this.phase === 'name') { if (this.grid.update(dt) === 'ok') this.validate(); return; }
      if ((this.t > 0.6 && (okP() || tap())) || (this.attract && this.t > 12)) go('title');
    },
    render: function (ctx) {
      var t = this.t;
      ctx.fillStyle = '#0a1440'; ctx.fillRect(0, 0, W, H); stars(ctx, t);
      if (this.phase === 'name') {
        var s = st();
        txt(ctx, 'ENREGISTREMENT AU REGISTRE', W / 2, 8, { align: 'center', scale: 2, color: '#ffd24a' });
        txt(ctx, 'Total : ' + fmtF(s.money) + '  -  Crédibilité : ' + s.cred + '  -  ' + titleFor(s.money), W / 2, 30, { align: 'center', color: '#c8d4ff' });
        txt(ctx, 'Votre nom, commercial :', W / 2, 44, { align: 'center', color: '#fff' });
        this.grid.slots(ctx, W / 2, 56, 10);
        this.grid.render(ctx, W / 2 - 109, 92);
        txt(ctx, G.isTouch ? 'OK/A : lettre   B : effacer   C : valider' : 'Tapez votre nom au clavier puis Entrée', W / 2, 160, { align: 'center', color: '#a8b4e0' });
        player(ctx, ((t * 60) % (W + 60)) - 30, 210, { anim: 'ride', frame: Math.floor(t * 10), facing: 1 });
        scanlines(ctx, 0.12);
        return;
      }
      txt(ctx, 'TABLEAU D\'HONNEUR DES VENDEURS', W / 2, 6, { align: 'center', scale: 2, color: '#ffd24a' });
      var y = 30, cols = [10, 34, 196, 232, 244];
      txt(ctx, 'N°', cols[0], y, { color: '#8090c0' }); txt(ctx, 'NOM', cols[1], y, { color: '#8090c0' });
      txt(ctx, 'MONTANT', cols[2], y, { align: 'right', color: '#8090c0' }); txt(ctx, 'CRÉD.', cols[3], y, { align: 'right', color: '#8090c0' });
      txt(ctx, 'TITRE', cols[4], y, { color: '#8090c0' });
      ctx.fillStyle = '#5868c8'; ctx.fillRect(8, y + 10, W - 16, 1);
      var sc = (G.store && G.store.scores) || [];
      for (var i = 0; i < 10; i++) {
        var e = sc[i], ry = y + 15 + i * 15;
        if (i === this.hl) { ctx.fillStyle = Math.floor(t * 3) % 2 ? '#2c54d8' : '#1c3aa8'; ctx.fillRect(6, ry - 3, W - 12, 13); }
        var col = i === this.hl ? '#ffd24a' : i < 3 ? '#fff' : '#c8d4ff';
        txt(ctx, (i + 1) + '.', cols[0], ry, { color: col });
        if (!e) { txt(ctx, '- - - - - - - -', cols[1], ry, { color: '#405080' }); continue; }
        txt(ctx, fit(e.name, 90, 1), cols[1], ry, { color: col });
        txt(ctx, fmtF(e.total), cols[2], ry, { align: 'right', color: col });
        txt(ctx, String(e.cred), cols[3], ry, { align: 'right', color: col });
        txt(ctx, fit(e.title || '', W - cols[4] - 8, 1), cols[4], ry, { color: col });
      }
      if (Math.floor(t * 2) % 2 === 0) txt(ctx, 'OK : retour au titre', W / 2, H - 11, { align: 'center', color: '#fff' });
      scanlines(ctx, 0.12);
    }
  };
})();
