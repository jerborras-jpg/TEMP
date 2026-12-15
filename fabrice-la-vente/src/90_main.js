/* 90_main.js — démarrage et boucle principale à pas fixe */
(function () {
  'use strict';
  var G = window.G;
  function fit() {
    var c = G.canvas, vw = window.innerWidth, vh = window.innerHeight;
    var s = Math.min(vw / G.W, vh / G.H);
    if (s >= 2 && !G.isTouch) s = Math.floor(s);
    c.style.width = Math.round(G.W * s) + 'px';
    c.style.height = Math.round(G.H * s) + 'px';
  }
  function boot() {
    G.canvas = document.getElementById('c');
    G.ctx = G.canvas.getContext('2d');
    G.ctx.imageSmoothingEnabled = false;
    if (G.isTouch) document.documentElement.classList.add('touch');
    G.load();
    G.bindTouch();
    fit(); window.addEventListener('resize', fit); window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });
    if (G.Sprites && G.Sprites.init) G.Sprites.init();
    if (G.Audio && G.Audio.setMuted) G.Audio.setMuted(!!G.store.muted);
    G.on('mute', function () { if (G.Audio) { G.Audio.setMuted(!G.Audio.muted); G.store.muted = G.Audio.muted; G.save(); } });
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) G.emit('pause', { auto: true }); });
    G.Scenes.go('title');
    var STEP = 1 / 60, acc = 0, last = performance.now();
    function frame(now) {
      var d = (now - last) / 1000; last = now;
      if (d > 0.25) d = 0.25;
      acc += d;
      var n = 0;
      while (acc >= STEP && n < 5) {
        try { G.Scenes.update(STEP); } catch (e) { console.error(e); }
        G.Input.endFrame();
        acc -= STEP; n++;
      }
      if (n === 5) acc = 0;
      try { G.ctx.imageSmoothingEnabled = false; G.Scenes.render(G.ctx); } catch (e) { console.error(e); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
