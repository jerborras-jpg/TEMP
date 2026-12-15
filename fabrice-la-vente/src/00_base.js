/* 00_base.js — espace de noms G, constantes, utilitaires, entrées, état de partie */
(function () {
  'use strict';
  var G = window.G = window.G || {};
  G.W = 416; G.H = 224; G.T = 16;
  G.VERSION = '__GAME_VERSION__';

  G.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  G.lerp = function (a, b, t) { return a + (b - a) * t; };
  G.rnd = function (a, b) { return a + Math.random() * (b - a); };
  G.rng = function (seed) {
    var s = (seed >>> 0) || 1;
    return function () { // mulberry32
      s = (s + 0x6D2B79F5) >>> 0; var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  G.aabb = function (a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; };
  G.fmtF = function (n) {
    n = Math.round(n || 0); var neg = n < 0; n = Math.abs(n);
    var s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (neg ? '-' : '') + s + ' F';
  };

  /* ---- bus d'événements ---- */
  var handlers = {};
  G.on = function (n, f) { (handlers[n] = handlers[n] || []).push(f); };
  G.off = function (n, f) { var h = handlers[n]; if (h) { var i = h.indexOf(f); if (i >= 0) h.splice(i, 1); } };
  G.emit = function (n, d) { var h = handlers[n]; if (h) h.slice().forEach(function (f) { try { f(d || {}); } catch (e) { console.error(e); } }); };

  /* ---- stockage persistant ---- */
  var KEY = 'fabrice_vente_v1';
  G.store = { muted: false, scores: [] };
  G.load = function () {
    try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d) { G.store.muted = !!d.muted; G.store.scores = d.scores || []; } } catch (e) {}
  };
  G.save = function () { try { localStorage.setItem(KEY, JSON.stringify(G.store)); } catch (e) {} };

  /* ---- état de partie ---- */
  G.newGame = function () {
    G.state = {
      level: 0, name: '', money: 0, levelMoney: 0, clients: 0, levelClients: 0,
      meetingsAvoided: 0, levelMeetingsAvoided: 0, cred: 50, lives: 3, health: 3, maxHealth: 3,
      suit: 'navy', upgrades: { speed: 0, ruse: 0, bonus: 0, armor: 0 }, flags: {}, history: []
    };
    return G.state;
  };
  G.newGame();

  /* ---- entrées ---- */
  var KEYS = ['left', 'right', 'up', 'down', 'jump', 'throw', 'start', 'A', 'B', 'C'];
  var cur = {}, prev = {}, src = {}; // src[k] = ensemble de sources qui maintiennent la touche
  KEYS.forEach(function (k) { cur[k] = prev[k] = false; src[k] = {}; });
  var anyPressed = false, latch = {}; // latch : appui bref (tap) relâché avant la prochaine image, compté quand même
  function setKey(k, id, on) {
    if (!src[k]) return;
    if (on) src[k][id] = true; else delete src[k][id];
    var v = Object.keys(src[k]).length > 0;
    if (v && !cur[k]) { anyPressed = true; if (!prev[k]) latch[k] = true; }
    cur[k] = v;
  }
  G.Input = {
    down: function (k) { return !!cur[k] || !!latch[k]; },
    pressed: function (k) { return (!!cur[k] || !!latch[k]) && !prev[k]; },
    released: function (k) { return !cur[k] && !!prev[k]; },
    any: function () { return anyPressed; },
    endFrame: function () { KEYS.forEach(function (k) { prev[k] = cur[k] || !!latch[k]; }); latch = {}; anyPressed = false; },
    reset: function () { KEYS.forEach(function (k) { src[k] = {}; cur[k] = false; }); },
    mode: 'menu',
    setMode: function (m) {
      G.Input.mode = m;
      var root = document.getElementById('touch');
      if (root) root.setAttribute('data-mode', m);
    },
    _set: setKey
  };
  var KB = {
    ArrowLeft: ['left'], ArrowRight: ['right'], ArrowUp: ['up'], ArrowDown: ['down'],
    KeyA: ['left'], KeyQ: ['left'], KeyD: ['right'], KeyW: ['up'], KeyZ: ['up'], KeyS: ['down'],
    Space: ['jump'], KeyK: ['jump'], KeyX: ['throw'], KeyJ: ['throw'], ShiftLeft: ['throw'], ShiftRight: ['throw'],
    Enter: ['start', 'jump'], NumpadEnter: ['start', 'jump'],
    Digit1: ['A'], Digit2: ['B'], Digit3: ['C'], Numpad1: ['A'], Numpad2: ['B'], Numpad3: ['C']
  };
  G.typing = null; // si défini (fonction), reçoit les touches pour la saisie de texte
  window.addEventListener('keydown', function (e) {
    if (G.Audio && G.Audio.unlock) G.Audio.unlock();
    if (G.typing) { if (G.typing(e) !== false) { e.preventDefault(); return; } }
    if (e.code === 'Escape' || e.code === 'KeyP') { G.emit('pause'); e.preventDefault(); return; }
    if (e.code === 'KeyM') { G.emit('mute'); return; }
    var ks = KB[e.code];
    if (ks) { ks.forEach(function (k) { setKey(k, 'kb' + e.code, true); }); e.preventDefault(); }
  });
  window.addEventListener('keyup', function (e) {
    var ks = KB[e.code];
    if (ks) ks.forEach(function (k) { setKey(k, 'kb' + e.code, false); });
  });
  window.addEventListener('blur', function () { G.Input.reset(); });

  /* boutons tactiles : éléments [data-key="jump"] (plusieurs touches séparées par des espaces) ; pointeurs multiples */
  G.isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  G.bindTouch = function () {
    var root = document.getElementById('touch'); if (!root) return;
    var active = {}; // pointerId -> élément
    function keysOf(el) { return el && el.getAttribute('data-key') ? el.getAttribute('data-key').split(' ') : []; }
    function press(el, id, on) {
      keysOf(el).forEach(function (k) { setKey(k, 't' + id, on); });
      if (el) el.classList.toggle('on', on);
    }
    function btnAt(x, y) {
      var el = document.elementFromPoint(x, y);
      while (el && el !== root && !(el.getAttribute && el.getAttribute('data-key'))) el = el.parentNode;
      return el && el !== root ? el : null;
    }
    function startT(e) {
      if (G.Audio && G.Audio.unlock) G.Audio.unlock();
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i], el = btnAt(t.clientX, t.clientY);
        if (el) { active[t.identifier] = el; press(el, t.identifier, true); }
      }
      e.preventDefault();
    }
    function moveT(e) {
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i], el = btnAt(t.clientX, t.clientY), old = active[t.identifier];
        if (el !== old) {
          if (old) press(old, t.identifier, false);
          if (el) { active[t.identifier] = el; press(el, t.identifier, true); } else delete active[t.identifier];
        }
      }
      e.preventDefault();
    }
    function endT(e) {
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i], old = active[t.identifier];
        if (old) press(old, t.identifier, false);
        delete active[t.identifier];
      }
      e.preventDefault();
    }
    root.addEventListener('touchstart', startT, { passive: false });
    root.addEventListener('touchmove', moveT, { passive: false });
    root.addEventListener('touchend', endT, { passive: false });
    root.addEventListener('touchcancel', endT, { passive: false });
    // souris (test sur ordinateur)
    root.addEventListener('mousedown', function (e) { var el = btnAt(e.clientX, e.clientY); if (el) { active.m = el; press(el, 'm', true); } });
    window.addEventListener('mouseup', function () { if (active.m) { press(active.m, 'm', false); delete active.m; } });
    // boutons spéciaux
    Array.prototype.forEach.call(document.querySelectorAll('[data-action]'), function (b) {
      function act(e) { e.preventDefault(); e.stopPropagation(); if (G.Audio && G.Audio.unlock) G.Audio.unlock(); G.emit(b.getAttribute('data-action')); }
      b.addEventListener('touchend', act, { passive: false });
      b.addEventListener('click', act);
    });
  };
})();
