/* 40_game.js — G.Game : physique, héros Fabrice sur trottinette, objets empilables/lançables, ennemis,
   ramassables, PNJ, déclencheurs scénarisés, caméra, rendu du niveau et HUD. */
(function () {
  'use strict';
  var G = window.G;
  var T = 16;
  var floor = Math.floor, abs = Math.abs, min = Math.min, max = Math.max;

  /* ================= RÉGLAGES PHYSIQUES (px, secondes) ================= */
  var P = {
    GRAV: 1150,          // gravité
    GRAV_CUT: 2.6,       // multiplicateur de gravité quand on relâche SAUT en montée (saut court)
    JUMP: 410,           // vitesse initiale du saut -> ~73 px (4,5 tuiles)
    MAXFALL: 480,
    RUN: 160,            // vitesse max à trottinette (+12 par amélioration 'speed')
    RUN_UP: 12,
    ACC: 380,            // accélération progressive au sol
    FRIC: 170,           // glisse au relâchement
    SKID: 820,           // freinage lors d'un demi-tour (dérapage)
    AIR: 300,            // contrôle en l'air
    AIRDRAG: 40,
    COYOTE: 0.1,
    JBUF: 0.12,
    SPRING: 580,         // tremplin
    STOMP: 250, STOMP_HI: 400,
    CONVEYOR: 45,
    CARRY_SPEED: 0.92
  };

  var BK = 128; // largeur d'un seau spatial
  var ENEMY = {
    bug:      { w: 14, h: 12, hp: 1, speed: 30, stompKill: true },
    popup:    { w: 16, h: 14, hp: 1, fly: true, stompKill: true },
    spammer:  { w: 16, h: 20, hp: 2, speed: 0 },
    cloud:    { w: 24, h: 14, hp: 2, fly: true },
    cable:    { w: 16, h: 8,  hp: 1, speed: 25 },
    manager:  { w: 14, h: 28, hp: 2, speed: 22, big: true },
    intern:   { w: 14, h: 26, hp: 1, speed: 18 },
    firewall: { w: 28, h: 32, hp: 4, speed: 10, noStun: true, big: true },
    printer:  { w: 18, h: 16, hp: 2, speed: 0 }
  };
  var PICKUP = { franc: [10, 8], franc_bundle: [12, 10], contract: [10, 12], coffee: [8, 10], life: [12, 12], badge: [10, 10] };
  var NPCSZ = { brawlers: [48, 32], colleague: [14, 28], manager_slide: [14, 28], intern_drowning: [14, 26] };
  var PROJ = { spam: [8, 6], raindrop: [3, 6], ticket: [8, 8], paper: [8, 6] };
  var CATCH = ['Ça, c\'est bien.', 'Ça, c\'est plutôt bon.'];

  /* ================= utilitaires défensifs ================= */
  var warned = {};
  function warnOnce(k, e) { if (!warned[k]) { warned[k] = 1; try { console.warn('[Game] repli pour', k, e && e.message); } catch (x) {} } }
  function spr(name, key, args) {
    var S = G.Sprites;
    if (!S || typeof S[name] !== 'function' || warned[key]) return false;
    try { S[name].apply(S, args); return true; } catch (e) { warnOnce(key, e); return false; }
  }
  var FB = { enemy: '#d33', item: '#b86', pickup: '#fd3', npc: '#3a8', proj: '#f6f', prop: '#888', fx: '#fff' };
  function rectFB(ctx, kind, x, y, w, h, col) {
    ctx.fillStyle = col; ctx.fillRect(x - (w >> 1), y - h, w, h);
  }
  function text(ctx, s, x, y, o) {
    o = o || {};
    if (G.Font && G.Font.draw && !warned.font) {
      try { G.Font.draw(ctx, s, x, y, o); return; } catch (e) { warnOnce('font', e); }
    }
    var sc = o.scale || 1;
    ctx.font = (8 * sc) + 'px monospace'; ctx.textBaseline = 'top'; ctx.textAlign = o.align || 'left';
    if (o.shadow) { ctx.fillStyle = o.shadow; ctx.fillText(s, x + 1, y + 1); }
    ctx.fillStyle = o.color || '#fff'; ctx.fillText(s, x, y); ctx.textAlign = 'left';
  }
  function measure(s) {
    if (G.Font && G.Font.measure && !warned.font) { try { return G.Font.measure(s, 1); } catch (e) {} }
    return s.length * 6;
  }
  function sfx(n, o) { var A = G.Audio; if (A && A.sfx) { try { A.sfx(n, o); } catch (e) { warnOnce('sfx', e); } } }
  function ov(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
  function sgn(v) { return v > 0 ? 1 : v < 0 ? -1 : 0; }
  function st() { return G.state; }

  /* ================= état du niveau ================= */
  var Game = G.Game = {
    paused: false, camX: 0, camY: 0, level: null, player: null, levelIndex: -1, time: 0
  };
  var LW = 26, LH = 14, tiles = new Uint8Array(LW * LH);
  var buckets = [], NB = 1;
  var all = [];                 // toutes les entités dynamiques du niveau
  var projs = [], parts = [], fxs = [], floats = [], scenes = [], decor = [], dying = [], respawnQ = [];
  var A = { enemies: [], items: [], pickups: [], npcs: [], cps: [], triggers: [], goals: [], props: [] };
  var solidsP = [], solidsE = [], solidsI = [];
  var shake = { t: 0, mag: 0 }, ambT = 8, goalT = -1, lastCatch = -99, bubble = null, firedSent = false, scooterT = 0;
  var checkpoint = null, camTarget = 0;

  function tileAt(tx, ty) {
    if (tx < 0 || tx >= LW) return 2;
    if (ty < 0 || ty >= LH) return 0;
    return tiles[ty * LW + tx];
  }
  function solidId(id) { return id === 1 || id === 2 || id === 7 || id === 8 || id === 9; }
  Game.tileAt = tileAt;

  /* ---- seaux spatiaux ---- */
  function bucketOf(x) { var b = floor(x / BK); return b < 0 ? 0 : b >= NB ? NB - 1 : b; }
  function rebucket(e) {
    var b = bucketOf(e.x);
    if (b === e.bk) return;
    unbucket(e); buckets[b].push(e); e.bk = b;
  }
  function unbucket(e) {
    if (e.bk >= 0) { var a = buckets[e.bk], i = a.indexOf(e); if (i >= 0) a.splice(i, 1); e.bk = -1; }
  }

  /* ================= collisions (axes séparés) ================= */
  var pre = [];
  function markPre(b, solids) {
    pre.length = 0;
    for (var i = 0; i < solids.length; i++) { var s = solids[i]; if (s !== b && ov(b, s)) pre.push(s); }
  }
  // déplace b horizontalement ; retourne 0, 1 ou -1 (côté du choc) ; b.hitObj = solide touché
  function moveX(b, dx, solids) {
    b.hitObj = null;
    if (dx === 0) return 0;
    if (solids) markPre(b, solids);
    b.x += dx;
    var hit = 0, y0 = floor(b.y / T), y1 = floor((b.y + b.h - 0.001) / T), ty, tx;
    if (dx > 0) {
      tx = floor((b.x + b.w - 0.001) / T);
      for (ty = y0; ty <= y1; ty++) if (solidId(tileAt(tx, ty))) { b.x = tx * T - b.w; hit = 1; break; }
    } else {
      tx = floor(b.x / T);
      for (ty = y0; ty <= y1; ty++) if (solidId(tileAt(tx, ty))) { b.x = (tx + 1) * T; hit = -1; break; }
    }
    if (solids) for (var i = 0; i < solids.length; i++) {
      var s = solids[i];
      if (s === b || pre.indexOf(s) >= 0 || !ov(b, s)) continue;
      if (dx > 0) { b.x = s.x - b.w; hit = 1; } else { b.x = s.x + s.w; hit = -1; }
      b.hitObj = s;
    }
    return hit;
  }
  // déplace b verticalement ; met à jour b.onGround, b.groundId, b.groundObj
  function moveY(b, dy, solids, oneWay) {
    b.onGround = false; b.groundId = 0; b.groundObj = null;
    if (dy === 0) return 0;
    if (solids) markPre(b, solids);
    var prevBottom = b.y + b.h;
    b.y += dy;
    var hit = 0, x0 = floor(b.x / T), x1 = floor((b.x + b.w - 0.001) / T), tx, ty, id;
    if (dy > 0) {
      ty = floor((b.y + b.h - 0.001) / T);
      var top = ty * T, best = 0;
      for (tx = x0; tx <= x1; tx++) {
        id = tileAt(tx, ty);
        if (solidId(id) || (id === 3 && oneWay && prevBottom <= top + 0.01)) {
          if (!best || id === 7 || id === 8 || id === 9) best = id;
        }
      }
      if (best) { b.y = top - b.h; hit = 1; b.onGround = true; b.groundId = best; }
    } else {
      ty = floor(b.y / T);
      for (tx = x0; tx <= x1; tx++) if (solidId(tileAt(tx, ty))) { b.y = (ty + 1) * T; hit = -1; break; }
    }
    if (solids) for (var i = 0; i < solids.length; i++) {
      var s = solids[i];
      if (s === b || pre.indexOf(s) >= 0 || !ov(b, s)) continue;
      if (dy > 0) { b.y = s.y - b.h; hit = 1; b.onGround = true; b.groundObj = s; if (!b.groundId) b.groundId = -1; }
      else { b.y = s.y + s.h; hit = -1; }
    }
    return hit;
  }
  function boxTilesAny(b, fn) {
    var x0 = floor(b.x / T), x1 = floor((b.x + b.w - 0.001) / T), y0 = floor(b.y / T), y1 = floor((b.y + b.h - 0.001) / T);
    for (var ty = y0; ty <= y1; ty++) for (var tx = x0; tx <= x1; tx++) if (fn(tileAt(tx, ty), tx, ty)) return true;
    return false;
  }
  function boxSolidTile(b) { return boxTilesAny(b, solidId); }
  function boxFree(b, solids, skip) {
    if (boxSolidTile(b)) return false;
    if (solids) for (var i = 0; i < solids.length; i++) if (solids[i] !== skip && ov(b, solids[i])) return false;
    return true;
  }
  function supportAt(px, py) { // point juste sous des pieds
    var id = tileAt(floor(px / T), floor(py / T));
    if (solidId(id) || id === 3) return true;
    for (var i = 0; i < A.items.length; i++) { var s = A.items[i]; if (s.state === 'rest' && px >= s.x && px < s.x + s.w && py >= s.y && py < s.y + s.h) return true; }
    return false;
  }

  /* ================= construction ================= */
  function mkEntity(src) {
    var e = { type: src.type, kind: src.kind, src: src, x: 0, y: 0, w: 16, h: 16, vx: 0, vy: 0, alive: true, bk: -1, t: 0, facing: -1, frame: 0 };
    var w = 16, h = 16;
    switch (src.type) {
      case 'enemy': {
        var d = ENEMY[src.kind] || ENEMY.bug; w = d.w; h = d.h;
        e.def = d; e.hp = src.hp || d.hp; e.state = 'walk'; e.stun = 0; e.hurtT = 0; e.cd = 1 + Math.random() * 1.5; e.cd2 = 1.5 + Math.random();
        e.mode = src.mode || null; e.phase = Math.random() * 6.28;
        break;
      }
      case 'item': e.state = 'rest'; break;
      case 'pickup': { var ps = PICKUP[src.kind] || [10, 10]; w = ps[0]; h = ps[1]; e.bob = Math.random() * 6.28; break; }
      case 'npc': { var ns = NPCSZ[src.kind] || [14, 30]; w = ns[0]; h = ns[1]; e.talked = false; e.state = 'idle'; break; }
      case 'checkpoint': w = 12; h = 24; e.on = false; break;
      case 'goal': w = 24; h = 40; break;
      case 'trigger': w = src.w || 32; h = src.h || 64; e.done = false; break;
      case 'prop': w = src.w || 16; h = src.h || 16; break;
    }
    e.w = w; e.h = h; e.x = src.x - w / 2; e.y = src.y - h;
    e.hx = e.x; e.hy = e.y;
    return e;
  }
  function addEntity(e) { all.push(e); rebucket(e); return e; }

  function blankLevel() {
    var w = 26 * 3, t = new Uint8Array(w * 14);
    for (var x = 0; x < w; x++) { t[12 * w + x] = 1; t[13 * w + x] = 1; }
    return { index: 0, theme: 'openspace', name: 'Niveau vide', quota: 100000, width: w, height: 14, screens: 3, tiles: t, spawn: { x: 40, y: 192 }, entities: [], sfxSet: [] };
  }

  function makePlayer() {
    return { x: 0, y: 0, w: 12, h: 30, vx: 0, vy: 0, facing: 1, onGround: false, groundId: 0, groundObj: null,
      coyote: 0, jbuf: 0, jumping: false, crouch: false, carry: null, inv: 0, lock: 0, throwT: 0, drop: 0,
      dead: false, deadT: 0, deathSent: false, won: false, anim: 'idle', animT: 0, dustT: 0, prevBottom: 0 };
  }

  Game.load = function (i, opts) {
    opts = opts || {};
    var L = null;
    try { L = G.Levels && G.Levels.get ? G.Levels.get(i) : null; } catch (e) { console.error(e); }
    if (!L) L = blankLevel();
    Game.level = L; Game.levelIndex = i;
    LW = L.width || 26; LH = L.height || 14; tiles = L.tiles || new Uint8Array(LW * LH);
    NB = max(1, Math.ceil(LW * T / BK) + 1);
    buckets = []; for (var b = 0; b < NB; b++) buckets.push([]);
    all = []; projs = []; parts = []; fxs = []; floats = []; scenes = []; decor = []; dying = []; respawnQ = [];
    var ents = L.entities || [];
    for (var k = 0; k < ents.length; k++) { if (ents[k] && ents[k].type) addEntity(mkEntity(ents[k])); }
    Game.player = makePlayer();
    checkpoint = null; goalT = -1; firedSent = false; bubble = null; lastCatch = -99;
    Game.paused = false; Game.time = 0; shake.t = 0; ambT = 6 + Math.random() * 9;
    var s = st();
    if (s && !opts.keepStats) {
      s.levelMoney = 0; s.levelClients = 0; s.levelMeetingsAvoided = 0; s.health = s.maxHealth;
    }
    placePlayerAt(L.spawn ? L.spawn.x : 40, L.spawn ? L.spawn.y : 192);
    Game.camX = clampCam(Game.player.x + 6 - G.W / 2); Game.camY = 0;
    var Au = G.Audio;
    if (Au) {
      try { if (Au.playMusic && L.music) Au.playMusic(L.music); } catch (e) { warnOnce('music', e); }
      try { if (Au.setAmbience) Au.setAmbience(L.ambience || L.theme || null); } catch (e) { warnOnce('amb', e); }
    }
    return L;
  };
  function placePlayerAt(cx, bottom) {
    var p = Game.player;
    p.x = cx - p.w / 2; p.h = 30; p.crouch = false; p.y = bottom - p.h; p.vx = 0; p.vy = 0;
    // sécurité : si coincé dans une tuile, remonter
    var n = 0; while (boxSolidTile(p) && n++ < 14) p.y -= T;
    p.prevBottom = p.y + p.h;
  }
  function clampCam(x) { return G.clamp(x, 0, max(0, LW * T - G.W)); }

  Game.respawn = function () {
    var p = Game.player, s = st();
    var keepFacing = p ? p.facing : 1;
    Game.player = p = makePlayer(); p.facing = keepFacing;
    if (checkpoint) placePlayerAt(checkpoint.x + checkpoint.w / 2, checkpoint.y + checkpoint.h);
    else placePlayerAt(Game.level.spawn ? Game.level.spawn.x : 40, Game.level.spawn ? Game.level.spawn.y : 192);
    p.inv = 2;
    if (s) s.health = s.maxHealth;
    projs.length = 0; scenes.length = 0; goalT = -1;
    for (var i = 0; i < all.length; i++) if (all[i].type === 'item' && all[i].state === 'carried') { all[i].state = 'rest'; }
    Game.camX = clampCam(p.x + 6 - G.W / 2);
    Game.paused = false;
  };

  Game.screen = function () {
    var p = Game.player, L = Game.level; if (!p || !L) return 1;
    return G.clamp(floor((p.x + p.w / 2) / (26 * T)) + 1, 1, L.screens || Math.ceil(LW / 26));
  };
  // n = numéro d'écran 1..60 (comme screen())
  Game.teleport = function (n) {
    var p = Game.player; if (!p) return;
    var tx0 = max(0, (n - 1) * 26) + 2;
    for (var tx = tx0; tx < min(LW, tx0 + 26); tx++) {
      for (var ty = 3; ty < LH; ty++) {
        var id = tileAt(tx, ty);
        if ((solidId(id) || id === 3) && !solidId(tileAt(tx, ty - 1)) && !solidId(tileAt(tx, ty - 2)) && tileAt(tx, ty - 1) !== 4 && tileAt(tx, ty - 2) !== 4) {
          if (p.carry) { p.carry.state = 'rest'; p.carry = null; }
          placePlayerAt(tx * T + 8, ty * T); p.dead = false; p.won = false;
          Game.camX = clampCam(p.x + 6 - G.W / 2);
          return true;
        }
        if (solidId(id)) break;
      }
    }
    return false;
  };

  /* ================= effets ================= */
  function addFX(kind, x, y, dur, o) {
    o = o || {};
    fxs.push({ kind: kind, x: x, y: y, t: 0, dur: dur || 0.5, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0 });
  }
  function burst(x, y, n, cols, spd, g) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, v = (0.3 + Math.random()) * (spd || 120);
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (spd || 120) * 0.5, g: g == null ? 400 : g,
        life: 0.6 + Math.random() * 0.8, col: cols[i % cols.length], s: Math.random() < 0.3 ? 3 : 2 });
    }
  }
  function floatText(s, x, y, col) {
    for (var i = 0; i < floats.length; i++) { var f = floats[i]; if (f.t < 0.5 && abs(f.x - x) < 40 && abs(f.y - f.t * 22 - y) < 9) y = f.y - f.t * 22 - 9; }
    floats.push({ s: s, x: x, y: y, t: 0, col: col || '#ffe14a' });
  }
  function addShake(mag, t) { shake.mag = max(shake.mag, mag); shake.t = max(shake.t, t); }

  function catchphrase(force) {
    if (!force && Game.time - lastCatch < 8) return;
    lastCatch = Game.time;
    var list = (G.Levels && G.Levels.catchphrases && G.Levels.catchphrases.length) ? G.Levels.catchphrases : CATCH;
    bubble = { s: list[floor(Math.random() * list.length)], t: 0, dur: 1.6 };
  }
  Game.say = function (s, dur) { bubble = { s: s, t: 0, dur: dur || 1.6 }; };

  function emitDialog(id, then) { if (id) G.emit('dialog', { id: id, then: then }); }

  /* ================= héros ================= */
  function hurt(src, opts) {
    var p = Game.player, s = st();
    if (p.dead || p.won || p.inv > 0) return false;
    opts = opts || {};
    var dir = src ? sgn((p.x + p.w / 2) - (src.x + (src.w || 0) / 2)) || -p.facing : -p.facing;
    var armor = s && s.upgrades ? s.upgrades.armor || 0 : 0;
    if (armor > 0 && Math.random() < min(0.6, armor * 0.15)) {
      p.inv = 0.8; floatText('Paré !', p.x + 6, p.y - 4, '#9cf'); sfx('zap'); p.vx = dir * 120; p.vy = -150; return false;
    }
    if (s) { s.health = max(0, s.health - 1); s.cred = G.clamp(s.cred - 1, 0, 100); }
    dropCarry();
    p.vx = dir * 130; p.vy = -190; p.lock = 0.35; p.inv = 1.5; p.jumping = false;
    sfx('hurt'); addFX('stars', p.x + 6, p.y, 0.6);
    floatText('-1 crédibilité', p.x + 6, p.y - 6, '#f88');
    if (s && s.health <= 0) die();
    checkFired();
    return true;
  }
  Game.hurt = hurt;
  function checkFired() {
    var s = st();
    if (s && s.cred <= 0 && !firedSent) { firedSent = true; G.emit('fired', {}); }
  }
  function die() {
    var p = Game.player;
    if (p.dead) return;
    dropCarry();
    p.dead = true; p.deadT = 0; p.vy = -300; p.vx = -p.facing * 40; p.crouch = false; p.h = 30;
    sfx('death');
  }
  Game.kill = die;
  function dropCarry() {
    var p = Game.player, it = p.carry; if (!it) return;
    p.carry = null; it.state = 'thrown'; it.vx = p.facing * 40; it.vy = -120; it.hitCd = 0;
    if (!boxFree(it, null)) { it.x = p.x + p.w / 2 - 8; it.y = p.y + p.h - 16; }
  }

  function collectActive() {
    var L0 = Game.camX - G.W, R0 = Game.camX + 2 * G.W;
    var b0 = bucketOf(L0) - 1, b1 = bucketOf(R0);
    A.enemies.length = A.items.length = A.pickups.length = A.npcs.length = A.cps.length = A.triggers.length = A.goals.length = A.props.length = 0;
    for (var b = max(0, b0); b <= b1 && b < NB; b++) {
      var a = buckets[b];
      for (var i = 0; i < a.length; i++) {
        var e = a[i]; if (!e.alive) continue;
        switch (e.type) {
          case 'enemy': A.enemies.push(e); break;
          case 'item': A.items.push(e); break;
          case 'pickup': A.pickups.push(e); break;
          case 'npc': A.npcs.push(e); break;
          case 'checkpoint': A.cps.push(e); break;
          case 'trigger': A.triggers.push(e); break;
          case 'goal': A.goals.push(e); break;
          case 'prop': A.props.push(e); break;
        }
      }
    }
    solidsI.length = 0; solidsP.length = 0;
    for (var k = 0; k < A.items.length; k++) if (A.items[k].state === 'rest') { solidsI.push(A.items[k]); solidsP.push(A.items[k]); }
    for (k = 0; k < A.enemies.length; k++) { var en = A.enemies[k]; if (en.kind === 'firewall' && !en.fleeing) solidsP.push(en); }
  }

  function updatePlayer(dt) {
    var p = Game.player, I = G.Input, s = st();
    p.animT += dt;
    if (p.dead) {
      p.deadT += dt; p.vy = min(p.vy + P.GRAV * dt, P.MAXFALL); p.y += p.vy * dt; p.x += p.vx * dt;
      if (p.deadT > 1.6 && !p.deathSent) {
        p.deathSent = true;
        if (s) { s.lives = max(0, s.lives - 1); s.cred = G.clamp(s.cred - 5, 0, 100); }
        if (s && s.cred <= 0) checkFired();
        if (!firedSent) G.emit('death', { lives: s ? s.lives : 0 });
      }
      return;
    }
    if (p.won) { p.vx *= 0.85; p.vy = min(p.vy + P.GRAV * dt, P.MAXFALL); moveX(p, p.vx * dt, solidsP); moveY(p, p.vy * dt, solidsP, true); return; }
    if (p.inv > 0) p.inv -= dt;
    if (p.lock > 0) p.lock -= dt;
    if (p.throwT > 0) p.throwT -= dt;
    if (p.drop > 0) p.drop -= dt;
    var left = I.down('left'), right = I.down('right'), down = I.down('down');
    if (p.lock > 0) { left = right = false; down = false; }
    var dir = (right ? 1 : 0) - (left ? 1 : 0);
    // accroupi
    if (down && p.onGround && !p.crouch) { p.crouch = true; p.y += 10; p.h = 20; }
    else if ((!down || !p.onGround) && p.crouch) {
      var test = { x: p.x, y: p.y - 10, w: p.w, h: 30 };
      if (boxFree(test, solidsP) || !p.onGround) { p.crouch = false; p.y -= 10; p.h = 30; }
    }
    if (dir && p.lock <= 0) p.facing = dir;
    var upg = s && s.upgrades ? s.upgrades.speed || 0 : 0;
    var vmax = (P.RUN + P.RUN_UP * upg) * (p.carry ? P.CARRY_SPEED : 1);
    if (p.crouch) dir = 0;
    if (p.onGround) {
      if (dir !== 0 && p.vx * dir < 0) { // dérapage
        p.vx += dir * P.SKID * dt; if (p.vx * dir > 0) p.vx = 0;
        p.dustT -= dt; if (p.dustT <= 0 && abs(p.vx) > 30) { p.dustT = 0.06; addFX('dust', p.x + p.w / 2 - dir * 6, p.y + p.h, 0.35, { vx: -dir * 20 }); }
      } else if (dir !== 0) {
        var was = abs(p.vx);
        if (abs(p.vx) < vmax) { p.vx += dir * P.ACC * dt; if (abs(p.vx) > vmax) p.vx = dir * vmax; }
        else p.vx -= sgn(p.vx) * P.FRIC * dt;
        scooterT -= dt;
        if (abs(p.vx) < vmax * 0.95 && scooterT <= 0 && (was < 40 || scooterT < -0.6)) { sfx('scooter', { vol: 0.35 }); scooterT = 0.7; }
      } else {
        var f = P.FRIC * (p.crouch ? 1.6 : 1) * dt;
        p.vx = abs(p.vx) <= f ? 0 : p.vx - sgn(p.vx) * f;
      }
    } else {
      if (dir) { if (p.vx * dir < vmax) { p.vx += dir * P.AIR * dt; if (p.vx * dir > vmax) p.vx = dir * vmax; } }
      else { var d2 = P.AIRDRAG * dt; p.vx = abs(p.vx) <= d2 ? 0 : p.vx - sgn(p.vx) * d2; }
    }
    // saut
    if (I.pressed('jump')) p.jbuf = P.JBUF; else if (p.jbuf > 0) p.jbuf -= dt;
    if (p.onGround) p.coyote = P.COYOTE; else if (p.coyote > 0) p.coyote -= dt;
    if (p.lock > 0) p.jbuf = 0;
    if (p.jbuf > 0) {
      if (down && p.onGround && p.groundId === 3) { // descendre à travers une plate-forme
        p.drop = 0.25; p.jbuf = 0; p.coyote = 0; p.y += 1;
        if (p.crouch) { p.crouch = false; p.y -= 10; p.h = 30; }
      } else if (p.coyote > 0) {
        if (p.crouch) { var t2 = { x: p.x, y: p.y - 10, w: p.w, h: 30 }; if (boxFree(t2, solidsP)) { p.crouch = false; p.y -= 10; p.h = 30; } }
        if (!p.crouch) { p.vy = -P.JUMP; p.jumping = true; p.coyote = 0; p.jbuf = 0; p.onGround = false; sfx('jump'); }
      }
    }
    var g = P.GRAV;
    if (p.vy < 0 && p.jumping && !I.down('jump')) g *= P.GRAV_CUT;
    if (p.vy >= 0) p.jumping = false;
    p.vy = min(p.vy + g * dt, P.MAXFALL);
    var conv = 0;
    if (p.onGround) conv = p.groundId === 8 ? -P.CONVEYOR : p.groundId === 9 ? P.CONVEYOR : 0;
    var wasGround = p.onGround, vyBefore = p.vy;
    p.prevBottom = p.y + p.h;
    var hx = moveX(p, (p.vx + conv) * dt, solidsP);
    if (hx) {
      var ho = p.hitObj;
      if (hx === sgn(p.vx)) p.vx = 0;
      if (ho && ho.type === 'enemy' && ho.kind === 'firewall' && !ho.stun) hurt(ho);
    }
    var hyP = moveY(p, p.vy * dt, solidsP, p.drop <= 0);
    if (hyP < 0 && p.vy < 0) p.vy = 0;
    if (p.onGround) {
      if (p.groundObj && p.groundObj.type === 'enemy') { // sur le pare-feu : rebond
        stompEnemy(p.groundObj);
      } else if (p.groundId === 7) {
        p.vy = -P.SPRING; p.jumping = false; p.onGround = false; sfx('bounce'); addFX('dust', p.x + 6, p.y + p.h, 0.3);
      } else {
        if (!wasGround && vyBefore > 260) { sfx('land', { vol: 0.5 }); addFX('dust', p.x + 6, p.y + p.h, 0.35); }
        p.vy = 0;
      }
    }
    // tuiles dangereuses / fosse
    var inner = { x: p.x + 2, y: p.y + 4, w: p.w - 4, h: p.h - 6 };
    if (boxTilesAny({ x: p.x + 1, y: p.y + 6, w: p.w - 2, h: p.h - 6 }, function (id) { return id === 5; }) || p.y > LH * T + 8) { fallPit(); return; }
    if (boxTilesAny(inner, function (id) { return id === 4; })) hurt(null);
    // ramasser / lancer / poser
    if (I.pressed('throw') && p.lock <= 0) {
      if (p.carry) { if (down) placeCarry(); else throwCarry(I.down('up')); }
      else tryPick(down);
    }
    if (p.carry) carryPos(p.carry);
    // parler aux PNJ avec 'haut'
    p.wantTalk = I.pressed('up');
  }
  function fallPit() {
    var p = Game.player; if (p.dead) return;
    var s = st(); if (s) s.health = 0;
    addFX('splash', p.x + 6, p.y + p.h, 0.6); sfx('splash');
    die(); p.vy = -200;
  }

  /* ---- objets ---- */
  function carryPos(it) {
    var p = Game.player;
    it.x = p.x + p.w / 2 - 8; it.y = p.y + p.h - ((G.Sprites && G.Sprites.carryOffset) || 45) - 16 + (p.crouch ? 10 : 0); it.vx = p.vx; it.vy = 0;
    rebucket(it);
  }
  function tryPick(down) {
    var p = Game.player, best = null, bd = 1e9;
    if (down && p.groundObj && p.groundObj.type === 'item' && p.groundObj.state === 'rest') best = p.groundObj;
    if (!best) {
      var zone = { x: p.facing > 0 ? p.x - 2 : p.x - 12, y: p.y + 2, w: p.w + 14, h: p.h };
      var cx = p.x + p.w / 2;
      for (var i = 0; i < A.items.length; i++) {
        var it = A.items[i]; if (it.state !== 'rest' || !ov(zone, it)) continue;
        var d = abs(it.x + 8 - cx) + abs(it.y + 16 - (p.y + p.h)) * 0.5;
        if (d < bd) { bd = d; best = it; }
      }
    }
    if (!best) return false;
    // prendre le plus haut de la pile devant (on ne soulève pas une pile par le bas)
    var top = best, guard = 0, moved = true;
    while (moved && guard++ < 8 && !(down && best === p.groundObj)) {
      moved = false;
      for (var k = 0; k < A.items.length; k++) {
        var o = A.items[k];
        if (o !== top && o.state === 'rest' && abs(o.y + 16 - top.y) < 2 && abs(o.x - top.x) < 12) { top = o; moved = true; break; }
      }
    }
    if (top.y + 16 < p.y - 4) top = best; // trop haut : prendre celui touché
    best = top;
    best.state = 'carried'; p.carry = best; p.throwT = 0.12;
    sfx('pickup'); carryPos(best);
    return true;
  }
  function throwCarry(up) {
    var p = Game.player, it = p.carry; if (!it) return;
    var heavy = it.kind === 'server' || it.kind === 'coffee_machine';
    var cands = [
      { x: p.x + p.w / 2 - 8, y: p.y - 16 },
      { x: p.x + p.w / 2 - 8 + p.facing * 6, y: p.y + 2 },
      { x: p.x + p.w / 2 - 8, y: p.y + p.h - 16 }
    ];
    var placed = false;
    for (var c = 0; c < cands.length; c++) {
      var b = { x: cands[c].x, y: cands[c].y, w: 16, h: 16 };
      if (!boxSolidTile(b)) { it.x = b.x; it.y = b.y; placed = true; break; }
    }
    if (!placed) { it.x = cands[2].x; it.y = cands[2].y; }
    it.state = 'thrown'; it.hitCd = 0; it.heavy = heavy; it.roll = it.kind === 'chair' ? 2.5 : 0;
    if (up) { it.vx = p.facing * 30 + p.vx * 0.3; it.vy = heavy ? -300 : -400; }
    else if (heavy) { it.vx = p.facing * 150 + p.vx * 0.5; it.vy = -70; }
    else { it.vx = p.facing * 230 + p.vx * 0.5; it.vy = -170; }
    p.carry = null; p.throwT = 0.25; sfx('throw');
    rebucket(it);
  }
  function placeCarry() {
    var p = Game.player, it = p.carry; if (!it) return;
    var f = p.facing, cx = p.x + p.w / 2, col = floor((cx + f * 16) / T), bx = col * T;
    var pb = { x: p.x, y: p.y, w: p.w, h: p.h }, g = 0;
    while (g++ < 3 && bx < pb.x + pb.w && bx + 16 > pb.x) bx += f * T;
    // aligner sur la pile la plus proche
    var bestS = null, bd = 11;
    for (var i = 0; i < solidsI.length; i++) {
      var r = solidsI[i]; if (r === it) continue;
      var d = abs(r.x - bx);
      if (d < bd && r.y + r.h > p.y - 48 && r.y < p.y + p.h + 32) { bd = d; bestS = r; }
    }
    if (bestS && !(bestS.x < pb.x + pb.w && bestS.x + 16 > pb.x)) bx = bestS.x;
    var box = { x: bx, y: p.y + p.h - 16, w: 16, h: 16 }, ok = false, n = 0;
    var others = solidsI.filter(function (o) { return o !== it; });
    while (n++ < 8) {
      if (box.y < p.y - 38) break;
      var occTop = null;
      if (boxSolidTile(box)) {
        var ty = floor((box.y + 15.999) / T); // ligne de tuile qui gêne (en bas de la boîte)
        for (var yy = floor(box.y / T); yy <= floor((box.y + 15.999) / T); yy++) {
          if (boxTilesAny({ x: box.x, y: yy * T, w: 16, h: 1 }, solidId)) { ty = yy; break; }
        }
        occTop = ty * T;
      } else {
        for (var k = 0; k < others.length; k++) if (ov(box, others[k])) { occTop = occTop == null ? others[k].y : min(occTop, others[k].y); }
      }
      if (occTop == null) { ok = true; break; }
      box.y = occTop - 16;
    }
    // le chemin entre la tête du héros et la case ne doit pas traverser un mur
    if (ok && boxSolidTile({ x: min(bx, cx), y: max(box.y, p.y), w: abs(bx + 8 - cx), h: 4 })) ok = false;
    if (ok && ov(box, pb)) ok = false;
    if (!ok) { sfx('cancel', { vol: 0.5 }); floatText('Pas la place !', cx, p.y - 20, '#fff'); return false; }
    it.x = box.x; it.y = box.y; it.vx = 0; it.vy = 0; it.state = 'rest';
    p.carry = null; p.throwT = 0.15; sfx('drop'); rebucket(it);
    solidsI.push(it); solidsP.push(it);
    return true;
  }

  function updateItems(dt) {
    var arr = A.items;
    arr.sort(function (a, b) { return b.y - a.y; });
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      if (!it.alive || it.state === 'carried') continue;
      // désincrustation de sécurité
      var guard = 0; while (boxSolidTile(it) && guard++ < 3) { it.y = (it.y % T) ? floor(it.y / T) * T : it.y - T; it.vy = 0; }
      var g = P.GRAV * (it.heavy ? 1.3 : 1);
      it.vy = min(it.vy + g * dt, 600);
      var others = solidsI;
      var hx = moveX(it, it.vx * dt, others);
      if (hx) it.vx = it.state === 'thrown' ? -it.vx * 0.4 : 0;
      var vyb = it.vy;
      var hy = moveY(it, it.vy * dt, others, true);
      if (hy > 0) {
        if (it.groundId === 7) { it.vy = -320; sfx('bounce', { vol: 0.4 }); }
        else if (it.state === 'thrown' && vyb > 170) { it.vy = -vyb * 0.3; it.vx *= 0.7; if (vyb > 250) sfx('drop', { vol: 0.4 }); }
        else it.vy = 0;
        if (it.vy === 0) {
          var fr = (it.kind === 'chair' && it.roll > 0) ? 40 : 900;
          var d = fr * dt; it.vx = abs(it.vx) <= d ? 0 : it.vx - sgn(it.vx) * d;
          if (it.groundId === 8) moveX(it, -P.CONVEYOR * dt, others); else if (it.groundId === 9) moveX(it, P.CONVEYOR * dt, others);
        }
      } else if (hy < 0) it.vy = 0;
      if (it.roll > 0) it.roll -= dt;
      if (it.state === 'thrown') {
        if (it.hitCd > 0) it.hitCd -= dt;
        var spd = abs(it.vx) + abs(it.vy);
        if (spd > 50 && it.hitCd <= 0) thrownHits(it);
        if (it.onGround && abs(it.vx) < 20 && it.vy === 0 && !(it.kind === 'chair' && it.roll > 0 && abs(it.vx) > 5)) {
          it.state = 'rest'; it.vx = 0;
          if (!boxFree(it, solidsI, it)) { /* chevauchement : laisser la gravité le reposer au prochain tour */ }
          solidsI.push(it); solidsP.push(it);
        }
      }
      if (it.y > LH * T || boxTilesAny({ x: it.x + 2, y: it.y + 8, w: 12, h: 8 }, function (id) { return id === 5; })) {
        loseItem(it); continue;
      }
      rebucket(it);
    }
  }
  function loseItem(it) {
    addFX('splash', it.x + 8, min(it.y + 16, LH * T), 0.5); sfx('splash', { vol: 0.4 });
    it.alive = false; unbucket(it);
    respawnQ.push({ e: it, t: 2.5 });
  }
  function thrownHits(it) {
    for (var i = 0; i < A.enemies.length; i++) {
      var e = A.enemies[i];
      if (!e.alive || e.fleeing || !ov(it, e)) continue;
      var dmg = it.heavy ? 2 : 1;
      hitEnemy(e, dmg, sgn(it.vx) || 1);
      it.vx = -sgn(it.vx) * 50; it.vy = -150; it.hitCd = 0.25;
      sfx('hit');
      return;
    }
    for (var k = projs.length - 1; k >= 0; k--) {
      if (ov(it, projs[k]) && !projs[k].harmless) { addFX('poof', projs[k].x + 4, projs[k].y + 6, 0.4); projs.splice(k, 1); }
    }
  }

  /* ---- ennemis ---- */
  function hitEnemy(e, dmg, dir) {
    e.hp -= dmg;
    addFX('spark', e.x + e.w / 2, e.y + e.h / 2, 0.3);
    if (e.hp <= 0) { defeat(e); return; }
    e.hurtT = 0.35; e.state = 'hurt'; e.stun = 0;
    if (!e.def.fly && e.kind !== 'firewall') { e.vx = dir * 80; e.vy = -120; }
  }
  function defeat(e, how) {
    if (e.kind === 'intern') { // il s'enfuit en pleurant
      e.fleeing = 2.2; e.state = 'hurt'; e.facing = sgn(e.x - Game.player.x) || 1;
      floatText('Ouiiin !', e.x + e.w / 2, e.y - 4, '#9cf'); sfx('crowd_laugh', { vol: 0.4 });
      return;
    }
    e.alive = false; unbucket(e);
    var cx = e.x + e.w / 2;
    addFX('poof', cx, e.y + e.h, 0.5); addFX('stars', cx, e.y, 0.6);
    burst(cx, e.y + e.h / 2, 8, ['#fff', '#ddd', '#ffe14a'], 90, 300);
    sfx('enemy_die');
    dying.push({ kind: e.kind, x: e.x, y: e.y, w: e.w, h: e.h, vx: (Game.player.facing || 1) * 40, vy: how === 'stomp' ? 0 : -220,
      t: 0, flat: how === 'stomp', facing: e.facing });
    if (Math.random() < 0.35) spawnPickup('franc', cx, e.y + e.h / 2, true);
    if (e.def.big) catchphrase();
  }
  function spawnPickup(kind, cx, by, dyn) {
    var e = mkEntity({ type: 'pickup', kind: kind, x: cx, y: by });
    if (dyn) { e.dyn = true; e.vy = -200; e.vx = G.rnd(-40, 40); }
    return addEntity(e);
  }
  function stompEnemy(e) {
    var p = Game.player, I = G.Input;
    p.vy = -(I.down('jump') ? P.STOMP_HI : P.STOMP); p.jumping = I.down('jump'); p.onGround = false;
    if (e.kind === 'firewall') { sfx('bounce', { vol: 0.5 }); return; }
    if (e.def.stompKill) { sfx('punch'); defeat(e, 'stomp'); return; }
    if (e.def.noStun) return;
    e.stun = 2.5; e.state = 'stun'; e.vx = 0; sfx('bounce'); addFX('stars', e.x + e.w / 2, e.y, 0.8);
  }
  function enemyShoot(kind, x, y, vx, vy, o) {
    var sz = PROJ[kind] || [6, 6];
    var pr = { kind: kind, x: x - sz[0] / 2, y: y - sz[1] / 2, w: sz[0], h: sz[1], vx: vx, vy: vy, g: 0, life: 5, t: 0, facing: sgn(vx) || 1 };
    if (o) for (var k in o) pr[k] = o[k];
    projs.push(pr);
    return pr;
  }
  function onScreen(e) { return e.x + e.w > Game.camX - 16 && e.x < Game.camX + G.W + 16; }
  function walkGround(e, dt, speed, turnEdges) {
    e.vy = min(e.vy + P.GRAV * dt, P.MAXFALL);
    var hx = moveX(e, e.vx * dt, solidsI);
    if (hx && e.state !== 'hurt') { e.facing = -hx; e.vx = -hx * abs(speed); }
    moveY(e, e.vy * dt, solidsI, true);
    if (e.onGround) e.vy = 0;
    if (turnEdges && e.onGround && e.vx !== 0) {
      var fx = e.vx > 0 ? e.x + e.w + 1 : e.x - 1;
      if (!supportAt(fx, e.y + e.h + 2)) { e.facing = -sgn(e.vx); e.vx = -e.vx; e.x += e.vx * dt; }
    }
    if (e.x < 0) { e.x = 0; e.vx = abs(e.vx); e.facing = 1; }
    if (e.x + e.w > LW * T) { e.x = LW * T - e.w; e.vx = -abs(e.vx); e.facing = -1; }
  }
  function updateEnemy(e, dt) {
    var p = Game.player, pcx = p.x + p.w / 2, pcy = p.y + p.h / 2;
    var ecx = e.x + e.w / 2, dx = pcx - ecx, dy = pcy - (e.y + e.h / 2), adx = abs(dx);
    e.t += dt; e.frame = floor(Game.time * 10);
    if (e.fleeing > 0) {
      e.fleeing -= dt; e.vx = e.facing * 110;
      walkGround(e, dt, 110, true);
      if (e.fleeing <= 0) { e.alive = false; unbucket(e); addFX('smoke', e.x + e.w / 2, e.y + e.h, 0.6); }
      return;
    }
    if (e.hurtT > 0) {
      e.hurtT -= dt;
      if (!e.def.fly) { e.vx *= 0.9; walkGround(e, dt, 0, false); }
      if (e.hurtT <= 0) { e.state = 'walk'; e.vx = e.facing * (e.def.speed || 0); }
      return;
    }
    if (e.stun > 0) {
      e.stun -= dt; e.state = 'stun'; e.vx = 0;
      if (!e.def.fly) walkGround(e, dt, 0, false);
      if (e.stun <= 0) { e.state = 'walk'; e.vx = e.facing * (e.def.speed || 0); }
      return;
    }
    switch (e.kind) {
      case 'bug': case 'cable':
        if (e.state !== 'attack') { e.vx = e.facing * e.def.speed; if (e.vx === 0) e.vx = -e.def.speed; }
        if (e.kind === 'cable') {
          e.cd -= dt;
          if (e.cd <= 0 && e.onGround && adx < 110 && abs(dy) < 60) {
            e.cd = 2 + Math.random(); e.facing = sgn(dx) || e.facing; e.vy = -240; e.vx = e.facing * 80; e.state = 'attack'; e.onGround = false;
          }
          if (e.state === 'attack' && e.onGround && e.vy === 0 && e.t > 0.1) e.state = 'walk';
        }
        walkGround(e, dt, e.state === 'attack' ? 80 : e.def.speed, e.state !== 'attack');
        break;
      case 'manager':
        if (e.state === 'attack') {
          e.charge -= dt; e.vx = e.facing * 115;
          if (e.charge <= 0) { e.state = 'walk'; e.cd = 1.2; }
        } else {
          e.vx = e.facing * e.def.speed; e.cd -= dt;
          if (e.cd <= 0 && adx < 130 && abs(dy) < 34) { e.facing = sgn(dx) || e.facing; e.state = 'attack'; e.charge = 1.3; sfx('whoosh', { vol: 0.5 }); }
        }
        walkGround(e, dt, e.state === 'attack' ? 115 : e.def.speed, true);
        break;
      case 'intern':
        e.cd -= dt;
        if (adx < 150 && abs(dy) < 80) {
          e.facing = sgn(dx) || e.facing; e.vx = 0;
          if (e.cd <= 0) {
            e.cd = 1.8; e.state = 'attack'; e.atkT = 0.3;
            var Tf = G.clamp(adx / 90, 0.5, 1.2), gg = 500;
            var tdy = (p.y + p.h - 10) - (e.y + 6);
            enemyShoot('ticket', ecx, e.y + 6, dx / Tf, (tdy - 0.5 * gg * Tf * Tf) / Tf, { g: gg, life: 3 });
          }
        } else e.vx = e.facing * e.def.speed;
        if (e.atkT > 0) { e.atkT -= dt; if (e.atkT <= 0) e.state = 'walk'; }
        walkGround(e, dt, e.def.speed, true);
        break;
      case 'spammer':
        e.vx = 0; e.facing = sgn(dx) || e.facing; e.cd -= dt;
        if (e.cd <= 0 && adx < G.W * 0.8 && abs(dy) < 90) {
          e.cd = 2; e.state = 'attack'; e.atkT = 0.3;
          enemyShoot('spam', ecx + e.facing * 8, e.y + 8, e.facing * 100, 0, { life: 4 });
          if (onScreen(e)) sfx('spam', { vol: 0.5 });
        }
        if (e.atkT > 0) { e.atkT -= dt; if (e.atkT <= 0) e.state = 'walk'; }
        walkGround(e, dt, 0, false);
        break;
      case 'printer':
        e.cd -= dt; e.cd2 -= dt;
        if (e.onGround) e.vx = 0;
        if (e.cd <= 0 && e.onGround && adx < 200) { e.cd = 1.6; e.facing = sgn(dx) || e.facing; e.vy = -230; e.vx = e.facing * 70; e.onGround = false; }
        if (e.cd2 <= 0 && adx < 220 && abs(dy) < 60) {
          e.cd2 = 2.4; e.facing = sgn(dx) || e.facing; e.state = 'attack'; e.atkT = 0.3;
          enemyShoot('paper', ecx + e.facing * 8, e.y + 6, e.facing * 120, 0, { wave: true, life: 3 });
          if (onScreen(e)) sfx('printer', { vol: 0.5 });
        }
        if (e.atkT > 0) { e.atkT -= dt; if (e.atkT <= 0) e.state = 'walk'; }
        walkGround(e, dt, 0, false);
        break;
      case 'firewall':
        e.vx = (sgn(dx) || e.facing) * e.def.speed; e.facing = sgn(dx) || e.facing;
        if (adx < 6) e.vx = 0;
        walkGround(e, dt, e.def.speed, true);
        if (ov(e, p) && !p.dead) { // il pousse le héros
          if (p.y + p.h <= e.y + 4) { p.y = e.y - p.h; }
          else { p.x = dx > 0 ? e.x + e.w : e.x - p.w; if (boxSolidTile(p)) p.x = dx > 0 ? e.x - p.w : e.x + e.w; hurt(e); }
        }
        break;
      case 'cloud': {
        var tx = G.clamp(dx, -45, 45);
        e.vx = adx > 4 ? sgn(dx) * min(45, adx * 2) : 0; e.facing = sgn(dx) || e.facing;
        e.phase += dt * 2;
        var ty = e.hy + Math.sin(e.phase) * 4 - e.y;
        moveX(e, e.vx * dt, null); moveY(e, ty, null, false);
        e.cd -= dt;
        if (adx < 24 && e.cd <= 0 && dy > 0) { e.cd = 0.7; e.state = 'attack'; e.atkT = 0.2; enemyShoot('raindrop', ecx + G.rnd(-8, 8), e.y + e.h, 0, 60, { g: 500, life: 3 }); }
        if (e.atkT > 0) { e.atkT -= dt; if (e.atkT <= 0) e.state = 'walk'; }
        void tx;
        break;
      }
      case 'popup':
        e.phase += dt;
        if (e.mode === 'wall') {
          var wy = e.hy + Math.sin(e.phase * 4) * 1.5 - e.y; moveY(e, wy, null, false);
          e.facing = sgn(dx) || e.facing;
          break;
        }
        if (e.state === 'attack') {
          e.dash -= dt; moveX(e, e.vx * dt, null); moveY(e, e.vy * dt, null, false);
          if (e.dash <= 0) { e.state = 'walk'; e.cd = 1.5; }
        } else {
          var hxp = e.hx + Math.sin(e.phase * 1.2) * 40, hyp = e.hy + Math.sin(e.phase * 3) * 8;
          var mx = G.clamp(hxp - e.x, -60 * dt, 60 * dt), my = G.clamp(hyp - e.y, -60 * dt, 60 * dt);
          moveX(e, mx, null); moveY(e, my, null, false);
          e.facing = sgn(mx) || e.facing; e.cd -= dt;
          if (e.cd <= 0 && adx < 90 && abs(dy) < 90) {
            var dd = Math.sqrt(dx * dx + dy * dy) || 1;
            e.state = 'attack'; e.dash = 1.0; e.vx = dx / dd * 100; e.vy = dy / dd * 100; e.facing = sgn(dx) || e.facing;
            if (onScreen(e)) sfx('popup', { vol: 0.5 });
          }
        }
        e.x = G.clamp(e.x, 0, LW * T - e.w); e.y = G.clamp(e.y, 32, LH * T - e.h - 8);
        break;
    }
    if (e.y > LH * T + 16) { e.alive = false; unbucket(e); return; }
    rebucket(e);
  }
  function enemyContacts() {
    var p = Game.player; if (p.dead || p.won) return;
    for (var i = 0; i < A.enemies.length; i++) {
      var e = A.enemies[i];
      if (!e.alive || e.fleeing > 0 || e.kind === 'firewall' || !ov(p, e)) continue;
      var stomping = p.vy > 0 && p.prevBottom <= e.y + 6;
      if (stomping) { p.y = e.y - p.h; stompEnemy(e); continue; }
      if (e.stun > 0 || e.hurtT > 0) continue;
      hurt(e);
    }
  }

  /* ---- projectiles ---- */
  function updateProjs(dt) {
    var p = Game.player;
    for (var i = projs.length - 1; i >= 0; i--) {
      var q = projs[i];
      q.t += dt; q.life -= dt;
      q.vy += (q.g || 0) * dt;
      q.x += q.vx * dt; q.y += q.vy * dt + (q.wave ? Math.sin(q.t * 12) * 0.6 : 0);
      var cx = q.x + q.w / 2, cy = q.y + q.h / 2, id = tileAt(floor(cx / T), floor(cy / T));
      var dead = q.life <= 0 || q.x < Game.camX - G.W || q.x > Game.camX + 2 * G.W || q.y > LH * T + 8;
      if (!dead && (solidId(id) || (id === 3 && q.vy > 0))) {
        dead = true;
        if (q.kind === 'raindrop') addFX('splash', cx, floor(cy / T) * T, 0.3); else addFX('poof', cx, cy + 4, 0.3);
      }
      if (!dead && !q.harmless) {
        for (var k = 0; k < solidsI.length; k++) if (ov(q, solidsI[k])) { dead = true; addFX('poof', cx, cy + 4, 0.3); break; }
      }
      if (!dead && !q.harmless && !p.dead && ov(q, p)) { if (hurt(q) || p.inv > 0) dead = true; }
      if (dead) projs.splice(i, 1);
    }
  }

  /* ---- ramassables ---- */
  function collectPickup(e) {
    var s = st(), cx = e.x + e.w / 2, y = e.y;
    e.alive = false; unbucket(e);
    switch (e.kind) {
      case 'franc': if (s) s.levelMoney += 500; floatText('+500 F', cx, y); sfx('franc'); break;
      case 'franc_bundle': if (s) s.levelMoney += 5000; floatText('+5 000 F', cx, y); sfx('bundle'); catchphrase(); break;
      case 'contract': if (s) { s.levelClients += 1; s.cred = G.clamp(s.cred + 2, 0, 100); } floatText('+1 client', cx, y, '#8f8'); sfx('contract'); catchphrase(); break;
      case 'coffee': if (s) s.health = min(s.maxHealth, s.health + 1); floatText('+1 batterie', cx, y, '#8cf'); sfx('coffee'); break;
      case 'life': if (s) s.lives += 1; floatText('+1 vie', cx, y, '#fd6'); sfx('life'); break;
      case 'badge': if (s) s.cred = G.clamp(s.cred + 5, 0, 100); floatText('+5 crédibilité', cx, y, '#cf8'); sfx('powerup'); break;
      default: sfx('pickup');
    }
    addFX('spark', cx, e.y + e.h / 2, 0.3);
  }
  function updatePickups(dt) {
    var p = Game.player;
    for (var i = 0; i < A.pickups.length; i++) {
      var e = A.pickups[i]; if (!e.alive) continue;
      if (e.dyn) {
        e.vy = min(e.vy + P.GRAV * dt, P.MAXFALL);
        if (moveX(e, e.vx * dt, solidsI)) e.vx = 0;
        moveY(e, e.vy * dt, solidsI, true);
        if (e.onGround) { e.vy = 0; e.vx *= 0.8; }
        if (e.y > LH * T) { e.alive = false; unbucket(e); continue; }
        e.t += dt; if (e.t > 0.3) e.dyn = e.onGround ? false : true;
        rebucket(e);
      }
      if (!p.dead && ov(p, e)) collectPickup(e);
      else if (!p.dead && p.carry && ov({ x: p.carry.x, y: p.carry.y, w: 16, h: 16 }, e)) collectPickup(e);
    }
  }

  /* ---- PNJ, checkpoints, déclencheurs, arrivée ---- */
  function updateStatics(dt) {
    var p = Game.player; if (p.dead) return;
    for (var i = 0; i < A.npcs.length; i++) {
      var n = A.npcs[i];
      if (!ov(p, n)) continue;
      if ((!n.talked || p.wantTalk) && n.src.dialog) { n.talked = true; emitDialog(n.src.dialog); }
    }
    for (i = 0; i < A.cps.length; i++) {
      var c = A.cps[i];
      if (!c.on && ov(p, c)) {
        c.on = true; checkpoint = c; sfx('checkpoint');
        for (var k = 0; k < 4; k++) addFX('smoke', c.x + c.w / 2 + G.rnd(-4, 4), c.y + 4 - k * 3, 0.8 + k * 0.15, { vy: -20 });
        floatText('Point de contrôle', c.x + c.w / 2, c.y - 6, '#fff');
        catchphrase();
      } else if (c.on && checkpoint !== c && ov(p, c)) checkpoint = c;
    }
    for (i = 0; i < A.triggers.length; i++) {
      var t = A.triggers[i];
      if (t.done || !ov(p, t)) continue;
      if (t.src.once !== false) t.done = true; else { t.done = true; t.rearm = true; }
      Game.playFX(t.src.fx || null, t.x + t.w / 2, t.y + t.h, t.src.dialog || null, t);
    }
    for (i = 0; i < A.triggers.length; i++) { var tr = A.triggers[i]; if (tr.rearm && !ov(p, tr)) { tr.done = false; tr.rearm = false; } }
    for (i = 0; i < A.goals.length; i++) {
      var g = A.goals[i];
      if (!p.won && goalT < 0 && p.x + p.w / 2 > g.x + 4 && p.x + p.w / 2 < g.x + g.w - 4 && p.y + p.h > g.y + 8 && p.y < g.y + g.h) {
        p.won = true; goalT = 0; dropCarry(); sfx('confirm'); p.vx *= 0.3;
      }
    }
  }

  /* ================= mises en scène (fx des déclencheurs) ================= */
  function nearestNPC(kind, x, r) {
    var best = null, bd = r || 260;
    for (var i = 0; i < all.length; i++) {
      var e = all[i]; if (!e.alive || e.type !== 'npc' || e.kind !== kind) continue;
      var d = abs(e.x + e.w / 2 - x); if (d < bd) { bd = d; best = e; }
    }
    return best;
  }
  function groundBelow(x, yStart) {
    var tx = floor(x / T);
    for (var ty = max(0, floor(yStart / T)); ty < LH; ty++) { var id = tileAt(tx, ty); if (solidId(id) || id === 3) return ty * T; }
    return LH * T;
  }
  var FXDEF = {
    door: { emitAt: 0.9, dur: 1.6, start: function (sc) {
      var p = Game.player; sc.f = p.facing; sc.dx = p.x + p.w / 2 + sc.f * 12; sc.dy = p.y + p.h;
    }, update: function (sc, dt) {
      var p = Game.player;
      if (sc.t >= 0.08 && !sc.hit) {
        sc.hit = true; sfx('door_slam'); addShake(3, 0.25);
        if (!p.dead) { p.vx = -sc.f * 210; p.vy = -160; p.lock = 0.6; p.onGround = false; dropCarry(); }
        addFX('stars', p.x + 6, p.y - 2, 1.0); addFX('stars', p.x + 2, p.y + 2, 0.9);
      }
    }, draw: function (ctx, sc, cx, cy) {
      var o = sc.t < 0.12 ? sc.t / 0.12 : sc.t > 1.3 ? max(0, 1 - (sc.t - 1.3) / 0.3) : 1;
      if (!spr('drawProp', 'prop:door', [ctx, 'door', Math.round(sc.dx - cx), Math.round(sc.dy - cy), { t: o, frame: 0 }])) {
        ctx.fillStyle = '#8a5a2a'; ctx.fillRect(Math.round(sc.dx - cx) - (o * 14 | 0), Math.round(sc.dy - cy) - 34, max(2, (o * 14) | 0) + 2, 34);
      }
    } },
    tickets: { emitAt: 1.7, dur: 1.8, start: function (sc) {
      var n = nearestNPC('intern_drowning', sc.x, 300);
      sc.px = n ? n.x + n.w / 2 : sc.x + Game.player.facing * 60; sc.py = n ? n.y + n.h : groundBelow(sc.px, sc.y - 40);
      sfx('splash');
    }, update: function (sc) {
      if (sc.t > 0.5 && !sc.s2) { sc.s2 = 1; sfx('splash', { vol: 0.7 }); addFX('paperstorm', sc.px, sc.py - 10, 1.0); }
      if (sc.t > 1.1 && !sc.s3) { sc.s3 = 1; sfx('splash', { vol: 0.6 }); }
      if (sc.t >= sc.dur - 0.02 && !sc.kept) { sc.kept = 1; decor.push({ kind: 'ticket_pile', x: sc.px, y: sc.py, t: 1 }); }
    }, draw: function (ctx, sc, cx, cy) {
      var h = min(1, sc.t / 1.5);
      if (!spr('drawProp', 'prop:ticket_pile', [ctx, 'ticket_pile', Math.round(sc.px - cx), Math.round(sc.py - cy), { t: h, frame: floor(sc.t * 10) }])) {
        ctx.fillStyle = '#eef'; ctx.fillRect(Math.round(sc.px - cx) - 14, Math.round(sc.py - cy) - (h * 40 | 0), 28, (h * 40) | 0);
      }
    } },
    explode: { emitAt: 1.7, dur: 1.9, start: function (sc) {
      var n = nearestNPC('manager_slide', sc.x, 300);
      sc.npc = n; sc.px = n ? n.x + n.w / 2 : sc.x + Game.player.facing * 70; sc.py = n ? n.y + n.h : groundBelow(sc.px, sc.y - 40);
    }, update: function (sc) {
      if (sc.t > 0.8 && !sc.boom) {
        sc.boom = 1; sfx('explosion'); addShake(5, 0.6);
        if (sc.npc) { sc.npc.alive = false; unbucket(sc.npc); }
        addFX('explosion', sc.px, sc.py - 8, 0.7); addFX('confetti', sc.px, sc.py - 16, 1.4);
        addFX('smoke', sc.px - 8, sc.py - 4, 1.2, { vy: -18 }); addFX('smoke', sc.px + 8, sc.py - 10, 1.3, { vy: -22 });
        burst(sc.px, sc.py - 20, 40, ['#f44', '#ff4', '#4f4', '#4cf', '#f4f', '#fff'], 180, 250);
      }
    }, draw: function (ctx, sc, cx, cy) {
      if (sc.boom) return;
      var sx = Math.round(sc.px - cx), sy = Math.round(sc.py - cy), jig = sc.t > 0.3 ? (Math.random() * 3 - 1.5) | 0 : 0;
      spr('drawProp', 'prop:slide_screen', [ctx, 'slide_screen', sx + 26, sy, { t: 1, frame: floor(sc.t * 10) }]);
      if (!sc.npc) {
        if (!spr('drawNPC', 'npc:manager_slide', [ctx, 'manager_slide', sx + jig, sy, { frame: floor(sc.t * 10), facing: 1, state: 'angry' }])) rectFB(ctx, '', sx + jig, sy, 14, 28, '#c33');
      }
    } },
    brawl: { emitAt: 1.2, dur: 2.6, start: function (sc) {
      var p = Game.player; sc.dir = Math.random() < 0.5 ? 1 : -1;
      sc.by = p.onGround ? p.y + p.h : groundBelow(p.x + 6, p.y + p.h);
      sc.bx0 = sc.dir > 0 ? Game.camX - 50 : Game.camX + G.W + 50; sc.bx1 = sc.dir > 0 ? Game.camX + G.W + 50 : Game.camX - 50;
      sfx('brawl');
    }, update: function (sc, dt) {
      sc.bx = G.lerp(sc.bx0, sc.bx1, min(1, sc.t / sc.dur));
      sc.ft = (sc.ft || 0) - dt;
      if (sc.ft <= 0) {
        sc.ft = 0.15; var k = Math.random() < 0.5 ? 'fist' : 'stars';
        addFX(k, sc.bx + G.rnd(-24, 24), sc.by - G.rnd(8, 32), 0.4);
        if (Math.random() < 0.3) sfx('punch', { vol: 0.5 });
      }
      var p = Game.player, box = { x: sc.bx - 24, y: sc.by - 32, w: 48, h: 32 };
      if (!p.dead && ov(p, box) && !sc.knock) { sc.knock = 1; p.vx = sc.dir * 220; p.vy = -220; p.lock = 0.4; p.onGround = false; addFX('stars', p.x + 6, p.y, 0.8); sfx('punch'); }
    }, draw: function (ctx, sc, cx, cy) {
      var sx = Math.round(sc.bx - cx), sy = Math.round(sc.by - cy);
      if (!spr('drawNPC', 'npc:brawlers', [ctx, 'brawlers', sx, sy, { frame: floor(sc.t * 12), facing: sc.dir, state: 'fight' }])) {
        ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.arc(sx, sy - 16, 18 + Math.sin(sc.t * 30) * 2, 0, 6.283); ctx.fill();
      }
    } },
    spamstorm: { emitAt: 0.5, dur: 4.5, start: function () { sfx('spam'); }, update: function (sc, dt) {
      sc.st = (sc.st || 0) - dt;
      if (sc.st <= 0 && sc.t < 4) {
        sc.st = 0.12;
        enemyShoot('spam', Game.camX + G.rnd(10, G.W - 10), 18, G.rnd(-25, 25), G.rnd(90, 150), { life: 4 });
        if (Math.random() < 0.15) sfx('spam', { vol: 0.3 });
      }
    } },
    rain: { emitAt: 0.5, dur: 4.5, start: function () { sfx('rain'); }, update: function (sc, dt) {
      sc.st = (sc.st || 0) - dt;
      if (sc.st <= 0 && sc.t < 4) {
        sc.st = 0.03;
        enemyShoot('raindrop', Game.camX + G.rnd(0, G.W), 20, -20, G.rnd(220, 300), { harmless: true, life: 2 });
      }
      if (sc.t > 1.5 && !sc.r2) { sc.r2 = 1; sfx('rain', { vol: 0.6 }); }
    } },
    popupwall: { emitAt: 2.1, dur: 2.2, start: function (sc) {
      var p = Game.player; sc.f = p.facing;
      var wx = G.clamp(p.x + p.w / 2 + sc.f * 110, 16, LW * T - 16);
      sc.wx = wx; sc.gy = groundBelow(wx, p.y); sc.n = 0;
    }, update: function (sc) {
      while (sc.n < 8 && sc.t > sc.n * 0.25) {
        var y = sc.gy - sc.n * 15;
        sc.n++;
        if (y - 14 < 32) continue;
        var b = { x: sc.wx - 8, y: y - 14, w: 16, h: 14 };
        if (boxSolidTile(b)) continue;
        var e = mkEntity({ type: 'enemy', kind: 'popup', x: sc.wx, y: y, mode: 'wall' });
        e.mode = 'wall'; addEntity(e); sfx('popup', { vol: 0.6 }); addFX('poof', sc.wx, y, 0.3);
      }
    } },
    meeting: { emitAt: 1.2, dur: 5, start: function (sc) {
      var p = Game.player; sc.ix = p.x + p.w / 2 + p.facing * 90; sc.iy = p.y - 10; sc.dodge = !sc.dialog; if (!sc.dodge) sc.dur = 1.6;
      sfx('phone');
    }, update: function (sc, dt) {
      var p = Game.player;
      if (sc.dodge && !sc.res) {
        var dx = p.x + 6 - sc.ix, dy = p.y + 10 - sc.iy, d = Math.sqrt(dx * dx + dy * dy) || 1, sp = sc.t < 0.6 ? 0 : 65;
        sc.ix += dx / d * sp * dt; sc.iy += dy / d * sp * dt;
        if (!p.dead && ov(p, { x: sc.ix - 24, y: sc.iy - 12, w: 48, h: 24 })) {
          sc.res = 'hit'; var s = st(); if (s) s.cred = G.clamp(s.cred - 2, 0, 100);
          floatText('Réunion subie ! -2 crédibilité', p.x + 6, p.y - 10, '#f88'); sfx('refuse'); sc.dur = sc.t + 0.4; checkFired();
        } else if (sc.t > 4.6) {
          sc.res = 'ok'; var s2 = st(); if (s2) s2.levelMeetingsAvoided += 1;
          floatText('+1 réunion évitée', p.x + 6, p.y - 10, '#8f8'); sfx('confirm');
        }
      }
    }, draw: function (ctx, sc, cx, cy) {
      if (sc.res) return;
      var a = min(1, sc.t / 0.25), w = 96, h = 30;
      var x = Math.round(sc.ix - cx - w / 2), y = Math.round(sc.iy - cy - h / 2);
      if (a < 1) { y += ((1 - a) * -30) | 0; }
      ctx.fillStyle = '#000'; ctx.fillRect(x + 2, y + 2, w, h);
      ctx.fillStyle = '#e8e8f0'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#2050c0'; ctx.fillRect(x, y, w, 9);
      ctx.fillStyle = '#d33'; ctx.fillRect(x + w - 8, y + 1, 7, 7);
      text(ctx, 'Invitation', x + 3, y + 1, { color: '#fff' });
      text(ctx, 'Réunion de synchro', x + 3, y + 11, { color: '#000' });
      text(ctx, '14h-18h', x + 3, y + 20, { color: '#a00' });
    } }
  };
  // fx(nom), x,y (bas-centre monde, facultatif : près du héros), dialog (id émis après la mise en scène)
  Game.playFX = function (fx, x, y, dialog, trig) {
    var p = Game.player;
    if (x == null && p) { x = p.x + p.w / 2; y = p.y + p.h; }
    var def = fx ? FXDEF[fx] : null;
    if (!def) {
      if (fx) { // effet simple : nom d'un fx de sprite
        addFX(fx, x, y - 8, 0.8);
        if (fx === 'explosion') { sfx('explosion'); addShake(4, 0.4); }
      }
      if (dialog) emitDialog(dialog);
      return null;
    }
    var sc = { fx: fx, x: x, y: y, t: 0, dur: def.dur, emitAt: def.emitAt, dialog: dialog || null, emitted: !dialog, def: def };
    scenes.push(sc);
    if (def.start) def.start(sc);
    return sc;
  };
  function updateScenes(dt) {
    for (var i = scenes.length - 1; i >= 0; i--) {
      var sc = scenes[i];
      sc.t += dt;
      if (sc.def.update) sc.def.update(sc, dt);
      if (!sc.emitted && sc.t >= sc.emitAt) { sc.emitted = true; emitDialog(sc.dialog); }
      if (sc.t >= sc.dur && sc.emitted) scenes.splice(i, 1);
    }
  }

  Game.applyEffects = function (ef) {
    if (!ef) return;
    var s = st(), p = Game.player;
    if (s) {
      if (ef.money) { s.levelMoney += ef.money; if (p) floatText((ef.money > 0 ? '+' : '') + G.fmtF(ef.money), p.x + 6, p.y - 8); }
      if (ef.cred) s.cred = G.clamp(s.cred + ef.cred, 0, 100);
      if (ef.clients) s.levelClients += ef.clients;
      if (ef.meetings) s.levelMeetingsAvoided += ef.meetings;
      if (ef.health) {
        s.health = G.clamp(s.health + ef.health, 0, s.maxHealth);
        if (s.health <= 0 && p && !p.dead) die();
      }
      if (ef.flag) { s.flags = s.flags || {}; s.flags[ef.flag] = true; }
    }
    if (ef.sfx) sfx(ef.sfx);
    if (ef.fx && p) Game.playFX(ef.fx);
    checkFired();
  };

  /* ================= boucle ================= */
  Game.update = function (dt) {
    if (Game.paused || !Game.level || !Game.player) return;
    Game.time += dt;
    collectActive();
    var p = Game.player;
    updatePlayer(dt);
    updateItems(dt);
    for (var i = 0; i < A.enemies.length; i++) if (A.enemies[i].alive) updateEnemy(A.enemies[i], dt);
    enemyContacts();
    updateProjs(dt);
    updatePickups(dt);
    updateStatics(dt);
    updateScenes(dt);
    // respawn des objets tombés dans les fosses
    for (i = respawnQ.length - 1; i >= 0; i--) {
      var r = respawnQ[i]; r.t -= dt;
      if (r.t <= 0) {
        var e = r.e; e.x = e.hx; e.y = e.hy; e.vx = e.vy = 0; e.state = 'rest';
        if (boxFree(e, solidsI)) { e.alive = true; rebucket(e); addFX('poof', e.x + 8, e.y + 16, 0.4); respawnQ.splice(i, 1); }
        else r.t = 1;
      }
    }
    // FX / particules / textes
    for (i = fxs.length - 1; i >= 0; i--) { var f = fxs[i]; f.t += dt; f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.t >= f.dur) fxs.splice(i, 1); }
    for (i = parts.length - 1; i >= 0; i--) { var q = parts[i]; q.life -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.life <= 0) parts.splice(i, 1); }
    for (i = floats.length - 1; i >= 0; i--) { floats[i].t += dt; if (floats[i].t > 1.2) floats.splice(i, 1); }
    for (i = dying.length - 1; i >= 0; i--) { var dd = dying[i]; dd.t += dt; if (!dd.flat) { dd.vy += P.GRAV * 0.6 * dt; dd.x += dd.vx * dt; dd.y += dd.vy * dt; } if (dd.t > 1.2) dying.splice(i, 1); }
    if (bubble) { bubble.t += dt; if (bubble.t > bubble.dur) bubble = null; }
    // arrivée chez le client
    if (goalT >= 0) { goalT += dt; if (goalT >= 1.0 && goalT - dt < 1.0) G.emit('goal', {}); }
    // caméra
    if (!p.dead) {
      var look = G.clamp(p.vx * 0.35, -48, 48) + p.facing * 12;
      camTarget = G.lerp(camTarget, look, min(1, dt * 2.5));
      var target = clampCam(p.x + p.w / 2 - G.W / 2 + camTarget);
      Game.camX += (target - Game.camX) * min(1, dt * 7);
      if (abs(target - Game.camX) > G.W * 0.45) Game.camX = target - sgn(target - Game.camX) * G.W * 0.45;
      Game.camX = clampCam(Game.camX);
    }
    Game.camY = 0;
    if (shake.t > 0) { shake.t -= dt; if (shake.t <= 0) shake.mag = 0; }
    // bruitages d'ambiance
    ambT -= dt;
    if (ambT <= 0) {
      ambT = G.rnd(6, 15);
      var set = Game.level.sfxSet;
      if (set && set.length) sfx(set[floor(Math.random() * set.length)], { vol: 0.35 });
    }
  };

  /* ================= rendu ================= */
  function playerAnim(p) {
    if (p.dead) return 'dead';
    if (p.won) return 'win';
    if (p.lock > 0) return 'hurt';
    if (p.throwT > 0 && !p.carry) return 'throw';
    if (p.crouch) return 'crouch';
    if (!p.onGround) return p.carry ? 'carry_jump' : (p.vy < 0 ? 'jump' : 'fall');
    if (abs(p.vx) > 8) return p.carry ? 'carry_ride' : 'ride';
    return p.carry ? 'carry_idle' : 'idle';
  }
  Game.render = function (ctx) {
    var L = Game.level; if (!L) return;
    var p = Game.player, fr = floor(Game.time * 10);
    var sx0 = 0, sy0 = 0;
    if (shake.t > 0) { sx0 = Math.round(G.rnd(-shake.mag, shake.mag)); sy0 = Math.round(G.rnd(-shake.mag, shake.mag) * 0.6); }
    var cx = Math.round(Game.camX) + sx0, cy = Math.round(Game.camY) + sy0;
    if (!spr('drawBackground', 'bg', [ctx, L.theme, cx, cy])) { ctx.fillStyle = '#203050'; ctx.fillRect(0, 0, G.W, G.H); }
    // tuiles visibles
    var tx0 = max(0, floor(cx / T)), tx1 = min(LW - 1, floor((cx + G.W) / T));
    var tileOK = G.Sprites && typeof G.Sprites.drawTile === 'function' && !warned.tile;
    for (var ty = 0; ty < LH; ty++) {
      var row = ty * LW;
      for (var tx = tx0; tx <= tx1; tx++) {
        var id = tiles[row + tx]; if (!id) continue;
        var px = tx * T - cx, py = ty * T - cy;
        if (tileOK) { try { G.Sprites.drawTile(ctx, id, px, py, L.theme, tx, ty); continue; } catch (e) { warnOnce('tile', e); tileOK = false; } }
        ctx.fillStyle = TILECOL[id] || '#f0f'; ctx.fillRect(px, py, T, id === 3 ? 4 : T);
      }
    }
    var vis = function (e) { return e.x + e.w > cx - 24 && e.x < cx + G.W + 24; };
    var i, e, sx, sy;
    for (i = 0; i < decor.length; i++) {
      var d = decor[i];
      if (d.x < cx - 40 || d.x > cx + G.W + 40) continue;
      spr('drawProp', 'prop:' + d.kind, [ctx, d.kind, Math.round(d.x - cx), Math.round(d.y - cy), { t: d.t, frame: fr }]);
    }
    for (i = 0; i < A.props.length; i++) {
      e = A.props[i]; if (!vis(e)) continue;
      sx = Math.round(e.x + e.w / 2 - cx); sy = Math.round(e.y + e.h - cy);
      if (!spr('drawProp', 'prop:' + e.kind, [ctx, e.kind, sx, sy, { t: 1, frame: fr }])) rectFB(ctx, '', sx, sy, e.w, e.h, FB.prop);
    }
    for (i = 0; i < A.goals.length; i++) {
      e = A.goals[i]; if (!vis(e)) continue;
      sx = Math.round(e.x + e.w / 2 - cx); sy = Math.round(e.y + e.h - cy);
      if (!spr('drawProp', 'prop:goal', [ctx, 'goal', sx, sy, { t: goalT >= 0 ? min(1, goalT * 2) : 0, frame: fr }])) rectFB(ctx, '', sx, sy, 24, 40, '#a65');
    }
    for (i = 0; i < A.cps.length; i++) {
      e = A.cps[i]; if (!vis(e)) continue;
      sx = Math.round(e.x + e.w / 2 - cx); sy = Math.round(e.y + e.h - cy);
      if (!spr('drawProp', 'prop:checkpoint', [ctx, 'checkpoint', sx, sy, { state: e.on ? 'on' : 'off', frame: fr, t: 1 }])) rectFB(ctx, '', sx, sy, 12, 24, e.on ? '#6f6' : '#666');
    }
    for (i = 0; i < A.npcs.length; i++) {
      e = A.npcs[i]; if (!e.alive || !vis(e)) continue;
      sx = Math.round(e.x + e.w / 2 - cx); sy = Math.round(e.y + e.h - cy);
      var face = (p.x + p.w / 2) < e.x + e.w / 2 ? -1 : 1;
      if (!spr('drawNPC', 'npc:' + e.kind, [ctx, e.kind, sx, sy, { frame: fr, facing: face, state: e.state }])) rectFB(ctx, '', sx, sy, e.w, e.h, FB.npc);
    }
    for (i = 0; i < A.pickups.length; i++) {
      e = A.pickups[i]; if (!e.alive || !vis(e)) continue;
      var bob = e.dyn ? 0 : Math.round(Math.sin(Game.time * 4 + e.bob) * 1.5);
      sx = Math.round(e.x + e.w / 2 - cx); sy = Math.round(e.y + e.h - cy) + bob;
      if (!spr('drawItem', 'item:' + e.kind, [ctx, e.kind, sx, sy, { frame: fr }])) rectFB(ctx, '', sx, sy, e.w, e.h, FB.pickup);
    }
    for (i = 0; i < A.items.length; i++) {
      e = A.items[i]; if (!e.alive || e.state === 'carried' || !vis(e)) continue;
      drawItemAt(ctx, e, Math.round(e.x + 8 - cx), Math.round(e.y + 16 - cy), fr);
    }
    for (i = 0; i < A.enemies.length; i++) {
      e = A.enemies[i]; if (!e.alive || !vis(e)) continue;
      sx = Math.round(e.x + e.w / 2 - cx); sy = Math.round(e.y + e.h - cy);
      var estate = e.fleeing > 0 ? 'hurt' : e.stun > 0 ? 'stun' : e.hurtT > 0 ? 'hurt' : e.state === 'attack' ? 'attack' : 'walk';
      if (!spr('drawEnemy', 'enemy:' + e.kind, [ctx, e.kind, sx, sy, { frame: fr, facing: e.facing, state: estate }])) rectFB(ctx, '', sx, sy, e.w, e.h, e.stun > 0 ? '#a77' : FB.enemy);
      if (e.stun > 0 && (fr % 4) < 2) spr('drawFX', 'fx:stars', [ctx, 'stars', sx, sy - e.h, { t: (Game.time % 1), frame: fr }]);
    }
    for (i = 0; i < dying.length; i++) {
      var dd = dying[i];
      sx = Math.round(dd.x + dd.w / 2 - cx); sy = Math.round(dd.y + dd.h - cy);
      if (dd.flat) {
        ctx.save(); ctx.translate(sx, sy); ctx.scale(1, max(0.2, 1 - dd.t * 3)); ctx.globalAlpha = max(0, 1 - dd.t);
        if (!spr('drawEnemy', 'enemy:' + dd.kind, [ctx, dd.kind, 0, 0, { frame: fr, facing: dd.facing, state: 'dead' }])) rectFB(ctx, '', 0, 0, dd.w, dd.h, '#a55');
        ctx.restore();
      } else {
        ctx.save(); ctx.globalAlpha = max(0, 1 - dd.t / 1.2);
        if (!spr('drawEnemy', 'enemy:' + dd.kind, [ctx, dd.kind, sx, sy, { frame: fr, facing: dd.facing, state: 'dead' }])) rectFB(ctx, '', sx, sy, dd.w, dd.h, '#a55');
        ctx.restore();
      }
    }
    for (i = 0; i < projs.length; i++) {
      var q = projs[i];
      if (q.x + q.w < cx - 8 || q.x > cx + G.W + 8) continue;
      sx = Math.round(q.x + q.w / 2 - cx); sy = Math.round(q.y + q.h - cy);
      if (!spr('drawProjectile', 'proj:' + q.kind, [ctx, q.kind, sx, sy, { frame: fr, facing: q.facing }])) rectFB(ctx, '', sx, sy, q.w, q.h, q.kind === 'raindrop' ? '#6af' : FB.proj);
    }
    // scènes (avant le héros : portes, piles…)
    for (i = 0; i < scenes.length; i++) if (scenes[i].def.draw && scenes[i].fx !== 'meeting') scenes[i].def.draw(ctx, scenes[i], cx, cy);
    // héros
    if (p) {
      var blink = p.inv > 0 && !p.dead && (floor(Game.time * 15) % 2 === 0);
      sx = Math.round(p.x + p.w / 2 - cx); sy = Math.round(p.y + p.h - cy);
      var anim = playerAnim(p);
      var suit = st() ? st().suit : 'white';
      if (blink) ctx.globalAlpha = 0.45;
      if (!spr('drawPlayer', 'player', [ctx, sx, sy, { anim: anim, frame: fr, facing: p.facing, suit: suit, blink: blink }])) {
        rectFB(ctx, '', sx, sy, p.w, p.h, suit === 'navy' ? '#225' : '#eee');
        ctx.fillStyle = '#c33'; ctx.fillRect(sx - 8, sy - 3, 16, 3);
      }
      ctx.globalAlpha = 1;
      if (p.carry) drawItemAt(ctx, p.carry, Math.round(p.carry.x + 8 - cx), Math.round(p.carry.y + 16 - cy), fr);
    }
    // effets
    for (i = 0; i < fxs.length; i++) {
      var f = fxs[i];
      if (!spr('drawFX', 'fx:' + f.kind, [ctx, f.kind, Math.round(f.x - cx), Math.round(f.y - cy), { t: min(1, f.t / f.dur), frame: fr }])) {
        ctx.fillStyle = FXCOL[f.kind] || '#fff'; var r = 2 + (f.t / f.dur) * 6;
        ctx.globalAlpha = 1 - f.t / f.dur; ctx.fillRect(Math.round(f.x - cx - r), Math.round(f.y - cy - r), r * 2, r * 2); ctx.globalAlpha = 1;
      }
    }
    for (i = 0; i < parts.length; i++) { var pa = parts[i]; ctx.fillStyle = pa.col; ctx.fillRect(Math.round(pa.x - cx), Math.round(pa.y - cy), pa.s, pa.s); }
    for (i = 0; i < scenes.length; i++) if (scenes[i].fx === 'meeting') scenes[i].def.draw(ctx, scenes[i], cx, cy);
    for (i = 0; i < floats.length; i++) {
      var ft = floats[i];
      text(ctx, ft.s, Math.round(ft.x - cx), Math.round(ft.y - cy - ft.t * 22), { color: ft.col, align: 'center', shadow: '#000' });
    }
    if (bubble && p && !p.dead) drawBubble(ctx, bubble.s, Math.round(p.x + p.w / 2 - cx), Math.round(p.y - cy - (p.carry ? 20 : 4)));
    drawHUD(ctx);
  };
  var TILECOL = { 1: '#556', 2: '#778', 3: '#a96', 4: '#f80', 5: '#46c', 6: '#334', 7: '#4c4', 8: '#c84', 9: '#c48' };
  var FXCOL = { dust: '#cba', stars: '#ff4', spark: '#ffa', smoke: '#aaa', confetti: '#f4f', explosion: '#f80', splash: '#6af', paperstorm: '#fff', poof: '#eee', fist: '#fc9' };
  function drawItemAt(ctx, e, sx, sy, fr) {
    if (!spr('drawItem', 'item:' + e.kind, [ctx, e.kind, sx, sy, { frame: fr }])) {
      rectFB(ctx, '', sx, sy, 16, 16, e.kind === 'server' ? '#667' : FB.item);
      ctx.strokeStyle = '#000'; ctx.strokeRect(sx - 7.5, sy - 15.5, 15, 15);
    }
  }
  function drawBubble(ctx, s, x, y) {
    var w = measure(s) + 8, h = 13, bx = G.clamp(x - (w >> 1), 2, G.W - w - 2), by = max(24, y - h - 5);
    ctx.fillStyle = '#000'; ctx.fillRect(bx - 1, by - 1, w + 2, h + 2);
    ctx.fillStyle = '#fff'; ctx.fillRect(bx, by, w, h);
    var tx = G.clamp(x, bx + 3, bx + w - 4);
    ctx.fillStyle = '#000'; ctx.fillRect(tx - 2, by + h + 1, 5, 1); ctx.fillRect(tx - 1, by + h + 2, 3, 1); ctx.fillRect(tx, by + h + 3, 1, 1);
    ctx.fillStyle = '#fff'; ctx.fillRect(tx - 1, by + h, 3, 1); ctx.fillRect(tx, by + h + 1, 1, 1);
    text(ctx, s, bx + 4, by + 3, { color: '#102040' });
  }
  function icon(ctx, name, x, y, col) {
    if (!spr('drawIcon', 'icon:' + name, [ctx, name, x, y])) { ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, 6, 6); }
  }
  function drawHUD(ctx) {
    var s = st() || {}, L = Game.level;
    ctx.fillStyle = 'rgba(8,10,30,0.62)'; ctx.fillRect(0, 0, G.W, 24);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(0, 24, G.W, 1);
    var i, mh = s.maxHealth || 3;
    for (i = 0; i < mh; i++) icon(ctx, i < s.health ? 'heart' : 'heart_empty', 4 + i * 9, 3, i < s.health ? '#f44' : '#533');
    icon(ctx, 'life', 4, 13, '#fc4'); text(ctx, 'x' + (s.lives || 0), 14, 14, { color: '#fff', shadow: '#000' });
    // francs du niveau + barre vers le quota
    var q = L.quota || 1, lm = s.levelMoney || 0, ratio = G.clamp(lm / q, 0, 1);
    icon(ctx, 'franc', 60, 3, '#7c4'); text(ctx, G.fmtF(lm), 71, 4, { color: '#ffe14a', shadow: '#000' });
    var bx = 60, by = 15, bw = 104;
    ctx.fillStyle = '#000'; ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
    ctx.fillStyle = '#333'; ctx.fillRect(bx, by, bw, 4);
    ctx.fillStyle = ratio >= 1 ? '#5f5' : ratio >= 0.5 ? '#fd4' : '#f84'; ctx.fillRect(bx, by, Math.round(bw * ratio), 4);
    ctx.fillStyle = '#fff'; ctx.fillRect(bx + Math.round(bw * 0.5), by - 1, 1, 6);
    text(ctx, 'quota ' + G.fmtF(q), bx + bw + 4, 13, { color: '#aab', shadow: '#000' });
    // crédibilité
    var cr = s.cred == null ? 0 : s.cred;
    icon(ctx, 'cred', 236, 3, '#8cf'); text(ctx, 'Créd. ' + cr, 247, 4, { color: cr < 20 ? '#f66' : '#cdf', shadow: '#000' });
    // clients / réunions
    icon(ctx, 'contract', 300, 3, '#fff'); text(ctx, '' + (s.levelClients || 0), 311, 4, { color: '#fff', shadow: '#000' });
    // écran
    text(ctx, 'Écran ' + Game.screen() + '/' + (L.screens || 60), G.W - 4, 4, { color: '#fff', align: 'right', shadow: '#000' });
    var nm = L.name || '';
    if (measure(nm) > 120) { var parts2 = nm.split(' — '); nm = parts2[1] && measure(parts2[1]) <= 120 ? parts2[1] : parts2[0]; }
    text(ctx, nm, G.W - 4, 14, { color: '#9ab', align: 'right', shadow: '#000' });
  }

  // accès pour l'UI et les tests
  Game._dbg = { all: function () { return all; }, projs: function () { return projs; }, scenes: function () { return scenes; },
    fxs: function () { return fxs; }, A: A, P: P, checkpoint: function () { return checkpoint; }, bubble: function () { return bubble; } };
  Game.physics = P;
})();
