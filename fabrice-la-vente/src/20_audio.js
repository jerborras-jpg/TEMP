/* 20_audio.js — G.Audio : musiques chiptune originales, bruitages, ambiances, voix off.
   100 % Web Audio API synthétisé, aucune ressource externe. Compositions ORIGINALES
   (le thème « fiesta » est une création dans l'esprit tube de camping des années 90,
   il ne reprend la mélodie d'aucune chanson existante). */
(function () {
  'use strict';
  var G = window.G = window.G || {};

  /* =====================================================================
     ÉTAT GÉNÉRAL
     ===================================================================== */
  var AC = null;                 // AudioContext unique, créé paresseusement dans unlock()
  var master, comp, musicBus, musicDuck, sfxBus, ambBus;
  var VOL = { master: 0.85, music: 0.5, sfx: 0.75, amb: 0.4 };
  var muted = false;
  var timer = null;              // setInterval du séquenceur
  var wantTrack = null;          // piste demandée (même avant unlock)
  var wantAmb = null;            // ambiance demandée
  var listenersOn = false, speechWarm = false;
  var CUSTOM_TRACKS = { title: 1, fiesta: 1, victory: 1, summary: 1 };
  var customURL = null, customEl = null, customActive = false;

  function now() { return AC ? AC.currentTime : 0; }

  /* =====================================================================
     NOTES ET UTILITAIRES DE SYNTHÈSE (indépendants du contexte, pour pouvoir
     rendre hors-ligne avec OfflineAudioContext)
     ===================================================================== */
  var NI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midiOf(s) {
    var m = /^([A-G])([#b]?)(-?\d)$/.exec(s);
    if (!m) return null;
    return (parseInt(m[3], 10) + 1) * 12 + NI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  }
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function getNoise(c) {
    if (!c._fabNoise) {
      var len = c.sampleRate | 0, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      c._fabNoise = b;
    }
    return c._fabNoise;
  }
  function pulseWave(c, duty) {
    var n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (var k = 1; k < n; k++) {
      re[k] = Math.sin(2 * Math.PI * k * duty) / (k * Math.PI);
      im[k] = (1 - Math.cos(2 * Math.PI * k * duty)) / (k * Math.PI);
    }
    return c.createPeriodicWave(re, im);
  }
  function setWave(o, w) {
    var c = o.context;
    if (w === 'p12' || w === 'p25') {
      if (!c._fabWaves) c._fabWaves = { p12: pulseWave(c, 0.125), p25: pulseWave(c, 0.25) };
      o.setPeriodicWave(c._fabWaves[w]);
    } else o.type = w || 'square';
  }
  function distCurve(c) {
    if (!c._fabCurve) {
      var n = 1024, cv = new Float32Array(n), k = 12;
      for (var i = 0; i < n; i++) { var x = i * 2 / n - 1; cv[i] = (1 + k) * x / (1 + k * Math.abs(x)) * 0.6; }
      c._fabCurve = cv;
    }
    return c._fabCurve;
  }
  function mkFilter(c, type, f, q) {
    var b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q != null) b.Q.value = q; return b;
  }
  function mkGain(c, v) { var g = c.createGain(); g.gain.value = v; return g; }

  /* oscillateur à enveloppe percussive (bruitages) */
  function tone(d, t, type, f0, f1, dur, vol, att) {
    var c = d.context, o = c.createOscillator(), g = c.createGain();
    setWave(o, type);
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    att = Math.min(att || 0.003, dur * 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(d);
    o.start(t); o.stop(t + dur + 0.02);
    return o;
  }
  /* bruit blanc filtré */
  function nz(d, t, dur, vol, ftype, f0, f1, q, att) {
    var c = d.context, s = c.createBufferSource(), f = mkFilter(c, ftype || 'lowpass', f0 || 2000, q == null ? 1 : q), g = c.createGain();
    s.buffer = getNoise(c);
    if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    att = Math.min(att || 0.002, dur * 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(d);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
    return s;
  }
  /* LFO branché sur un AudioParam */
  function lfo(c, t, freq, depth, param, type, stopAt) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.value = freq; g.gain.value = depth;
    o.connect(g); g.connect(param); o.start(t); if (stopAt) o.stop(stopAt);
    return o;
  }

  /* =====================================================================
     INSTRUMENTS
     ===================================================================== */
  // osc: [forme, multiplicateur de fréquence, désaccord en cents, volume]
  var INST = {
    square:   { osc: [['p25', 1, 0, 1]], a: 0.005, d: 0.12, s: 0.6, r: 0.06, lp: 4200, vib: 1 },
    pulse:    { osc: [['p12', 1, 0, 1]], a: 0.004, d: 0.08, s: 0.5, r: 0.05, lp: 5000 },
    sq50:     { osc: [['square', 1, 0, 1]], a: 0.005, d: 0.1, s: 0.55, r: 0.05, lp: 3500, vib: 1 },
    brass:    { osc: [['sawtooth', 1, -6, 0.7], ['sawtooth', 1, 7, 0.7]], a: 0.03, d: 0.2, s: 0.75, r: 0.08, lp: 1700, fenv: [500, 3200], vib: 1 },
    accordion:{ osc: [['p25', 1, -9, 0.6], ['p25', 1, 9, 0.6], ['square', 2, 0, 0.15]], a: 0.025, d: 0.2, s: 0.9, r: 0.06, lp: 3000, trem: [6.5, 0.25] },
    tri:      { osc: [['triangle', 1, 0, 1.3]], a: 0.01, d: 0.2, s: 0.8, r: 0.12, vib: 1 },
    flute:    { osc: [['triangle', 1, 0, 1.1], ['sine', 2, 0, 0.2]], a: 0.04, d: 0.2, s: 0.85, r: 0.15, vib: 1 },
    bell:     { osc: [['sine', 1, 0, 1], ['sine', 2.76, 0, 0.35], ['sine', 5.4, 0, 0.12]], a: 0.002, d: 0.35, s: 0.0, r: 0.4 },
    epiano:   { osc: [['sine', 1, 0, 1], ['triangle', 2, 3, 0.25]], a: 0.004, d: 0.5, s: 0.25, r: 0.25 },
    organ:    { osc: [['square', 1, 0, 0.4], ['sine', 2, 0, 0.5], ['sine', 0.5, 0, 0.5]], a: 0.02, d: 0.1, s: 1, r: 0.1, lp: 2200 },
    pad:      { osc: [['sawtooth', 1, -10, 0.5], ['sawtooth', 1, 10, 0.5]], a: 0.25, d: 0.5, s: 0.8, r: 0.4, lp: 900 },
    darkpad:  { osc: [['sawtooth', 1, -8, 0.5], ['triangle', 0.5, 0, 0.7]], a: 0.5, d: 1, s: 0.8, r: 0.6, lp: 500 },
    bass:     { osc: [['square', 1, 0, 0.7], ['triangle', 1, 0, 0.8]], a: 0.004, d: 0.15, s: 0.5, r: 0.04, lp: 800 },
    tribass:  { osc: [['triangle', 1, 0, 1.5]], a: 0.004, d: 0.2, s: 0.7, r: 0.05 },
    synbass:  { osc: [['sawtooth', 1, 0, 0.8], ['square', 0.5, 0, 0.4]], a: 0.003, d: 0.12, s: 0.4, r: 0.04, lp: 700, fenv: [300, 1800] },
    dist:     { osc: [['sawtooth', 1, -5, 0.6], ['sawtooth', 1, 5, 0.6]], a: 0.005, d: 0.2, s: 0.8, r: 0.06, lp: 2600, dist: 1, vib: 1 },
    pluck:    { osc: [['triangle', 1, 0, 1.2], ['p25', 1, 0, 0.2]], a: 0.002, d: 0.12, s: 0.0, r: 0.08 },
    wah:      { osc: [['sawtooth', 1, 0, 0.9], ['square', 1, 4, 0.3]], a: 0.04, d: 0.3, s: 0.8, r: 0.12, lp: 1100, wah: 1, bend: 0.97, vib: 1 },
    arp:      { osc: [['p12', 1, 0, 0.9]], a: 0.002, d: 0.06, s: 0.2, r: 0.03, lp: 6000 }
  };

  function playNote(dest, name, f, t, dur, vol) {
    var c = dest.context, I = INST[name] || INST.square;
    var g = c.createGain(), out = g, f2 = null;
    if (I.dist) {
      var ws = c.createWaveShaper(); ws.curve = distCurve(c); g.connect(ws); out = ws;
    }
    if (I.lp) {
      f2 = mkFilter(c, 'lowpass', I.lp, I.q || 0.8);
      out.connect(f2); f2.connect(dest);
      if (I.fenv) {
        f2.frequency.setValueAtTime(I.fenv[0], t);
        f2.frequency.linearRampToValueAtTime(I.fenv[1], t + I.a + 0.02);
        f2.frequency.setTargetAtTime(I.lp, t + I.a + 0.02, 0.12);
      }
      if (I.wah) {
        f2.frequency.setValueAtTime(300, t);
        f2.frequency.linearRampToValueAtTime(1600, t + Math.min(0.25, dur * 0.5));
        f2.frequency.setTargetAtTime(500, t + dur * 0.6, dur * 0.25);
      }
    } else out.connect(dest);
    var end = t + dur + I.r;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + I.a);
    g.gain.setTargetAtTime(vol * I.s, t + I.a, I.d / 3 + 0.001);
    g.gain.setTargetAtTime(0, t + Math.max(dur, I.a), I.r / 3 + 0.001);
    var oscs = [];
    for (var i = 0; i < I.osc.length; i++) {
      var od = I.osc[i], o = c.createOscillator(), og = c.createGain();
      setWave(o, od[0]);
      o.frequency.setValueAtTime(f * od[1], t);
      if (od[2]) o.detune.value = od[2];
      if (I.bend) o.frequency.setTargetAtTime(f * od[1] * I.bend, t + dur * 0.7, dur * 0.2);
      og.gain.value = od[3];
      o.connect(og); og.connect(g);
      o.start(t); o.stop(end + 0.05);
      oscs.push(o);
    }
    if (I.vib && dur > 0.28) {
      var vo = c.createOscillator(), vg = c.createGain();
      vo.frequency.value = 5.5;
      vg.gain.setValueAtTime(0, t);
      vg.gain.linearRampToValueAtTime(12, t + Math.min(0.35, dur));  // cents
      vo.connect(vg);
      for (var j = 0; j < oscs.length; j++) vg.connect(oscs[j].detune);
      vo.start(t); vo.stop(end + 0.05);
    }
    if (I.trem) lfo(c, t, I.trem[0], vol * I.trem[1], g.gain, 'sine', end + 0.05);
    oscs[0].onended = function () { try { g.disconnect(); if (f2) f2.disconnect(); } catch (e) {} };
  }

  /* ---- batterie (bruit filtré) ---- */
  function drum(dest, ch, t, v) {
    var c = dest.context;
    switch (ch) {
      case 'k': {
        var o = c.createOscillator(), g = c.createGain();
        o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
        g.gain.setValueAtTime(0.9 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        o.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.3);
        nz(dest, t, 0.015, 0.25 * v, 'lowpass', 3000);
        break;
      }
      case 's': nz(dest, t, 0.16, 0.45 * v, 'bandpass', 1900, 1500, 0.7); tone(dest, t, 'triangle', 200, 160, 0.08, 0.3 * v); break;
      case 'S': drum(dest, 's', t, v * 0.7); drum(dest, 's', t + 0.06, v * 0.8); break;
      case 'h': nz(dest, t, 0.04, 0.18 * v, 'highpass', 7000); break;
      case 'o': nz(dest, t, 0.22, 0.14 * v, 'highpass', 6500); break;
      case 'c': nz(dest, t, 0.02, 0.4 * v, 'bandpass', 1200, 0, 1.2); nz(dest, t + 0.012, 0.02, 0.4 * v, 'bandpass', 1200, 0, 1.2); nz(dest, t + 0.024, 0.14, 0.4 * v, 'bandpass', 1100, 900, 1.2); break;
      case 'r': tone(dest, t, 'sine', 950, 900, 0.05, 0.35 * v); nz(dest, t, 0.015, 0.2 * v, 'highpass', 3000); break;
      case 'b': {
        var bp = mkFilter(c, 'bandpass', 800, 3); bp.connect(dest);
        tone(bp, t, 'square', 545, 540, 0.25, 0.35 * v); tone(bp, t, 'square', 815, 810, 0.25, 0.3 * v);
        setTimeout(function () { try { bp.disconnect(); } catch (e) {} }, 3000 + (t - c.currentTime) * 1000);
        break;
      }
      case 't': tone(dest, t, 'sine', 140, 75, 0.22, 0.6 * v); break;
      case 'T': tone(dest, t, 'sine', 230, 140, 0.18, 0.5 * v); break;
      case 'z': nz(dest, t, 1.1, 0.2 * v, 'highpass', 4500, 3000); break;
    }
  }

  /* =====================================================================
     COMPOSITIONS (toutes originales)
     Mélodie : un jeton = une croche. 'C5' note, '-' tenue, '.' silence,
     'C5/E5' deux doubles-croches, 'C4+E4' accord. '|' = barre de mesure (ignorée).
     Accords : un par mesure, 'C,G7' = deux par mesure. Batterie : couches de
     16 caractères (doubles-croches) : k grosse caisse, s/S caisse claire, h/o charley,
     c clap, r bloc, b cloche, t/T toms, z cymbale.
     ===================================================================== */
  var DR = {
    fiesta:  ['k.h.k.h.k.h.k.h.', '....s.......s...', '..h...h...h...h.'],
    fiestaB: ['k.h.k.h.k.h.k.hk', '....s.......s.s.', 'b.....b.b.....b.'],
    fiestaF: ['k.h.k.h.k...k.k.', '....s.......sSsS', '..........z.....'],
    intro0:  ['k...............', '........r.......'],
    intro1:  ['k.......k.......', '....r.......r...', '..............h.'],
    office:  ['k.....k.k.......', '....s.......s...', 'h.h.h.h.h.h.h.h.', '..r.......r...r.'],
    officeF: ['k.....k.k...k...', '....s.......sSss', 'h.h.h.h.h.......'],
    electro: ['k...k...k...k...', '....c.......c...', '..o...o...o...o.', 'hhh.hhh.hhh.hhh.'],
    elecKick:['k...k...k...k...', '..h...h...h...h.'],
    elecHat: ['................', 'hh.hhh.hhh.hhh.h', '....c.......c...'],
    rock:    ['k.h.k.k.h.k.h.h.', '....s.......s...', 'h.h.h.h.h.h.h.h.'],
    rockF:   ['k.k.k.k.k.k.k.k.', '....s.......sSSS', 'z...............'],
    rockAlt: ['k...k.k.k...k.k.', '....s.......s...', 'o.h.o.h.o.h.o.h.'],
    cloud:   ['k.........k.....', '........r.......', '..h...h...h...h.'],
    cloudB:  ['k.....k...k.....', '....r.......r...', 'h.h.h.h.h.h.h.h.'],
    board:   ['k.......k.......', '....s..ss...sSss', '..h...h...h...h.'],
    boardB:  ['k...k...k...k...', '..s...ss..s.sSss', 'z...............'],
    client:  ['k.k.............', '............r...', '........h.......'],
    clientB: ['k.k.......k.k...', '....r.......r.r.', 'h...h...h...h...'],
    summary: ['k.....k.k.......', '....s.......s...', 'h.h.h.h.h.h.h.h.'],
    summaryB:['k.....k.k.....k.', '....s.......s...', 'o.h.o.h.o.h.o.h.'],
    bossa:   ['k..k....k..k....', 'r..r..r...r..r..', 'h.hhh.hhh.hhh.hh'],
    gameover:['k...............', '........s.......'],
    none:    []
  };

  var TRACKS = {
    /* ---------- THÈME FIESTA original : « Fabrice, la Vente » ---------- */
    title: {
      bpm: 134, tr: 0, swing: 0.06, lead: 'accordion', leadVol: 0.2, bassInst: 'bass', bassVol: 0.32, compInst: 'accordion', compVol: 0.07,
      ph: {
        iN: 'C5 . C5 . G4 . C5 . | E5 . E5 . D5 . G5 G5',
        vA: 'G4 C5 C5 E5 D5 C5 D5 E5 | F5 - E5 D5 C5 - G4 - | G4 B4 B4 D5 C5 B4 C5 D5 | E5 - D5 C5 B4 - G4 -',
        vB: 'G4 C5 C5 E5 D5 C5 D5 E5 | F5 - A5 G5 F5 - E5 D5 | E5 G5 G5 E5 D5 C5 D5 B4 | C5 - - - . . G5 G5',
        cA: 'C6 - G5 - E5 - G5 G5 | A5 - G5 F5 E5 - D5 - | B4 - D5 - F5 - A5 A5 | G5 F5 E5 D5 C5 - - .',
        cB: 'C6 - G5 - E5 - G5 G5 | A5 - C6 - A5 G5 F5 - | E5 D5 C5 D5 E5 - G5 - | C5 - E5/G5 C6 - . . .',
        bR: 'A4 - C5 A4 F4 - A4 C5 | Bb4 - D5 Bb4 G4 - Bb4 D5 | C5 - E5 C5 A4 - C5 E5 | D5 C5 B4 C5 D5 - G4 -'
      },
      sec: [
        { bars: 2, mel: 'iN', lead: 'brass', ch: 'C G7', bass: 'oompah', comp: 'stab', dr: 'fiestaF' },
        { bars: 4, mel: 'vA', ch: 'C F,C G C,G7', bass: 'oompah', comp: 'stab', dr: 'fiesta' },
        { bars: 4, mel: 'vB', ch: 'C F C,G7 C', bass: 'oompah', comp: 'stab', dr: 'fiesta', fill: 'fiestaF' },
        { bars: 4, mel: 'cA', lead: 'brass', ch: 'C F,G7 G7 C', bass: 'octave', comp: 'stab', dr: 'fiestaB' },
        { bars: 4, mel: 'cB', lead: 'brass', ch: 'C F C,G7 C', bass: 'octave', comp: 'stab', dr: 'fiestaB', fill: 'fiestaF' },
        { bars: 4, mel: 'bR', ch: 'F Bb Am G7', bass: 'oompah', comp: 'stab', dr: 'fiesta', fill: 'fiestaF' },
        { bars: 4, mel: 'cA', lead: 'brass', ch: 'C F,G7 G7 C', bass: 'octave', comp: 'stab', dr: 'fiestaB' },
        { bars: 4, mel: 'cB', lead: 'brass', ch: 'C F C,G7 C', bass: 'octave', comp: 'stab', dr: 'fiestaB', fill: 'fiestaF' }
      ]
    },

    /* ---------- intro cinématique : sombre, grave, tension de bureau ---------- */
    intro: {
      bpm: 72, tr: 0, lead: 'epiano', leadVol: 0.2, bassInst: 'tribass', bassVol: 0.35, compInst: 'darkpad', compVol: 0.08,
      ph: {
        iA: '. . . . E4 - - - | . . . . F4 - E4 - | D4 - - - . . . . | . . C4 D4 E4 - - - | . . . . A4 - - - | G4 - F4 - E4 - - - | D4 - F4 - E4 - D4 - | B3 - - - G#3 - - -',
        iB: 'A3 - C4 - E4 - - - | . . . . D4 - C4 - | F4 - - - A4 - - - | G4 - F4 - E4 - . . | D4 - - - F4 - - - | E4 - D4 - C4 - - - | B3 - C4 - D4 - E4 - | E4 - - - - - - -'
      },
      sec: [
        { bars: 8, mel: null, ch: 'Am Am F F Dm Dm E E', bass: 'long', comp: 'pad', dr: 'intro0' },
        { bars: 8, mel: 'iA', ch: 'Am Am F F Dm Dm E E', bass: 'long', comp: 'pad', dr: 'intro1' },
        { bars: 8, mel: 'iB', lead: 'tri', ch: 'Am Am F F Dm Dm E E7', bass: 'heart', comp: 'pad', dr: 'intro1' }
      ]
    },

    /* ---------- Q1 : open space guilleret et bureaucratique ---------- */
    level1: {
      bpm: 124, tr: 0, swing: 0.14, lead: 'square', leadVol: 0.17, bassInst: 'bass', bassVol: 0.3, compInst: 'epiano', compVol: 0.07,
      ph: {
        A: 'D5 B4 G4 B4 D5 - B4 - | E5 D5 B4 G4 E4 - - . | C5 - E5 C5 A4 - C5 - | D5 C5 B4 A4 F#4 - D4 -',
        B: 'G4 A4 B4 D5 G5 - F#5 - | E5 D5 E5 F#5 G5 - E5 - | C5 - B4 - A4 - G4 - | A4 B4 C5 B4 A4 - . .',
        C: 'E5 . E5 . E5 . D5 C5 | D5 . D5 . D5 . C5 B4 | C5 . C5 . B4 . A4 G4 | A4 - - - D4 - - -',
        D: 'G5 - D5 - B4 - G4 - | A4 B4 C5 D5 E5 - D5 - | C5 E5 D5 C5 B4 D5 C5 B4 | A4 - G4 - G4 - - .'
      },
      sec: [
        { bars: 4, mel: 'A', ch: 'G Em C,Am D', bass: 'walk', comp: 'stab', dr: 'office' },
        { bars: 4, mel: 'B', ch: 'G Em Am D7', bass: 'walk', comp: 'stab', dr: 'office', fill: 'officeF' },
        { bars: 4, mel: 'C', lead: 'pulse', ch: 'C D Am,G D7', bass: 'pulse', comp: 'stab', dr: 'office' },
        { bars: 4, mel: 'D', ch: 'G Am,C G,C D7,G', bass: 'walk', comp: 'stab', dr: 'office', fill: 'officeF' },
        { bars: 4, mel: 'A', lead: 'sq50', ch: 'G Em C,Am D', bass: 'walk', comp: 'arp8', dr: 'office' },
        { bars: 4, mel: 'B', ch: 'G Em Am D7', bass: 'walk', comp: 'stab', dr: 'office', fill: 'officeF' },
        { bars: 4, mel: 'C', ch: 'C D Am,G D7', bass: 'pulse', comp: 'stab', dr: 'office' },
        { bars: 4, mel: 'D', lead: 'pulse', ch: 'G Am,C G,C D7,G', bass: 'walk', comp: 'stab', dr: 'office', fill: 'officeF' }
      ]
    },

    /* ---------- Q2 : data center électro froid ---------- */
    level2: {
      bpm: 128, tr: 0, lead: 'pulse', leadVol: 0.15, bassInst: 'synbass', bassVol: 0.3, compInst: 'arp', compVol: 0.06,
      ph: {
        A: '. . E5 - G5 - B5 - | A5 - G5 - E5 - D5 - | E5 - - - . . B4 - | D5 - E5 - F#5 - - .',
        B: 'E6 D6 B5 - E6 D6 B5 - | C6 B5 G5 - C6 B5 G5 - | A5 - B5 - C6 - B5 A5 | F#5 - - - D#5 - - -',
        C: 'B4 . B4 . B4 . E5 . | D5 . D5 . D5 . A4 . | C5 . C5 . C5 . G4 . | B4 - - - - - - -'
      },
      sec: [
        { bars: 4, mel: null, ch: 'Em C D Bm', bass: 'octave', comp: 'arp', dr: 'elecKick' },
        { bars: 4, mel: 'A', ch: 'Em C D Bm', bass: 'octave', comp: 'arp', dr: 'electro' },
        { bars: 4, mel: 'B', lead: 'square', ch: 'Em C Am B', bass: 'octave', comp: 'arp', dr: 'electro' },
        { bars: 4, mel: 'A', ch: 'Em C D Bm', bass: 'octave', comp: 'arp', dr: 'electro' },
        { bars: 4, mel: 'C', lead: 'bell', ch: 'Em D C B', bass: 'long', comp: 'pad', dr: 'elecHat' },
        { bars: 4, mel: 'B', lead: 'square', ch: 'Em C Am B', bass: 'octave', comp: 'arp', dr: 'electro' },
        { bars: 4, mel: 'A', ch: 'Em C D Bm', bass: 'octave', comp: 'arp', dr: 'electro' }
      ]
    },

    /* ---------- Q3 : pare-feu tendu, rock ---------- */
    level3: {
      bpm: 152, tr: 0, lead: 'dist', leadVol: 0.1, bassInst: 'bass', bassVol: 0.32, compInst: 'dist', compVol: 0.04,
      ph: {
        A: 'D5 - D5 F5 E5 D5 C5 - | D5 - - - A4 - - - | Bb4 - D5 - F5 - E5 D5 | C5 - E5 - G5 - E5 C5',
        B: 'A5 - A5 - G5 F5 E5 F5 | A5 - - - C6 - A5 - | G5 - - - E5 - C5 - | C#5 - E5 - A5 - G5 E5',
        C: 'D4 D4 F4 D4 G4 D4 Ab4 G4 | D4 D4 F4 D4 G4 F4 D4 - | D4 D4 F4 D4 G4 D4 Ab4 G4 | Bb4 - A4 - G#4 - A4 -'
      },
      sec: [
        { bars: 4, mel: 'C', lead: 'sq50', ch: 'Dm Dm Dm A', bass: 'rock', comp: 'none', dr: 'rockAlt' },
        { bars: 4, mel: 'A', ch: 'Dm Dm Bb C', bass: 'rock', comp: 'power', dr: 'rock' },
        { bars: 4, mel: 'B', ch: 'Dm F C A', bass: 'rock', comp: 'power', dr: 'rock', fill: 'rockF' },
        { bars: 4, mel: 'A', ch: 'Dm Dm Bb C', bass: 'rock', comp: 'power', dr: 'rock' },
        { bars: 4, mel: 'B', ch: 'Dm F C A', bass: 'rock', comp: 'power', dr: 'rock', fill: 'rockF' },
        { bars: 4, mel: 'C', ch: 'Dm Dm Dm A', bass: 'rock', comp: 'power', dr: 'rockAlt' },
        { bars: 4, mel: 'C', lead: 'sq50', ch: 'Dm Dm Dm A', bass: 'rock', comp: 'power', dr: 'rock', fill: 'rockF' }
      ]
    },

    /* ---------- Q4 : cloud aérien ---------- */
    level4: {
      bpm: 100, tr: 0, lead: 'flute', leadVol: 0.2, bassInst: 'tribass', bassVol: 0.32, compInst: 'bell', compVol: 0.06,
      ph: {
        A: 'C5 - F5 - A5 - G5 - | B5 - - - A5 G5 D5 - | E5 - - - C5 - E5 - | G5 - - - - - . .',
        B: 'A5 - G5 - F5 - D5 - | B4 - D5 - G5 - - - | A5 - C6 - B5 A5 G5 E5 | F5 - - - E5 - - -'
      },
      sec: [
        { bars: 4, mel: 'A', ch: 'Fmaj7 G Am7 C', bass: 'long', comp: 'arp8', dr: 'cloud' },
        { bars: 4, mel: 'B', ch: 'Dm7 G Fmaj7 C', bass: 'long', comp: 'arp8', dr: 'cloud' },
        { bars: 4, mel: 'A', lead: 'bell', ch: 'Fmaj7 G Am7 C', bass: 'walk', comp: 'pad', dr: 'cloudB' },
        { bars: 4, mel: 'B', lead: 'bell', ch: 'Dm7 G Fmaj7 C', bass: 'walk', comp: 'pad', dr: 'cloudB' },
        { bars: 4, mel: 'A', lead: 'square', ch: 'Fmaj7 G Am7 C', bass: 'long', comp: 'arp8', dr: 'cloud' },
        { bars: 4, mel: 'B', ch: 'Dm7 G Fmaj7 C', bass: 'long', comp: 'arp8', dr: 'cloud' }
      ]
    },

    /* ---------- Q5 : conseil d'administration, pompeux et dramatique ---------- */
    level5: {
      bpm: 92, tr: 0, lead: 'brass', leadVol: 0.18, bassInst: 'bass', bassVol: 0.32, compInst: 'organ', compVol: 0.06,
      ph: {
        A: 'C5 - - G4 C5 - Eb5 - | Eb5 - D5 C5 Ab4 - - - | F4 - Ab4 - C5 - F5 - | D5 - - - G4 - - -',
        B: 'G5 - - Eb5 G5 - C6 - | Bb5 - Ab5 G5 F5 - - - | Ab5 - G5 F5 Eb5 - D5 C5 | B4 - - - D5 - G5 -',
        C: 'Eb5 - G5 - Bb5 - - - | Bb5 - Ab5 - G5 - F5 - | G5 - - Eb5 C5 - Eb5 G5 | B4 - D5 - F5 - G5 -'
      },
      sec: [
        { bars: 4, mel: 'A', ch: 'Cm Ab Fm G', bass: 'gallop', comp: 'pad', dr: 'board' },
        { bars: 4, mel: 'B', ch: 'Cm Bb Ab G7', bass: 'gallop', comp: 'pad', dr: 'board' },
        { bars: 4, mel: 'A', lead: 'organ', ch: 'Cm Ab Fm G', bass: 'long', comp: 'pad', dr: 'boardB' },
        { bars: 4, mel: 'C', ch: 'Eb Bb Cm G7', bass: 'gallop', comp: 'pad', dr: 'boardB' },
        { bars: 4, mel: 'B', ch: 'Cm Bb Ab G7', bass: 'gallop', comp: 'pad', dr: 'board' },
        { bars: 4, mel: 'C', lead: 'dist', ch: 'Eb Bb Cm G7', bass: 'gallop', comp: 'pad', dr: 'boardB' }
      ]
    },

    /* ---------- confrontation client : suspense de négociation ---------- */
    client: {
      bpm: 88, tr: 0, lead: 'pluck', leadVol: 0.24, bassInst: 'tribass', bassVol: 0.35, compInst: 'darkpad', compVol: 0.06,
      ph: {
        A: 'A4 . C5 . B4 . A4 . | G#4 - - - . . E4 . | F4 . A4 . G4 . F4 . | E4 - - - . . . .',
        B: 'E5 . . . D5 . . . | C5 . . . B4 . A4 . | D5 . F5 . E5 . D5 . | C5 - B4 - G#4 - - -'
      },
      sec: [
        { bars: 4, mel: null, ch: 'Am Am Dm E', bass: 'heart', comp: 'pad', dr: 'client' },
        { bars: 4, mel: 'A', ch: 'Am E Dm E', bass: 'heart', comp: 'pad', dr: 'client' },
        { bars: 4, mel: 'B', ch: 'Am Am Dm E7', bass: 'heart', comp: 'pad', dr: 'clientB' },
        { bars: 4, mel: 'A', lead: 'epiano', ch: 'Am E Dm E', bass: 'heart', comp: 'pad', dr: 'client' },
        { bars: 4, mel: 'B', lead: 'bell', ch: 'Am Am Dm E7', bass: 'heart', comp: 'pad', dr: 'clientB' }
      ]
    },

    /* ---------- bilan : triomphal et nostalgique ---------- */
    summary: {
      bpm: 104, tr: 3, lead: 'brass', leadVol: 0.17, bassInst: 'bass', bassVol: 0.3, compInst: 'pad', compVol: 0.06,
      ph: {
        A: 'E5 - - - G5 - E5 - | C5 - - - A4 - C5 - | F5 - E5 - D5 - C5 - | D5 - - - - - . .',
        B: 'E5 - - - G5 - C6 - | B5 - G#5 - E5 - - - | A5 - G5 - F5 - E5 - | D5 - E5 - F5 - G5 -',
        C: 'A5 - - - G5 - F5 - | G5 - - - F5 - E5 - | E5 - D5 - C5 - B4 - | C5 - D5 - E5 - - -',
        D: 'F5 - E5 - D5 - A5 - | G5 - - - - - B4 - | C5 - - - - - - - | . . . . . . . .'
      },
      sec: [
        { bars: 4, mel: 'A', ch: 'C Am F G', bass: 'walk', comp: 'pad', dr: 'summary' },
        { bars: 4, mel: 'B', ch: 'C E7 Am F,G', bass: 'walk', comp: 'pad', dr: 'summary' },
        { bars: 4, mel: 'C', ch: 'F G Em Am', bass: 'walk', comp: 'pad', dr: 'summary' },
        { bars: 4, mel: 'D', ch: 'Dm G C C', bass: 'long', comp: 'pad', dr: 'summary' },
        { bars: 4, mel: 'A', lead: 'square', ch: 'C Am F G', bass: 'pulse', comp: 'arp8', dr: 'summaryB' },
        { bars: 4, mel: 'B', lead: 'square', ch: 'C E7 Am F,G', bass: 'pulse', comp: 'arp8', dr: 'summaryB' },
        { bars: 4, mel: 'C', ch: 'F G Em Am', bass: 'walk', comp: 'pad', dr: 'summary' },
        { bars: 4, mel: 'D', ch: 'Dm G C C', bass: 'long', comp: 'pad', dr: 'summary' }
      ]
    },

    /* ---------- boutique : musique d'ascenseur bossa ---------- */
    shop: {
      bpm: 116, tr: 0, lead: 'epiano', leadVol: 0.2, bassInst: 'tribass', bassVol: 0.35, compInst: 'epiano', compVol: 0.06,
      ph: {
        A: 'A4 - C5 - E5 - - D5 | C5 - A4 - - - . . | Bb4 - D5 - F5 - - E5 | D5 - - - C5 - . .',
        B: 'C5 - E5 - G5 - - F5 | E5 - D5 - C5 - . . | Bb4 - A4 - G4 - Bb4 - | A4 - - - G4 - - -',
        C: 'F5 - E5 F5 - D5 C5 - | D5 - C5 D5 - Bb4 A4 - | G4 - A4 - Bb4 - D5 - | C5 - - - - - . .'
      },
      sec: [
        { bars: 4, mel: 'A', ch: 'Fmaj7 Dm7 Gm7 C7', bass: 'bossa', comp: 'bossa', dr: 'bossa' },
        { bars: 4, mel: 'B', ch: 'Am7 D7 Gm7 C7', bass: 'bossa', comp: 'bossa', dr: 'bossa' },
        { bars: 4, mel: 'A', lead: 'flute', ch: 'Fmaj7 Dm7 Gm7 C7', bass: 'bossa', comp: 'bossa', dr: 'bossa' },
        { bars: 4, mel: 'C', lead: 'flute', ch: 'Bbmaj7 Gm7 C7 Fmaj7', bass: 'bossa', comp: 'bossa', dr: 'bossa' },
        { bars: 4, mel: 'B', ch: 'Am7 D7 Gm7 C7', bass: 'bossa', comp: 'bossa', dr: 'bossa' },
        { bars: 4, mel: 'C', ch: 'Bbmaj7 Gm7 C7 Fmaj7', bass: 'bossa', comp: 'bossa', dr: 'bossa' }
      ]
    },

    /* ---------- fin de partie : triste et comique (trombone qui pleure) ---------- */
    gameover: {
      bpm: 76, tr: 0, lead: 'wah', leadVol: 0.2, bassInst: 'tribass', bassVol: 0.32, compInst: 'pad', compVol: 0.05,
      ph: {
        A: 'G4 - - - F#4 - - - | F4 - - - E4 - - - | . . . . . . . . | . . . . . . . . | A4 - G4 - F4 - E4 - | D4 - - - C4 - - - | E4 - D4 - C4 - B3 - | C4 - - - - - - -',
        B: 'E4 F4 E4 D4 C4 - - - | D4 E4 D4 C4 B3 - - - | C4 - E4 - G4 - Bb4 - | A4 - - - . . . .'
      },
      sec: [
        { bars: 8, mel: 'A', ch: 'C C Dm G7 F G7 C,G7 C', bass: 'long', comp: 'pad', dr: 'gameover' },
        { bars: 4, mel: 'B', lead: 'tri', ch: 'C G7 C7 F', bass: 'oompah', comp: 'pad', dr: 'gameover' },
        { bars: 8, mel: 'A', ch: 'C C Dm G7 F G7 C,G7 C', bass: 'long', comp: 'pad', dr: 'gameover' }
      ]
    }
  };

  /* fiesta : le même thème original, plus vite, un ton plus haut, cloche de vache */
  TRACKS.fiesta = {
    bpm: 142, tr: 2, swing: 0.05, lead: 'accordion', leadVol: 0.2, bassInst: 'bass', bassVol: 0.32, compInst: 'accordion', compVol: 0.07,
    ph: TRACKS.title.ph,
    sec: [
      { bars: 2, mel: 'iN', lead: 'brass', ch: 'C G7', bass: 'octave', comp: 'stab', dr: 'fiestaF' },
      { bars: 4, mel: 'cA', lead: 'brass', ch: 'C F,G7 G7 C', bass: 'octave', comp: 'stab', dr: 'fiestaB' },
      { bars: 4, mel: 'cB', lead: 'brass', ch: 'C F C,G7 C', bass: 'octave', comp: 'stab', dr: 'fiestaB', fill: 'fiestaF' },
      { bars: 4, mel: 'vA', ch: 'C F,C G C,G7', bass: 'oompah', comp: 'stab', dr: 'fiestaB' },
      { bars: 4, mel: 'vB', ch: 'C F C,G7 C', bass: 'oompah', comp: 'stab', dr: 'fiestaB', fill: 'fiestaF' },
      { bars: 4, mel: 'cA', ch: 'C F,G7 G7 C', bass: 'octave', comp: 'stab', dr: 'fiestaB' },
      { bars: 4, mel: 'cB', ch: 'C F C,G7 C', bass: 'octave', comp: 'stab', dr: 'fiestaB', fill: 'fiestaF' },
      { bars: 4, mel: 'bR', lead: 'square', ch: 'F Bb Am G7', bass: 'oompah', comp: 'stab', dr: 'fiesta', fill: 'fiestaF' },
      { bars: 4, mel: 'cA', lead: 'brass', ch: 'C F,G7 G7 C', bass: 'octave', comp: 'stab', dr: 'fiestaB' },
      { bars: 4, mel: 'cB', lead: 'brass', ch: 'C F C,G7 C', bass: 'octave', comp: 'stab', dr: 'fiestaB', fill: 'fiestaF' }
    ]
  };
  /* victoire : variations du thème (fanfare, refrain harmonisé) */
  TRACKS.victory = {
    bpm: 118, tr: 5, lead: 'brass', leadVol: 0.18, bassInst: 'bass', bassVol: 0.3, compInst: 'pad', compVol: 0.06, mel2Inst: 'accordion', mel2Vol: 0.1,
    ph: {
      V: 'C5 - C5 C5 G5 - - . | E5 - E5 E5 C6 - - . | A5 - G5 - F5 - E5 - | D5 - - - G5 - - -',
      cA: TRACKS.title.ph.cA, cB: TRACKS.title.ph.cB, bR: TRACKS.title.ph.bR,
      cAh: 'E5 - E5 - C5 - E5 E5 | F5 - E5 D5 C5 - B4 - | G4 - B4 - D5 - F5 F5 | E5 D5 C5 B4 E5 - - .'
    },
    sec: [
      { bars: 4, mel: 'V', ch: 'C C F G7', bass: 'pulse', comp: 'pad', dr: 'fiestaF' },
      { bars: 4, mel: 'cA', mel2: 'cAh', ch: 'C F,G7 G7 C', bass: 'oompah', comp: 'pad', dr: 'fiesta' },
      { bars: 4, mel: 'cB', ch: 'C F C,G7 C', bass: 'oompah', comp: 'stab', dr: 'fiesta', fill: 'fiestaF' },
      { bars: 4, mel: 'V', lead: 'accordion', ch: 'C C F G7', bass: 'octave', comp: 'stab', dr: 'fiestaB' },
      { bars: 4, mel: 'bR', lead: 'bell', ch: 'F Bb Am G7', bass: 'walk', comp: 'pad', dr: 'summary' },
      { bars: 4, mel: 'cA', mel2: 'cAh', ch: 'C F,G7 G7 C', bass: 'octave', comp: 'stab', dr: 'fiestaB' },
      { bars: 4, mel: 'cB', ch: 'C F C,G7 C', bass: 'octave', comp: 'stab', dr: 'fiestaB', fill: 'fiestaF' }
    ]
  };

  /* ---- compilation d'une piste en grille de doubles-croches ---- */
  var QUAL = {
    '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], dim: [0, 3, 6],
    sus: [0, 5, 7], aug: [0, 4, 8], '6': [0, 4, 7, 9], m6: [0, 3, 7, 9], '9': [0, 4, 7, 10, 14]
  };
  function parseChord(s) {
    var m = /^([A-G][#b]?)(.*)$/.exec(s || 'C') || [0, 'C', ''];
    var r = midiOf(m[1] + '2');
    return { root: r, iv: QUAL[m[2]] || QUAL[''] };
  }
  function toks(str) { return (str || '').replace(/\|/g, ' ').split(/\s+/).filter(function (x) { return x.length; }); }

  function compile(def) {
    if (def._c) return def._c;
    var total = 0, i;
    for (i = 0; i < def.sec.length; i++) total += def.sec[i].bars * 16;
    var steps = new Array(total);
    for (i = 0; i < total; i++) steps[i] = [];
    var tr = def.tr || 0, base = 0;
    function push(st, ev) { if (st >= 0 && st < total) steps[st].push(ev); }
    function line(tk, n8, inst, vol, b0, isMel) {
      for (var j = 0; j < n8; j++) {
        var t = tk[j] || '.';
        if (t === '.' || t === '-') continue;
        if (t.indexOf('/') >= 0) {
          var pp = t.split('/');
          for (var k = 0; k < 2 && k < pp.length; k++) {
            var mm = midiOf(pp[k]); if (mm != null) push(b0 + j * 2 + k, { i: inst, m: [mm + tr], d: 1, v: vol });
          }
          continue;
        }
        var ms = t.split('+').map(midiOf).filter(function (x) { return x != null; }).map(function (x) { return x + tr; });
        if (!ms.length) continue;
        var d8 = 1; while (j + d8 < n8 && tk[j + d8] === '-') d8++;
        push(b0 + j * 2, { i: inst, m: ms, d: d8 * 2 - (isMel ? 0.2 : 0), v: vol });
      }
    }
    for (var si = 0; si < def.sec.length; si++) {
      var S = def.sec[si], n8 = S.bars * 8;
      if (S.mel) line(toks(def.ph[S.mel]), n8, S.lead || def.lead, def.leadVol || 0.2, base, true);
      if (S.mel2) line(toks(def.ph[S.mel2]), n8, def.mel2Inst || 'accordion', def.mel2Vol || 0.1, base, true);
      var chs = toks(S.ch);
      for (var bar = 0; bar < S.bars; bar++) {
        var tok = chs.length ? chs[bar % chs.length] : 'C';
        var halves = tok.split(','), b16 = base + bar * 16;
        for (var h = 0; h < 2; h++) {
          var cd = parseChord(halves[halves.length > 1 ? h : 0]);
          var whole = halves.length === 1, o16 = b16 + h * 8, R = cd.root + tr, F5 = R + 7, T3 = R + cd.iv[1];
          var bv = def.bassVol || 0.3, bi = def.bassInst || 'bass';
          var B = function (st, m, d, v) { push(st, { i: bi, m: [m], d: d, v: bv * (v || 1) }); };
          switch (S.bass) {
            case 'oompah': B(o16, R, 1.6); B(o16 + 4, F5 - 12, 1.6, 0.85); break;
            case 'octave': B(o16, R, 1.5); B(o16 + 2, R + 12, 1.5, 0.8); B(o16 + 4, R, 1.5); B(o16 + 6, R + 12, 1.5, 0.8); break;
            case 'pulse': for (var p = 0; p < 4; p++) B(o16 + p * 2, R, 1.6, p % 2 ? 0.8 : 1); break;
            case 'rock': for (var q = 0; q < 4; q++) B(o16 + q * 2, q === 3 ? R + 12 : R, 1.7); break;
            case 'walk': B(o16, R, 3.6); B(o16 + 4, h ? F5 : T3, 3.6, 0.9); break;
            case 'long': if (whole && h === 1) break; B(o16, R, whole ? 15 : 7.5); break;
            case 'heart': if (h === 0 || !whole) { B(o16, R, 1); B(o16 + 1, R, 1.5, 0.7); } break;
            case 'gallop': B(o16, R, 2); B(o16 + 3, R, 1); B(o16 + 4, R, 1); B(o16 + 6, F5 - 12, 2); break;
            case 'bossa': B(o16, R, 2.8); B(o16 + 3, F5 - 12, 1); B(o16 + 4, F5 - 12, 2.8); B(o16 + 7, R, 1); break;
          }
          var ci = def.compInst || 'epiano', cv = def.compVol || 0.06;
          var notes = cd.iv.slice(0, 4).map(function (x) { return R + 24 + x; });
          var C = function (st, ms, d, v) { push(st, { i: ci, m: ms, d: d, v: cv * (v || 1) }); };
          switch (S.comp) {
            case 'stab': for (var s1 = 0; s1 < 4; s1++) C(o16 + s1 * 2 + 1, notes.slice(0, 3), 0.9); break;
            case 'pad': if (whole && h === 1) break; push(o16, { i: S.compInst || (ci === 'accordion' ? 'pad' : ci), m: notes, d: whole ? 16 : 8, v: cv * 0.8 }); break;
            case 'arp': for (var a1 = 0; a1 < 8; a1++) C(o16 + a1, [notes[a1 % notes.length] + (a1 >= 4 ? 12 : 0)], 0.9); break;
            case 'arp8': for (var a2 = 0; a2 < 4; a2++) push(o16 + a2 * 2, { i: ci === 'accordion' ? 'bell' : ci, m: [notes[a2 % notes.length] + 12], d: 1.8, v: cv }); break;
            case 'bossa': C(o16, notes, 1.8); C(o16 + 3, notes, 0.9, 0.8); C(o16 + 6, notes, 1.8, 0.8); break;
            case 'power': C(o16, [R + 12, R + 19], 3.5); C(o16 + 4, [R + 12, R + 19], 3.5); break;
          }
        }
        // batterie
        var pat = DR[(S.fill && bar === S.bars - 1) ? S.fill : S.dr] || DR.none;
        for (var L = 0; L < pat.length; L++) {
          for (var x = 0; x < 16; x++) {
            var chd = pat[L].charAt(x);
            if (chd && chd !== '.') push(b16 + x, { dr: chd });
          }
        }
      }
      base += S.bars * 16;
    }
    def._c = { steps: steps, total: total };
    return def._c;
  }

  function stepDur(def, step) {
    var s16 = 60 / def.bpm / 4, sw = def.swing || 0;
    return s16 * ((step % 4) < 2 ? 1 + sw : 1 - sw);
  }
  function playStep(def, cp, step, t, dest) {
    var evs = cp.steps[step], s16 = 60 / def.bpm / 4;
    for (var i = 0; i < evs.length; i++) {
      var e = evs[i];
      if (e.dr) { drum(dest, e.dr, t, 0.8); continue; }
      for (var k = 0; k < e.m.length; k++) playNote(dest, e.i, mtof(e.m[k]), t, Math.max(0.04, e.d * s16 - 0.01), e.v / Math.sqrt(e.m.length));
    }
  }

  /* =====================================================================
     SÉQUENCEUR (planification en avance, lookahead 0,12 s)
     ===================================================================== */
  var seq = { name: null, def: null, cp: null, step: 0, next: 0, out: null };

  function startSeq(name) {
    var def = TRACKS[name]; if (!def || !AC) return;
    stopSeq(0.12);
    seq.name = name; seq.def = def; seq.cp = compile(def); seq.step = 0;
    seq.next = AC.currentTime + 0.06;
    seq.out = AC.createGain(); seq.out.gain.value = 1; seq.out.connect(musicDuck);
  }
  function stopSeq(fade) {
    if (seq.out && AC) {
      var o = seq.out, t = AC.currentTime;
      try { o.gain.cancelScheduledValues(t); o.gain.setValueAtTime(o.gain.value, t); o.gain.linearRampToValueAtTime(0, t + (fade || 0.1)); } catch (e) {}
      setTimeout(function () { try { o.disconnect(); } catch (e) {} }, ((fade || 0.1) + 1.5) * 1000);
    }
    seq.out = null; seq.def = null; seq.cp = null; seq.name = null;
  }
  function tick() {
    if (!AC || AC.state !== 'running') return;
    var ct = AC.currentTime, ahead = ct + 0.12;
    if (seq.def) {
      if (seq.next < ct - 0.05) seq.next = ct + 0.02;   // rattrapage après une suspension
      var guard = 0;
      while (seq.next < ahead && guard++ < 64) {
        if (!muted) playStep(seq.def, seq.cp, seq.step, seq.next, seq.out);
        seq.next += stepDur(seq.def, seq.step);
        seq.step = (seq.step + 1) % seq.cp.total;
      }
    }
    ambTick(ct);
  }

  /* =====================================================================
     BRUITAGES
     ===================================================================== */
  var voices = [], MAXV = 8, lastBlip = 0;
  function newVoice(vol, dur) {
    var t = AC.currentTime;
    // nettoyage et limite de polyphonie
    voices = voices.filter(function (v) { return v.end > t; });
    while (voices.length >= MAXV) {
      var old = voices.shift();
      try { old.g.gain.cancelScheduledValues(t); old.g.gain.setValueAtTime(old.g.gain.value, t); old.g.gain.linearRampToValueAtTime(0, t + 0.02); } catch (e) {}
    }
    var g = AC.createGain(); g.gain.value = vol; g.connect(sfxBus);
    var v = { g: g, end: t + dur };
    voices.push(v);
    setTimeout(function () { try { g.disconnect(); } catch (e) {} }, (dur + 0.4) * 1000);
    return v;
  }

  // chaque bruitage : function(d, t, P, th) -> durée ; d = destination, P = facteur de hauteur, th = thème
  var SFX = {
    jump: function (d, t, P, th) {
      if (th === 'cloud') { tone(d, t, 'triangle', 400 * P, 1100 * P, 0.16, 0.5); return 0.18; }
      tone(d, t, 'p25', 280 * P, 720 * P, 0.13, 0.35); return 0.15;
    },
    land: function (d, t, P, th) {
      if (th === 'datacenter') { // faux plancher métallique
        nz(d, t, 0.06, 0.4, 'bandpass', 2600, 0, 6); tone(d, t, 'square', 210 * P, 180 * P, 0.07, 0.15);
        tone(d, t, 'sine', 523 * P, 0, 0.18, 0.15); tone(d, t, 'sine', 1340 * P, 0, 0.12, 0.1); return 0.2;
      }
      if (th === 'firewall') { nz(d, t, 0.08, 0.5, 'lowpass', 600); nz(d, t + 0.02, 0.1, 0.12, 'highpass', 3000); return 0.15; }
      if (th === 'cloud') { nz(d, t, 0.18, 0.35, 'lowpass', 1400, 300); return 0.2; }
      if (th === 'board') { tone(d, t, 'sine', 190 * P, 120 * P, 0.08, 0.5); nz(d, t, 0.04, 0.3, 'bandpass', 900, 0, 2); return 0.1; }
      // moquette d'open space : « pouf » mat
      nz(d, t, 0.07, 0.5, 'lowpass', 380); tone(d, t, 'triangle', 95 * P, 50 * P, 0.08, 0.5); return 0.1;
    },
    pickup: function (d, t, P) { tone(d, t, 'p25', 660 * P, 0, 0.05, 0.3); tone(d, t + 0.05, 'p25', 990 * P, 0, 0.08, 0.3); return 0.14; },
    drop: function (d, t, P, th) {
      tone(d, t, 'triangle', 200 * P, 70 * P, 0.12, 0.6); nz(d, t, 0.06, 0.3, 'lowpass', th === 'datacenter' ? 2500 : 700);
      if (th === 'datacenter') tone(d, t, 'sine', 870 * P, 0, 0.15, 0.1);
      return 0.14;
    },
    throw: function (d, t, P) { nz(d, t, 0.16, 0.35, 'bandpass', 600, 2600, 2, 0.04); tone(d, t, 'p25', 420 * P, 200 * P, 0.1, 0.15); return 0.18; },
    hit: function (d, t, P, th) {
      nz(d, t, 0.07, 0.6, 'lowpass', 2500); tone(d, t, 'square', 220 * P, 60 * P, 0.09, 0.3);
      if (th === 'datacenter' || th === 'firewall') { tone(d, t, 'sine', 820 * P, 0, 0.2, 0.18); tone(d, t, 'sine', 1275 * P, 0, 0.16, 0.14); tone(d, t, 'sine', 2210 * P, 0, 0.1, 0.08); }
      return 0.22;
    },
    enemy_die: function (d, t, P) {
      tone(d, t, 'p25', 700 * P, 90 * P, 0.28, 0.3); nz(d, t + 0.05, 0.3, 0.35, 'lowpass', 3000, 200, 1, 0.02);
      tone(d, t + 0.1, 'sine', 1200 * P, 1800 * P, 0.1, 0.12); return 0.36;
    },
    hurt: function (d, t, P) {
      tone(d, t, 'square', 520 * P, 480 * P, 0.07, 0.25); tone(d, t + 0.07, 'square', 370 * P, 300 * P, 0.12, 0.25);
      nz(d, t, 0.05, 0.3, 'bandpass', 1500); return 0.2;
    },
    death: function (d, t, P) {
      var n = [392, 370, 349, 330];
      for (var i = 0; i < 4; i++) playNote(d, 'wah', n[i] * P, t + i * 0.28, i === 3 ? 0.8 : 0.22, 0.4);
      return 1.3;
    },
    franc: function (d, t, P) { tone(d, t, 'square', 988 * P, 0, 0.05, 0.22); tone(d, t + 0.05, 'square', 1319 * P, 0, 0.22, 0.22); return 0.28; },
    bundle: function (d, t, P) {
      var n = [1047, 1319, 1568, 2093];
      for (var i = 0; i < 4; i++) tone(d, t + i * 0.045, 'p25', n[i] * P, 0, 0.12, 0.2);
      nz(d, t, 0.25, 0.15, 'highpass', 4000, 0, 1); return 0.35;
    },
    contract: function (d, t, P) {
      SFX.stamp(d, t, P);
      [523, 784, 1047].forEach(function (f, i) { playNote(d, 'bell', f * P, t + 0.12 + i * 0.08, 0.3, 0.35); });
      return 0.8;
    },
    coffee: function (d, t, P) {
      var s = nz(d, t, 0.35, 0.3, 'bandpass', 400, 1400, 3, 0.05); void s;
      tone(d, t + 0.32, 'triangle', 300 * P, 520 * P, 0.25, 0.35, 0.05); return 0.6;
    },
    life: function (d, t, P) {
      [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { tone(d, t + i * 0.07, 'p25', f * P, 0, 0.12, 0.25); });
      return 0.55;
    },
    checkpoint: function (d, t, P) {
      nz(d, t, 0.45, 0.25, 'highpass', 2500, 5000, 0.7, 0.05);
      playNote(d, 'bell', 1568 * P, t + 0.4, 0.4, 0.35); playNote(d, 'bell', 2093 * P, t + 0.5, 0.5, 0.3); return 1.1;
    },
    spam: function (d, t, P) { // « pfft-ding »
      nz(d, t, 0.12, 0.45, 'bandpass', 2400, 700, 2, 0.01);
      playNote(d, 'bell', 1568 * P, t + 0.13, 0.2, 0.3); playNote(d, 'bell', 2349 * P, t + 0.19, 0.25, 0.2); return 0.6;
    },
    door_slam: function (d, t, P) {
      var c = d.context;
      nz(d, t, 0.25, 0.9, 'lowpass', 500, 150, 1); tone(d, t, 'sine', 90 * P, 38 * P, 0.25, 0.9);
      nz(d, t, 0.03, 0.5, 'highpass', 2000);
      // « boïng » de nez comique
      var o = c.createOscillator(), g = c.createGain(), t2 = t + 0.12;
      o.type = 'triangle'; o.frequency.setValueAtTime(260 * P, t2); o.frequency.exponentialRampToValueAtTime(620 * P, t2 + 0.12);
      o.frequency.setTargetAtTime(420 * P, t2 + 0.12, 0.2);
      g.gain.setValueAtTime(0.0001, t2); g.gain.linearRampToValueAtTime(0.5, t2 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.7);
      o.connect(g); g.connect(d); o.start(t2); o.stop(t2 + 0.75);
      lfo(c, t2, 16, 60 * P, o.frequency, 'sine', t2 + 0.75);
      return 0.9;
    },
    explosion: function (d, t, P) { // cartoon
      tone(d, t, 'sine', 160 * P, 40 * P, 0.25, 0.9);
      nz(d, t, 0.9, 0.8, 'lowpass', 3200, 150, 1.5, 0.005);
      tone(d, t, 'square', 110 * P, 30 * P, 0.6, 0.25);
      nz(d, t + 0.25, 0.4, 0.2, 'bandpass', 900, 300, 2); return 1.0;
    },
    punch: function (d, t, P) { nz(d, t, 0.06, 0.6, 'bandpass', 1100, 400, 1.2); tone(d, t, 'sine', 160 * P, 55 * P, 0.12, 0.8); return 0.15; },
    brawl: function (d, t, P) {
      var c = d.context;
      for (var i = 0; i < 9; i++) {
        var tt = t + i * 0.13 + Math.random() * 0.06;
        if (i % 3 === 2) { nz(d, tt, 0.05, 0.35, 'highpass', 3000); tone(d, tt, 'triangle', 700 * P, 300 * P, 0.1, 0.3); }
        else SFX.punch(d, tt, P * (0.8 + Math.random() * 0.4));
      }
      // cris synthétiques (« aïe ! », « ouille ! »)
      for (var k = 0; k < 3; k++) {
        var t3 = t + 0.1 + k * 0.38, f0 = (250 + Math.random() * 200) * P;
        var o = c.createOscillator(), bp = mkFilter(c, 'bandpass', 900 + k * 300, 4), g = c.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t3); o.frequency.linearRampToValueAtTime(f0 * 1.6, t3 + 0.08); o.frequency.exponentialRampToValueAtTime(f0 * 0.8, t3 + 0.25);
        bp.frequency.setValueAtTime(700, t3); bp.frequency.linearRampToValueAtTime(1500, t3 + 0.15);
        g.gain.setValueAtTime(0.0001, t3); g.gain.linearRampToValueAtTime(0.4, t3 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t3 + 0.26);
        o.connect(bp); bp.connect(g); g.connect(d); o.start(t3); o.stop(t3 + 0.28);
      }
      return 1.4;
    },
    splash: function (d, t, P, th) {
      if (th === 'cloud') nz(d, t, 0.5, 0.6, 'lowpass', 5000, 400, 1, 0.01);
      else { nz(d, t, 0.45, 0.5, 'bandpass', 3000, 800, 0.8, 0.01); nz(d, t + 0.05, 0.4, 0.25, 'highpass', 5000, 3000, 1); } // tickets papier
      for (var i = 0; i < 5; i++) { var f = (400 + Math.random() * 600) * P; tone(d, t + 0.15 + i * 0.07, 'sine', f, f * 2, 0.05, 0.15); }
      return 0.6;
    },
    bounce: function (d, t, P) {
      var c = d.context, o = tone(d, t, 'triangle', 150 * P, 650 * P, 0.3, 0.5);
      lfo(c, t, 20, 25 * P, o.frequency, 'sine', t + 0.32); return 0.32;
    },
    popup: function (d, t, P) {
      playNote(d, 'bell', 880 * P, t, 0.1, 0.35); playNote(d, 'bell', 1175 * P, t + 0.09, 0.3, 0.35); return 0.6;
    },
    rain: function (d, t, P) {
      for (var i = 0; i < 8; i++) nz(d, t + Math.random() * 0.4, 0.03, 0.2, 'bandpass', (2500 + Math.random() * 3000) * P, 0, 3);
      nz(d, t, 0.45, 0.08, 'highpass', 6000, 0, 0.7, 0.1); return 0.5;
    },
    zap: function (d, t, P) {
      var c = d.context, o = c.createOscillator(), bp = mkFilter(c, 'bandpass', 1500, 2), g = c.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(120 * P, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      o.connect(bp); bp.connect(g); g.connect(d); o.start(t); o.stop(t + 0.34);
      lfo(c, t, 55, 900 * P, o.frequency, 'square', t + 0.34);
      nz(d, t, 0.3, 0.3, 'highpass', 4000, 0, 1); return 0.35;
    },
    fan: function (d, t, P) { nz(d, t, 0.7, 0.4, 'bandpass', 300, 900, 1.2, 0.2); tone(d, t, 'sine', 60 * P, 70 * P, 0.7, 0.25, 0.2); return 0.75; },
    printer: function (d, t, P) {
      var c = d.context, o = c.createOscillator(), g = c.createGain(), am = c.createGain(), bp = mkFilter(c, 'bandpass', 1800, 3);
      o.type = 'square'; o.frequency.value = 1700 * P;
      am.gain.value = 0;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.35, t + 0.01); g.gain.setValueAtTime(0.35, t + 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(bp); bp.connect(am); am.connect(g); g.connect(d);
      lfo(c, t, 28, 1, am.gain, 'square', t + 0.62);
      o.start(t); o.stop(t + 0.62);
      tone(d, t + 0.6, 'triangle', 180 * P, 260 * P, 0.25, 0.3, 0.05); return 0.9;
    },
    keyboard: function (d, t, P) {
      var tt = t;
      for (var i = 0; i < 6; i++) { nz(d, tt, 0.025, 0.35, 'highpass', 2500 + Math.random() * 2000, 0, 1); tone(d, tt, 'square', 180 * P, 0, 0.01, 0.06); tt += 0.06 + Math.random() * 0.08; }
      return tt - t + 0.05;
    },
    phone: function (d, t, P) { // sonnerie de téléphone de bureau 90
      var c = d.context;
      for (var r = 0; r < 2; r++) {
        var t0 = t + r * 0.45, o = c.createOscillator(), g = c.createGain();
        o.type = 'square'; o.frequency.setValueAtTime(1300 * P, t0);
        lfo(c, t0, 20, 150 * P, o.frequency, 'square', t0 + 0.37);
        g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.18, t0 + 0.01); g.gain.setValueAtTime(0.18, t0 + 0.33); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.37);
        o.connect(g); g.connect(d); o.start(t0); o.stop(t0 + 0.38);
      }
      return 0.9;
    },
    select: function (d, t, P) { tone(d, t, 'p25', 880 * P, 0, 0.04, 0.25); return 0.05; },
    confirm: function (d, t, P) { tone(d, t, 'p25', 660 * P, 0, 0.06, 0.25); tone(d, t + 0.06, 'p25', 990 * P, 0, 0.12, 0.25); return 0.2; },
    cancel: function (d, t, P) { tone(d, t, 'p25', 440 * P, 0, 0.06, 0.25); tone(d, t + 0.06, 'p25', 300 * P, 0, 0.12, 0.25); return 0.2; },
    blip: function (d, t, P) { tone(d, t, 'square', (1000 + Math.random() * 200) * P, 0, 0.025, 0.08); return 0.03; },
    cash: function (d, t, P) { // ka-ching
      tone(d, t, 'square', 200 * P, 120 * P, 0.04, 0.3); nz(d, t, 0.04, 0.4, 'bandpass', 3000, 0, 2);
      nz(d, t + 0.04, 0.15, 0.2, 'lowpass', 1500, 400, 1);
      [2637, 3136, 4186].forEach(function (f) { tone(d, t + 0.1, 'sine', f * P, 0, 0.7, 0.2); });
      tone(d, t + 0.1, 'square', 1319 * P, 0, 0.3, 0.06);
      return 0.85;
    },
    refuse: function (d, t, P) { // buzzer « mêêh »
      var c = d.context, bp = mkFilter(c, 'bandpass', 800, 2), g = c.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.02); g.gain.setValueAtTime(0.5, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
      bp.connect(g); g.connect(d);
      [140, 147].forEach(function (f) {
        var o = c.createOscillator(); o.type = 'sawtooth';
        o.frequency.setValueAtTime(f * P, t); o.frequency.linearRampToValueAtTime(f * 0.9 * P, t + 0.6);
        o.connect(bp); o.start(t); o.stop(t + 0.67);
        lfo(c, t + 0.1, 8, 7 * P, o.frequency, 'sine', t + 0.67);
      });
      return 0.7;
    },
    powerup: function (d, t, P) {
      for (var i = 0; i < 10; i++) tone(d, t + i * 0.04, 'p25', (300 + i * 100) * P, (350 + i * 110) * P, 0.05, 0.22);
      return 0.45;
    },
    buy: function (d, t, P) { nz(d, t, 0.03, 0.3, 'bandpass', 2500, 0, 2); SFX.franc(d, t + 0.04, P * 1.12); return 0.35; },
    stamp: function (d, t, P) {
      nz(d, t, 0.1, 0.7, 'lowpass', 700, 200); tone(d, t, 'sine', 130 * P, 55 * P, 0.12, 0.8);
      nz(d, t, 0.02, 0.4, 'highpass', 3000); return 0.15;
    },
    whoosh: function (d, t, P) { nz(d, t, 0.18, 0.4, 'bandpass', 300 * P, 3000 * P, 1.5, 0.1); nz(d, t + 0.17, 0.18, 0.3, 'bandpass', 3000 * P, 400 * P, 1.5, 0.01); return 0.38; },
    crowd_laugh: function (d, t, P) {
      var c = d.context;
      for (var k = 0; k < 5; k++) {
        var t0 = t + Math.random() * 0.15, f = (170 + Math.random() * 200) * P, n = 5 + (Math.random() * 3 | 0), rate = 0.14 + Math.random() * 0.04;
        var o = c.createOscillator(), bp = mkFilter(c, 'bandpass', 700 + Math.random() * 600, 3), g = c.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t0); o.frequency.linearRampToValueAtTime(f * 0.8, t0 + n * rate);
        g.gain.setValueAtTime(0, t0);
        for (var i = 0; i < n; i++) {
          var ti = t0 + i * rate, v = 0.25 * (1 - i / (n + 2));
          g.gain.setValueAtTime(0, ti); g.gain.linearRampToValueAtTime(v, ti + 0.02); g.gain.linearRampToValueAtTime(0, ti + rate * 0.8);
        }
        o.connect(bp); bp.connect(g); g.connect(d); o.start(t0); o.stop(t0 + n * rate + 0.05);
        nz(d, t0, n * rate, 0.04, 'bandpass', 1500, 0, 1, 0.05);
      }
      return 1.5;
    },
    scooter: function (d, t, P) {
      var c = d.context, o = c.createOscillator(), lp = mkFilter(c, 'lowpass', 700, 2), g = c.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(70 * P, t); o.frequency.exponentialRampToValueAtTime(150 * P, t + 0.3);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.35, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      o.connect(lp); lp.connect(g); g.connect(d); o.start(t); o.stop(t + 0.42);
      lfo(c, t, 32, 0.2, g.gain, 'square', t + 0.42); return 0.42;
    }
  };

  function curTheme(o) {
    if (o && o.theme) return o.theme;
    try { if (G.Game && G.Game.level && G.Game.level.theme) return G.Game.level.theme; } catch (e) {}
    return null;
  }

  /* =====================================================================
     AMBIANCES
     ===================================================================== */
  var amb = null; // {name, g, srcs[], tick(t, d)}
  function loopNoise(c, dest, t) {
    var s = c.createBufferSource(); s.buffer = getNoise(c); s.loop = true; s.connect(dest); s.start(t, Math.random() * 0.9); return s;
  }
  var AMB = {
    openspace: function (c, out, t, S) {
      var bp = mkFilter(c, 'bandpass', 450, 0.9), g = mkGain(c, 0.35); bp.connect(g); g.connect(out);
      S.push(loopNoise(c, bp, t), lfo(c, t, 0.21, 0.12, g.gain));
      var bp2 = mkFilter(c, 'bandpass', 1100, 3), g2 = mkGain(c, 0.08); bp2.connect(g2); g2.connect(out);
      S.push(loopNoise(c, bp2, t), lfo(c, t, 3.3, 0.06, g2.gain), lfo(c, t, 0.4, 300, bp2.frequency));
      var lp = mkFilter(c, 'lowpass', 180, 0.7), g3 = mkGain(c, 0.5); lp.connect(g3); g3.connect(out); // clim
      S.push(loopNoise(c, lp, t));
      return function (tt, d) {
        if (Math.random() < 0.006) { for (var i = 0; i < 4; i++) nz(d, tt + i * 0.09 + Math.random() * 0.05, 0.02, 0.06, 'highpass', 3000); }
      };
    },
    datacenter: function (c, out, t, S) {
      var lp = mkFilter(c, 'lowpass', 260, 1), g = mkGain(c, 0.12); lp.connect(g); g.connect(out);
      var o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 50; o1.connect(lp); o1.start(t);
      var o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = 100; o2.connect(lp); o2.start(t);
      var bp = mkFilter(c, 'bandpass', 700, 0.6), g2 = mkGain(c, 0.3); bp.connect(g2); g2.connect(out); // ventilateurs
      S.push(o1, o2, loopNoise(c, bp, t), lfo(c, t, 0.13, 0.05, g2.gain));
      return function (tt, d) {
        if (Math.random() < 0.012) { var f = 1800 + Math.random() * 1600; tone(d, tt, 'sine', f, 0, 0.06, 0.05); if (Math.random() < 0.4) tone(d, tt + 0.1, 'sine', f * 1.25, 0, 0.06, 0.05); }
      };
    },
    firewall: function (c, out, t, S) {
      var lp = mkFilter(c, 'lowpass', 160, 0.8), g = mkGain(c, 0.55); lp.connect(g); g.connect(out);
      S.push(loopNoise(c, lp, t), lfo(c, t, 0.3, 0.15, g.gain));
      return function (tt, d) { // crépitement
        if (Math.random() < 0.25) nz(d, tt + Math.random() * 0.02, 0.008 + Math.random() * 0.015, 0.04 + Math.random() * 0.08, 'highpass', 1500 + Math.random() * 4000);
      };
    },
    cloud: function (c, out, t, S) {
      var bp = mkFilter(c, 'bandpass', 600, 1.5), g = mkGain(c, 0.35); bp.connect(g); g.connect(out); // vent
      S.push(loopNoise(c, bp, t), lfo(c, t, 0.09, 350, bp.frequency), lfo(c, t, 0.17, 0.2, g.gain));
      var hp = mkFilter(c, 'highpass', 5000, 0.7), g2 = mkGain(c, 0.05); hp.connect(g2); g2.connect(out); // pluie légère
      S.push(loopNoise(c, hp, t));
      return function (tt, d) { if (Math.random() < 0.08) nz(d, tt + Math.random() * 0.02, 0.02, 0.05, 'bandpass', 2000 + Math.random() * 4000, 0, 4); };
    },
    board: function (c, out, t, S) {
      var bp = mkFilter(c, 'bandpass', 350, 1.2), g = mkGain(c, 0.12); bp.connect(g); g.connect(out); // murmures
      S.push(loopNoise(c, bp, t), lfo(c, t, 2.7, 0.07, g.gain), lfo(c, t, 0.25, 0.05, g.gain));
      var st = { next: t + 0.3, n: 0 };
      return function (tt, d) { // horloge tic-tac
        if (st.next < tt - 1) st.next = tt + 0.1;
        while (st.next < tt + 0.12) { tone(d, st.next, 'sine', st.n % 2 ? 1600 : 2100, 0, 0.025, 0.12); nz(d, st.next, 0.01, 0.06, 'highpass', 4000); st.next += 1; st.n++; }
      };
    }
  };

  function startAmb(name) {
    if (!AC) return;
    var t = AC.currentTime;
    if (amb) {
      var old = amb; amb = null;
      try { old.g.gain.cancelScheduledValues(t); old.g.gain.setValueAtTime(old.g.gain.value, t); old.g.gain.linearRampToValueAtTime(0, t + 1.5); } catch (e) {}
      setTimeout(function () {
        old.srcs.forEach(function (s) { try { s.stop(); } catch (e) {} });
        try { old.g.disconnect(); } catch (e) {}
      }, 1700);
    }
    if (!name || !AMB[name]) return;
    var g = AC.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1.5); g.connect(ambBus);
    var srcs = [];
    var tk = AMB[name](AC, g, t, srcs);
    amb = { name: name, g: g, srcs: srcs, tick: tk };
  }
  function ambTick(ct) { if (amb && amb.tick && !muted) { try { amb.tick(ct + 0.05, amb.g); } catch (e) {} } }

  /* =====================================================================
     THÈME PERSONNALISÉ (MP3 du joueur)
     ===================================================================== */
  function customPlay() {
    if (!customEl || !customURL) return;
    customEl.muted = muted;
    if (muted || document.hidden) { try { customEl.pause(); } catch (e) {} return; }
    try { var p = customEl.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
  function customStop() { customActive = false; if (customEl) { try { customEl.pause(); } catch (e) {} } }

  /* =====================================================================
     VOIX OFF
     ===================================================================== */
  var synth = (typeof window !== 'undefined' && window.speechSynthesis) || null;
  var frVoice = null, voicesHooked = false, curSpeech = null;
  var MALE = /thomas|daniel|nicolas|henri|paul|mathieu|jacques|antoine|fabrice|reed|eddy|grandpa|rocko|male|homme|masculin/i;
  var FEMALE = /am[eé]lie|marie|audrey|aur[eé]lie|virginie|julie|c[eé]line|hortense|denise|female|femme|sandy|shelley|flo|grandma|chantal|jacqueline/i;
  function pickVoice() {
    if (!synth) return;
    try {
      var vs = synth.getVoices() || [], best = null, bs = -99;
      for (var i = 0; i < vs.length; i++) {
        var v = vs[i], lang = (v.lang || '').replace('_', '-');
        if (!/^fr/i.test(lang)) continue;
        var s = 0;
        if (/^fr-FR$/i.test(lang)) s += 4;
        if (MALE.test(v.name)) s += 3;
        if (FEMALE.test(v.name)) s -= 2;
        if (v.localService) s += 1;
        if (s > bs) { bs = s; best = v; }
      }
      frVoice = best;
    } catch (e) {}
  }
  function hookVoices() {
    if (voicesHooked || !synth) return;
    voicesHooked = true;
    pickVoice();
    try {
      if (synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice);
      else synth.onvoiceschanged = pickVoice;
    } catch (e) {}
  }
  function duck(on) {
    if (AC && musicDuck) {
      var t = AC.currentTime;
      try { musicDuck.gain.cancelScheduledValues(t); musicDuck.gain.setTargetAtTime(on ? 0.3 : 1, t, 0.15); } catch (e) {}
    }
    if (customEl) { try { customEl.volume = on ? 0.3 : 1; } catch (e) {} }
  }

  /* =====================================================================
     API PUBLIQUE
     ===================================================================== */
  var A = G.Audio = {};
  A.tracks = Object.keys(TRACKS);
  A.sfxList = Object.keys(SFX);
  A.ambiences = Object.keys(AMB);
  A.catchphrases = ['Ça, c\'est bien.', 'Ça, c\'est plutôt bon.'];

  Object.defineProperty(A, 'muted', {
    get: function () { return muted; },
    set: function (v) { A.setMuted(v); },
    enumerable: true
  });

  function applyMaster() {
    if (!AC || !master) return;
    try { var t = AC.currentTime; master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(muted ? 0 : VOL.master, t, 0.03); } catch (e) {}
  }

  function onVisibility() {
    try {
      if (document.hidden) {
        if (AC && AC.state === 'running') AC.suspend();
        if (customEl) customEl.pause();
        if (synth && synth.speaking) synth.pause();
      } else {
        if (AC && AC.state !== 'closed') { var p = AC.resume(); if (p && p.catch) p.catch(function () {}); }
        if (customActive) customPlay();
        if (synth) synth.resume();
      }
    } catch (e) {}
  }

  A.unlock = function () {
    try {
      if (!AC) {
        var Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return;
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
        AC = new Ctor();
        master = AC.createGain(); master.gain.value = muted ? 0 : VOL.master;
        comp = AC.createDynamicsCompressor();
        comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
        master.connect(comp); comp.connect(AC.destination);
        musicBus = mkGain(AC, VOL.music); musicDuck = mkGain(AC, 1); musicDuck.connect(musicBus); musicBus.connect(master);
        sfxBus = mkGain(AC, VOL.sfx); sfxBus.connect(master);
        ambBus = mkGain(AC, VOL.amb); ambBus.connect(master);
        getNoise(AC);
        timer = setInterval(tick, 25);
        if (wantTrack && !(customURL && CUSTOM_TRACKS[wantTrack])) startSeq(wantTrack);
        if (wantAmb) startAmb(wantAmb);
      }
      if (!listenersOn) {
        listenersOn = true;
        document.addEventListener('visibilitychange', onVisibility);
        hookVoices();
      }
      if (AC.state !== 'running' && !document.hidden) { var p = AC.resume(); if (p && p.catch) p.catch(function () {}); }
      // tampon silencieux (déverrouillage iOS)
      var b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.start(0);
      if (customActive) customPlay();
      if (synth && !speechWarm) {
        speechWarm = true;
        try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'fr-FR'; synth.speak(u); } catch (e) {}
      }
    } catch (e) {}
  };

  A.playMusic = function (track) {
    try {
      if (!TRACKS[track]) return;
      if (customURL && CUSTOM_TRACKS[track]) {
        wantTrack = track;
        if (seq.def) stopSeq(0.3);
        if (!customActive) { customActive = true; try { customEl.currentTime = 0; } catch (e) {} }
        customPlay();
        return;
      }
      if (customActive) customStop();
      if (wantTrack === track && (seq.name === track || !AC)) return;
      wantTrack = track;
      if (AC) startSeq(track);
    } catch (e) {}
  };
  A.stopMusic = function () {
    try { wantTrack = null; customStop(); stopSeq(0.3); } catch (e) {}
  };

  A.setCustomTheme = function (url) {
    try {
      customURL = url || null;
      if (customURL) {
        if (!customEl) {
          customEl = document.createElement('audio');
          customEl.loop = true; customEl.preload = 'auto';
          customEl.setAttribute('playsinline', ''); customEl.setAttribute('webkit-playsinline', '');
        }
        customEl.src = customURL;
        customEl.muted = muted;
        if (wantTrack && CUSTOM_TRACKS[wantTrack]) { var w = wantTrack; wantTrack = null; customActive = false; A.playMusic(w); }
      } else {
        var was = customActive; customStop();
        if (customEl) { try { customEl.removeAttribute('src'); customEl.load(); } catch (e) {} }
        if (was && wantTrack) { var w2 = wantTrack; wantTrack = null; A.playMusic(w2); }
      }
    } catch (e) {}
  };

  A.sfx = function (name, o) {
    try {
      if (!AC || muted || AC.state !== 'running') return;
      var fn = SFX[name]; if (!fn) return;
      o = o || {};
      var t = AC.currentTime;
      if (name === 'blip') { if (t - lastBlip < 0.03) return; lastBlip = t; }
      var P = o.pitch || 1, vol = o.vol == null ? 1 : o.vol;
      var v = newVoice(vol, 2.5);
      var dur = fn(v.g, t + 0.005, P, curTheme(o)) || 0.5;
      v.end = t + dur + 0.05;
    } catch (e) {}
  };

  A.setAmbience = function (theme) {
    try {
      theme = theme || null;
      if (theme === wantAmb && (!AC || (amb && amb.name === theme) || (!amb && !theme))) return;
      wantAmb = theme;
      if (AC) startAmb(theme);
    } catch (e) {}
  };

  A.setMuted = function (b) {
    muted = !!b;
    try {
      applyMaster();
      if (customEl) { customEl.muted = muted; if (customActive) { if (muted) customEl.pause(); else customPlay(); } }
      if (muted) A.stopSpeak();
    } catch (e) {}
  };

  A.setVolume = function (kind, v) { // extra : 'master','music','sfx','amb'
    if (!(kind in VOL)) return;
    VOL[kind] = G.clamp ? G.clamp(v, 0, 1) : v;
    try {
      if (!AC) return;
      if (kind === 'master') applyMaster();
      else ({ music: musicBus, sfx: sfxBus, amb: ambBus })[kind].gain.setTargetAtTime(VOL[kind], AC.currentTime, 0.05);
    } catch (e) {}
  };

  /* voix off grave ; o = {onend, rate, pitch}. onend est TOUJOURS appelé (sauf après stopSpeak). */
  A.speak = function (text, o) {
    o = o || {};
    text = String(text == null ? '' : text);
    A.stopSpeak();
    var rate = o.rate || 0.85;
    var est = 700 + text.length * 70 / rate;
    var tok = { cancelled: false, timer: null, done: false };
    function fin() {
      if (tok.done || tok.cancelled) return;
      tok.done = true; clearTimeout(tok.timer);
      if (curSpeech === tok) { curSpeech = null; duck(false); }
      if (typeof o.onend === 'function') { try { o.onend(); } catch (e) { console.error(e); } }
    }
    tok.fin = fin;
    curSpeech = tok;
    if (muted || !synth || typeof SpeechSynthesisUtterance === 'undefined' || !text.trim()) {
      tok.timer = setTimeout(fin, muted || !synth ? est : 50);
      return;
    }
    try {
      hookVoices(); if (!frVoice) pickVoice();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'fr-FR'; if (frVoice) u.voice = frVoice;
      u.pitch = o.pitch != null ? o.pitch : 0.3;
      u.rate = rate; u.volume = 1;
      u.onend = fin; u.onerror = fin;
      tok.u = u; // garde une référence (bug Safari : onend perdu si l'objet est collecté)
      duck(true);
      synth.speak(u);
      tok.timer = setTimeout(fin, est * 2 + 4000); // filet de sécurité
    } catch (e) {
      tok.timer = setTimeout(fin, est);
    }
  };

  A.stopSpeak = function () {
    try {
      if (curSpeech) { curSpeech.cancelled = true; clearTimeout(curSpeech.timer); curSpeech = null; }
      duck(false);
      if (synth && (synth.speaking || synth.pending)) synth.cancel();
    } catch (e) {}
  };

  /* phrase fétiche de Fabrice, voix de commercial enjouée (vente signée). Renvoie la phrase choisie. */
  A.catchphrase = function (o) {
    o = o || {};
    var list = A.catchphrases, txt = o.text || list[(Math.random() * list.length) | 0];
    try {
      if (muted || !synth || typeof SpeechSynthesisUtterance === 'undefined') return txt;
      hookVoices(); if (!frVoice) pickVoice();
      var u = new SpeechSynthesisUtterance(txt);
      u.lang = 'fr-FR'; if (frVoice) u.voice = frVoice;
      u.pitch = o.pitch != null ? o.pitch : 1.0;
      u.rate = o.rate || 1.05; u.volume = 1;
      var holder = { u: u };
      duck(true);
      u.onend = u.onerror = function () { holder.u = null; if (!curSpeech) duck(false); };
      setTimeout(function () { if (holder.u && !curSpeech) duck(false); }, 4000);
      synth.speak(u);
    } catch (e) {}
    return txt;
  };

  /* ---- outils de test : rendu hors-ligne d'une piste ou d'un bruitage ---- */
  A._renderOffline = function (what, secs, kind) {
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    var sr = 44100, c = new OAC(1, Math.ceil(sr * secs), sr);
    var m = c.createGain(); m.gain.value = VOL.master;
    var cp = c.createDynamicsCompressor();
    cp.threshold.value = -16; cp.knee.value = 10; cp.ratio.value = 4; cp.attack.value = 0.004; cp.release.value = 0.2;
    m.connect(cp); cp.connect(c.destination);
    if (kind === 'sfx') {
      var g = mkGain(c, VOL.sfx); g.connect(m);
      SFX[what](g, 0.01, 1, null);
    } else {
      var def = TRACKS[what], comp2 = compile(def), mb = mkGain(c, VOL.music); mb.connect(m);
      var t = 0.02, st = 0;
      while (t < secs) { playStep(def, comp2, st, t, mb); t += stepDur(def, st); st = (st + 1) % comp2.total; }
    }
    return c.startRendering().then(function (buf) {
      var d = buf.getChannelData(0), pk = 0, ss = 0;
      for (var i = 0; i < d.length; i++) { var a = Math.abs(d[i]); if (a > pk) pk = a; ss += d[i] * d[i]; }
      return { peak: pk, rms: Math.sqrt(ss / d.length) };
    });
  };
  A._info = function () {
    var r = {};
    Object.keys(TRACKS).forEach(function (k) {
      var d = TRACKS[k], c = compile(d), bars = c.total / 16;
      var bad = [];
      d.sec.forEach(function (S, i) {
        ['mel', 'mel2'].forEach(function (f) { if (S[f]) { var n = toks(d.ph[S[f]]).length; if (n !== S.bars * 8) bad.push(i + ':' + S[f] + '=' + n + '/' + S.bars * 8); } });
      });
      r[k] = { bars: bars, seconds: +(c.total * 60 / d.bpm / 4).toFixed(1), bad: bad };
    });
    return r;
  };
  A._state = function () { return { ctx: AC ? AC.state : null, track: seq.name, custom: customActive, amb: amb ? amb.name : null, voices: voices.length, voice: frVoice ? frVoice.name : null }; };
})();
