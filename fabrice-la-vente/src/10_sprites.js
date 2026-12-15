/* 10_sprites.js — FABRICE, LA VENTE : tout le pixel art dessiné par code + police bitmap 5×7.
   G.Sprites / G.Font. Pré-rendu dans des canvas hors-écran à G.Sprites.init(), puis drawImage. */
(function () {
  'use strict';
  var G = window.G = window.G || {};
  var S = G.Sprites = {};
  var F = G.Font = {};
  var inited = false;

  /* ================= utilitaires de dessin ================= */
  function mk(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'); g.imageSmoothingEnabled = false; c.g = g; return c;
  }
  function R(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }
  function P(g, x, y, col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
  function hex2rgb(h) {
    h = h.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  // ligne épaisse (tampons carrés)
  function L(g, x0, y0, x1, y1, w, col) {
    g.fillStyle = col;
    var dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy), 1), o = Math.floor(w / 2);
    for (var i = 0; i <= n; i++) {
      var x = Math.round(x0 + dx * i / n), y = Math.round(y0 + dy * i / n);
      g.fillRect(x - o, y - o, w, w);
    }
  }
  // ellipse pleine
  function E(g, cx, cy, rx, ry, col) {
    g.fillStyle = col;
    for (var y = -ry; y <= ry; y++) {
      var k = 1 - (y * y) / ((ry + 0.5) * (ry + 0.5)); if (k < 0) continue;
      var hw = Math.round(rx * Math.sqrt(k));
      g.fillRect(cx - hw, cy + y, hw * 2 + 1, 1);
    }
  }
  // matrice de caractères -> pixels
  function M(g, rows, pal, ox, oy) {
    for (var y = 0; y < rows.length; y++) {
      var r = rows[y];
      for (var x = 0; x < r.length; x++) {
        var c = pal[r[x]]; if (c) { g.fillStyle = c; g.fillRect(ox + x, oy + y, 1, 1); }
      }
    }
  }
  // contour sombre extérieur (style PC/Amiga 90)
  function outline(c, col, diag) {
    var w = c.width, h = c.height, g = c.g || c.getContext('2d');
    var tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h;
    var tg = tmp.getContext('2d', { willReadFrequently: true }); tg.drawImage(c, 0, 0);
    var d = tg.getImageData(0, 0, w, h), a = d.data, al = new Uint8Array(w * h), i, x, y;
    for (i = 0; i < w * h; i++) al[i] = a[i * 4 + 3] > 40 ? 1 : 0;
    var rgb = hex2rgb(col || '#0c0a14');
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      i = y * w + x; if (al[i]) continue;
      var n = (x > 0 && al[i - 1]) || (x < w - 1 && al[i + 1]) || (y > 0 && al[i - w]) || (y < h - 1 && al[i + w]);
      if (!n && diag) n = (x > 0 && y > 0 && al[i - w - 1]) || (x < w - 1 && y > 0 && al[i - w + 1]) || (x > 0 && y < h - 1 && al[i + w - 1]) || (x < w - 1 && y < h - 1 && al[i + w + 1]);
      if (n) { a[i * 4] = rgb[0]; a[i * 4 + 1] = rgb[1]; a[i * 4 + 2] = rgb[2]; a[i * 4 + 3] = 255; }
    }
    g.clearRect(0, 0, w, h); g.putImageData(d, 0, 0); return c;
  }
  function flipC(c) {
    var f = mk(c.width, c.height); f.g.translate(c.width, 0); f.g.scale(-1, 1); f.g.drawImage(c, 0, 0); return f;
  }
  // sprite = {c: canvas, f: miroir, ax, ay} ; ancrage bas-centre
  function spr(c, ax, ay, noFlip) { return { c: c, f: noFlip ? c : flipC(c), ax: ax, ay: ay }; }
  function blit(ctx, s, x, y, facing) {
    if (!s) return;
    ctx.drawImage(facing < 0 ? s.f : s.c, Math.round(x - (facing < 0 ? s.c.width - s.ax : s.ax)), Math.round(y - s.ay));
  }
  function now() { return (typeof performance !== 'undefined' ? performance.now() : Date.now()); }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0); }
  function md(n, m) { return ((n % m) + m) % m; }
  function shade(hexc, k) { // k>0 éclaircit, k<0 assombrit
    var c = hex2rgb(hexc), r = [];
    for (var i = 0; i < 3; i++) r[i] = Math.max(0, Math.min(255, Math.round(k > 0 ? c[i] + (255 - c[i]) * k : c[i] * (1 + k))));
    return 'rgb(' + r[0] + ',' + r[1] + ',' + r[2] + ')';
  }
  S._u = { mk: mk, R: R, P: P, L: L, E: E, M: M, outline: outline, flipC: flipC };

  /* ================= POLICE BITMAP 5×7 ================= */
  // Chaque glyphe : lignes '#'/'.', la ligne 0 = haut des majuscules. Les minuscules ont des jambages lignes 7-8.
  var GL = {
    'A': '.###.|#...#|#...#|#####|#...#|#...#|#...#', 'B': '####.|#...#|#...#|####.|#...#|#...#|####.',
    'C': '.###.|#...#|#....|#....|#....|#...#|.###.', 'D': '###..|#..#.|#...#|#...#|#...#|#..#.|###..',
    'E': '#####|#....|#....|####.|#....|#....|#####', 'F': '#####|#....|#....|####.|#....|#....|#....',
    'G': '.###.|#...#|#....|#.###|#...#|#...#|.####', 'H': '#...#|#...#|#...#|#####|#...#|#...#|#...#',
    'I': '.###.|..#..|..#..|..#..|..#..|..#..|.###.', 'J': '..###|...#.|...#.|...#.|...#.|#..#.|.##..',
    'K': '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', 'L': '#....|#....|#....|#....|#....|#....|#####',
    'M': '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#', 'N': '#...#|#...#|##..#|#.#.#|#..##|#...#|#...#',
    'O': '.###.|#...#|#...#|#...#|#...#|#...#|.###.', 'P': '####.|#...#|#...#|####.|#....|#....|#....',
    'Q': '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', 'R': '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
    'S': '.####|#....|#....|.###.|....#|....#|####.', 'T': '#####|..#..|..#..|..#..|..#..|..#..|..#..',
    'U': '#...#|#...#|#...#|#...#|#...#|#...#|.###.', 'V': '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..',
    'W': '#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.', 'X': '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
    'Y': '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..', 'Z': '#####|....#|...#.|..#..|.#...|#....|#####',
    '0': '.###.|#...#|#..##|#.#.#|##..#|#...#|.###.', '1': '..#..|.##..|..#..|..#..|..#..|..#..|.###.',
    '2': '.###.|#...#|....#|...#.|..#..|.#...|#####', '3': '#####|...#.|..#..|...#.|....#|#...#|.###.',
    '4': '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.', '5': '#####|#....|####.|....#|....#|#...#|.###.',
    '6': '..##.|.#...|#....|####.|#...#|#...#|.###.', '7': '#####|....#|...#.|..#..|.#...|.#...|.#...',
    '8': '.###.|#...#|#...#|.###.|#...#|#...#|.###.', '9': '.###.|#...#|#...#|.####|....#|...#.|.##..',
    'a': '.....|.....|.###.|....#|.####|#...#|.####', 'b': '#....|#....|#.##.|##..#|#...#|#...#|####.',
    'c': '.....|.....|.###.|#....|#....|#...#|.###.', 'd': '....#|....#|.##.#|#..##|#...#|#...#|.####',
    'e': '.....|.....|.###.|#...#|#####|#....|.###.', 'f': '..##.|.#..#|.#...|###..|.#...|.#...|.#...',
    'g': '.....|.....|.####|#...#|#...#|#...#|.####|....#|.###.', 'h': '#....|#....|#.##.|##..#|#...#|#...#|#...#',
    'i': '..#..|.....|.##..|..#..|..#..|..#..|.###.', 'j': '...#.|.....|..##.|...#.|...#.|...#.|...#.|#..#.|.##..',
    'k': '#....|#....|#..#.|#.#..|##...|#.#..|#..#.', 'l': '.##..|..#..|..#..|..#..|..#..|..#..|.###.',
    'm': '.....|.....|##.#.|#.#.#|#.#.#|#.#.#|#.#.#', 'n': '.....|.....|#.##.|##..#|#...#|#...#|#...#',
    'o': '.....|.....|.###.|#...#|#...#|#...#|.###.', 'p': '.....|.....|####.|#...#|#...#|#...#|####.|#....|#....',
    'q': '.....|.....|.####|#...#|#...#|#...#|.####|....#|....#', 'r': '.....|.....|#.##.|##..#|#....|#....|#....',
    's': '.....|.....|.####|#....|.###.|....#|####.', 't': '.#...|.#...|###..|.#...|.#...|.#..#|..##.',
    'u': '.....|.....|#...#|#...#|#...#|#..##|.##.#', 'v': '.....|.....|#...#|#...#|#...#|.#.#.|..#..',
    'w': '.....|.....|#...#|#...#|#.#.#|#.#.#|.#.#.', 'x': '.....|.....|#...#|.#.#.|..#..|.#.#.|#...#',
    'y': '.....|.....|#...#|#...#|#...#|#...#|.####|....#|.###.', 'z': '.....|.....|#####|...#.|..#..|.#...|#####',
    'ı': '.....|.....|.##..|..#..|..#..|..#..|.###.',
    '.': '.....|.....|.....|.....|.....|.....|..#..', ',': '.....|.....|.....|.....|.....|.....|..#..|.#...',
    ':': '.....|.....|..#..|.....|.....|..#..|.....', ';': '.....|.....|..#..|.....|.....|..#..|.#...',
    '!': '..#..|..#..|..#..|..#..|..#..|.....|..#..', '?': '.###.|#...#|....#|...#.|..#..|.....|..#..',
    '%': '##..#|##..#|...#.|..#..|.#...|#..##|#..##', '-': '.....|.....|.....|.###.', '+': '.....|..#..|..#..|#####|..#..|..#..',
    '/': '....#|....#|...#.|..#..|.#...|#....|#....', '(': '...#.|..#..|.#...|.#...|.#...|..#..|...#.',
    ')': '.#...|..#..|...#.|...#.|...#.|..#..|.#...', "'": '..#..|..#..|.#...', '’': '...#.|...#.|..#..', '‘': '..#..|.#...|.#...',
    '"': '.#.#.|.#.#.', '“': '..#.#|.#.#.|.#.#.', '”': '.#.#.|.#.#.|#.#..', '*': '.....|..#..|#.#.#|.###.|#.#.#|..#..',
    '…': '.....|.....|.....|.....|.....|.....|#.#.#', '=': '.....|.....|#####|.....|#####', '_': '.....|.....|.....|.....|.....|.....|.....|#####',
    '#': '.#.#.|#####|.#.#.|.#.#.|#####|.#.#.', '&': '.##..|#..#.|#.#..|.#...|#.#.#|#..#.|.##.#',
    '@': '.###.|#...#|#.###|#.#.#|#.###|#....|.###.', '<': '...#.|..#..|.#...|#....|.#...|..#..|...#.',
    '>': '.#...|..#..|...#.|....#|...#.|..#..|.#...', '[': '.###.|.#...|.#...|.#...|.#...|.#...|.###.',
    ']': '.###.|...#.|...#.|...#.|...#.|...#.|.###.', '°': '.##..|#..#.|.##..', '$': '..#..|.####|#.#..|.###.|..#.#|####.|..#..',
    '–': '.....|.....|.....|#####', '—': '.....|.....|.....|#####', '·': '.....|.....|.....|..#..', '|': '..#..|..#..|..#..|..#..|..#..|..#..|..#..',
    '«': '.....|..#.#|.#.#.|#.#..|.#.#.|..#.#', '»': '.....|#.#..|.#.#.|..#.#|.#.#.|#.#..',
    '€': '..###|.#...|####.|.#...|####.|.#...|..###', '^': '..#..|.#.#.', '~': '.....|.....|.#..#|#.##.',
    'œ': '......|......|.#.##.|#.#..#|#.####|#.#...|.#.###', 'Œ': '.#####|#.#...|#.#...|#.####|#.#...|#.#...|.#####',
    '♥': '.....|.#.#.|#####|#####|.###.|..#..', '♪': '..##.|..#.#|..#..|..#..|.##..|###..', '→': '.....|..#..|...#.|#####|...#.|..#..',
    '←': '.....|..#..|.#...|#####|.#...|..#..', '★': '..#..|..#..|#####|.###.|.#.#.|#...#', '✓': '.....|....#|...#.|#.#..|.#...',
    ' ': '', ' ': '', ' ': '', ' ': ''
  };
  var ACC = { // accents : lignes relatives au haut de la lettre de base (-2,-1)
    acute: ['...#.', '..#..'], grave: ['.#...', '..#..'], circ: ['..#..', '.#.#.'], diae: ['.....', '.#.#.'], ring: ['..#..', '.#.#.']
  };
  var COMPOSE = { // char : [base, accent]
    'é': ['e', 'acute'], 'è': ['e', 'grave'], 'ê': ['e', 'circ'], 'ë': ['e', 'diae'], 'à': ['a', 'grave'], 'â': ['a', 'circ'], 'ä': ['a', 'diae'],
    'á': ['a', 'acute'], 'î': ['ı', 'circ'], 'ï': ['ı', 'diae'], 'í': ['ı', 'acute'], 'ì': ['ı', 'grave'], 'ô': ['o', 'circ'], 'ö': ['o', 'diae'], 'ó': ['o', 'acute'], 'ò': ['o', 'grave'],
    'ù': ['u', 'grave'], 'û': ['u', 'circ'], 'ü': ['u', 'diae'], 'ú': ['u', 'acute'], 'ÿ': ['y', 'diae'], 'ñ': ['n', 'tilde'],
    'É': ['E', 'acute'], 'È': ['E', 'grave'], 'Ê': ['E', 'circ'], 'Ë': ['E', 'diae'], 'À': ['A', 'grave'], 'Â': ['A', 'circ'], 'Ä': ['A', 'diae'],
    'Î': ['I', 'circ'], 'Ï': ['I', 'diae'], 'Ô': ['O', 'circ'], 'Ö': ['O', 'diae'], 'Ù': ['U', 'grave'], 'Û': ['U', 'circ'], 'Ü': ['U', 'diae'],
    'ç': ['c', 'cedil'], 'Ç': ['C', 'cedil']
  };
  ACC.tilde = ['.....', '.#.##'];
  var FONT = null; // {atlas canvas blanc, map char->{sx,w,adv}}
  var FH = 12, FTOP = 3; // atlas : hauteur 12 (lignes -3..8)
  function buildFont() {
    var chars = Object.keys(GL).concat(Object.keys(COMPOSE)), map = {}, x = 0;
    chars.push('�');
    var atlas = mk(chars.length * 8, FH), g = atlas.g; g.fillStyle = '#fff';
    function put(rows, ox, oy) {
      for (var r = 0; r < rows.length; r++) for (var c = 0; c < rows[r].length; c++) if (rows[r][c] === '#') g.fillRect(ox + c, oy + r, 1, 1);
    }
    chars.forEach(function (ch) {
      var w = 5, adv = 6;
      if (ch === '�') { put(['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], x, FTOP); }
      else if (COMPOSE[ch]) {
        var b = COMPOSE[ch], rows = GL[b[0]].split('|');
        put(rows, x, FTOP);
        if (b[1] === 'cedil') put(['..#..', '.##..'], x, FTOP + 7);
        else {
          var upper = b[0] === b[0].toUpperCase() && b[0] !== 'ı';
          put(ACC[b[1]], x, FTOP + (upper ? -2 : -1)); // minuscules : x-height ligne 2, accent lignes -1..0
        }
      } else {
        var rr = GL[ch].split('|');
        if (rr.length === 1 && rr[0] === '') { w = 0; adv = (ch === ' ' || ch === ' ') ? 6 : 3; }
        else { w = rr[0].length; if (w > 5) adv = w + 1; put(rr, x, FTOP); }
      }
      map[ch] = { sx: x, w: Math.max(w, 1), adv: adv }; x += 8;
    });
    FONT = { atlas: atlas, map: map, tints: {} };
  }
  function tinted(col) {
    var t = FONT.tints[col]; if (t) return t;
    var a = FONT.atlas; t = mk(a.width, a.height);
    t.g.drawImage(a, 0, 0); t.g.globalCompositeOperation = 'source-in'; t.g.fillStyle = col; t.g.fillRect(0, 0, a.width, a.height);
    FONT.tints[col] = t; return t;
  }
  function glyph(ch) {
    var m = FONT.map[ch]; if (m) return m;
    // repli : on retire les diacritiques, sinon « ? » encadré
    var base = ch.normalize ? ch.normalize('NFD').replace(/[̀-ͯ]/g, '') : ch;
    if (base && base !== ch && FONT.map[base[0]]) return (FONT.map[ch] = FONT.map[base[0]]);
    if (ch === '\t') return FONT.map[' '];
    return FONT.map['�'];
  }
  F.lineHeight = function (scale) { return 9 * (scale || 1); };
  F.measure = function (text, scale) {
    if (!FONT) buildFont(); scale = scale || 1; text = String(text == null ? '' : text);
    var best = 0, w = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i]; if (ch === '\n') { best = Math.max(best, w); w = 0; continue; }
      w += glyph(ch).adv;
    }
    best = Math.max(best, w);
    return Math.max(0, best - 1) * scale; // pas d'espace final
  };
  F.wrap = function (text, maxWidth, scale) {
    scale = scale || 1; text = String(text == null ? '' : text);
    var out = [];
    text.split('\n').forEach(function (para) {
      if (!maxWidth) { out.push(para); return; }
      var words = para.split(' '), line = '';
      words.forEach(function (wd) {
        var cand = line ? line + ' ' + wd : wd;
        if (F.measure(cand, scale) <= maxWidth || !line) {
          if (!line && F.measure(wd, scale) > maxWidth) { // mot trop long : coupe dure
            var part = '';
            for (var i = 0; i < wd.length; i++) {
              if (F.measure(part + wd[i], scale) > maxWidth && part) { out.push(part); part = ''; }
              part += wd[i];
            }
            line = part;
          } else line = cand;
        } else { out.push(line); line = wd; if (F.measure(wd, scale) > maxWidth) { out.push(line); line = ''; } }
      });
      out.push(line);
    });
    return out;
  };
  function drawLine(ctx, line, x, y, scale, atlas) {
    var cx = x;
    for (var i = 0; i < line.length; i++) {
      var m = glyph(line[i]);
      if (m.w && line[i] !== ' ') ctx.drawImage(atlas, m.sx, 0, m.w, FH, cx, y - FTOP * scale, m.w * scale, FH * scale);
      cx += m.adv * scale;
    }
  }
  // o = {color, align, scale, shadow, maxWidth} ; renvoie la largeur max dessinée. Gère '\n'.
  F.draw = function (ctx, text, x, y, o) {
    if (!FONT) buildFont(); o = o || {};
    var scale = o.scale || 1, col = o.color || '#fff', sh = o.shadow || null;
    var lines = (o.maxWidth || String(text).indexOf('\n') >= 0) ? F.wrap(text, o.maxWidth, scale) : [String(text == null ? '' : text)];
    var atlas = tinted(col), satlas = sh ? tinted(sh) : null, maxw = 0;
    x = Math.round(x); y = Math.round(y);
    for (var i = 0; i < lines.length; i++) {
      var w = F.measure(lines[i], scale), lx = x;
      if (o.align === 'center') lx = Math.round(x - w / 2); else if (o.align === 'right') lx = x - w;
      var ly = y + i * 9 * scale;
      if (satlas) drawLine(ctx, lines[i], lx + scale, ly + scale, scale, satlas);
      drawLine(ctx, lines[i], lx, ly, scale, atlas);
      if (w > maxw) maxw = w;
    }
    return maxw;
  };

  /* ================= HÉROS : FABRICE ================= */
  // Palette échantillonnée sur les planches de référence.
  var PAL = {
    out: '#0c0a14',
    skin: '#fca476', skinL: '#fcc29a', skinS: '#df7841', skinD: '#a7564a',
    hairL: '#e2d8d2', hair: '#b69e96', hairS: '#7c6e74', hairD: '#4c4048',
    eye: '#3c7ee6', teeth: '#ffffff', mouth: '#6e1c1c',
    shoe: '#16141c', shoeL: '#4a4656',
    belt: '#101014', buckle: '#d8dce4',
    case: '#433b4c', caseL: '#615a68', caseD: '#201d2e', clasp: '#d8dce4',
    sc: '#2e2a38', scL: '#4c4658', scD: '#17151d', red: '#e8261a', redD: '#9c1810', tire: '#121016', hub: '#8c8694',
    light: '#f8fafb'
  };
  var SUITS = {
    navy: { j: '#2d2f56', jL: '#45477a', jS: '#1f2040', jD: '#141428', shirt: '#fbfbf9', shirtS: '#bfc2d6', cuff: '#fbfbf9' },
    white: { j: '#e8e4d6', jL: '#fffcf0', jS: '#bfb8a6', jD: '#8e8676', shirt: '#cfe0fa', shirtS: '#93abd2', cuff: '#cfe0fa' }
  };
  var HEADPAL = {
    'H': PAL.hairL, 'h': PAL.hair, 'g': PAL.hairS, 'd': PAL.hairD, 's': PAL.skin, 'l': PAL.skinL, 'k': PAL.skinS, 'r': PAL.skinD,
    'e': PAL.eye, 'w': PAL.teeth, 'm': PAL.mouth, 'n': '#1a1418', 'b': '#6a4038', 'x': '#2a1a20', 'o': '#f6d0b0', '*': '#ffe14a'
  };
  // têtes de profil 3/4 (regard à droite), 10×11
  var HEADS = {
    smile: ['...hHHh...', '.hhHHHHhh.', 'ghhhhHhHHh', 'gghhlllhh.', 'ggkslllll.', 'grkslbbslb', '.gkslwesll', '..ksllllkl', '..ksnwwwn.', '...kskkk..', '....kk....'],
    blink: ['...hHHh...', '.hhHHHHhh.', 'ghhhhHhHHh', 'gghhlllhh.', 'ggkslllll.', 'grkslbbslb', '.gkslbbbll', '..ksllllkl', '..ksnwwwn.', '...kskkk..', '....kk....'],
    grin: ['...hHHh...', '.hhHHHHhh.', 'ghhhhHhHHh', 'gghhlllhh.', 'ggkslllll.', 'grkslbbslb', '.gkslbbbll', '..ksllllkl', '..knwwwwn.', '...knwwnk.', '....kk....'],
    hurt: ['h..H.h.H..', '.hhH.HH.h.', 'ghhhhHhHHh', 'gghhlllhh.', 'ggkslllll.', 'grkslbbslb', '.gkslxlxll', '..ksllllkl', '..ksnnnnn.', '...kwwwk..', '....kk....'],
    dead: ['...hHHh...', '.hhHHHHhh.', 'ghhhhHhHHh', 'gghhlllhh.', 'ggkslllll.', 'grkslxlxll', '.gksllxlll', '..kslxlxkl', '..ksllnnl.', '...kskkk..', '....kk....'],
    effort: ['...hHHh...', '.hhHHHHhh.', 'ghhhhHhHHh', 'gghhlllhh.', 'ggkslllll.', 'grkslbbslb', '.gkslwesll', '..ksllllkl', '..kslnnnl.', '...kknkk..', '....kk....']
  };
  // nez qui dépasse (dessiné en plus, colonne 10)
  function drawHead(g, x, y, face) {
    M(g, HEADS[face] || HEADS.smile, HEADPAL, x, y);
    
  }
  // membre en deux segments (épaule/hanche -> coude/genou -> main/pied)
  function limb(g, a, b, c, w, col, colL) {
    L(g, a[0], a[1], b[0], b[1], w, col); L(g, b[0], b[1], c[0], c[1], w, col);
    if (colL) { L(g, a[0] + 1, a[1], b[0] + 1, b[1] - 1, 1, colL); }
  }
  function shoe(g, ax, ay, dark) {
    R(g, ax - 1, ay, 5, 2, PAL.shoe); R(g, ax, ay, 2, 1, dark ? PAL.shoe : PAL.shoeL);
  }
  function hand(g, x, y) { R(g, x - 1, y - 1, 2, 2, PAL.skin); P(g, x, y - 1, PAL.skinL); }
  var WHEEL = ['..ttt..', '.trrrt.', 'trdddrt', 'trdhdrt', 'trdddrt', '.trrrt.', '..ttt..'];
  function wheel(g, cx, cy, ph) {
    M(g, WHEEL, { t: PAL.tire, r: PAL.redD, d: '#2a2632', h: PAL.hub }, cx - 3, cy - 3);
    var sp = [[0, -2], [2, 0], [0, 2], [-2, 0]][ph & 3];
    P(g, cx + sp[0], cy + sp[1], PAL.red); P(g, cx - sp[0], cy - sp[1], PAL.red);
    var sp2 = [[1, -1], [1, 1], [-1, 1], [-1, -1]][ph & 3]; P(g, cx + sp2[0], cy + sp2[1], '#5a5462');
  }
  // trottinette électrique ; (bx,by) = point bas-gauche de référence (sol = by)
  function scooter(g, ox, oy, ph) {
    var gy = oy; // ligne du sol (bas des roues)
    L(g, ox + 32, gy - 4, ox + 29, gy - 25, 2, PAL.sc);            // colonne
    L(g, ox + 33, gy - 5, ox + 30, gy - 24, 1, PAL.scL);
    L(g, ox + 32, gy - 4, ox + 31, gy - 10, 2, PAL.red);           // bas de colonne rouge
    R(g, ox + 26, gy - 25, 7, 2, PAL.sc); R(g, ox + 26, gy - 25, 7, 1, PAL.scL); R(g, ox + 26, gy - 25, 2, 2, PAL.scD); // guidon en T
    R(g, ox + 31, gy - 20, 2, 2, PAL.light);                       // phare
    R(g, ox + 10, gy - 7, 21, 2, PAL.sc); R(g, ox + 10, gy - 7, 21, 1, PAL.scL); // plateau
    P(g, ox + 14, gy - 5, PAL.red); R(g, ox + 15, gy - 5, 12, 1, PAL.scD);
    L(g, ox + 29, gy - 6, ox + 32, gy - 4, 2, PAL.sc);
    R(g, ox + 7, gy - 7, 5, 1, PAL.red); R(g, ox + 6, gy - 6, 2, 2, PAL.red); P(g, ox + 6, gy - 6, '#ff8a7a'); // garde-boue + feu
    R(g, ox + 30, gy - 7, 4, 1, PAL.red);
    wheel(g, ox + 11, gy - 3, ph); wheel(g, ox + 32, gy - 3, ph);
  }
  function glow(g, x, y) { // halo du phare (après contour)
    g.fillStyle = 'rgba(255,255,230,0.55)'; g.fillRect(x, y, 1, 2); g.fillStyle = 'rgba(255,255,230,0.25)'; g.fillRect(x + 1, y - 1, 1, 4);
  }
  function torso(g, hip, sh, su, opt) {
    // colonne veste de largeur 7 interpolée de la hanche aux épaules
    var y0 = sh[1], y1 = hip[1];
    for (var y = y0; y <= y1 + 2; y++) {
      var t = (y - y0) / Math.max(1, (y1 - y0)), cx = Math.round(sh[0] + (hip[0] - sh[0]) * Math.min(1, t));
      var w0 = cx - 3, w = 7;
      if (y === y0) { w0 += 1; w -= 2; }
      if (y > y1) { w0 = cx - 3; w = 4; } // pan de veste à l'arrière
      R(g, w0, y, w, 1, su.j);
      P(g, w0, y, su.jS);
      if (y <= y1) {
        // chemise blanche visible (veste ouverte), col ouvert
        if (y < y1 - 1) { R(g, cx + 1, y, 2, 1, su.shirt); if (y > y0 + 2) P(g, cx + 1, y, su.shirtS); }
        P(g, cx + 3, y, su.jL); // revers
        if (y === y0 + 1 || y === y0) P(g, cx + 2, y, su.shirt);
      }
      if (y === y1 - 1) { R(g, cx - 2, y, 5, 1, PAL.belt); P(g, cx + 2, y, PAL.buckle); }
    }
    // col de chemise + cou
    R(g, sh[0] + 1, y0 - 2, 2, 2, PAL.skinS);
    P(g, sh[0] + 3, y0 - 1, su.shirt); P(g, sh[0], y0 - 1, su.shirt);
  }
  function bag(g, x, y, strapFrom) {
    if (strapFrom) L(g, strapFrom[0], strapFrom[1], x + 4, y, 1, PAL.belt);
    R(g, x, y, 6, 5, PAL.case); R(g, x, y, 6, 1, PAL.caseL); R(g, x, y + 4, 6, 1, PAL.caseD);
    P(g, x + 3, y + 1, PAL.clasp);
  }
  function bagHand(g, hx, hy) { // mallette tenue à la main (poignée en haut)
    R(g, hx - 1, hy, 3, 1, PAL.caseD);
    R(g, hx - 4, hy + 1, 8, 6, PAL.case); R(g, hx - 4, hy + 1, 8, 1, PAL.caseL); R(g, hx - 4, hy + 6, 8, 1, PAL.caseD);
    P(g, hx, hy + 3, PAL.clasp);
  }

  // Pose : coordonnées dans un canvas 44×50, sol = ligne 49, centre du corps x=20, regard à droite.
  var HW = 44, HH = 50, HAX = 20;
  function heroCanvas(suitName, p) {
    var su = SUITS[suitName] || SUITS.navy, c = mk(HW, HH), g = c.g, b = p.bob || 0;
    function o(pt) { return [pt[0], pt[1] + b]; }
    var hip = o(p.hip || [18, 28]), sh = o(p.sh || [21, 18]), head = o(p.head || [18, 8]);
    if (p.scooter !== false) scooter(g, 0, 49 + (p.scY || 0), p.wheel || 0);
    // bras arrière
    var bs = [sh[0] - 1, sh[1] + 1];
    if (p.backArm) limb(g, bs, o(p.backArm[0]), o(p.backArm[1]), 2, su.jS);
    if (p.backArm) hand(g, o(p.backArm[1])[0], o(p.backArm[1])[1]);
    // jambe arrière puis avant (largeur 3, pantalon)
    var kneeB = o(p.kneeB || [20, 34]), footB = p.footB || [16, 41], kneeF = o(p.kneeF || [24, 34]), footF = p.footF || [22, 41];
    limb(g, [hip[0] - 1, hip[1]], kneeB, [footB[0], footB[1] - 1], 2, su.jS);
    shoe(g, footB[0], footB[1] - 1, true);
    limb(g, [hip[0] + 1, hip[1]], kneeF, [footF[0], footF[1] - 1], 3, su.j, su.jL);
    shoe(g, footF[0], footF[1] - 1);
    torso(g, hip, sh, su);
    // mallette en bandoulière
    if (p.bag !== false && p.bag !== 'hand' && p.bag !== 'up') bag(g, hip[0] - 7, hip[1] - 4, [sh[0] + 2, sh[1]]);
    drawHead(g, head[0], head[1], p.face || 'smile');
    // bras avant (par-dessus le guidon)
    var fs = [sh[0] + 1, sh[1] + 1];
    if (p.frontArm) {
      limb(g, fs, o(p.frontArm[0]), o(p.frontArm[1]), 2, su.j, su.jL);
      var hf = o(p.frontArm[1]); P(g, hf[0] - 1, hf[1], su.cuff); hand(g, hf[0], hf[1]);
      if (p.bag === 'hand') bagHand(g, hf[0], hf[1] + 1);
      if (p.bag === 'up') bagHand(g, hf[0], hf[1] - 8);
    }
    if (p.extra) p.extra(g, b);
    outline(c, PAL.out);
    if (p.scooter !== false) glow(g, 34, 49 - 20 + (p.scY || 0));
    return c;
  }
  var RIDE = { hip: [18, 28], sh: [22, 18], head: [19, 8], kneeB: [21, 34], footB: [16, 41], kneeF: [25, 34], footF: [22, 41],
    backArm: [[24, 24], [28, 24]], frontArm: [[26, 24], [30, 24]] };
  function pose(base, over) { var r = {}, k; for (k in base) r[k] = base[k]; for (k in over) r[k] = over[k]; return r; }
  function speedLines(g, b, ph) {
    var ys = [24, 31, 37];
    for (var i = 0; i < 3; i++) { var l = 3 + ((ph + i) % 3) * 2; R(g, 2 + ((ph + i) % 2), ys[i] + b, l, 1, 'rgba(200,210,240,0.55)'); }
  }
  function buildHero() {
    var H = {};
    ['navy', 'white'].forEach(function (sn) {
      var A = H[sn] = {};
      function add(name, p) { (A[name] = A[name] || []).push(spr(heroCanvas(sn, p), HAX, HH)); }
      var IDLE = pose(RIDE, { hip: [18, 27], sh: [20, 17], head: [17, 7], kneeB: [19, 34], kneeF: [23, 34],
        backArm: [[22, 23], [28, 24]], frontArm: [[24, 23], [30, 24]] });
      var IDLE2 = { bob: 1, kneeB: [20, 34], kneeF: [24, 34], backArm: [[22, 22], [28, 23]], frontArm: [[24, 22], [30, 23]] };
      add('idle', IDLE); add('idle', pose(IDLE, IDLE2));
      add('idle_blink', pose(IDLE, { face: 'blink' })); add('idle_blink', pose(pose(IDLE, IDLE2), { face: 'blink' }));
      for (var i = 0; i < 4; i++) {
        (function (i) {
          var u = (i & 1);
          add('ride', pose(RIDE, { bob: u, wheel: i, kneeB: [21, 34 - u], kneeF: [25, 34 - u], backArm: [[24, 24 - u], [28, 24 - u]], frontArm: [[26, 24 - u], [30, 24 - u]],
            extra: function (g, b) { speedLines(g, b, i); } }));
        })(i);
      }
      var JUMP = pose(RIDE, { hip: [18, 26], sh: [22, 16], head: [19, 6], kneeB: [23, 31], kneeF: [27, 31], scY: -3, footB: [17, 38], footF: [23, 38],
        backArm: [[24, 21], [28, 21]], frontArm: [[26, 21], [30, 21]] });
      add('jump', JUMP);
      add('fall', pose(RIDE, { hip: [18, 27], sh: [21, 17], head: [18, 6], kneeB: [20, 34], kneeF: [24, 34], face: 'effort',
        backArm: [[23, 20], [28, 23]], frontArm: [[25, 20], [30, 23]] }));
      var CARRY = pose(IDLE, { backArm: [[15, 11], [15, 4]], frontArm: [[25, 11], [25, 4]], sh: [20, 17], head: [16, 7] });
      add('carry_idle', CARRY); add('carry_idle', pose(CARRY, { bob: 1, kneeB: [20, 34], kneeF: [24, 34] }));
      for (i = 0; i < 4; i++) add('carry_ride', pose(CARRY, { bob: (i & 1), wheel: i, kneeB: [20, 34 - (i & 1)], kneeF: [24, 34 - (i & 1)] }));
      add('carry_jump', pose(CARRY, { kneeB: [22, 31], kneeF: [26, 31], scY: -3, footB: [17, 38], footF: [23, 38], hip: [18, 26], sh: [20, 16], head: [16, 6],
        backArm: [[15, 10], [15, 3]], frontArm: [[25, 10], [25, 3]] }));
      add('throw', pose(RIDE, { face: 'effort', frontArm: [[28, 17], [35, 15]], backArm: [[18, 22], [14, 24]], sh: [23, 18], head: [20, 8] }));
      add('throw', pose(RIDE, { frontArm: [[28, 20], [34, 21]], backArm: [[22, 23], [28, 24]] }));
      add('hurt', pose(IDLE, { face: 'hurt', hip: [17, 27], sh: [17, 17], head: [13, 7], frontArm: [[22, 12], [25, 8]], backArm: [[13, 13], [11, 8]], kneeF: [22, 34], kneeB: [18, 34] }));
      add('hurt', pose(IDLE, { face: 'hurt', bob: 1, hip: [17, 27], sh: [16, 17], head: [12, 7], frontArm: [[21, 11], [23, 6]], backArm: [[12, 12], [9, 9]], kneeF: [22, 34], kneeB: [18, 34] }));
      var CROUCH = pose(RIDE, { hip: [17, 33], sh: [22, 25], head: [20, 15], kneeB: [22, 34], kneeF: [26, 34],
        backArm: [[25, 30], [28, 24]], frontArm: [[27, 30], [30, 24]] });
      add('crouch', CROUCH);
      var WIN = pose(IDLE, { face: 'grin', bag: 'up', frontArm: [[27, 14], [29, 9]], backArm: [[22, 23], [28, 24]] });
      add('win', WIN); add('win', pose(WIN, { frontArm: [[27, 13], [30, 8]], kneeB: [20, 34], kneeF: [24, 34] }));
      // mort : Fabrice étendu à côté de la trottinette renversée, étoiles qui tournent
      for (i = 0; i < 4; i++) A.dead = (A.dead || []).concat([spr(deadCanvas(sn, i), HAX, HH)]);
    });
    return H;
  }
  function deadCanvas(sn, ph) {
    var su = SUITS[sn] || SUITS.navy, c = mk(HW, HH), g = c.g;
    // trottinette renversée, roues en l'air qui tournent
    R(g, 31, 47, 8, 2, PAL.sc); R(g, 31, 47, 2, 2, PAL.scD); R(g, 37, 47, 2, 2, PAL.scD); // guidon au sol
    L(g, 34, 46, 33, 33, 2, PAL.sc); L(g, 33, 40, 33, 35, 2, PAL.red);                      // colonne
    L(g, 33, 34, 16, 44, 2, PAL.sc); L(g, 33, 33, 17, 43, 1, PAL.scL);                       // plateau
    R(g, 35, 38, 2, 2, PAL.light);
    wheel(g, 34, 30, ph); wheel(g, 15, 41, ph + 1);
    bagHand(g, 25, 42);
    // Fabrice assis par terre, sonné
    var hip = [10, 46], sh = [8, 34];
    limb(g, [11, 46], [16, 41], [20, 45], 2, su.jS); shoe(g, 20, 45, true);
    limb(g, [11, 46], [17, 45], [23, 46], 3, su.j, su.jL); shoe(g, 23, 46);
    limb(g, [7, 35], [4, 40], [3, 45], 2, su.jS); hand(g, 3, 46);
    torso(g, hip, sh, su);
    drawHead(g, 4, 23 + (ph & 1 ? 0 : 0), 'dead');
    limb(g, [10, 36], [13, 40], [16, 42], 2, su.j, su.jL); hand(g, 16, 43);
    outline(c, PAL.out);
    for (var k = 0; k < 3; k++) {
      var a = ph * Math.PI / 2 + k * 2.094, sx = Math.round(9 + Math.cos(a) * 8), sy = Math.round(20 + Math.sin(a) * 3);
      star(g, sx, sy, k === 0 ? '#ffe14a' : (k === 1 ? '#ffffff' : '#7fd8ff'));
    }
    return c;
  }
  function star(g, x, y, col) {
    P(g, x, y - 2, col); P(g, x, y + 2, col); P(g, x - 2, y, col); P(g, x + 2, y, col);
    R(g, x - 1, y - 1, 3, 3, col); P(g, x, y, '#fff');
  }
  var HERO = null;
  S.carryOffset = 45; // le bas d'un objet porté se dessine à y - 45 (mains levées au-dessus de la tête)
  S.drawPlayer = function (ctx, x, y, o) {
    if (!HERO) return; o = o || {};
    var set = HERO[o.suit === 'white' ? 'white' : 'navy'], anim = o.anim || 'idle', fr = o.frame | 0;
    if (anim === 'idle' && o.blink) anim = 'idle_blink';
    var list = set[anim] || set.idle, s;
    if (anim === 'idle' || anim === 'idle_blink' || anim === 'carry_idle' || anim === 'win') s = list[Math.floor(fr / 4) % list.length];
    else if (anim === 'throw') s = list[Math.min(list.length - 1, Math.floor(fr / 2))];
    else if (anim === 'hurt') s = list[Math.floor(fr / 2) % list.length];
    else s = list[md(fr, list.length)];
    blit(ctx, s, x, y, o.facing || 1);
  };

  /* ================= mini-police 3×5 (inscriptions dans les sprites) ================= */
  var MINI = {
    A: '.#.|#.#|###|#.#|#.#', B: '##.|#.#|##.|#.#|##.', C: '.##|#..|#..|#..|.##', D: '##.|#.#|#.#|#.#|##.', E: '###|#..|##.|#..|###',
    F: '###|#..|##.|#..|#..', G: '.##|#..|#.#|#.#|.##', H: '#.#|#.#|###|#.#|#.#', I: '###|.#.|.#.|.#.|###', J: '..#|..#|..#|#.#|.#.',
    K: '#.#|#.#|##.|#.#|#.#', L: '#..|#..|#..|#..|###', M: '#...#|##.##|#.#.#|#...#|#...#', N: '##.|#.#|#.#|#.#|#.#', O: '.#.|#.#|#.#|#.#|.#.',
    P: '##.|#.#|##.|#..|#..', Q: '.#.|#.#|#.#|##.|.##', R: '##.|#.#|##.|#.#|#.#', S: '.##|#..|.#.|..#|##.', T: '###|.#.|.#.|.#.|.#.',
    U: '#.#|#.#|#.#|#.#|###', V: '#.#|#.#|#.#|#.#|.#.', W: '#...#|#...#|#.#.#|##.##|#...#', X: '#.#|#.#|.#.|#.#|#.#', Y: '#.#|#.#|.#.|.#.|.#.',
    Z: '###|..#|.#.|#..|###', '0': '###|#.#|#.#|#.#|###', '1': '.#.|##.|.#.|.#.|###', '2': '##.|..#|.#.|#..|###', '3': '##.|..#|.#.|..#|##.',
    '4': '#.#|#.#|###|..#|..#', '5': '###|#..|##.|..#|##.', '6': '.##|#..|###|#.#|###', '7': '###|..#|.#.|.#.|.#.', '8': '###|#.#|###|#.#|###',
    '9': '###|#.#|###|..#|##.', '!': '.#.|.#.|.#.|...|.#.', '?': '##.|..#|.#.|...|.#.', '.': '...|...|...|...|.#.', '-': '...|...|###|...|...',
    '%': '#.#|..#|.#.|#..|#.#', '+': '...|.#.|###|.#.|...', '@': '###|#.#|#.#|#..|###', ' ': '...|...|...|...|...'
  };
  function mini(g, text, x, y, col) {
    g.fillStyle = col;
    text = String(text).toUpperCase().replace(/[ÉÈÊ]/g, 'E').replace(/[ÀÂ]/g, 'A').replace(/Ç/g, 'C');
    var cx = x;
    for (var i = 0; i < text.length; i++) {
      var m = MINI[text[i]] || MINI['?'], rows = m.split('|'), w = rows[0].length;
      for (var r = 0; r < 5; r++) for (var c = 0; c < w; c++) if (rows[r][c] === '#') g.fillRect(cx + c, y + r, 1, 1);
      cx += w + 1;
    }
    return cx - x - 1;
  }
  function miniW(t) { var w = 0; t = String(t).toUpperCase(); for (var i = 0; i < t.length; i++) w += ((MINI[t[i]] || MINI['?']).split('|')[0].length + 1); return w - 1; }

  /* ================= PERSONNAGES SECONDAIRES (en pied) ================= */
  // spec : {skin, skinS, hair, hairL, style, top, topS, shirt, tie, legs, shoes, acc:[...]}
  var PEOPLE = {
    client1: { skin: '#f0a07a', skinS: '#c86a4a', hair: '#4a2e1c', hairL: '#6e4a30', style: 'bald', top: '#2f5e9e', topS: '#1f3e6e', shirt: '#e8d8b0', tie: null, legs: '#4a4a52', shoes: '#2a1a10', acc: ['mustache', 'belly', 'ruddy'] },
    client2: { skin: '#f2c8a8', skinS: '#c8967a', hair: '#3a2a1e', hairL: '#5a4434', style: 'part', top: '#c8c0a0', topS: '#9a9278', shirt: '#f0f0e8', tie: '#3a6a3a', legs: '#5a5a50', shoes: '#1e1a16', acc: ['glasses', 'sweat', 'pens'] },
    client3: { skin: '#f6d2c0', skinS: '#d0a290', hair: '#e8d070', hairL: '#fff0a0', style: 'bun', top: '#40404c', topS: '#2a2a34', shirt: '#f0f0f6', tie: null, legs: '#40404c', shoes: '#101014', acc: ['skirt', 'pearls', 'lips'] },
    client4: { skin: '#e8b48c', skinS: '#b8845c', hair: '#5a3a20', hairL: '#7a5030', style: 'cap', cap: '#e03030', top: '#f08020', topS: '#b85a10', shirt: '#f08020', tie: null, legs: '#3a5a9a', shoes: '#f0f0f0', acc: ['beard', 'hood', 'sneakers'] },
    client5: { skin: '#f0b494', skinS: '#c07a5a', hair: '#f0f0f0', hairL: '#ffffff', style: 'bald', top: '#f4f4f0', topS: '#c8c8c0', shirt: '#f4f4f0', tie: '#202020', legs: '#1a1a22', shoes: '#0a0a0a', acc: ['suspenders', 'cigar', 'belly', 'bowtie'] },
    manager: { skin: '#f4c8a8', skinS: '#c8967a', hair: '#141418', hairL: '#5a6a8a', style: 'slick', top: '#5a5e66', topS: '#3a3e46', shirt: '#e8f0ff', tie: '#e8c020', legs: '#3a3e46', shoes: '#101010', acc: [] },
    intern: { skin: '#f6d0b4', skinS: '#cc9e82', hair: '#7a4a24', hairL: '#a06a3a', style: 'messy', top: '#7a9a5a', topS: '#5a7a3e', shirt: '#7a9a5a', tie: null, legs: '#3a4a7a', shoes: '#e0e0e0', acc: ['lanyard', 'bags'] },
    director: { skin: '#e8b8a0', skinS: '#b8846c', hair: '#8a8a90', hairL: '#b0b0b8', style: 'receding', top: '#1a1a22', topS: '#0c0c12', shirt: '#e8e8ee', tie: '#7a1020', legs: '#1a1a22', shoes: '#050505', acc: ['frown', 'glasses_thin'] },
    colleague: { skin: '#f6cca8', skinS: '#d09a78', hair: '#c04a1a', hairL: '#e06a2a', style: 'curly', top: '#2a8a8a', topS: '#1a6060', shirt: '#f0e8d8', tie: null, legs: '#5a3a5a', shoes: '#3a1a1a', acc: ['skirt', 'glasses'] }
  };
  // tête 3/4 vers la droite, 9×9, coin haut-gauche (x,y) ; expr : 'n','attack','hurt','cry','happy','angry'
  function personHead(g, x, y, sp, expr) {
    var s = sp.skin, ss = sp.skinS, a = sp.acc || [];
    // crâne
    R(g, x + 1, y + 1, 7, 7, s); R(g, x + 2, y, 5, 1, s); R(g, x + 2, y + 8, 5, 1, s);
    R(g, x + 1, y + 5, 1, 3, ss); P(g, x + 8, y + 4, s); P(g, x + 8, y + 5, ss); // nez
    if (a.indexOf('ruddy') >= 0) { P(g, x + 6, y + 5, '#e86a5a'); P(g, x + 3, y + 5, '#e86a5a'); }
    // oreille
    P(g, x + 2, y + 4, ss); P(g, x + 2, y + 5, ss);
    // yeux
    var ey = y + 3;
    if (expr === 'hurt' || expr === 'cry') { P(g, x + 4, ey + 1, '#201010'); P(g, x + 6, ey + 1, '#201010'); P(g, x + 4, ey, ss); P(g, x + 6, ey, ss); }
    else if (expr === 'happy') { P(g, x + 4, ey, '#201010'); P(g, x + 6, ey, '#201010'); }
    else { P(g, x + 4, ey + 1, '#201010'); P(g, x + 6, ey + 1, '#201010'); P(g, x + 7, ey + 1, '#fff'); }
    if (expr === 'angry' || expr === 'attack' || a.indexOf('frown') >= 0) { P(g, x + 4, ey - 1, '#301010'); P(g, x + 5, ey, '#301010'); P(g, x + 6, ey - 1, '#301010'); P(g, x + 7, ey - 1, '#301010'); }
    // bouche
    if (expr === 'attack' || expr === 'angry') { R(g, x + 4, y + 6, 4, 2, '#5a1010'); R(g, x + 4, y + 6, 4, 1, '#fff'); }
    else if (expr === 'hurt') { R(g, x + 5, y + 6, 2, 2, '#5a1010'); }
    else if (expr === 'cry') { R(g, x + 4, y + 7, 3, 1, '#5a1010'); P(g, x + 4, y + 6, '#5a1010'); P(g, x + 6, y + 6, '#5a1010');
      P(g, x + 4, y + 5, '#7fd0ff'); P(g, x + 3, y + 6, '#7fd0ff'); P(g, x + 7, y + 5, '#7fd0ff'); }
    else if (a.indexOf('frown') >= 0) R(g, x + 4, y + 7, 3, 1, '#5a2020');
    else if (sp.style === 'slick') { R(g, x + 3, y + 6, 5, 1, '#fff'); P(g, x + 3, y + 5, '#5a1010'); P(g, x + 7, y + 5, '#5a1010'); }
    else { R(g, x + 4, y + 6, 3, 1, '#7a2020'); P(g, x + 7, y + 5, '#7a2020'); }
    if (a.indexOf('lips') >= 0) R(g, x + 4, y + 6, 3, 1, '#c02040');
    if (a.indexOf('mustache') >= 0) { R(g, x + 3, y + 5, 6, 1, sp.hair); R(g, x + 3, y + 6, 2, 1, sp.hair); P(g, x + 8, y + 6, sp.hair); }
    if (a.indexOf('beard') >= 0) { R(g, x + 2, y + 6, 6, 2, sp.hair); R(g, x + 3, y + 8, 4, 1, sp.hair); R(g, x + 4, y + 6, 3, 1, '#7a2020'); }
    if (a.indexOf('bags') >= 0) { P(g, x + 4, ey + 2, '#a888a8'); P(g, x + 6, ey + 2, '#a888a8'); }
    if (a.indexOf('glasses') >= 0) { R(g, x + 3, ey, 5, 1, '#101010'); R(g, x + 3, ey + 1, 2, 2, '#bfe8ff'); R(g, x + 6, ey + 1, 2, 2, '#bfe8ff'); P(g, x + 4, ey + 1, '#101010'); P(g, x + 6, ey + 1, '#101010'); P(g, x + 2, ey + 1, '#101010'); }
    if (a.indexOf('glasses_thin') >= 0) { R(g, x + 3, ey + 1, 5, 1, '#606068'); }
    if (a.indexOf('cigar') >= 0) { R(g, x + 7, y + 6, 3, 1, '#7a4a20'); P(g, x + 9, y + 6, '#ff6020'); }
    if (a.indexOf('sweat') >= 0) { P(g, x + 1, y + 1, '#9fe0ff'); P(g, x + 1, y + 2, '#5fb0ff'); }
    // cheveux
    var h = sp.hair, hl = sp.hairL;
    switch (sp.style) {
      case 'bald': R(g, x, y + 2, 2, 4, h); P(g, x + 2, y + 2, h); P(g, x + 1, y + 1, h); P(g, x + 4, y, 'rgba(255,255,255,0.5)'); break;
      case 'receding': R(g, x, y, 4, 2, h); R(g, x, y + 2, 2, 4, h); P(g, x + 4, y, h); P(g, x + 1, y, hl); break;
      case 'part': R(g, x + 1, y - 1, 7, 2, h); R(g, x, y, 2, 5, h); P(g, x + 7, y + 1, h); R(g, x + 3, y - 1, 3, 1, hl); break;
      case 'slick': R(g, x + 1, y - 1, 7, 2, h); R(g, x, y, 2, 5, h); R(g, x + 2, y - 1, 5, 1, hl); P(g, x + 8, y, h); break;
      case 'messy': R(g, x + 1, y - 1, 7, 2, h); R(g, x, y, 2, 5, h); P(g, x + 2, y - 2, h); P(g, x + 5, y - 2, h); P(g, x + 7, y - 2, h); P(g, x + 8, y + 1, h); P(g, x + 4, y - 1, hl); break;
      case 'bun': R(g, x + 1, y - 1, 7, 2, h); R(g, x, y, 2, 5, h); R(g, x - 2, y - 1, 3, 3, h); P(g, x - 1, y - 1, hl); R(g, x + 3, y - 1, 3, 1, hl); break;
      case 'cap': R(g, x + 1, y - 1, 7, 2, sp.cap); R(g, x - 2, y + 1, 4, 1, sp.cap); P(g, x + 4, y - 1, '#fff'); R(g, x, y + 1, 2, 3, h); break;
      case 'curly': R(g, x, y - 1, 9, 2, h); R(g, x - 1, y, 3, 8, h); P(g, x + 8, y + 1, h); P(g, x + 1, y - 2, hl); P(g, x + 5, y - 2, h); P(g, x - 1, y + 2, hl); P(g, x, y + 5, hl); break;
      default: R(g, x + 1, y - 1, 7, 2, h); R(g, x, y, 2, 5, h);
    }
  }
  // personnage en pied 22×36, sol = ligne 35, centre x = 11. pose : {leg:0..3, arms:'down'|'fwd'|'up'|'wave'|'hold', expr, lean}
  function personCanvas(sp, pose) {
    var c = mk(22, 36), g = c.g, a = sp.acc || [], belly = a.indexOf('belly') >= 0;
    var lg = pose.leg || 0, by = pose.bob || 0, lean = pose.lean || 0;
    var hipY = 23 + by, shY = 12 + by;
    // jambes
    var skirt = a.indexOf('skirt') >= 0;
    var legOff = [[0, 0], [-2, 2], [0, 0], [2, -2]][lg & 3];
    var lx1 = 9 + legOff[0], lx2 = 12 + legOff[1];
    R(g, lx1, hipY, 2, 34 - hipY, skirt ? sp.skin : shade(sp.legs, -0.25)); R(g, lx2, hipY, 2, 34 - hipY, skirt ? sp.skin : sp.legs);
    R(g, lx1 - 1, 33, 4, 2, sp.shoes); R(g, lx2, 33, 4, 2, sp.shoes);
    if (skirt) R(g, 8, hipY, 7, 5, sp.legs);
    // torse
    var tw = belly ? 9 : 7, tx = 11 - Math.floor(tw / 2) + lean;
    R(g, tx, shY, tw, hipY - shY + 1, sp.top); R(g, tx, shY, 1, hipY - shY + 1, sp.topS);
    if (belly) { R(g, tx + tw, shY + 5, 1, 5, sp.top); }
    if (sp.shirt !== sp.top) { R(g, tx + tw - 4, shY, 2, hipY - shY - 1, sp.shirt); }
    if (sp.tie) R(g, tx + tw - 4, shY + 1, 1, a.indexOf('bowtie') >= 0 ? 1 : 7, sp.tie);
    if (a.indexOf('bowtie') >= 0) R(g, tx + tw - 5, shY, 3, 2, sp.tie);
    if (a.indexOf('suspenders') >= 0) { R(g, tx + 1, shY, 1, hipY - shY, '#d02020'); R(g, tx + tw - 2, shY, 1, hipY - shY, '#d02020'); }
    if (a.indexOf('lanyard') >= 0) { L(g, tx + 2, shY, tx + 4, shY + 5, 1, '#2050d0'); R(g, tx + 3, shY + 5, 3, 3, '#ffffff'); P(g, tx + 4, shY + 6, '#2050d0'); }
    if (a.indexOf('pens') >= 0) { P(g, tx + tw - 2, shY + 2, '#d02020'); P(g, tx + tw - 1, shY + 2, '#2040d0'); }
    if (a.indexOf('pearls') >= 0) { R(g, tx + 2, shY, 4, 1, '#ffffff'); }
    if (a.indexOf('hood') >= 0) { R(g, tx - 1, shY - 1, 4, 3, sp.topS); }
    R(g, tx, hipY - 1, tw, 1, shade(sp.legs, -0.4)); // ceinture
    // bras
    var armC = sp.topS, ax = tx + tw - 2, ay = shY + 1;
    switch (pose.arms) {
      case 'fwd': R(g, ax, ay, 8, 2, sp.top); R(g, ax + 8, ay, 2, 2, sp.skin); R(g, tx - 1, ay, 2, 8, armC); break;
      case 'up': R(g, ax, ay - 8, 2, 9, sp.top); R(g, ax, ay - 10, 2, 2, sp.skin); R(g, tx - 1, ay - 8, 2, 9, armC); R(g, tx - 1, ay - 10, 2, 2, sp.skin); break;
      case 'wave': R(g, ax + 1, ay - 7, 2, 8, sp.top); R(g, ax + 1, ay - 9 + (lg & 1), 2, 2, sp.skin); R(g, tx - 1, ay, 2, 9, armC); break;
      case 'hold': R(g, ax, ay + 3, 6, 2, sp.top); R(g, ax + 5, ay + 1, 2, 2, sp.skin); R(g, tx - 1, ay, 2, 9, armC); break;
      default: R(g, ax + 1, ay, 2, 9, sp.top); R(g, ax + 1, ay + 9, 2, 2, sp.skin); R(g, tx - 1, ay, 2, 9, armC);
    }
    personHead(g, 7 + lean, shY - 10, sp, pose.expr || 'n');
    if (a.indexOf('cigar') >= 0 && pose.smoke) { P(g, 19, shY - 6, '#c0c0c0'); P(g, 20, shY - 8, '#a0a0a0'); }
    return outline(c, PAL.out);
  }

  /* ================= PORTRAITS 48×48 ================= */
  var PORT = {};
  function lerpCol(a, b, t) { var x = hex2rgb(a), y = hex2rgb(b); return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * t) + ',' + Math.round(x[1] + (y[1] - x[1]) * t) + ',' + Math.round(x[2] + (y[2] - x[2]) * t) + ')'; }
  function portBg(g, c1, c2, c3) {
    for (var y = 0; y < 48; y++) R(g, 0, y, 48, 1, lerpCol(c1, c2, Math.floor(y / 8) / 5));
    if (c3) { for (var i = 0; i < 6; i++) R(g, 3 + i * 8, 2 + (i % 3) * 5, 3, 1, c3); }
  }
  function portFrame(g) {
    R(g, 0, 0, 48, 1, '#0c0a14'); R(g, 0, 47, 48, 1, '#0c0a14'); R(g, 0, 0, 1, 48, '#0c0a14'); R(g, 47, 0, 1, 48, '#0c0a14');
  }
  // visage générique de face 48×48
  function portFace(g, f) {
    var cx = 24, cy = f.cy || 21, rx = (f.rx || 10) + 1, ry = (f.ry || 13) + 1, s = f.skin, ss = f.skinS, sl = f.skinL || shade(s, 0.25);
    // épaules / vêtements
    var sh = f.top, shS = f.topS || shade(f.top, -0.3);
    for (var y = 36; y < 48; y++) { var w = Math.min(46, 22 + (y - 36) * 3); R(g, cx - (w >> 1), y, w, 1, sh); }
    for (y = 38; y < 48; y++) { R(g, cx - 23, y, 6, 1, shS); }
    // cou
    R(g, cx - 4, cy + ry - 3, 9, 8, ss); R(g, cx - 3, cy + ry - 3, 7, 6, s);
    if (f.shirt) { // col de chemise en V
      for (y = 0; y < 10; y++) { R(g, cx - 6 + (y >> 1), 37 + y, 12 - y, 1, f.shirt); }
      R(g, cx - 3, 37, 7, 3, s);
      if (f.tie) { R(g, cx - 1, 39, 3, 2, f.tie); R(g, cx - 1, 41, 3, 7, f.tie); P(g, cx, 41, shade(f.tie, 0.3)); }
      L(g, cx - 7, 37, cx - 2, 47, 1, shS); L(g, cx + 7, 37, cx + 2, 47, 1, shS);
    }
    if (f.suspenders) { R(g, cx - 9, 38, 2, 10, '#c81818'); R(g, cx + 8, 38, 2, 10, '#c81818'); }
    if (f.hood) { E(g, cx, 39, 16, 4, f.topS || shS); R(g, cx - 2, 38, 1, 8, '#f0f0f0'); R(g, cx + 2, 38, 1, 8, '#f0f0f0'); }
    if (f.style === 'curly') { E(g, cx - rx, cy + 4, 5, 12, f.hair); E(g, cx + rx, cy + 4, 5, 12, f.hair); }
    // oreilles
    E(g, cx - rx - 1, cy + 1, 2, 3, ss); E(g, cx + rx + 1, cy + 1, 2, 3, ss);
    // tête (mâchoire plus étroite)
    g.fillStyle = s;
    for (y = -ry; y <= ry; y++) {
      var k = 1 - (y * y) / ((ry + 0.5) * (ry + 0.5)); if (k < 0) continue;
      var hw = rx * Math.sqrt(k); if (y > 2) hw *= (1 - (y - 2) / ry * (f.jaw || 0.25));
      hw = Math.round(hw);
      R(g, cx - hw, cy + y, hw * 2 + 1, 1, s);
      P(g, cx + hw, cy + y, ss); if (hw > 2) P(g, cx + hw - 1, cy + y, ss);
      P(g, cx - hw, cy + y, sl);
    }
    if (f.belly) { E(g, cx, cy + ry - 2, rx - 1, 3, s); R(g, cx - rx + 2, cy + ry, (rx - 2) * 2, 1, ss); }
    // yeux
    var ey = cy + (f.eyeDy || 0), ex1 = cx - 6, ex2 = cx + 5, ec = f.eye || '#3a2a1a';
    function eye(x) {
      if (f.eyes === 'closed') { R(g, x - 1, ey, 4, 1, '#2a1a14'); P(g, x - 1, ey - 1, '#2a1a14'); P(g, x + 2, ey - 1, '#2a1a14'); return; }
      if (f.eyes === 'narrow') { R(g, x - 1, ey, 4, 1, '#f8f8f8'); R(g, x, ey, 2, 1, ec); R(g, x - 1, ey - 1, 4, 1, '#2a1a14'); return; }
      R(g, x - 1, ey - 1, 4, 3, '#f8f8f8'); R(g, x, ey - 1, 2, 3, ec); P(g, x + 1, ey, '#0a0a10'); P(g, x, ey - 1, '#ffffff');
      R(g, x - 1, ey - 2, 4, 1, '#2a1a14');
      if (f.bags) { R(g, x - 1, ey + 2, 4, 1, f.bags); }
    }
    eye(ex1); eye(ex2);
    // sourcils
    var bc = f.brow || f.hair;
    if (f.browAngry) { L(g, ex1 - 2, ey - 5, ex1 + 2, ey - 3, 1, bc); L(g, ex2 + 3, ey - 5, ex2 - 1, ey - 3, 1, bc); R(g, ex1 - 2, ey - 5, 2, 1, bc); }
    else if (f.browWorry) { L(g, ex1 - 2, ey - 3, ex1 + 2, ey - 5, 1, bc); L(g, ex2 + 3, ey - 3, ex2 - 1, ey - 5, 1, bc); }
    else { R(g, ex1 - 2, ey - 4, 5, 1, bc); R(g, ex2 - 1, ey - 4, 5, 1, bc); }
    // modelé : pommettes, menton
    R(g, cx - rx + 2, ey + 5, 2, 3, ss); R(g, cx + rx - 3, ey + 4, 2, 4, ss); R(g, cx - 3, cy + ry - 2, 7, 1, ss); P(g, cx - 2, ey - 6, sl); R(g, cx - 1, ey - 7, 4, 1, sl);
    // nez
    L(g, cx + 1, ey + 1, cx + 2, ey + 5, 1, ss); P(g, cx - 1, ey + 3, sl); R(g, cx - 1, ey + 6, 4, 1, ss); P(g, cx - 2, ey + 5, ss);
    // bouche
    var my = cy + (f.mouthDy || 9);
    switch (f.mouth) {
      case 'grin': R(g, cx - 4, my, 9, 3, '#5a1010'); R(g, cx - 3, my, 7, 1, '#ffffff'); P(g, cx - 5, my - 1, '#5a1010'); P(g, cx + 5, my - 1, '#5a1010'); break;
      case 'rictus': R(g, cx - 5, my, 11, 2, '#ffffff'); R(g, cx - 5, my + 2, 11, 1, '#5a1010'); for (var i = -4; i <= 4; i += 2) P(g, cx + i, my, '#c8c8c8'); P(g, cx - 6, my - 1, '#5a1010'); P(g, cx + 6, my - 1, '#5a1010'); break;
      case 'frown': R(g, cx - 3, my + 1, 7, 1, '#5a1818'); P(g, cx - 4, my + 2, '#5a1818'); P(g, cx + 4, my + 2, '#5a1818'); break;
      case 'thin': R(g, cx - 3, my, 7, 1, f.lip || '#8a3030'); break;
      case 'o': R(g, cx - 1, my, 3, 3, '#3a0a0a'); break;
      case 'wavy': P(g, cx - 3, my, '#5a1818'); P(g, cx - 2, my + 1, '#5a1818'); P(g, cx - 1, my, '#5a1818'); P(g, cx, my + 1, '#5a1818'); P(g, cx + 1, my, '#5a1818'); P(g, cx + 2, my + 1, '#5a1818'); break;
      default: R(g, cx - 3, my, 7, 1, '#7a2a20'); P(g, cx - 4, my - 1, '#7a2a20'); P(g, cx + 4, my - 1, '#7a2a20');
    }
    if (f.lips) { R(g, cx - 3, my, 7, 1, f.lips); R(g, cx - 2, my + 1, 5, 1, shade(f.lips, -0.3)); }
    if (f.mustache) { R(g, cx - 6, my - 3, 13, 3, f.mustache); R(g, cx - 7, my - 1, 2, 2, f.mustache); R(g, cx + 6, my - 1, 2, 2, f.mustache); R(g, cx - 4, my - 3, 9, 1, shade(f.mustache, 0.2)); }
    if (f.beard) { for (y = my - 2; y < cy + ry + 1; y++) for (var x = cx - rx + 2; x < cx + rx - 1; x++) if (((x + y) & 1) && (y > my + 1 || x < cx - 4 || x > cx + 4)) P(g, x, y, f.beard); }
    if (f.cigar) { R(g, cx + 4, my, 9, 2, '#7a4a20'); R(g, cx + 4, my, 9, 1, '#9a6a30'); R(g, cx + 12, my, 2, 2, '#ff6020'); P(g, cx + 13, my - 2, '#b0b0b0'); P(g, cx + 14, my - 4, '#909090'); P(g, cx + 13, my - 6, '#808080'); }
    if (f.blush) { R(g, cx - 8, ey + 4, 3, 1, f.blush); R(g, cx + 6, ey + 4, 3, 1, f.blush); }
    if (f.wrinkles) { R(g, cx - 4, cy - ry + 6, 8, 1, ss); R(g, cx - 3, cy - ry + 8, 6, 1, ss); P(g, ex1 - 3, ey + 1, ss); P(g, ex2 + 4, ey + 1, ss); }
    // lunettes
    if (f.glasses) {
      var gc = f.glasses;
      R(g, ex1 - 3, ey - 3, 7, 6, gc); R(g, ex1 - 2, ey - 2, 5, 4, 'rgba(190,230,255,0.55)');
      R(g, ex2 - 2, ey - 3, 7, 6, gc); R(g, ex2 - 1, ey - 2, 5, 4, 'rgba(190,230,255,0.55)');
      R(g, ex1 + 4, ey - 2, ex2 - ex1 - 6, 1, gc); P(g, ex1 - 2, ey - 2, '#ffffff'); P(g, ex2 - 1, ey - 2, '#ffffff');
      R(g, cx - rx, ey - 2, 2, 1, gc); R(g, cx + rx - 1, ey - 2, 2, 1, gc);
    }
    if (f.sweat) { R(g, cx + rx - 2, cy - 6, 2, 3, '#9fe0ff'); P(g, cx + rx - 2, cy - 7, '#cff0ff'); R(g, cx - rx + 1, cy - 3, 1, 2, '#9fe0ff'); }
    if (f.earrings) { R(g, cx - rx - 2, cy + 4, 2, 2, '#ffffff'); R(g, cx + rx + 1, cy + 4, 2, 2, '#ffffff'); }
    if (f.pearls) { for (i = -6; i <= 6; i += 2) P(g, cx + i, 38 + (Math.abs(i) < 3 ? 1 : 0), '#ffffff'); }
    // cheveux
    var h = f.hair, hl = f.hairL || shade(h, 0.3), hd = f.hairD || shade(h, -0.3), top = cy - ry;
    switch (f.style) {
      case 'bald':
        R(g, cx - rx - 1, cy - 6, 3, 9, h); R(g, cx + rx - 1, cy - 6, 3, 9, h); R(g, cx - rx, cy - 8, 2, 3, h); R(g, cx + rx - 1, cy - 8, 2, 3, h);
        R(g, cx - 3, top + 2, 4, 1, '#ffffff'); R(g, cx - 4, top + 3, 2, 1, 'rgba(255,255,255,0.6)'); break;
      case 'slick':
        E(g, cx, top + 4, rx + 1, 6, h); R(g, cx - rx - 1, top + 4, 3, 10, h); R(g, cx + rx - 1, top + 4, 3, 8, h);
        for (i = 0; i < 4; i++) L(g, cx - 7 + i * 4, top + 1, cx - 4 + i * 4, top + 6, 1, hl);
        R(g, cx - rx + 2, top + 8, rx * 2 - 3, 1, s); break;
      case 'messy':
        E(g, cx, top + 4, rx + 1, 6, h); R(g, cx - rx - 1, top + 4, 3, 10, h); R(g, cx + rx - 1, top + 4, 3, 8, h);
        for (i = -rx; i <= rx; i += 3) { L(g, cx + i, top + 2, cx + i + 2, top - 3 + ((i + 99) % 2), 2, h); }
        L(g, cx - 4, top + 6, cx + 2, top + 9, 2, h); R(g, cx - 5, top + 1, 6, 1, hl); break;
      case 'bun':
        E(g, cx, top + 4, rx + 1, 6, h); R(g, cx - rx - 1, top + 4, 3, 8, h); R(g, cx + rx - 1, top + 4, 3, 8, h);
        E(g, cx, top - 2, 6, 4, h); E(g, cx - 1, top - 3, 3, 1, hl); L(g, cx - 8, top + 2, cx + 8, top + 2, 1, hl);
        R(g, cx - rx + 2, top + 8, rx * 2 - 3, 1, s); P(g, cx, top + 6, hd); break;
      case 'cap':
        E(g, cx, top + 4, rx + 2, 6, f.cap); R(g, cx - rx - 2, top + 5, rx * 2 + 5, 3, f.cap); R(g, cx - rx - 1, top + 8, rx * 2 + 3, 1, shade(f.cap, -0.35));
        R(g, cx - 3, top - 1, 6, 1, shade(f.cap, 0.3)); P(g, cx, top - 2, '#fff'); R(g, cx - 3, top + 3, 6, 3, '#ffffff'); mini(g, 'IA', cx - 3, top + 2, f.cap);
        R(g, cx - rx - 1, top + 9, 2, 5, h); R(g, cx + rx, top + 9, 2, 5, h); break;
      case 'receding':
        E(g, cx, top + 3, rx, 4, h); R(g, cx - rx - 1, top + 3, 3, 11, h); R(g, cx + rx - 1, top + 3, 3, 11, h);
        E(g, cx, top + 5, 6, 3, s); R(g, cx - rx - 1, top + 4, 2, 1, hl); R(g, cx + rx, top + 4, 2, 1, hl); R(g, cx - 4, top + 1, 8, 1, hl); break;
      case 'curly':
        for (i = 0; i < 9; i++) { E(g, cx - rx - 1 + (i % 3) * 2 + (i > 5 ? 2 * rx - 2 : 0) * 0, top + 2 + i * 2, 2, 2, (i & 1) ? h : hl); E(g, cx + rx + 1 - (i % 3) * 2, top + 2 + i * 2, 2, 2, (i & 1) ? hl : h); }
        E(g, cx, top + 3, rx + 2, 5, h); R(g, cx - rx + 2, top + 8, rx * 2 - 3, 1, s);
        for (i = 0; i < 8; i++) { E(g, cx - rx + i * 3, top + 1 + (i & 1), 2, 2, (i & 1) ? hl : h); }
        break;
      case 'fabrice':
        E(g, cx, top + 4, rx + 1, 6, h); R(g, cx - rx - 1, top + 3, 3, 12, h); R(g, cx + rx - 1, top + 3, 3, 10, h);
        for (i = 0; i < 5; i++) L(g, cx - 8 + i * 4, top + 5, cx - 4 + i * 4, top, 1, (i & 1) ? hl : hd);
        R(g, cx - rx + 2, top + 8, rx * 2 - 3, 1, s); R(g, cx - 4, top + 7, 10, 1, h); break;
      default:
        E(g, cx, top + 4, rx + 1, 6, h); R(g, cx - rx - 1, top + 4, 3, 10, h); R(g, cx + rx - 1, top + 4, 3, 8, h); R(g, cx - rx + 2, top + 8, rx * 2 - 3, 1, s);
    }
  }
  var PORTSPEC = {
    fabrice: { bg: ['#34365a', '#2a2c4a'], skin: '#fca476', skinS: '#d97749', hair: '#b69e96', hairL: '#e2d8d2', hairD: '#7c6e74', style: 'fabrice', eye: '#3c7ee6', mouth: 'grin', top: '#2d2f56', shirt: '#fbfbf9', wrinkles: 1, jaw: 0.35 },
    client1: { bg: ['#e08a2a', '#b85a18', '#ffd040'], skin: '#f0a07a', skinS: '#c86a4a', hair: '#4a2e1c', style: 'bald', eye: '#5a3a1a', mouth: 'n', mustache: '#3a2214', top: '#2f5e9e', shirt: '#e8d8b0', rx: 12, ry: 13, belly: 1, blush: '#e86a5a', brow: '#3a2214' },
    client2: { bg: ['#103a20', '#082410', '#30ff80'], skin: '#f2c8a8', skinS: '#c8967a', hair: '#3a2a1e', style: 'default', eye: '#3a6a3a', mouth: 'wavy', glasses: '#101010', top: '#c8c0a0', shirt: '#f0f0e8', tie: '#3a6a3a', sweat: 1, rx: 9, ry: 13, browWorry: 1 },
    client3: { bg: ['#a8d8e8', '#78b0c8', '#e8ffff'], skin: '#f6d2c0', skinS: '#d0a290', hair: '#e8d070', hairL: '#fff0a0', style: 'bun', eye: '#6a8aa0', eyes: 'narrow', mouth: 'thin', lips: '#b01838', top: '#40404c', shirt: '#f0f0f6', pearls: 1, earrings: 1, rx: 9, ry: 13, jaw: 0.4, brow: '#a89040', browAngry: 0 },
    client4: { bg: ['#a020a0', '#5a1080', '#ff60ff'], skin: '#e8b48c', skinS: '#b8845c', hair: '#5a3a20', style: 'cap', cap: '#e03030', eye: '#3a2a1a', mouth: 'grin', beard: '#5a3a20', top: '#f08020', topS: '#b85a10', hood: 1, rx: 10, ry: 12 },
    client5: { bg: ['#3a2010', '#20100a', '#c8a040'], skin: '#f0b494', skinS: '#c07a5a', hair: '#f0f0f0', style: 'bald', eye: '#4a4a6a', eyes: 'narrow', mouth: 'n', cigar: 1, top: '#f4f4f0', shirt: '#f4f4f0', tie: '#181818', suspenders: 1, rx: 12, ry: 13, belly: 1, blush: '#e08a7a', wrinkles: 1, brow: '#ffffff' },
    manager: { bg: ['#2a5a9a', '#1a3a6a', '#80c0ff'], skin: '#f4c8a8', skinS: '#c8967a', hair: '#141418', hairL: '#6a7a9a', style: 'slick', eye: '#2a3a5a', mouth: 'rictus', top: '#5a5e66', shirt: '#e8f0ff', tie: '#e8c020', rx: 10, ry: 13, browAngry: 1 },
    intern: { bg: ['#e8d040', '#c8a020', '#ff80a0'], skin: '#f6d0b4', skinS: '#cc9e82', hair: '#7a4a24', style: 'messy', eye: '#4a6a2a', mouth: 'wavy', top: '#7a9a5a', shirt: '#f0f0e0', bags: '#a888b8', sweat: 1, rx: 9, ry: 12, browWorry: 1 },
    director: { bg: ['#5a1010', '#300808', '#a02020'], skin: '#e8b8a0', skinS: '#b8846c', hair: '#8a8a90', hairL: '#b8b8c0', style: 'receding', eye: '#2a2a3a', eyes: 'narrow', mouth: 'frown', top: '#1a1a22', shirt: '#e8e8ee', tie: '#7a1020', glasses: '#404048', rx: 10, ry: 14, browAngry: 1, wrinkles: 1, jaw: 0.4 },
    colleague: { bg: ['#2a8a8a', '#1a5a5a', '#80ffe0'], skin: '#f6cca8', skinS: '#d09a78', hair: '#c04a1a', hairL: '#e87a3a', style: 'curly', eye: '#3a7a3a', mouth: 'grin', top: '#2a8a8a', topS: '#1a6060', shirt: '#f0e8d8', blush: '#f09080', rx: 9, ry: 12 }
  };
  function makePortrait(key) {
    var c = mk(48, 48), g = c.g, f = PORTSPEC[key];
    if (key === 'narrator') {
      for (var y = 0; y < 48; y++) R(g, 0, y, 48, 1, 'rgb(' + (10 + y) + ',' + (8 + (y >> 1)) + ',' + (20 + y) + ')');
      E(g, 24, 20, 14, 18, 'rgba(255,240,200,0.10)'); E(g, 24, 20, 9, 12, 'rgba(255,240,200,0.10)');
      E(g, 24, 20, 9, 11, '#050308'); for (y = 34; y < 48; y++) { var w = 20 + (y - 34) * 2; R(g, 24 - (w >> 1), y, w, 1, '#050308'); }
      R(g, 22, 30, 5, 5, '#050308');
      // micro de studio
      L(g, 36, 47, 33, 30, 2, '#606070'); E(g, 33, 26, 3, 5, '#909098'); for (y = 22; y < 31; y += 2) R(g, 30, y, 7, 1, '#50505a'); E(g, 33, 26, 1, 3, '#c8c8d0');
      R(g, 15, 16, 2, 1, 'rgba(255,240,200,0.25)'); L(g, 15, 13, 17, 31, 1, 'rgba(255,230,180,0.35)');
      portFrame(g); return c;
    }
    f = f || PORTSPEC.colleague;
    portBg(g, f.bg[0], f.bg[1], f.bg[2]);
    var lay = mk(48, 48); portFace(lay.g, f); outline(lay, '#1a0e14');
    g.drawImage(lay, 0, 0);
    portFrame(g); return c;
  }
  // Portrait de Fabrice : PNG réduit depuis la planche de référence (base64), retouches par code pour les variantes
  var FAB_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAMAAABg3Am1AAAAb1BMVEX/+vTs5urw5ODgx8L1spD8qXv4nGrrp4WooLDzj1vkh1jZd0myjoQ8fuagc2SyXDmBVEVgWWpMRVpBP1c9Plk8PFc9O1E7O1Y4OVU3OFg0N1Y0Nl00NlY0NlVWMyk2M0k0JjExNFYtL1EnJjocGSmHelBwAAADr0lEQVR42r1V2XbbOgzMLSX6cik301YcRRRF8v+/sQPKTVpLz8VxvJxgOJgBCL19UjzijSLGWFsI3vjgU/YeH3W5xj1uS099+1eA24S4xbUh2afUWsYrhGDMWpfb1A97HAFr9ibk3DKl4y/lbEy+r/EIiEDE6rXJ4Z7vKREI4Y0x2rTYEa+AuGajkZG8c87mZF1yAUd47WuX+PEiempeI5xyQklhneJKKeeZCWZHvABizRoEUgg+IrikNwGE1hAep9eS4pI1C04ie+iBjw5xd290neKr6FjvOnj1lf9EjUI6H0x+jweGqr3XKIfO/SO4tB5elxMA8qX4rog+Rz5CuQl+LScloVT5zUAQzkm2woj4ej0yoEW6O9TP5zsDl8oYAsRzABf8S+/+EsqipLycaTBU0zhcjFOkdrQpGQ0KF0I+2notAW4IcVE0EpaPwiarcDwB7lTRYZYq/Bac/h2slYPAMPmVQCGn/H4E4OqsTnCb/vv5v7JqkMnim0tS5STdiUslXVIQQgk4iekbuIPJQiJQoTu4dLtWJ20iV3m3fxitGvefzipXXhlusTjI48+miR2Ar8BaJ9LJaDwyxkY8J0OIkVtLPUEjpLVpi0fRWVole4MHKcGA67N3TlmZlhNAleoJkHbkhKIGonE4J8cTwJpGqWiY8G4BcdQDAqiRXD0ugWuWA40rt/BJWucUBQeRRd9Ot0a6WNSkJKwc4C2KsdgEMtX3vsoer6sSe6Z1QDIXKbnEknJyUCrHnv+yNWhXxWs1VI5yP94QPxxs5sq2OE1ne4k4SkJ3BXkve0FysMLRjiGO15I6R1bI78OBOVIKfyJj8d6I41ASsazpOxttQe9tqqcl9ScAvK1pJGs5YYSwqMtNTxEnorsKWNuXTW+yTcrpVm/v05noHSDogtIGQPdSUlazWrvul2ndn1hTbGgtVqzAXcLlpnzd5nayNboItHvFfUNqD0v5zLcwtymeiI7xulbmuKIBtA59sBfGWCsbEPXIcL2ttXmGoRWQQG2zSAfBvBW/tVY+lr8Aa2t1LozdBVHg1khF+bpt21bmMoft44thebzX1mY/z3fGVjVChoUS9psAABgVl9+A5VHaFnyoc4PGgMuDYVWa7QRz6Qx12741LLP3cWvzXJlmHssGnrI97hUE2xxQ7l8Aoq0zHtTgwACifE3lPQnm0upW/gB8fuLn1goBPPN2RL5nOmh2hQ9Ib2V+VvQF2ArsLteMpyxLEu3tgjUdvEEx8eyZvwClxa9V24FFPAAAAABJRU5ErkJggg==';
  function fabOverlay(g, key) {
    if (key === 'fabrice_tired') {
      // cernes, cheveux en bataille, bouche lasse, col de travers, goutte
      R(g, 16, 21, 5, 1, '#8a5a7a'); R(g, 26, 21, 5, 1, '#8a5a7a'); R(g, 17, 22, 3, 1, '#b07a80'); R(g, 27, 22, 3, 1, '#b07a80');
      R(g, 16, 18, 5, 1, '#5a3a40'); R(g, 26, 18, 5, 1, '#5a3a40');
      R(g, 19, 28, 10, 4, '#f38f5b'); R(g, 20, 29, 8, 2, '#f89c6a'); R(g, 20, 30, 8, 1, '#6a2a22'); P(g, 19, 31, '#6a2a22'); P(g, 28, 29, '#6a2a22');
      var hs = [[12, 6], [16, 3], [21, 2], [27, 2], [32, 4], [36, 7], [24, 1]];
      hs.forEach(function (p) { L(g, p[0], p[1] + 4, p[0] + ((p[0] & 1) ? 2 : -2), p[1], 1, '#b69e96'); P(g, p[0], p[1] + 4, '#7c6e74'); });
      L(g, 14, 40, 22, 47, 2, '#e6e6ee'); L(g, 30, 39, 26, 47, 1, '#1a1a30'); R(g, 35, 38, 6, 1, '#1a1a30'); L(g, 9, 42, 14, 46, 1, '#1a1a30');
      R(g, 37, 12, 2, 3, '#9fe0ff'); P(g, 37, 11, '#d0f4ff');
    } else if (key === 'fabrice_happy') {
      // yeux plissés de joie, joues roses, étincelles
      R(g, 16, 19, 5, 1, '#f89c6a'); R(g, 26, 19, 5, 1, '#f89c6a');
      L(g, 16, 19, 18, 18, 1, '#3a2020'); L(g, 18, 18, 20, 19, 1, '#3a2020'); L(g, 26, 19, 28, 18, 1, '#3a2020'); L(g, 28, 18, 30, 19, 1, '#3a2020');
      R(g, 13, 24, 4, 2, '#ff7a6a'); R(g, 31, 24, 4, 2, '#ff7a6a');
      [[6, 8], [41, 12], [5, 30], [42, 32]].forEach(function (p) { P(g, p[0], p[1] - 2, '#fff7a0'); P(g, p[0], p[1] + 2, '#fff7a0'); P(g, p[0] - 2, p[1], '#fff7a0'); P(g, p[0] + 2, p[1], '#fff7a0'); R(g, p[0] - 1, p[1] - 1, 3, 3, '#ffe14a'); P(g, p[0], p[1], '#fff'); });
    } else if (key === 'fabrice_angry') {
      // sourcils froncés, veine, rougeur, dents serrées
      L(g, 15, 15, 21, 18, 2, '#3a2020'); L(g, 33, 15, 27, 18, 2, '#3a2020');
      g.fillStyle = 'rgba(255,40,30,0.22)'; g.fillRect(12, 8, 26, 26);
      var vx = 31, vy = 8; R(g, vx, vy, 1, 3, '#d02020'); R(g, vx + 3, vy, 1, 3, '#d02020'); R(g, vx, vy + 1, 4, 1, '#d02020'); R(g, vx + 1, vy + 3, 2, 1, '#d02020');
      R(g, 20, 29, 9, 3, '#fffaf4'); R(g, 20, 31, 9, 1, '#5a1010'); for (var x = 21; x < 29; x += 2) R(g, x, 29, 1, 2, '#9a8a8a'); R(g, 20, 28, 9, 1, '#5a1010');
      L(g, 4, 4, 8, 8, 1, '#ff4040'); L(g, 8, 4, 4, 8, 1, '#ff4040');
    }
  }
  function buildPortraits() {
    ['client1', 'client2', 'client3', 'client4', 'client5', 'manager', 'intern', 'director', 'narrator', 'colleague'].forEach(function (k) { PORT[k] = makePortrait(k); });
    ['fabrice', 'fabrice_tired', 'fabrice_happy', 'fabrice_angry'].forEach(function (k) {
      var c = mk(48, 48); PORT[k] = c;
      portBg(c.g, '#34365a', '#2a2c4a'); portFace(c.g, PORTSPEC.fabrice); fabOverlay(c.g, k); portFrame(c.g);
    });
    // remplacement par le portrait de référence quand l'image est décodée
    try {
      var img = new Image();
      img.onload = function () {
        ['fabrice', 'fabrice_tired', 'fabrice_happy', 'fabrice_angry'].forEach(function (k) {
          var c = PORT[k], g = c.g; g.clearRect(0, 0, 48, 48); g.drawImage(img, 0, 0); fabOverlay(g, k); portFrame(g);
        });
      };
      img.src = FAB_PNG;
    } catch (e) { /* repli dessiné conservé */ }
  }
  S.portrait = function (key) {
    if (!PORT.fabrice) buildPortraits();
    return PORT[key] || PORT[(key || '').replace(/_.*/, '')] || PORT.colleague;
  };

  /* ================= ENNEMIS ================= */
  var EN = {}; // EN[kind][state] = [sprites]
  var ESIZE = { bug: [22, 18], popup: [26, 22], spammer: [24, 28], cloud: [32, 22], cable: [26, 14], manager: [22, 36], intern: [22, 36], firewall: [36, 46], printer: [26, 24] };
  var EDRAW = {
    bug: function (g, st, f) {
      var b = (st === 'walk' && (f & 1)) ? 1 : 0, by = 16 - b;
      // pattes (3 visibles) qui alternent
      var lp = [[0, 2], [2, 0], [0, -2], [-2, 0]][f & 3];
      for (var i = 0; i < 3; i++) { var lx = 6 + i * 4; L(g, lx, by - 4, lx + (i & 1 ? lp[0] : -lp[0]) - 1, 17, 1, '#2a1a10'); }
      // corps (carapace violette, ventre vert) + tête
      E(g, 10, by - 7, 7, 5, '#6a2a8a'); E(g, 9, by - 8, 6, 3, '#8a44b0'); R(g, 4, by - 4, 12, 2, '#5ab040');
      L(g, 10, by - 12, 10, by - 3, 1, '#3a1050');
      P(g, 7, by - 9, '#d0a0ff'); P(g, 12, by - 8, '#e05050'); P(g, 6, by - 6, '#e05050');
      E(g, 16, by - 7, 4, 4, '#5ab040'); E(g, 16, by - 8, 3, 2, '#8ad060');
      // yeux énormes
      E(g, 16, by - 10, 3, 3, '#ffffff'); E(g, 19, by - 9, 2, 3, '#ffffff');
      var pd = st === 'stun' ? 0 : 1;
      R(g, 16 + pd, by - 10, 2, 2, '#101010'); R(g, 19, by - 9, 1, 2, '#101010');
      // antennes
      L(g, 15, by - 13, 13, by - 17, 1, '#2a1a10'); L(g, 18, by - 12, 20, by - 16, 1, '#2a1a10'); P(g, 13, by - 17, '#ff4040'); P(g, 20, by - 16, '#ff4040');
      if (st === 'attack') { R(g, 17, by - 5, 4, 2, '#5a0a0a'); P(g, 18, by - 5, '#fff'); P(g, 20, by - 5, '#fff'); }
      else if (st === 'hurt') { R(g, 17, by - 5, 3, 1, '#5a0a0a'); R(g, 15, by - 11, 6, 1, '#2a1a10'); }
      else { P(g, 17, by - 5, '#2a1a10'); P(g, 18, by - 4, '#2a1a10'); P(g, 19, by - 5, '#2a1a10'); }
    },
    popup: function (g, st, f) {
      var y0 = 2 + ((f & 2) ? 1 : 0);
      R(g, 1, y0, 24, 18, '#c8c8c8'); R(g, 1, y0, 24, 1, '#ffffff'); R(g, 1, y0, 1, 18, '#ffffff'); R(g, 24, y0, 1, 18, '#606060'); R(g, 1, y0 + 17, 24, 1, '#606060');
      R(g, 2, y0 + 1, 22, 4, st === 'attack' ? '#c01818' : '#0a2a9a'); R(g, 2, y0 + 1, 11, 4, st === 'attack' ? '#e04040' : '#2a5ad0');
      R(g, 19, y0 + 1, 4, 3, '#c8c8c8'); P(g, 20, y0 + 1, '#000'); P(g, 22, y0 + 3, '#000'); P(g, 21, y0 + 2, '#000'); P(g, 22, y0 + 1, '#000'); P(g, 20, y0 + 3, '#000');
      R(g, 3, y0 + 6, 20, 10, '#ffffff');
      // yeux colériques + bouche
      var e = st === 'stun';
      R(g, 6, y0 + 7, 3, 3, '#101010'); R(g, 16, y0 + 7, 3, 3, '#101010'); if (!e) { P(g, 7, y0 + 8, '#fff'); P(g, 17, y0 + 8, '#fff'); }
      L(g, 5, y0 + 6, 9, y0 + 7, 1, '#c01818'); L(g, 15, y0 + 7, 19, y0 + 6, 1, '#c01818');
      R(g, 4, y0 + 12, 18, 3, (f & 1) ? '#ffe040' : '#40d040'); mini(g, 'CLIC', 5, y0 + 11, '#101010');
      if (st === 'attack') { R(g, 10, y0 + 10, 5, 1, '#5a0a0a'); }
    },
    spammer: function (g, st, f) {
      // boîte aux lettres jaune sur pattes
      var lp = (st === 'walk' || st === 'attack') ? (f & 1) : 0;
      L(g, 8, 20, 7 - lp, 27, 2, '#202028'); L(g, 15, 20, 16 + lp, 27, 2, '#202028'); R(g, 4 - lp, 26, 5, 2, '#202028'); R(g, 15 + lp, 26, 5, 2, '#202028');
      R(g, 3, 4, 18, 18, '#f0c020'); R(g, 3, 4, 18, 2, '#fff070'); R(g, 3, 4, 2, 18, '#ffe050'); R(g, 19, 4, 2, 18, '#c09010'); E(g, 12, 4, 9, 3, '#f0c020'); E(g, 12, 3, 7, 1, '#fff070');
      // fente = bouche
      var open = st === 'attack';
      R(g, 6, 13, 12, open ? 4 : 2, '#2a1a10'); if (open) { R(g, 7, 13, 1, 2, '#fff'); R(g, 10, 13, 1, 2, '#fff'); R(g, 13, 13, 1, 2, '#fff'); R(g, 16, 13, 1, 2, '#fff'); R(g, 8, 15, 8, 2, '#f8f8f0'); P(g, 11, 16, '#c02020'); }
      // yeux
      R(g, 6, 8, 4, 3, '#fff'); R(g, 14, 8, 4, 3, '#fff'); R(g, 8, 9, 2, 2, '#101010'); R(g, 16, 9, 2, 2, '#101010');
      L(g, 5, 7, 10, 8, 1, '#5a3000'); L(g, 14, 8, 19, 7, 1, '#5a3000');
      // logo @ rouge
      mini(g, '@', 10, 18, '#c02020');
      // petit drapeau
      R(g, 21, 6, 1, 8, '#404040'); R(g, 22, 6, 3, 3, '#e02020');
    },
    cloud: function (g, st, f) {
      var dk = st === 'attack', c1 = dk ? '#7a7a8e' : '#c8ccd8', c2 = dk ? '#5a5a6e' : '#9aa0b4', c3 = dk ? '#9a9ab0' : '#f0f2f8';
      var w = (f & 1) ? 1 : 0;
      E(g, 9, 11, 7, 5, c1); E(g, 17, 8 - w, 8, 6, c1); E(g, 24, 12, 6, 4, c1); R(g, 4, 13, 24, 4, c1);
      E(g, 16, 6 - w, 6, 3, c3); E(g, 8, 9, 4, 2, c3); R(g, 4, 16, 24, 1, c2); E(g, 24, 14, 5, 2, c2);
      // visage grognon
      L(g, 11, 8, 15, 10, 1, '#2a2a3a'); L(g, 23, 8, 19, 10, 1, '#2a2a3a');
      R(g, 13, 11, 2, 2, '#1a1a2a'); R(g, 20, 11, 2, 2, '#1a1a2a');
      R(g, 15, 15, 5, 1, '#2a2a3a'); P(g, 14, 16, '#2a2a3a'); P(g, 20, 16, '#2a2a3a');
      if (dk) { L(g, 16, 18, 14, 21, 1, '#ffe040'); L(g, 14, 21, 17, 21, 1, '#ffe040'); P(g, 8, 19 + (f & 1), '#5fb0ff'); P(g, 24, 18 + ((f + 1) & 1), '#5fb0ff'); }
      if (st === 'hurt') { R(g, 15, 14, 4, 3, '#2a2a3a'); }
    },
    cable: function (g, st, f) {
      // câble bleu ondulant + tête RJ45
      var ph = f & 3, by = 12;
      for (var x = 1; x < 16; x++) {
        var y = by - 3 + Math.round(Math.sin((x + ph * 2) * 0.8) * (st === 'attack' ? 1 : 2));
        R(g, x, y, 1, 3, '#2a6ad8'); P(g, x, y, '#6aa8ff');
      }
      var hy = st === 'attack' ? by - 8 : by - 6;
      R(g, 15, hy, 9, 6, '#d8e8f0'); R(g, 15, hy, 9, 1, '#ffffff'); R(g, 15, hy + 5, 9, 1, '#8aa0b0');
      R(g, 13, hy + 1, 3, 4, '#2a6ad8'); // manchon
      R(g, 17, hy - 2, 4, 2, '#c8d8e0'); // clip
      for (var i = 0; i < 4; i++) P(g, 18 + i, hy + 4, '#e0a020'); // broches cuivrées
      R(g, 19, hy + 1, 2, 2, '#ffffff'); P(g, 20, hy + 1, '#101010'); P(g, 22, hy + 1, '#101010');
      if (st === 'attack') { P(g, 24, hy + 3, '#e02020'); P(g, 25, hy + 4, '#e02020'); }
    },
    firewall: function (g, st, f) {
      // mur de briques orangées avec visage + flammes au sommet
      var x0 = 3, y0 = 12;
      R(g, x0, y0, 30, 34, '#b84a1a');
      for (var r = 0; r < 8; r++) for (var c = -1; c < 5; c++) {
        var bx = x0 + c * 7 + ((r & 1) ? 3 : 0), byy = y0 + r * 4 + 1;
        var x1 = Math.max(x0, bx), x2 = Math.min(x0 + 30, bx + 6); if (x2 <= x1) continue;
        R(g, x1, byy, x2 - x1, 3, ((r * 3 + c) % 4 === 0) ? '#e8742a' : '#d8602a'); R(g, x1, byy, x2 - x1, 1, '#f8a050');
      }
      // flammes
      var fl = ['#ffe040', '#ffa020', '#ff5010'];
      for (var i = 0; i < 6; i++) {
        var hh = 6 + ((i * 7 + f * 3) % 5), fx = x0 + 1 + i * 5;
        E(g, fx + 2, y0 - hh / 2, 2, Math.ceil(hh / 2), fl[2]); E(g, fx + 2, y0 - hh / 2 + 2, 1, Math.ceil(hh / 2) - 1, fl[1]); P(g, fx + 2, y0 - 2, fl[0]);
      }
      // visage
      var ey = y0 + 9;
      R(g, x0 + 6, ey, 6, 5, '#ffffff'); R(g, x0 + 18, ey, 6, 5, '#ffffff');
      if (st === 'stun') { L(g, x0 + 7, ey + 1, x0 + 10, ey + 4, 1, '#101010'); L(g, x0 + 10, ey + 1, x0 + 7, ey + 4, 1, '#101010'); L(g, x0 + 19, ey + 1, x0 + 22, ey + 4, 1, '#101010'); L(g, x0 + 22, ey + 1, x0 + 19, ey + 4, 1, '#101010'); }
      else { R(g, x0 + 9, ey + 2, 2, 3, '#101010'); R(g, x0 + 21, ey + 2, 2, 3, '#101010'); }
      R(g, x0 + 5, ey - 2, 8, 2, '#3a1000'); R(g, x0 + 17, ey - 2, 8, 2, '#3a1000'); P(g, x0 + 12, ey - 1, '#3a1000'); P(g, x0 + 17, ey - 1, '#3a1000');
      var m = st === 'attack' ? 6 : (st === 'hurt' ? 4 : 3);
      R(g, x0 + 8, ey + 9, 14, m, '#3a0800'); for (i = 0; i < 4; i++) { R(g, x0 + 9 + i * 3, ey + 9, 2, 2, '#ffffff'); }
      if (st === 'attack') for (i = 0; i < 4; i++) R(g, x0 + 9 + i * 3, ey + 9 + m - 2, 2, 2, '#ffffff');
      // cadenas sur le torse
      R(g, x0 + 12, ey + 17, 6, 5, '#e8c030'); R(g, x0 + 13, ey + 15, 4, 2, '#a0a0a8'); R(g, x0 + 14, ey + 16, 2, 1, '#b84a1a'); P(g, x0 + 15, ey + 19, '#3a2a00');
      // pieds
      R(g, x0 + 3, 44, 8, 2, '#3a1a0a'); R(g, x0 + 19, 44, 8, 2, '#3a1a0a');
    },
    printer: function (g, st, f) {
      var b = (st === 'walk' && (f & 1)) ? 1 : 0, y0 = 6 - b;
      // pieds
      R(g, 5, 21, 3, 3, '#303030'); R(g, 17, 21, 3, 3, '#303030');
      R(g, 2, y0 + 4, 22, 12, '#e8e2cc'); R(g, 2, y0 + 4, 22, 1, '#ffffff'); R(g, 2, y0 + 15, 22, 1, '#a8a290'); R(g, 22, y0 + 4, 2, 12, '#c8c2ac');
      R(g, 5, y0, 16, 5, '#d8d2bc'); R(g, 5, y0, 16, 1, '#f8f8f0'); R(g, 7, y0 - 3, 12, 3, '#ffffff'); // bac papier
      // gueule : fente avec dents de papier
      var open = st === 'attack' ? 4 : 2;
      R(g, 5, y0 + 10, 16, open, '#2a1a1a');
      for (var i = 0; i < 5; i++) { P(g, 6 + i * 3, y0 + 10, '#ffffff'); P(g, 7 + i * 3, y0 + 10, '#ffffff'); P(g, 6 + i * 3, y0 + 11, '#ffffff'); }
      if (st === 'attack') { R(g, 21, y0 + 10, 4, 3, '#ffffff'); }
      // yeux = voyants rageurs
      R(g, 6, y0 + 6, 4, 2, '#ff3020'); R(g, 15, y0 + 6, 4, 2, '#ff3020'); P(g, 7, y0 + 6, '#ffd0c0'); P(g, 16, y0 + 6, '#ffd0c0');
      L(g, 5, y0 + 4, 10, y0 + 5, 1, '#3a3020'); L(g, 15, y0 + 5, 20, y0 + 4, 1, '#3a3020');
      R(g, 20, y0 + 13, 2, 1, (f & 1) ? '#40ff40' : '#208020');
      if (st === 'hurt') { R(g, 5, y0 + 10, 16, 2, '#2a1a1a'); L(g, 6, y0 + 6, 9, y0 + 7, 1, '#101010'); }
    }
  };
  var ENEMY_PEOPLE = {
    manager: function (st, f) {
      var sp = PEOPLE.manager;
      if (st === 'attack') return personCanvas(sp, { leg: f & 3, arms: 'fwd', expr: 'attack', lean: 1 });
      if (st === 'hurt') return personCanvas(sp, { arms: 'up', expr: 'hurt' });
      if (st === 'stun') return personCanvas(sp, { arms: 'down', expr: 'hurt' });
      return personCanvas(sp, { leg: f & 3, arms: 'down', expr: 'n', bob: (f & 1) });
    },
    intern: function (st, f) {
      var sp = PEOPLE.intern;
      if (st === 'attack') return personCanvas(sp, { leg: 0, arms: f & 1 ? 'up' : 'hold', expr: 'angry' });
      if (st === 'hurt') return personCanvas(sp, { leg: f & 3, arms: 'up', expr: 'cry' });
      if (st === 'stun') return personCanvas(sp, { arms: 'down', expr: 'cry' });
      return personCanvas(sp, { leg: f & 3, arms: 'hold', expr: 'n', bob: (f & 1) });
    }
  };
  function stunStars(g, w, top, f) {
    for (var k = 0; k < 3; k++) {
      var a = f * 0.8 + k * 2.094, sx = Math.round(w / 2 + Math.cos(a) * 6), sy = Math.round(top + Math.sin(a) * 2);
      P(g, sx, sy, '#ffe14a'); P(g, sx - 1, sy, '#ffe14a'); P(g, sx + 1, sy, '#ffe14a'); P(g, sx, sy - 1, '#ffe14a'); P(g, sx, sy + 1, '#ffe14a');
    }
  }
  function buildEnemies() {
    Object.keys(ESIZE).forEach(function (kind) {
      var sz = ESIZE[kind], A = EN[kind] = {};
      function one(st, f) {
        if (ENEMY_PEOPLE[kind]) return ENEMY_PEOPLE[kind](st, f);
        var c = mk(sz[0], sz[1]); EDRAW[kind](c.g, st, f); return outline(c, PAL.out);
      }
      ['walk', 'attack', 'hurt', 'stun'].forEach(function (st) {
        var n = st === 'walk' ? 4 : 2; A[st] = [];
        for (var f = 0; f < n; f++) {
          var c = one(st, f);
          if (st === 'stun') { var top = kind === 'firewall' ? 3 : (kind === 'manager' || kind === 'intern' ? 3 : 2); stunStars(c.g, sz[0], top, f * 2); }
          if (st === 'hurt' && f === 1) { // flash blanc
            var w = mk(c.width, c.height); w.g.drawImage(c, 0, 0); w.g.globalCompositeOperation = 'source-atop'; w.g.fillStyle = 'rgba(255,255,255,0.7)'; w.g.fillRect(0, 0, c.width, c.height); c = w;
          }
          A[st].push(spr(c, sz[0] >> 1, sz[1]));
        }
      });
      // mort : aplati comme un carton + petit « pouf »
      var base = one('hurt', 0), d = mk(sz[0] + 8, sz[1]), hh = Math.max(4, Math.round(sz[1] * 0.3));
      d.g.drawImage(base, 0, 0, base.width, base.height, 4, sz[1] - hh, sz[0], hh);
      E(d.g, 4, sz[1] - 3, 3, 2, 'rgba(255,255,255,0.8)'); E(d.g, sz[0] + 4, sz[1] - 4, 3, 2, 'rgba(255,255,255,0.8)');
      A.dead = [spr(d, (sz[0] + 8) >> 1, sz[1])];
    });
  }
  S.drawEnemy = function (ctx, kind, x, y, o) {
    o = o || {}; var A = EN[kind]; if (!A) return;
    var list = A[o.state] || A.walk, fr = o.frame | 0;
    var div = (o.state === 'walk' || !o.state) ? 2 : 3;
    blit(ctx, list[Math.floor(fr / div) % list.length], x, y, o.facing || 1);
  };

  /* ================= PROJECTILES ================= */
  var PROJ = {};
  function buildProjectiles() {
    var i, c;
    PROJ.spam = [];
    for (i = 0; i < 2; i++) {
      c = mk(21, 12); var g = c.g, dy = i;
      R(g, 1, 1 + dy, 19, 10, '#f4f0e0'); L(g, 1, 1 + dy, 9, 6 + dy, 1, '#b8b098'); L(g, 19, 1 + dy, 10, 6 + dy, 1, '#b8b098');
      R(g, 2, 6 + dy, 17, 5, '#f4f0e0'); mini(g, 'SPAM', 2, 5 + dy, '#d01818'); R(g, 16, 2 + dy, 3, 2, '#2a6ad8');
      PROJ.spam.push(spr(outline(c, PAL.out), 10, 11));
    }
    PROJ.raindrop = [];
    c = mk(5, 8); R(c.g, 1, 3, 3, 4, '#3a8ae8'); P(c.g, 2, 1, '#3a8ae8'); P(c.g, 2, 2, '#3a8ae8'); P(c.g, 2, 4, '#bfe6ff'); R(c.g, 1, 6, 3, 1, '#2a6ab8');
    PROJ.raindrop.push(spr(c, 2, 7));
    PROJ.ticket = [];
    for (i = 0; i < 4; i++) {
      c = mk(12, 12); g = c.g; g.translate(6, 6); g.rotate(i * Math.PI / 2); g.translate(-6, -6);
      R(g, 2, 2, 8, 8, '#2a6ad8'); R(g, 2, 2, 8, 2, '#5a9aff'); R(g, 3, 5, 6, 1, '#ffffff'); R(g, 3, 7, 4, 1, '#ffffff'); P(g, 8, 8, '#ffe040');
      g.setTransform(1, 0, 0, 1, 0, 0);
      PROJ.ticket.push(spr(outline(c, PAL.out), 6, 10));
    }
    PROJ.paper = [];
    for (i = 0; i < 4; i++) {
      c = mk(12, 10); g = c.g;
      var w = [8, 6, 8, 4][i];
      R(g, 6 - w / 2, 2, w, 6, '#ffffff'); R(g, 6 - w / 2, 2, w, 1, '#e8e8f0'); if (w > 4) { R(g, 7 - w / 2, 4, w - 2, 1, '#9090a0'); R(g, 7 - w / 2, 6, w - 3, 1, '#9090a0'); }
      PROJ.paper.push(spr(outline(c, PAL.out), 6, 8));
    }
  }
  S.drawProjectile = function (ctx, kind, x, y, o) {
    o = o || {}; var l = PROJ[kind];
    if (!l) { if (ITEM[kind]) return S.drawItem(ctx, kind, x, y, o); return; }
    blit(ctx, l[Math.floor((o.frame | 0) / 2) % l.length], x, y, o.facing || 1);
  };

  /* ================= OBJETS PORTABLES ET RAMASSABLES ================= */
  var ITEM = {};
  var IDRAW = {
    crate: function (g) {
      R(g, 1, 3, 14, 13, '#c89a5a'); R(g, 1, 3, 14, 2, '#e8c08a'); R(g, 1, 15, 14, 1, '#8a6030'); R(g, 14, 3, 1, 13, '#a87a40');
      R(g, 4, 7, 8, 4, '#f8f0e0'); R(g, 5, 8, 6, 1, '#8a6030'); R(g, 5, 10, 4, 1, '#8a6030');
      R(g, 6, 4, 4, 1, '#5a3a18'); R(g, 7, 13, 2, 1, '#a87a40');
    },
    server: function (g) {
      R(g, 0, 4, 16, 12, '#2a2a34'); R(g, 0, 4, 16, 1, '#5a5a6a'); R(g, 0, 15, 16, 1, '#101018');
      for (var i = 0; i < 3; i++) { R(g, 1, 6 + i * 3, 14, 2, '#3a3a48'); P(g, 12, 6 + i * 3, i === 1 ? '#ff4040' : '#40ff60'); P(g, 14, 6 + i * 3, '#40c0ff'); R(g, 2, 6 + i * 3, 7, 1, '#18181e'); }
      R(g, 0, 5, 1, 10, '#9a9aaa'); R(g, 15, 5, 1, 10, '#9a9aaa');
    },
    printer_box: function (g) {
      R(g, 1, 6, 14, 10, '#d8d2bc'); R(g, 1, 6, 14, 1, '#f8f8f0'); R(g, 3, 3, 10, 3, '#c8c2ac'); R(g, 4, 1, 8, 2, '#ffffff');
      R(g, 3, 10, 10, 2, '#3a3430'); R(g, 11, 7, 2, 1, '#606060'); R(g, 1, 15, 14, 1, '#9a9480');
    },
    coffee_machine: function (g) {
      R(g, 2, 1, 12, 15, '#3a3a40'); R(g, 2, 1, 12, 2, '#c02020'); R(g, 4, 4, 8, 3, '#80d0ff'); mini(g, '0.5', 4, 3, '#0a3050');
      R(g, 5, 9, 6, 5, '#181818'); R(g, 7, 11, 2, 3, '#f8f8f0'); R(g, 7, 9, 2, 1, '#909090'); R(g, 2, 15, 12, 1, '#101010');
    },
    chair: function (g) {
      R(g, 3, 1, 8, 7, '#2a2a6a'); R(g, 3, 1, 8, 1, '#4a4aa0'); R(g, 2, 8, 11, 2, '#2a2a6a'); R(g, 2, 8, 11, 1, '#4a4aa0');
      R(g, 7, 10, 2, 3, '#808088'); R(g, 3, 13, 10, 1, '#606068');
      P(g, 3, 14, '#101010'); P(g, 7, 14, '#101010'); P(g, 12, 14, '#101010'); R(g, 2, 15, 3, 1, '#101010'); R(g, 11, 15, 3, 1, '#101010'); R(g, 6, 15, 3, 1, '#101010');
    },
    binder: function (g) {
      R(g, 3, 1, 10, 15, '#2a5ab0'); R(g, 3, 1, 2, 15, '#1a3a80'); R(g, 6, 3, 6, 4, '#ffffff'); R(g, 7, 4, 4, 1, '#2a2a2a'); R(g, 7, 5, 3, 1, '#2a2a2a');
      E(g, 9, 11, 2, 2, '#1a3a80'); P(g, 9, 11, '#e0e0e8'); R(g, 12, 1, 1, 15, '#4a7ad0');
    },
    tower: function (g) {
      R(g, 3, 0, 10, 16, '#d8d0b8'); R(g, 3, 0, 10, 1, '#f8f4e8'); R(g, 12, 0, 1, 16, '#a8a088'); R(g, 3, 15, 10, 1, '#8a8470');
      R(g, 5, 2, 6, 2, '#a8a088'); R(g, 5, 5, 6, 1, '#3a3a3a'); R(g, 5, 7, 6, 2, '#a8a088'); P(g, 6, 12, '#40ff40'); P(g, 8, 12, '#ffa020'); R(g, 5, 10, 6, 1, '#c0b8a0');
    }
  };
  function franc(g, x, y, w, h) {
    R(g, x, y, w, h, '#a8c890'); R(g, x, y, w, 1, '#d0e8b8'); R(g, x, y + h - 1, w, 1, '#6a8a5a');
    E(g, x + 3, y + (h >> 1), 1, 2, '#6a8a5a'); R(g, x + w - 3, y + 1, 2, h - 2, '#c8b880');
  }
  function buildItems() {
    Object.keys(IDRAW).forEach(function (k) { var c = mk(16, 16); IDRAW[k](c.g); ITEM[k] = [spr(outline(c, PAL.out), 8, 16)]; });
    var c, g, i;
    // franc : billet de 500 F rétro (12×9) – 2 images (scintillement)
    ITEM.franc = [];
    for (i = 0; i < 2; i++) {
      c = mk(14, 11); g = c.g; R(g, 1, 1, 12, 9, '#9ec08a'); R(g, 1, 1, 12, 1, '#d4ecc0'); R(g, 1, 9, 12, 1, '#5a7a4a');
      R(g, 2, 3, 4, 5, '#c8d8a0'); P(g, 3, 4, '#5a7a4a'); R(g, 3, 5, 2, 2, '#6a8a5a');
      mini(g, '500', 6, 3, '#2a4a2a'); if (i) { P(g, 12, 2, '#ffffff'); P(g, 11, 1, '#ffffff'); }
      ITEM.franc.push(spr(outline(c, PAL.out), 7, 10));
    }
    // liasse
    ITEM.franc_bundle = [];
    for (i = 0; i < 2; i++) {
      c = mk(16, 13); g = c.g;
      for (var k = 0; k < 4; k++) { R(g, 1, 9 - k * 2, 14, 3, k & 1 ? '#8eb07a' : '#a8c890'); R(g, 1, 9 - k * 2, 14, 1, '#d4ecc0'); }
      R(g, 6, 2, 4, 10, '#e8d040'); R(g, 6, 2, 4, 1, '#fff080'); mini(g, 'F', 7, 4, '#5a4000');
      if (i) { P(g, 14, 3, '#fff'); P(g, 13, 2, '#fff'); P(g, 15, 2, '#fff'); }
      ITEM.franc_bundle.push(spr(outline(c, PAL.out), 8, 12));
    }
    // contrat signé
    c = mk(13, 15); g = c.g;
    R(g, 1, 1, 10, 13, '#ffffff'); R(g, 9, 1, 2, 2, '#d0d0d8'); for (i = 0; i < 4; i++) R(g, 2, 3 + i * 2, 7 - (i & 1) * 2, 1, '#8a8aa0');
    E(g, 7, 10, 3, 2, '#e02020'); E(g, 7, 10, 2, 1, '#ffffff'); R(g, 6, 10, 3, 1, '#e02020');
    L(g, 2, 12, 5, 11, 1, '#2a3ab0');
    ITEM.contract = [spr(outline(c, PAL.out), 6, 14)];
    // café fumant (3 images de vapeur)
    ITEM.coffee = [];
    for (i = 0; i < 3; i++) {
      c = mk(10, 14); g = c.g;
      R(g, 2, 6, 6, 7, '#f8f4ec'); R(g, 2, 6, 6, 1, '#6a3a1a'); R(g, 2, 9, 6, 2, '#c02020'); R(g, 7, 7, 1, 6, '#c8c0b0'); R(g, 3, 12, 4, 1, '#c8c0b0');
      var sx = [3, 5, 4][i]; P(g, sx, 4, '#d0d0d8'); P(g, sx + 1, 3, '#d0d0d8'); P(g, sx, 2, '#e8e8f0'); P(g, sx + 2, 1, '#f0f0f8');
      outline(c, PAL.out);
      ITEM.coffee.push(spr(c, 5, 13));
    }
    // vie : trottinette dorée
    ITEM.life = [];
    for (i = 0; i < 2; i++) {
      c = mk(16, 14); g = c.g; var gold = '#f0c020', gl = '#fff080', gd = '#a06a08';
      L(g, 12, 10, 10, 2, 2, gold); P(g, 12, 3, gl); R(g, 8, 1, 6, 2, gold); R(g, 8, 1, 6, 1, gl);
      R(g, 3, 9, 10, 2, gold); R(g, 3, 9, 10, 1, gl); R(g, 1, 9, 2, 1, '#e8261a');
      M(g, ['.ddd.', 'dgYgd', 'dYdYd', 'dgYgd', '.ddd.'], { d: gd, g: gold, Y: gl }, 0, 9);
      M(g, ['.ddd.', 'dgYgd', 'dYdYd', 'dgYgd', '.ddd.'], { d: gd, g: gold, Y: gl }, 10, 9);
      if (i) { P(g, 14, 0, '#ffffff'); P(g, 13, 0, '#fff'); P(g, 15, 0, '#fff'); P(g, 14, 1, '#fff'); P(g, 4, 5, '#ffffff'); }
      ITEM.life.push(spr(outline(c, PAL.out), 7, 14));
    }
    // badge visiteur
    c = mk(12, 13); g = c.g;
    R(g, 5, 0, 2, 3, '#808088'); R(g, 1, 2, 10, 10, '#ffffff'); R(g, 1, 2, 10, 3, '#d02020'); mini(g, 'V', 4, 2, '#ffffff');
    R(g, 2, 6, 3, 4, '#f0b090'); P(g, 3, 6, '#7a6a6a'); R(g, 6, 7, 4, 1, '#606070'); R(g, 6, 9, 3, 1, '#606070');
    ITEM.badge = [spr(outline(c, PAL.out), 6, 12)];
  }
  S.drawItem = function (ctx, kind, x, y, o) {
    o = o || {}; var l = ITEM[kind]; if (!l) return;
    var fr = o.frame | 0, s = l[Math.floor(fr / 8) % l.length];
    blit(ctx, s, x, y, o.facing || 1);
  };

  /* ================= PNJ ================= */
  var NPC = {};
  function buildNPCs() {
    ['client1', 'client2', 'client3', 'client4', 'client5', 'colleague', 'director'].forEach(function (k) {
      var sp = PEOPLE[k];
      NPC[k] = {
        idle: [spr(personCanvas(sp, { arms: k === 'client5' ? 'hold' : 'down', expr: 'n', smoke: 1 }), 11, 36), spr(personCanvas(sp, { arms: k === 'client5' ? 'hold' : 'down', expr: 'n', bob: 1 }), 11, 36)],
        talk: [spr(personCanvas(sp, { arms: 'wave', expr: 'happy', leg: 0 }), 11, 36), spr(personCanvas(sp, { arms: 'wave', expr: 'n', leg: 1 }), 11, 36)],
        happy: [spr(personCanvas(sp, { arms: 'up', expr: 'happy' }), 11, 36), spr(personCanvas(sp, { arms: 'up', expr: 'happy', bob: 1 }), 11, 36)],
        angry: [spr(personCanvas(sp, { arms: 'fwd', expr: 'angry' }), 11, 36), spr(personCanvas(sp, { arms: 'fwd', expr: 'attack' }), 11, 36)],
        walk: [0, 1, 2, 3].map(function (f) { return spr(personCanvas(sp, { leg: f, arms: 'down', bob: f & 1 }), 11, 36); })
      };
    });
    // stagiaire noyé dans une pile de tickets (36×30), 4 images
    NPC.intern_drowning = { idle: [] };
    for (var f = 0; f < 4; f++) {
      var c = mk(38, 34), g = c.g, sp = PEOPLE.intern;
      personHead(g, 15, 6 + (f & 1), sp, 'cry');
      R(g, 13 + (f & 1) * 2, 2 - (f & 1), 2, 8, sp.top); R(g, 13 + (f & 1) * 2, 0 - (f & 1), 2, 2, sp.skin);
      R(g, 26 - (f & 1) * 2, 4 + (f & 1), 2, 8, sp.top); R(g, 26 - (f & 1) * 2, 2 + (f & 1), 2, 2, sp.skin);
      ticketPile(g, 1, 33, 36, 18, f);
      NPC.intern_drowning.idle.push(spr(outline(c, PAL.out), 19, 34));
    }
    // manager devant son slide (52×44) : 'idle' / 'angry' (rouge, prêt à exploser)
    NPC.manager_slide = { idle: [], angry: [] };
    for (f = 0; f < 2; f++) {
      ['idle', 'angry'].forEach(function (st) {
        var c = mk(56, 44), g = c.g;
        slideScreen(g, 2, 2, 40, 28, f);
        R(g, 21, 30, 2, 12, '#606068'); R(g, 15, 41, 14, 2, '#404048');
        var p = personCanvas(PEOPLE.manager, { arms: st === 'angry' ? 'up' : (f ? 'fwd' : 'down'), expr: st === 'angry' ? 'attack' : 'n', leg: 0, bob: f });
        if (st === 'angry') { var t = mk(22, 36); t.g.drawImage(p, 0, 0); t.g.globalCompositeOperation = 'source-atop'; t.g.fillStyle = 'rgba(255,40,20,' + (0.25 + f * 0.2) + ')'; t.g.fillRect(0, 0, 22, 36); p = t; }
        g.drawImage(p, 33, 8);
        NPC.manager_slide[st].push(spr(c, 28, 44));
      });
    }
    NPC.manager_slide.explode = NPC.manager_slide.angry;
    // nuage de bagarre (48×32), 4 images
    NPC.brawlers = { idle: [] };
    for (f = 0; f < 4; f++) NPC.brawlers.idle.push(spr(brawlCanvas(f), 26, 36));
    NPC.manager = { idle: EN.manager ? EN.manager.walk.slice(0, 1) : [] };
    NPC.intern = { idle: EN.intern ? EN.intern.walk.slice(0, 1) : [] };
  }
  function brawlCanvas(f) {
    var c = mk(52, 36), g = c.g, rnd = G.rng(77 + f * 13);
    var puffs = [[14, 20, 10, 9], [28, 16, 12, 11], [40, 22, 9, 8], [22, 26, 11, 7], [34, 28, 10, 6]];
    puffs.forEach(function (p, i) { E(g, p[0] + ((f + i) & 1), p[1] - ((f + i) % 3 === 0 ? 1 : 0), p[2], p[3], '#e8e4dc'); });
    puffs.forEach(function (p) { E(g, p[0] - 2, p[1] - 3, p[2] - 4, p[3] - 4, '#ffffff'); });
    // poings, chaise, jambes, étoiles qui dépassent
    var ang = f * 1.57;
    function fist(x, y) { R(g, x, y, 5, 4, '#f0b090'); R(g, x, y, 5, 1, '#ffd0b0'); P(g, x + 1, y + 2, '#c07a5a'); P(g, x + 3, y + 2, '#c07a5a'); }
    var fx = [[2, 10], [44, 6], [6, 28], [46, 26]];
    fist(fx[f][0], fx[f][1]); fist(fx[(f + 2) & 3][0], fx[(f + 2) & 3][1] + 2);
    R(g, fx[f][0] + (fx[f][0] < 20 ? 5 : -4), fx[f][1] + 1, 4, 2, '#2d2f56');
    // chaise qui vole
    var cx = 30 + Math.round(Math.cos(ang) * 8), cy = 6 + Math.round(Math.sin(ang) * 3);
    R(g, cx, cy, 6, 2, '#2a2a6a'); R(g, cx, cy - 4, 2, 4, '#2a2a6a'); R(g, cx + 2, cy + 2, 1, 3, '#808088');
    // jambe + chaussure
    L(g, 10, 32, 4 + (f & 1) * 2, 34, 2, '#3a3e46'); R(g, 2 + (f & 1) * 2, 33, 4, 2, '#101010');
    L(g, 38, 31, 44 - (f & 1) * 2, 34, 2, '#5a3a5a'); R(g, 43 - (f & 1) * 2, 33, 4, 2, '#3a1a1a');
    // cravate
    L(g, 20, 4, 18 + (f & 1) * 3, 0, 2, '#e8c020');
    outline(c, PAL.out);
    for (var k = 0; k < 3; k++) { var a = ang / 2 + k * 2.1; star(g, Math.round(26 + Math.cos(a) * 18), Math.round(16 + Math.sin(a) * 12), ['#ffe14a', '#ffffff', '#ff8a3a'][k]); }
    mini(g, ['POW', 'BAM', 'PAF', 'ZBAM'][f], 18 + (f & 1) * 2, 16, '#c01818');
    return c;
  }
  function ticketPile(g, x, bottom, w, h, f) {
    var rnd = G.rng(4242), cols = ['#2a6ad8', '#3a7ae8', '#ffe040', '#f0f0f0', '#e84a4a'];
    for (var i = 0; i < Math.floor(w * h / 18); i++) {
      var px = x + Math.floor(rnd() * (w - 6)), py = bottom - Math.floor(rnd() * h * (1 - Math.abs((px - x - w / 2) / w))) - 5;
      var col = cols[Math.floor(rnd() * cols.length)];
      R(g, px, py, 6, 5, col); R(g, px + 1, py + 2, 4, 1, col === '#f0f0f0' ? '#9090a0' : '#ffffff');
    }
    if (f !== undefined) for (i = 0; i < 2; i++) { var tx = x + ((f * 7 + i * 13) % (w - 6)); R(g, tx, bottom - h - 2 - (f & 1), 6, 5, '#2a6ad8'); P(g, tx + 2, bottom - h - (f & 1), '#fff'); }
  }
  function slideScreen(g, x, y, w, h, f) {
    R(g, x, y, w, h, '#f8f8f4'); R(g, x, y, w, 2, '#d0d0d8'); R(g, x, y + h - 1, w, 1, '#a0a0a8');
    R(g, x + 2, y + 3, w - 4, 4, '#1a3a8a'); mini(g, 'Q4 KPI', x + 3, y + 3, '#ffffff');
    var vals = [4, 7, 5, 10, 8, 13];
    for (var i = 0; i < 6; i++) { var bh = Math.min(h - 12, vals[i] + (f && i === 5 ? 2 : 0)); R(g, x + 4 + i * 5, y + h - 3 - bh, 3, bh, i === 5 ? '#e83a2a' : '#2a8ad8'); }
    L(g, x + 4, y + h - 6, x + w - 6, y + 9, 1, '#20a040'); P(g, x + w - 6, y + 9, '#20a040'); P(g, x + w - 7, y + 9, '#20a040'); P(g, x + w - 6, y + 10, '#20a040');
  }
  S.drawNPC = function (ctx, kind, x, y, o) {
    o = o || {}; var A = NPC[kind]; if (!A) return;
    var st = o.state && A[o.state] ? o.state : 'idle', l = A[st] || A.idle; if (!l || !l.length) return;
    var fr = o.frame | 0, div = kind === 'brawlers' ? 2 : 5;
    blit(ctx, l[Math.floor(fr / div) % l.length], x, y, o.facing || 1);
  };

  /* ================= DÉCOR ANIMÉ (props) ================= */
  var PROP = {};
  function buildProps() {
    var c, g, i, f;
    // porte de bureau qui s'ouvre (o.t = 0..1) : 6 étapes
    PROP.door = [];
    for (i = 0; i < 6; i++) {
      var t = i / 5; c = mk(24, 36); g = c.g;
      R(g, 1, 1, 22, 35, '#5a4a3a'); R(g, 3, 3, 18, 33, '#141018'); // chambranle + intérieur sombre
      R(g, 4, 20, 6, 16, '#2a2030'); // silhouette de bureau dedans
      var w = Math.max(2, Math.round(18 * (1 - t * 0.85)));
      R(g, 3, 3, w, 33, '#c8a070'); R(g, 3, 3, w, 1, '#e8c898'); R(g, 3 + w - 1, 3, 1, 33, '#8a6a40');
      if (w > 8) { R(g, 5, 6, w - 4, 8, '#b08a58'); R(g, 6, 7, w - 6, 2, '#d8eaff'); R(g, 5, 18, w - 4, 12, '#b08a58'); R(g, 3 + w - 4, 19, 2, 2, '#e8d040'); }
      else { R(g, 3 + w - 1, 18, 1, 2, '#e8d040'); }
      PROP.door.push(spr(outline(c, PAL.out), 12, 36, true));
    }
    // écran de slide (2 images)
    PROP.slide_screen = [];
    for (f = 0; f < 2; f++) { c = mk(46, 40); g = c.g; R(g, 1, 0, 44, 3, '#404048'); slideScreen(g, 3, 3, 40, 28, f); R(g, 22, 31, 2, 7, '#606068'); R(g, 15, 37, 16, 2, '#404048'); PROP.slide_screen.push(spr(outline(c, PAL.out), 23, 40, true)); }
    // table de réunion
    c = mk(60, 22); g = c.g;
    for (i = 0; i < 4; i++) { R(g, 6 + i * 13, 4, 8, 8, '#2a2a6a'); R(g, 6 + i * 13, 4, 8, 1, '#4a4aa0'); }
    R(g, 1, 10, 58, 4, '#8a5a30'); R(g, 1, 10, 58, 1, '#b8844a'); R(g, 4, 14, 3, 8, '#5a3a1a'); R(g, 53, 14, 3, 8, '#5a3a1a'); R(g, 1, 13, 58, 1, '#5a3a1a');
    R(g, 12, 6, 8, 4, '#202028'); R(g, 13, 7, 6, 2, '#5ab0ff'); R(g, 30, 7, 3, 3, '#ffffff'); R(g, 40, 8, 6, 2, '#ffffff'); R(g, 47, 7, 3, 3, '#d02020');
    PROP.meeting_table = [spr(outline(c, PAL.out), 30, 22, true)];
    // pile de tickets (o.t = hauteur 0..1) : 9 étapes
    PROP.ticket_pile = [];
    for (i = 0; i < 9; i++) { c = mk(24, 48); g = c.g; var hh = Math.round(4 + i * 5); if (i > 0) ticketPile(g, 1, 47, 22, hh); PROP.ticket_pile.push(spr(i > 0 ? outline(c, PAL.out) : c, 12, 48, true)); }
    // machine à café (décor) avec vapeur
    PROP.coffee_machine = [];
    for (f = 0; f < 3; f++) {
      c = mk(18, 30); g = c.g;
      R(g, 1, 6, 16, 24, '#3a3a42'); R(g, 1, 6, 16, 3, '#c02020'); R(g, 3, 10, 12, 5, '#90d8ff'); mini(g, 'CAFE', 3, 10, '#0a3050');
      R(g, 5, 18, 8, 8, '#141414'); R(g, 7, 22, 4, 4, '#f8f8f0'); R(g, 8, 18, 2, 2, '#909090'); R(g, 1, 29, 16, 1, '#101010');
      for (i = 0; i < 3; i++) P(g, 2 + i * 2, 16, ['#ff4040', '#40ff40', '#ffe040'][i]);
      var sx = [8, 9, 7][f]; P(g, sx, 4, '#e0e0e8'); P(g, sx + 1, 2, '#f0f0f8'); P(g, sx, 0, '#ffffff');
      PROP.coffee_machine.push(spr(outline(c, PAL.out), 9, 30, true));
    }
    // plante (ficus de bureau)
    c = mk(18, 30); g = c.g;
    R(g, 4, 21, 10, 8, '#b8582a'); R(g, 3, 20, 12, 2, '#d8783a'); R(g, 5, 28, 8, 2, '#8a3a1a');
    L(g, 9, 20, 9, 8, 1, '#5a3a1a');
    var lv = [[5, 6], [12, 5], [4, 12], [13, 11], [8, 2], [6, 16], [12, 16], [9, 9]];
    lv.forEach(function (p, k) { E(g, p[0], p[1], 3, 2, k & 1 ? '#2a8a3a' : '#3aaa4a'); P(g, p[0] - 1, p[1] - 1, '#7ad06a'); });
    PROP.plant = [spr(outline(c, PAL.out), 9, 30, true)];
    // fontaine à eau (bulles)
    PROP.watercooler = [];
    for (f = 0; f < 2; f++) {
      c = mk(14, 32); g = c.g;
      E(g, 7, 6, 5, 5, '#7ac8ff'); R(g, 2, 6, 11, 6, '#7ac8ff'); R(g, 4, 2, 3, 8, '#b8e4ff'); R(g, 5, 11, 4, 2, '#5a9ad0');
      R(g, 2, 13, 11, 18, '#e8e8ec'); R(g, 2, 13, 11, 1, '#ffffff'); R(g, 11, 13, 2, 18, '#b8b8c0'); R(g, 4, 17, 3, 2, '#2060e0'); R(g, 8, 17, 3, 2, '#e02020');
      R(g, 3, 23, 9, 1, '#a0a0a8'); P(g, 6 + f * 2, 8 - f * 2, '#ffffff'); P(g, 8 - f, 5 + f, '#ffffff');
      PROP.watercooler.push(spr(outline(c, PAL.out), 7, 32, true));
    }
    // point de contrôle : machine à café 12×24 off/on
    PROP.checkpoint = { off: [], on: [] };
    ['off', 'on'].forEach(function (st) {
      for (f = 0; f < 3; f++) {
        c = mk(16, 32); g = c.g;
        R(g, 2, 8, 12, 24, '#4a4a52'); R(g, 2, 8, 12, 2, st === 'on' ? '#20a040' : '#7a7a82'); R(g, 4, 12, 8, 4, st === 'on' ? '#a0ffb0' : '#303038');
        if (st === 'on') mini(g, 'OK', 5, 12, '#105020');
        R(g, 5, 20, 6, 7, '#141414'); R(g, 6, 24, 4, 3, '#f8f8f0'); R(g, 7, 20, 2, 2, '#909090'); R(g, 2, 31, 12, 1, '#202020');
        R(g, 11, 17, 2, 2, st === 'on' ? ((f & 1) ? '#40ff60' : '#20c040') : '#802020');
        if (st === 'on') { var sx2 = [7, 8, 6][f]; P(g, sx2, 6, '#e0e0e8'); P(g, sx2 + 1, 4, '#f0f0f8'); P(g, sx2, 2, '#ffffff'); P(g, sx2 + 2, 0, '#ffffff'); }
        outline(c, PAL.out);
        if (st === 'on') { g.fillStyle = 'rgba(80,255,120,0.25)'; g.fillRect(9, 15, 6, 6); }
        PROP.checkpoint[st].push(spr(c, 8, 32, true));
        if (st === 'off') break;
      }
    });
    // but : porte du bureau du client avec plaque « DIRECTION » et lumière
    PROP.goal = [];
    for (f = 0; f < 2; f++) {
      c = mk(44, 52); g = c.g;
      R(g, 8, 11, 28, 41, '#3a2a1a'); R(g, 10, 13, 24, 39, '#7a4a20'); R(g, 10, 13, 24, 1, '#a06a30');
      R(g, 12, 16, 9, 14, '#8a5a2a'); R(g, 23, 16, 9, 14, '#8a5a2a'); R(g, 12, 33, 9, 16, '#8a5a2a'); R(g, 23, 33, 9, 16, '#8a5a2a');
      R(g, 13, 17, 7, 1, '#a87040'); R(g, 24, 17, 7, 1, '#a87040'); R(g, 13, 34, 7, 1, '#a87040'); R(g, 24, 34, 7, 1, '#a87040');
      R(g, 29, 31, 3, 2, '#f0d040'); P(g, 29, 31, '#fff8a0');
      R(g, 4, 3, 36, 9, '#e8c040'); R(g, 4, 3, 36, 1, '#fff0a0'); R(g, 4, 11, 36, 1, '#a07a10'); mini(g, 'DIRECTION', 5, 5, '#2a1a00');
      // lampe au-dessus
      R(g, 19, 0, 6, 2, '#404048'); if (f) { R(g, 20, 2, 4, 1, '#fff8c0'); }
      outline(c, PAL.out);
      g.fillStyle = f ? 'rgba(255,240,160,0.30)' : 'rgba(255,240,160,0.16)'; g.beginPath(); g.moveTo(19, 2); g.lineTo(25, 2); g.lineTo(34, 13); g.lineTo(10, 13); g.closePath(); g.fill();
      PROP.goal.push(spr(c, 22, 52, true));
    }
  }
  S.drawProp = function (ctx, kind, x, y, o) {
    o = o || {}; var p = PROP[kind], fr = o.frame != null ? (o.frame | 0) : Math.floor(now() / 100); if (!p) return;
    var s;
    if (kind === 'checkpoint') { var l = p[o.state === 'on' ? 'on' : 'off']; s = l[Math.floor(fr / 3) % l.length]; }
    else if (kind === 'door' || kind === 'ticket_pile') { var t = G.clamp(o.t == null ? (kind === 'ticket_pile' ? 1 : 0) : o.t, 0, 1); s = p[Math.round(t * (p.length - 1))]; }
    else if (kind === 'goal') s = p[Math.floor(fr / 6) % 2];
    else s = p[Math.floor(fr / 4) % p.length];
    blit(ctx, s, x, y, o.facing || 1);
  };

  /* ================= EFFETS (FX) ================= */
  // pré-rendus en 8 étapes de t. Ancrage : centre (x,y), sauf 'dust' et 'splash' ancrés en bas-centre.
  var FXC = {}, FXN = 8;
  var FXSZ = { dust: [20, 12], stars: [36, 36], spark: [20, 20], smoke: [20, 28], confetti: [56, 56], explosion: [56, 56], splash: [28, 18], paperstorm: [72, 56], poof: [28, 28], fist: [32, 24] };
  function paper(g, x, y, k) { R(g, x, y, 4, 3, '#ffffff'); if (k & 1) R(g, x, y + 1, 4, 1, '#9090a0'); else P(g, x + 1, y + 1, '#2a6ad8'); }
  var FXDRAW = {
    dust: function (g, t, w, h) {
      var a = 1 - t, r = 1 + Math.round(t * 3);
      for (var i = 0; i < 3; i++) E(g, Math.round(w / 2 + (i - 1) * (3 + t * 6)), Math.round(h - 3 - t * 3 - (i === 1 ? 1 : 0)), r, r, 'rgba(220,210,190,' + (a * 0.9).toFixed(2) + ')');
    },
    stars: function (g, t, w, h) {
      for (var i = 0; i < 5; i++) { var a = t * 3 + i * 1.2566, rr = 4 + t * 12; star(g, Math.round(w / 2 + Math.cos(a) * rr), Math.round(h / 2 + Math.sin(a) * rr * 0.6), ['#ffe14a', '#ffffff', '#7fd8ff', '#ff8af0', '#ffe14a'][i]); }
    },
    spark: function (g, t, w, h) {
      var cx = w / 2, cy = h / 2, r0 = 1 + t * 6, r1 = r0 + 3 * (1 - t);
      for (var i = 0; i < 8; i++) { var a = i * 0.785 + 0.3; L(g, Math.round(cx + Math.cos(a) * r0), Math.round(cy + Math.sin(a) * r0), Math.round(cx + Math.cos(a) * r1), Math.round(cy + Math.sin(a) * r1), 1, i & 1 ? '#ffffff' : '#ffe040'); }
      if (t < 0.4) R(g, cx - 1, cy - 1, 3, 3, '#ffffff');
    },
    smoke: function (g, t, w, h) {
      for (var i = 0; i < 3; i++) { var tt = Math.min(1, t + i * 0.15), r = 2 + Math.round(tt * 4); E(g, Math.round(w / 2 + Math.sin(tt * 6 + i) * 3), Math.round(h - 4 - tt * (h - 8)), r, r, 'rgba(150,150,160,' + (0.85 * (1 - tt)).toFixed(2) + ')'); }
    },
    confetti: function (g, t, w, h) {
      var rnd = G.rng(99), cols = ['#ff4a4a', '#ffe040', '#40d0ff', '#60ff60', '#ff60ff', '#ffffff', '#ffa020'];
      for (var i = 0; i < 40; i++) {
        var a = rnd() * 6.283, v = 8 + rnd() * 18, x = w / 2 + Math.cos(a) * v * Math.min(1, t * 2.5), y = h / 2 + Math.sin(a) * v * Math.min(1, t * 2.5) * 0.7 + t * t * 18;
        R(g, Math.round(x), Math.round(y), 1 + ((i + Math.floor(t * 8)) & 1), 1 + ((i + 1 + Math.floor(t * 8)) & 1), cols[i % cols.length]);
      }
    },
    explosion: function (g, t, w, h) {
      var cx = w / 2, cy = h / 2, rnd = G.rng(31);
      if (t < 0.7) {
        var r = 6 + t * 26, n = 12;
        g.fillStyle = t < 0.25 ? '#ffffff' : '#ffe040'; g.beginPath();
        for (var i = 0; i < n * 2; i++) { var a = i * Math.PI / n, rr = (i & 1) ? r * 0.55 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.85); }
        g.closePath(); g.fill();
        E(g, cx, cy, Math.round(r * 0.45), Math.round(r * 0.4), t < 0.3 ? '#ffffff' : '#ff8a20');
        if (t > 0.3) E(g, cx, cy, Math.round(r * 0.25), Math.round(r * 0.22), '#ff4a10');
      }
      if (t > 0.35) for (i = 0; i < 6; i++) { var tt = (t - 0.35) / 0.65, a2 = i * 1.047; E(g, Math.round(cx + Math.cos(a2) * (8 + tt * 10)), Math.round(cy + Math.sin(a2) * (6 + tt * 6) - tt * 6), 3 + Math.round(tt * 3), 3 + Math.round(tt * 3), 'rgba(110,105,115,' + (1 - tt).toFixed(2) + ')'); }
      // éclats de slides et papiers
      for (i = 0; i < 10; i++) {
        var aa = rnd() * 6.283, vv = 6 + rnd() * 20, px = Math.round(cx + Math.cos(aa) * vv * t * 1.2), py = Math.round(cy + Math.sin(aa) * vv * t + t * t * 10);
        if (i % 3 === 0) { R(g, px, py, 6, 4, '#f8f8f4'); R(g, px + 1, py + 2, 1, 1, '#2a8ad8'); R(g, px + 3, py + 1, 1, 2, '#e83a2a'); } else paper(g, px, py, i);
      }
    },
    splash: function (g, t, w, h) {
      for (var i = 0; i < 7; i++) { var vx = (i - 3) * 2.2, x = w / 2 + vx * t * 3, y = h - 2 - (Math.sin(t * Math.PI) * (6 + (3 - Math.abs(i - 3)) * 2)); R(g, Math.round(x), Math.round(y), 2, 2, i & 1 ? '#7ac8ff' : '#3a8ae8'); }
      if (t < 0.5) E(g, w / 2, h - 2, Math.round(3 + t * 10), 1, 'rgba(120,200,255,0.8)');
    },
    paperstorm: function (g, t, w, h) {
      var rnd = G.rng(7);
      for (var i = 0; i < 26; i++) {
        var a = rnd() * 6.283 + t * 6 * (i & 1 ? 1 : -1), rr = 6 + rnd() * 24;
        var x = Math.round(w / 2 + Math.cos(a) * rr), y = Math.round(h / 2 + Math.sin(a) * rr * 0.6 + (rnd() - 0.5) * 8);
        if (i % 4 === 0) { R(g, x, y, 5, 4, '#2a6ad8'); P(g, x + 1, y + 1, '#fff'); } else paper(g, x, y, i);
      }
    },
    poof: function (g, t, w, h) {
      var r = 3 + t * 9, a = 1 - t * 0.9;
      for (var i = 0; i < 8; i++) { var an = i * 0.785; E(g, Math.round(w / 2 + Math.cos(an) * r), Math.round(h / 2 + Math.sin(an) * r * 0.8), Math.max(1, Math.round(4 - t * 3)), Math.max(1, Math.round(4 - t * 3)), 'rgba(255,255,255,' + a.toFixed(2) + ')'); }
      if (t < 0.5) E(g, w / 2, h / 2, Math.round(5 - t * 6), Math.round(5 - t * 6), 'rgba(255,255,255,0.9)');
    },
    fist: function (g, t, w, h) {
      var x = Math.round(2 + Math.min(1, t * 2) * 12), y = 8;
      R(g, x - 8, y + 3, 9, 5, '#2d2f56'); R(g, x - 8, y + 3, 9, 1, '#45477a'); R(g, x, y + 3, 2, 5, '#fbfbf9');
      R(g, x + 2, y + 1, 8, 9, '#f0b090'); R(g, x + 2, y + 1, 8, 1, '#ffd0b0');
      for (var i = 0; i < 3; i++) P(g, x + 9, y + 3 + i * 2, '#c07a5a'); R(g, x + 3, y + 7, 4, 2, '#f8c8a0');
      if (t > 0.4) { var cx = x + 12, cy = y + 5; for (i = 0; i < 6; i++) { var a = i * 1.047; L(g, cx + Math.round(Math.cos(a) * 3), cy + Math.round(Math.sin(a) * 3), cx + Math.round(Math.cos(a) * 6), cy + Math.round(Math.sin(a) * 6), 1, '#ffe040'); } }
    }
  };
  function buildFX() {
    Object.keys(FXSZ).forEach(function (k) {
      var sz = FXSZ[k], list = [];
      for (var i = 0; i < FXN; i++) {
        var c = mk(sz[0], sz[1]); FXDRAW[k](c.g, i / (FXN - 1), sz[0], sz[1]);
        if (k === 'explosion' || k === 'fist' || k === 'paperstorm') outline(c, PAL.out);
        if (k === 'fist' && i >= 3) mini(c.g, 'POW', 16, 16, '#d01818');
        list.push(c);
      }
      FXC[k] = list;
    });
  }
  S.drawFX = function (ctx, kind, x, y, o) {
    o = o || {}; var l = FXC[kind]; if (!l) return;
    var t = G.clamp(o.t == null ? ((o.frame | 0) % FXN) / (FXN - 1) : o.t, 0, 1), c = l[Math.min(FXN - 1, Math.floor(t * FXN))];
    var bottom = kind === 'dust' || kind === 'splash';
    var fx = o.facing < 0;
    var dx = Math.round(x - c.width / 2), dy = Math.round(bottom ? y - c.height : y - c.height / 2);
    if (fx) { ctx.save(); ctx.translate(Math.round(x) * 2, 0); ctx.scale(-1, 1); ctx.drawImage(c, dx, dy); ctx.restore(); }
    else ctx.drawImage(c, dx, dy);
  };

  /* ================= ICÔNES 8×8 ================= */
  var ICON = {};
  var ICONDEF = {
    heart: ['.rr.rr..', 'rwRrrRr.', 'rRrrrrr.', 'rrrrrrr.', '.rrrrr..', '..rrr...', '...r....', '........'],
    heart_empty: ['.kk.kk..', 'k..k..k.', 'k.....k.', 'k.....k.', '.k...k..', '..k.k...', '...k....', '........'],
    franc: ['..yyy...', '.yYYYy..', 'yYddYYy.', 'yYdYYYy.', 'yYddYYy.', 'yYdYYYy.', '.yYYYy..', '..yyy...'],
    contract: ['.wwwww..', '.wkkkw..', '.wwwww..', '.wkkww..', '.wwwrr..', '.wwrRRr.', '.wwwrr..', '........'],
    cred: ['...y....', '..yYy...', 'yyYYYyy.', '.yYYYy..', '..yYy...', '.yy.yy..', '.y...y..', '........'],
    life: ['....gg..', '.....g..', '.....g..', '.....g..', '.....g..', 'gggggg..', 'G.....G.', '........'],
    meeting: ['bbbbbbb.', 'bwwwwwb.', 'bwkwkwb.', 'bwwwwwb.', 'bwkwrwb.', 'bwwwwwb.', 'bbbbbbb.', '........'],
    clock: ['..www...', '.wwkww..', 'wwwkwww.', 'wwwkkww.', 'wwwwwww.', '.wwwww..', '..www...', '........']
  };
  var ICONPAL = { r: '#e8283a', R: '#ff8a8a', w: '#ffffff', k: '#2a2a3a', y: '#c89010', Y: '#ffd840', d: '#7a5000', b: '#2a6ad8', g: '#f0c020', G: '#a07010' };
  function buildIcons() {
    Object.keys(ICONDEF).forEach(function (k) {
      var c = mk(10, 10); M(c.g, ICONDEF[k], ICONPAL, 1, 1);
      if (k === 'heart_empty') { ICON[k] = c; return; }
      ICON[k] = outline(c, PAL.out);
    });
  }
  S.drawIcon = function (ctx, name, x, y) { var c = ICON[name]; if (c) ctx.drawImage(c, Math.round(x) - 1, Math.round(y) - 1); };

  /* ================= LOGO ================= */
  var LOGO = null;
  function buildLogo() {
    var W = 236, H = 80, c = mk(W, H), g = c.g;
    function chrome(text, x0, y, scale, cols) {
      var tw = F.measure(text, scale) + 2, m = mk(W, 7 * scale + 6), mg = m.g;
      if (x0 == null) x0 = Math.round((W - tw) / 2);
      F.draw(mg, text, x0, 3, { scale: scale, color: '#fff' });
      var hh = 7 * scale, gr = mk(W, m.height);
      for (var yy = 0; yy < m.height; yy++) {
        var t = (yy - 3) / hh, i = Math.max(0, Math.min(cols.length - 1, Math.floor(t * cols.length)));
        gr.g.fillStyle = cols[i]; gr.g.fillRect(0, yy, W, 1);
      }
      gr.g.fillStyle = 'rgba(255,255,255,0.85)';
      for (var k = 0; k < W; k += 9) gr.g.fillRect(k, 4, 2, 1);
      mg.globalCompositeOperation = 'source-in'; mg.drawImage(gr, 0, 0); mg.globalCompositeOperation = 'source-over';
      var sh = mk(W, m.height); sh.g.drawImage(m, 0, 0); sh.g.globalCompositeOperation = 'source-in'; sh.g.fillStyle = '#12051e'; sh.g.fillRect(0, 0, W, m.height);
      outline(sh, '#12051e', true);
      g.drawImage(sh, 3, y + 3);
      var o2 = mk(W, m.height); o2.g.drawImage(m, 0, 0); outline(o2, '#fff8e0'); outline(o2, '#2a0a40', true);
      g.drawImage(o2, 0, y);
    }
    chrome('FABRICE,', null, 0, 4, ['#ffffff', '#dff4ff', '#a8e0ff', '#6ab8f0', '#3a6ad0', '#1a1a5a', '#ffd060', '#ffb030', '#ff8020', '#e84a10']);
    chrome('LA VENTE', 6, 38, 4, ['#fffbe0', '#fff090', '#ffd030', '#ffa020', '#c01060', '#ff50a0', '#ff80c0', '#e040b0', '#b020a0', '#801880']);
    if (HERO) { var s = HERO.navy.ride[1]; g.drawImage(s.c, W - 44, H - 50); }
    for (var i = 0; i < 3; i++) R(g, W - 58 + i * 3, H - 26 + i * 6, 10 - i * 2, 1, '#8fd8ff');
    LOGO = c;
  }
  S.drawLogo = function (ctx, x, y, scale) {
    if (!LOGO) buildLogo(); scale = scale || 1;
    var w = LOGO.width * scale, h = LOGO.height * scale;
    ctx.drawImage(LOGO, Math.round(x - w / 2), Math.round(y), w, h);
  };

  /* ================= TUILES ================= */
  var TP = { // palettes par thème
    openspace: { a: '#6c707e', aL: '#868a98', aD: '#4e525e', b: '#a8a6a0', bL: '#c8c6c0', bD: '#7a7872', c: '#c8bca4', cL: '#e8dcc4', cD: '#8a7e66', acc: '#2a6ad8', acc2: '#e8c040' },
    datacenter: { a: '#8a929c', aL: '#b0b8c2', aD: '#5a626c', b: '#1e2128', bL: '#3a3e48', bD: '#0e1014', c: '#e0c030', cL: '#fff070', cD: '#9a8010', acc: '#40ff70', acc2: '#3ac0ff' },
    firewall: { a: '#3e3236', aL: '#5e4e52', aD: '#221a1e', b: '#c8582a', bL: '#f08a4a', bD: '#7a2a10', c: '#6a5a5e', cL: '#8e7e82', cD: '#3a2e32', acc: '#ff8a20', acc2: '#ffe040' },
    cloud: { a: '#e8eefc', aL: '#ffffff', aD: '#a8b8dc', b: '#d8e2f4', bL: '#ffffff', bD: '#8a9ac0', c: '#f4f8ff', cL: '#ffffff', cD: '#b0c0e0', acc: '#3a8ae8', acc2: '#7ad0ff' },
    board: { a: '#e8e2d6', aL: '#ffffff', aD: '#b8b0a2', b: '#6a3420', bL: '#9a5a38', bD: '#3a1a0c', c: '#a8d4ec', cL: '#e0f4ff', cD: '#5a8aa8', acc: '#a8182a', acc2: '#e8c040' }
  };
  var THEMES = ['openspace', 'datacenter', 'firewall', 'cloud', 'board'];
  function speck(g, rnd, n, col, x0, y0, w, h) { g.fillStyle = col; for (var i = 0; i < n; i++) g.fillRect(x0 + Math.floor(rnd() * w), y0 + Math.floor(rnd() * h), 1, 1); }
  function bevel(g, x, y, w, h, L1, D1) { R(g, x, y, w, 1, L1); R(g, x, y, 1, h, L1); R(g, x, y + h - 1, w, 1, D1); R(g, x + w - 1, y, 1, h, D1); }
  function tileArt(th, id, v, fr, top) {
    var c = mk(16, 16), g = c.g, p = TP[th], rnd = G.rng(id * 97 + v * 13 + fr * 7 + THEMES.indexOf(th) * 1009), i, x, y;
    switch (id) {
      case 1: // sol
        if (th === 'openspace') {
          R(g, 0, 0, 16, 16, p.b); speck(g, rnd, 14, p.bD, 0, 0, 16, 16); speck(g, rnd, 8, p.bL, 0, 0, 16, 16); R(g, 0, 15, 16, 1, p.bD); if (v === 1) R(g, 7, 0, 1, 16, p.bD);
          if (top) { R(g, 0, 0, 16, 5, p.a); speck(g, rnd, 18, p.aL, 0, 0, 16, 4); speck(g, rnd, 10, p.aD, 0, 1, 16, 4); R(g, 0, 5, 16, 1, p.c); R(g, 0, 6, 16, 1, p.cD); }
        } else if (th === 'datacenter') {
          if (top) { R(g, 0, 0, 16, 16, p.a); bevel(g, 0, 0, 16, 16, p.aL, p.aD); for (y = 3; y < 14; y += 3) for (x = 3; x < 14; x += 3) P(g, x, y, p.aD); if (v === 2) { R(g, 2, 2, 12, 12, '#7ab0d8'); for (y = 3; y < 14; y += 2) R(g, 3, y, 10, 1, '#4a80a8'); } }
          else { R(g, 0, 0, 16, 16, '#14161c'); R(g, 0, 0, 1, 16, '#2a2e36'); var cc = ['#d83a3a', '#3a8ae8', '#e8c030', '#40c060']; for (i = 0; i < 3; i++) { y = 3 + i * 4 + (v & 1); R(g, 0, y, 16, 1, cc[(i + v) & 3]); } }
        } else if (th === 'firewall') {
          R(g, 0, 0, 16, 16, p.a); bevel(g, 0, 0, 16, 16, p.aL, p.aD); P(g, 2, 2, p.cL); P(g, 13, 2, p.cL); P(g, 2, 13, p.cL); P(g, 13, 13, p.cL);
          if (v === 1) { L(g, 3, 12, 12, 3, 1, p.aD); } if (v === 2) R(g, 4, 6, 8, 4, p.aD);
          if (top) { R(g, 0, 0, 16, 2, p.acc); R(g, 0, 0, 16, 1, p.acc2); R(g, 0, 2, 16, 1, '#a03a10'); }
        } else if (th === 'cloud') {
          R(g, 0, 0, 16, 16, p.a); E(g, 4 + v * 3, 9, 3, 2, p.aL); E(g, 11, 13, 3, 1, p.aD);
          if (top) { R(g, 0, 0, 16, 16, 'rgba(0,0,0,0)'); g.clearRect(0, 0, 16, 5); E(g, 3, 4, 4, 3, p.a); E(g, 11, 3, 5, 3, p.a); E(g, 8, 4, 3, 2, p.a); E(g, 3, 3, 2, 1, p.aL); E(g, 10, 2, 3, 1, p.aL); R(g, 0, 6, 16, 1, p.aL); }
          else speck(g, rnd, 6, p.aD, 0, 0, 16, 16);
        } else { // board
          R(g, 0, 0, 16, 16, p.a); L(g, (v * 5) % 16, 0, (v * 5 + 9) % 16, 15, 1, p.aD); speck(g, rnd, 6, p.aL, 0, 0, 16, 16); R(g, 0, 15, 16, 1, p.aD); R(g, 15, 0, 1, 16, p.aD);
          if (top) { R(g, 0, 0, 16, 6, p.acc); speck(g, rnd, 10, '#c82838', 0, 0, 16, 5); R(g, 0, 5, 16, 1, p.acc2); R(g, 0, 6, 16, 1, '#8a6a10'); }
        }
        break;
      case 2: // bloc / mur
        if (th === 'openspace') {
          if (v === 0) { R(g, 0, 0, 16, 16, p.c); bevel(g, 0, 0, 16, 16, p.cL, p.cD); R(g, 2, 3, 12, 5, p.cD); R(g, 2, 9, 12, 5, p.cD); R(g, 3, 4, 10, 3, p.c); R(g, 3, 10, 10, 3, p.c); R(g, 6, 5, 4, 1, '#505050'); R(g, 6, 11, 4, 1, '#505050'); R(g, 7, 4, 2, 1, '#ffffff'); }
          else if (v === 1) { R(g, 0, 0, 16, 16, '#a07a50'); bevel(g, 0, 0, 16, 16, '#c89a6a', '#6a4a2a'); R(g, 2, 2, 12, 5, '#8a6440'); R(g, 7, 4, 2, 1, '#e8d040'); R(g, 2, 9, 5, 5, '#8a6440'); R(g, 9, 9, 5, 5, '#8a6440'); }
          else { R(g, 0, 0, 16, 16, '#e8e4d8'); for (i = 0; i < 5; i++) { R(g, 1, 1 + i * 3, 14, 2, i & 1 ? '#ffffff' : '#d8d4c8'); R(g, 1, 2 + i * 3, 14, 1, '#b8b4a8'); } R(g, 0, 0, 1, 16, '#9a968a'); R(g, 15, 0, 1, 16, '#9a968a'); }
        } else if (th === 'datacenter') {
          R(g, 0, 0, 16, 16, p.b); R(g, 0, 0, 1, 16, p.bL); R(g, 15, 0, 1, 16, '#606874');
          for (i = 0; i < 4; i++) { y = 1 + i * 4; R(g, 1, y, 14, 3, '#2a2e38'); R(g, 1, y, 14, 1, '#3e4450'); R(g, 3, y + 1, 6, 1, '#101216');
            var on = ((i * 5 + v * 3 + fr) % 4) !== 0; P(g, 11, y + 1, on ? p.acc : '#104020'); P(g, 13, y + 1, ((i + fr) & 1) ? p.acc2 : '#103040'); }
        } else if (th === 'firewall') {
          R(g, 0, 0, 16, 16, '#5a1a08');
          for (y = 0; y < 4; y++) for (x = -1; x < 3; x++) { var bx = x * 8 + ((y & 1) ? 4 : 0) + 1, w = 7; var x1 = Math.max(0, bx), x2 = Math.min(16, bx + w); if (x2 > x1) { R(g, x1, y * 4, x2 - x1, 3, ((x + y + v) % 3) ? p.b : '#d8682a'); R(g, x1, y * 4, x2 - x1, 1, p.bL); } }
        } else if (th === 'cloud') {
          R(g, 1, 1, 14, 14, p.b); R(g, 2, 0, 12, 1, p.b); R(g, 2, 15, 12, 1, p.bD); R(g, 0, 2, 1, 12, p.b); R(g, 15, 2, 1, 12, p.bD); R(g, 2, 1, 10, 1, p.bL);
          for (i = 0; i < 3; i++) { R(g, 3, 4 + i * 3, 10, 2, '#b8c8e8'); P(g, 11, 4 + i * 3, ((i + fr + v) % 3) ? p.acc : '#a0f0ff'); }
        } else {
          if (v === 2) { R(g, 0, 0, 16, 16, p.c); bevel(g, 0, 0, 16, 16, p.cL, p.cD); L(g, 3, 12, 12, 3, 1, p.cL); L(g, 5, 13, 13, 5, 1, 'rgba(255,255,255,0.5)'); }
          else { R(g, 0, 0, 16, 16, p.b); bevel(g, 0, 0, 16, 16, p.bL, p.bD); R(g, 3, 3, 10, 10, p.bD); R(g, 4, 4, 8, 8, p.b); if (v === 1) { R(g, 0, 0, 16, 1, p.acc2); R(g, 0, 15, 16, 1, p.acc2); } }
        }
        break;
      case 3: // plate-forme traversable
        if (th === 'openspace') { R(g, 0, 0, 16, 3, '#b8884a'); R(g, 0, 0, 16, 1, '#e8b87a'); R(g, 0, 3, 16, 1, '#6a4a20'); R(g, 3, 4, 2, 4, '#909098'); R(g, 11, 4, 2, 4, '#909098'); P(g, 4, 8, '#606068'); P(g, 12, 8, '#606068'); if (v === 1) { R(g, 6, -1, 3, 1, '#2a5ab0'); } }
        else if (th === 'datacenter') { R(g, 0, 0, 16, 4, p.c); for (x = 1; x < 16; x += 3) R(g, x, 1, 1, 2, p.cD); R(g, 0, 0, 16, 1, p.cL); R(g, 0, 4, 16, 1, p.cD); R(g, 2, 1, 12, 1, ['#d83a3a', '#3a8ae8', '#40c060'][v]); }
        else if (th === 'firewall') { R(g, 0, 0, 16, 4, p.c); for (x = 1; x < 16; x += 2) R(g, x, 1, 1, 3, p.cD); R(g, 0, 0, 16, 1, p.acc); R(g, 0, 4, 16, 1, p.cD); }
        else if (th === 'cloud') { E(g, 4, 3, 4, 3, p.c); E(g, 11, 3, 5, 3, p.c); R(g, 0, 3, 16, 3, p.c); E(g, 9, 2, 3, 1, p.cL); R(g, 0, 6, 16, 1, p.cD); }
        else { R(g, 0, 0, 16, 3, 'rgba(170,215,240,0.85)'); R(g, 0, 0, 16, 1, '#ffffff'); R(g, 0, 3, 16, 1, p.cD); R(g, 2, 4, 2, 3, p.acc2); R(g, 12, 4, 2, 3, p.acc2); }
        break;
      case 4: // danger
        if (th === 'openspace') { for (i = 0; i < 5; i++) { x = 1 + i * 3; var hh = 5 + ((i + fr) & 1); R(g, x, 16 - hh, 1, hh, '#d8d8e0'); R(g, x + 1, 16 - hh, 1, 1, '#d8d8e0'); R(g, x + 1, 16 - hh + 1, 1, hh - 1, '#8a8a98'); } R(g, 0, 15, 16, 1, '#5a5a66'); if (fr & 1) P(g, 4 + fr, 8, '#ffffff'); }
        else if (th === 'datacenter' || th === 'cloud') {
          if (th === 'datacenter') { L(g, 0, 13, 7, 11, 2, '#2a6ad8'); L(g, 9, 11, 15, 14, 2, '#e8c030'); R(g, 7, 10, 2, 2, '#c87a30'); }
          else { E(g, 8, 13, 7, 3, '#8a90b0'); }
          var zz = [[8, 10], [5 + fr, 6], [10 - fr, 3], [7, 0]]; for (i = 0; i < 3; i++) L(g, zz[i][0], zz[i][1], zz[i + 1][0], zz[i + 1][1], 1, (i + fr) & 1 ? '#ffffff' : '#ffe040');
          P(g, 3 + fr * 2, 8, '#7ad0ff'); P(g, 13 - fr, 7, '#ffffff');
        } else if (th === 'firewall') { for (i = 0; i < 6; i++) { x = (i * 5 + 2) % 15; var r = 1 + ((i + fr) % 3 === 0 ? 1 : 0); E(g, x + 1, 13 - (i % 2) * 2, r + 1, r, i & 1 ? '#ff5010' : '#ffa020'); } R(g, 0, 14, 16, 2, '#5a1008'); P(g, 4, 8 - fr, '#ffe040'); P(g, 11, 6 - (fr & 1) * 2, '#ff8a20'); }
        else { for (i = 0; i < 4; i++) { x = 1 + i * 4; g.fillStyle = i & 1 ? '#c8e8ff' : '#8ac0e0'; g.beginPath(); g.moveTo(x, 16); g.lineTo(x + 2, 8 + (i & 1) * 2); g.lineTo(x + 4, 16); g.fill(); } if (fr & 1) P(g, 6, 9, '#ffffff'); }
        break;
      case 5: // fosse mortelle animée
        if (th === 'openspace') { R(g, 0, 4, 16, 12, '#1a3a8a'); var cols = ['#2a6ad8', '#ffe040', '#f0f0f0', '#3a7ae8', '#e84a4a']; for (i = 0; i < 8; i++) { x = (i * 5 + fr * 2 + v * 3) % 18 - 2; y = 2 + ((i * 3 + fr) % 4) + (i & 1) * 5; R(g, x, y, 6, 4, cols[(i + v) % 5]); R(g, x + 1, y + 1, 4, 1, '#ffffff'); } }
        else if (th === 'datacenter') { R(g, 0, 5, 16, 11, '#1a8a8a'); R(g, 0, 5, 16, 1, '#7af0e0'); for (i = 0; i < 3; i++) { var bx2 = (i * 6 + v * 4) % 16, by = 14 - ((fr + i * 2) % 4) * 2; P(g, bx2, by, '#bffff0'); } R(g, (fr * 4 + v * 5) % 16, 6, 3, 1, '#c0fff8'); }
        else if (th === 'firewall') { R(g, 0, 4, 16, 12, '#c83a10'); for (i = 0; i < 4; i++) E(g, (i * 5 + fr * 2 + v * 3) % 18, 6 + ((i + fr) & 1), 2, 1, '#ffa020'); R(g, 0, 4, 16, 1, '#ffe040'); speck(g, rnd, 6, '#ffe040', 0, 6, 16, 10); }
        else if (th === 'cloud') { R(g, 0, 6, 16, 10, '#6a7a9a'); R(g, 0, 6, 16, 1, '#c8d4ec'); E(g, (fr * 4 + v * 7) % 20 - 2, 9, 3, 1, '#a8b8d4'); P(g, (fr * 5 + 3) % 16, 3 + (fr & 1), '#7ab0ff'); P(g, (fr * 3 + 11) % 16, 1 + ((fr + 1) & 1) * 2, '#7ab0ff'); }
        else { R(g, 0, 4, 16, 12, '#2a2a30'); R(g, 0, 4, 16, 2, '#808088'); for (x = 0; x < 16; x += 4) { var o2 = (fr + x / 4) & 1; g.fillStyle = '#c0c0c8'; g.beginPath(); g.moveTo(x, 6); g.lineTo(x + 2, 6 + 3 + o2); g.lineTo(x + 4, 6); g.fill(); } for (i = 0; i < 3; i++) R(g, 3 + i * 5, 10 + ((fr + i) % 3) * 2, 1, 3, '#ffffff'); }
        break;
      case 6: // décor de fond
        if (th === 'openspace') {
          if (v === 0) { R(g, 1, 1, 14, 14, '#d8dce4'); R(g, 2, 2, 12, 12, '#8ac0e8'); R(g, 3, 8, 3, 6, '#6a7a90'); R(g, 7, 5, 3, 9, '#5a6a80'); R(g, 11, 9, 2, 5, '#7a8aa0'); R(g, 8, 2, 1, 12, '#d8dce4'); R(g, 2, 8, 12, 1, '#d8dce4'); }
          else if (v === 1) { R(g, 2, 2, 12, 12, '#ffffff'); R(g, 2, 2, 12, 3, '#e83a2a'); mini(g, 'GO', 4, 6, '#2a2a2a'); R(g, 3, 12, 10, 1, '#2a6ad8'); }
          else { E(g, 8, 8, 6, 6, '#ffffff'); E(g, 8, 8, 5, 5, '#f8f8f0'); R(g, 8, 4, 1, 5, '#202020'); R(g, 8, 8, 3, 1, '#202020'); P(g, 8, 3, '#e02020'); }
        } else if (th === 'datacenter') {
          if (v === 2) { R(g, 1, 3, 14, 9, '#e8c030'); mini(g, 'DC3', 2, 5, '#1a1a1a'); }
          else { R(g, 2, 2, 12, 12, '#20242c'); for (y = 0; y < 4; y++) for (x = 0; x < 4; x++) P(g, 4 + x * 3, 4 + y * 3, ((x + y + fr + v) % 3) ? '#103a20' : p.acc); }
        } else if (th === 'firewall') {
          if (v === 1) { g.fillStyle = '#ffe040'; g.beginPath(); g.moveTo(8, 2); g.lineTo(15, 14); g.lineTo(1, 14); g.fill(); R(g, 7, 6, 2, 5, '#1a1a1a'); R(g, 7, 12, 2, 1, '#1a1a1a'); }
          else { R(g, 4, 7, 8, 7, '#e8c030'); R(g, 5, 3, 6, 5, '#a0a0a8'); R(g, 6, 4, 4, 4, 'rgba(0,0,0,0)'); g.clearRect(6, 5, 4, 3); R(g, 7, 9, 2, 3, '#5a4000'); }
        } else if (th === 'cloud') {
          for (i = 0; i < 3; i++) mini(g, ((i + fr + v) & 1) ? '1' : '0', 1 + i * 5, ((fr * 2 + i * 5) % 16) - 2, p.acc);
        } else {
          R(g, 1, 1, 14, 14, p.acc2); R(g, 2, 2, 12, 12, '#f8f4e8');
          if (v === 1) { E(g, 8, 8, 3, 4, '#e8b8a0'); R(g, 5, 4, 6, 2, '#8a8a90'); R(g, 3, 11, 10, 3, '#1a1a22'); }
          else { L(g, 3, 12, 7, 8, 1, '#20a040'); L(g, 7, 8, 9, 10, 1, '#20a040'); L(g, 9, 10, 13, 4, 1, '#20a040'); P(g, 13, 4, '#e02020'); }
        }
        break;
      case 7: // tremplin
        if (th === 'datacenter' || th === 'firewall') {
          R(g, 0, 4, 16, 12, '#2a2e36'); E(g, 8, 10, 6, 5, '#14161c');
          var a = fr * 0.8; for (i = 0; i < 3; i++) { var an = a + i * 2.094; L(g, 8, 10, Math.round(8 + Math.cos(an) * 5), Math.round(10 + Math.sin(an) * 4), 2, '#a0a8b4'); } P(g, 8, 10, '#e0e0e8');
          R(g, 0, 4, 16, 1, '#606874'); for (i = 0; i < 3; i++) { x = 3 + i * 5; y = 2 - (fr & 1); P(g, x, y, p.acc2); P(g, x - 1, y + 1, p.acc2); P(g, x + 1, y + 1, p.acc2); }
        } else if (th === 'cloud') { E(g, 8, 10, 8, 4, '#ffffff'); E(g, 8, 9, 6, 2, '#fff0fa'); for (i = 0; i < 3; i++) R(g, 3 + i * 4, 13, 2, 3, '#ff80c0'); P(g, 8, 3 - (fr & 1), '#ff80c0'); P(g, 7, 4 - (fr & 1), '#ff80c0'); P(g, 9, 4 - (fr & 1), '#ff80c0'); }
        else { var sq = (fr & 1); E(g, 8, 11 + sq, 8, 5 - sq, th === 'board' ? '#a8182a' : '#f08a20'); E(g, 6, 9 + sq, 4, 2, th === 'board' ? '#d84a5a' : '#ffb060'); R(g, 0, 15, 16, 1, th === 'board' ? '#5a0a14' : '#a0500a'); if (th === 'board') for (i = 0; i < 4; i++) P(g, 2 + i * 4, 12 + sq, '#e8c040'); }
        break;
      case 8: case 9: // tapis roulant
        R(g, 0, 2, 16, 12, '#30343c'); R(g, 0, 2, 16, 1, '#6a7280'); R(g, 0, 13, 16, 1, '#14161a');
        for (i = 0; i < 4; i++) { E(g, 2 + i * 4, 12, 1, 1, '#808890'); }
        var dir = id === 9 ? 1 : -1, off = md(fr * 2 * dir, 8), ac = th === 'firewall' ? '#ff8a20' : (th === 'board' ? '#e8c040' : (th === 'cloud' ? '#3a8ae8' : '#40e070'));
        for (x = -8; x < 24; x += 8) {
          var ax = x + off;
          if (dir > 0) { P(g, ax, 5, ac); P(g, ax + 1, 6, ac); P(g, ax + 2, 7, ac); P(g, ax + 1, 8, ac); P(g, ax, 9, ac); }
          else { P(g, ax + 2, 5, ac); P(g, ax + 1, 6, ac); P(g, ax, 7, ac); P(g, ax + 1, 8, ac); P(g, ax + 2, 9, ac); }
        }
        break;
    }
    return c;
  }
  var TILES = {}; // TILES[theme][id] = {v:[[frames...] par variante], top:[...]}
  var NV = { 1: 3, 2: 3, 3: 3, 4: 1, 5: 2, 6: 3, 7: 1, 8: 1, 9: 1 }, NF = { 2: 0, 4: 4, 5: 4, 6: 0, 7: 4, 8: 4, 9: 4 };
  function buildTiles() {
    THEMES.forEach(function (th) {
      var T = TILES[th] = {};
      for (var id = 1; id <= 9; id++) {
        var nf = NF[id] || 1; if ((id === 2 && (th === 'datacenter' || th === 'cloud')) || (id === 6 && (th === 'datacenter' || th === 'cloud'))) nf = 4;
        var e = T[id] = { v: [], top: [] };
        for (var v = 0; v < NV[id]; v++) {
          var fl = [], tl = [];
          for (var f = 0; f < nf; f++) {
            var c = tileArt(th, id, v, f, false);
            if (id === 4 || id === 7 || id === 3) c = outline(c, '#0c0a14');
            fl.push(c);
            if (id === 1 || id === 2) tl.push(tileArt(th, id, v, f, true));
          }
          e.v.push(fl); e.top.push(tl.length ? tl : fl);
        }
      }
    });
  }
  function isSolid(t) { return t === 1 || t === 2 || t === 7 || t === 8 || t === 9; }
  var lvCache = { idx: -1, lv: null };
  function curLevel(theme) {
    try {
      if (!G.Levels || !G.state) return null;
      var i = G.state.level | 0;
      if (lvCache.idx !== i) { lvCache.idx = i; lvCache.lv = G.Levels.get(i); }
      var lv = lvCache.lv; return lv && lv.theme === theme && lv.tiles ? lv : null;
    } catch (e) { return null; }
  }
  var frameTick = 0;
  S.drawTile = function (ctx, id, sx, sy, theme, tx, ty) {
    if (!id) return;
    var T = TILES[theme] || TILES.openspace, e = T[id]; if (!e) return;
    tx = tx | 0; ty = ty | 0;
    var h = hash(tx, ty), vi = h % e.v.length;
    if (id === 1 && theme === 'openspace') vi = (h % 5 === 0) ? 1 : 0;
    var top = false;
    if (id === 1 || id === 2) {
      var lv = curLevel(theme);
      if (lv) top = ty === 0 ? true : !isSolid(lv.tiles[(ty - 1) * lv.width + tx]);
      else top = (id === 1); // sans niveau : sol avec surface
    }
    var frames = top ? e.top[vi] : e.v[vi];
    var fr = frames.length > 1 ? Math.floor(now() / (id === 2 ? 400 : 130) + (id === 2 ? (h & 3) : 0)) % frames.length : 0;
    ctx.drawImage(frames[fr], Math.round(sx), Math.round(sy));
  };

  /* ================= ARRIÈRE-PLANS (parallaxe) ================= */
  var BG = {}; // BG[theme] = {base: canvas 1×224 dégradé, layers:[{frames:[canvas], f: facteur, ms: durée image}]}
  function grad(stops) { var c = mk(1, 224); for (var y = 0; y < 224; y++) { var t = y / 223, i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++; var a = stops[i], b = stops[i + 1], k = (t - a[0]) / Math.max(0.0001, b[0] - a[0]); R(c.g, 0, y, 1, 1, lerpCol(a[1], b[1], Math.max(0, Math.min(1, k)))); } return c; }
  function layer(w, h, nf, fn) { var fr = []; for (var f = 0; f < nf; f++) { var c = mk(w, h); fn(c.g, f, w, h); fr.push(c); } return fr; }
  function buildBackgrounds() {
    var rnd;
    // ---- OPEN SPACE : murs clairs, baies vitrées sur la Défense, néons, rangées de bureaux
    BG.openspace = { base: grad([[0, '#a8b0c0'], [0.6, '#c8ccd6'], [1, '#9a9ea8']]), layers: [
      { f: 0.08, frames: layer(512, 224, 1, function (g) {
        R(g, 0, 28, 512, 120, '#7ab4e4'); for (var y = 28; y < 148; y += 6) R(g, 0, y, 512, 3, lerpCol('#5a94d4', '#c8e4f8', (y - 28) / 120));
        rnd = G.rng(5);
        for (var i = 0; i < 26; i++) { var w = 12 + Math.floor(rnd() * 22), h = 30 + Math.floor(rnd() * 80), x = Math.floor(rnd() * 512); R(g, x, 148 - h, w, h, i & 1 ? '#7a8aa8' : '#6a7a98'); R(g, x, 148 - h, 2, h, '#9aaac8'); for (var yy = 148 - h + 4; yy < 146; yy += 5) for (var xx = x + 3; xx < x + w - 2; xx += 4) if (rnd() > 0.4) R(g, xx, yy, 2, 2, '#b8d0e8'); }
        // la Grande Arche
        R(g, 300, 86, 54, 62, '#e8ecf2'); R(g, 310, 96, 34, 52, '#8ab8e0'); R(g, 300, 86, 54, 3, '#ffffff');
        R(g, 0, 148, 512, 6, '#8a8e98');
      }) },
      { f: 0.3, frames: layer(384, 224, 1, function (g) {
        R(g, 0, 0, 384, 26, '#d8dce4'); R(g, 0, 26, 384, 3, '#b8bcc4');
        for (var x = 0; x < 384; x += 96) { R(g, x, 0, 18, 168, '#c8ccd6'); R(g, x + 16, 0, 2, 168, '#a8acb6'); R(g, x + 30, 6, 40, 4, '#ffffff'); R(g, x + 30, 10, 40, 1, '#b0e0ff'); }
        R(g, 0, 148, 384, 76, '#8a8e98');
        for (x = 0; x < 384; x += 64) { R(g, x + 4, 140, 52, 30, '#6a6e78'); R(g, x + 4, 140, 52, 2, '#9a9ea8'); R(g, x + 14, 126, 16, 12, '#2a2e36'); R(g, x + 16, 128, 12, 8, (x / 64) & 1 ? '#5ab0ff' : '#80e0a0'); R(g, x + 20, 138, 4, 2, '#3a3e46'); R(g, x + 36, 132, 10, 8, '#3a8a3a'); }
        R(g, 0, 170, 384, 54, '#5e626c');
      }) }
    ] };
    // ---- DATACENTER : allées de racks, diodes, lumière froide
    BG.datacenter = { base: grad([[0, '#05080e'], [0.5, '#0c1a2a'], [1, '#04070c']]), layers: [
      { f: 0.12, ms: 500, frames: layer(256, 224, 2, function (g, f) {
        for (var x = 0; x < 256; x += 32) { R(g, x + 2, 40, 28, 150, '#121a26'); R(g, x + 2, 40, 28, 2, '#2a3a50'); rnd = G.rng(x + 1); for (var y = 46; y < 186; y += 5) { R(g, x + 5, y, 22, 3, '#18222e'); if (rnd() > 0.35) P(g, x + 24, y + 1, ((y + f * 5 + x) % 3) ? '#1a8a4a' : '#40ff70'); if (rnd() > 0.7) P(g, x + 21, y + 1, f ? '#3ac0ff' : '#155070'); } }
        for (x = 0; x < 256; x += 16) R(g, x, 18, 10, 4, '#1a2432');
        R(g, 0, 22, 256, 2, '#2a3a4e');
      }) },
      { f: 0.4, ms: 350, frames: layer(320, 224, 2, function (g, f) {
        for (var x = 0; x < 320; x += 80) {
          R(g, x + 4, 20, 44, 190, '#1a2230'); R(g, x + 4, 20, 44, 3, '#3a4a62'); R(g, x + 4, 20, 2, 190, '#2a3a4e');
          rnd = G.rng(x + 9);
          for (var y = 28; y < 206; y += 7) { R(g, x + 8, y, 36, 5, '#222c3c'); R(g, x + 8, y, 36, 1, '#2e3a4e'); R(g, x + 10, y + 2, 14, 1, '#0c1018'); for (var k = 0; k < 3; k++) { var on = rnd() > 0.4; P(g, x + 32 + k * 3, y + 2, on ? (((k + y / 7 + f) % 3) ? '#40ff70' : '#ffe040') : '#183020'); } }
          L(g, x + 50, 20, x + 58, 210, 2, ['#d83a3a', '#3a8ae8', '#e8c030', '#40c060'][(x / 80) & 3]);
        }
        for (x = 0; x < 320; x += 20) R(g, x, 206, 18, 18, 'rgba(90,180,255,0.18)');
        R(g, 0, 0, 320, 14, '#0a121c'); for (x = 0; x < 320; x += 40) R(g, x + 8, 10, 24, 3, '#9adcff');
      }) }
    ] };
    // ---- PARE-FEU : zone rouge, flammes stylisées, cadenas géants, cyber-grille
    BG.firewall = { base: grad([[0, '#1a0208'], [0.45, '#5a0a10'], [0.7, '#c8401a'], [1, '#2a0408']]), layers: [
      { f: 0.08, frames: layer(512, 224, 1, function (g) {
        g.strokeStyle = 'rgba(255,120,40,0.45)'; g.lineWidth = 1;
        for (var x = -512; x < 1024; x += 32) { g.beginPath(); g.moveTo(256 + (x - 256) * 0.2 + 0.5, 150); g.lineTo(x + 0.5, 224); g.stroke(); }
        for (var y = 150, s = 3; y < 224; y += s, s += 2) R(g, 0, y, 512, 1, 'rgba(255,140,40,0.5)');
        for (var i = 0; i < 4; i++) { var px = 40 + i * 128, py = 70 + (i & 1) * 20; R(g, px, py, 40, 34, 'rgba(40,0,0,0.55)'); E(g, px + 20, py - 4, 14, 14, 'rgba(40,0,0,0.55)'); E(g, px + 20, py - 4, 8, 8, '#4a0a10'); R(g, px + 12, py - 4, 16, 8, '#4a0a10'); E(g, px + 20, py + 14, 3, 4, '#ff6a20'); }
        rnd = G.rng(3); for (i = 0; i < 40; i++) P(g, Math.floor(rnd() * 512), Math.floor(rnd() * 140), rnd() > 0.5 ? '#ff8a20' : '#ffe040');
      }) },
      { f: 0.35, ms: 120, frames: layer(256, 224, 4, function (g, f) {
        for (var x = 0; x < 256; x += 8) {
          var h = 30 + Math.round(Math.sin(x * 0.07 + f * 1.6) * 10 + Math.sin(x * 0.21 + f) * 6);
          R(g, x, 224 - h, 8, h, '#c82a10'); R(g, x + 1, 224 - h + 8, 6, h - 8, '#ff6a10'); R(g, x + 2, 224 - h + 18, 4, h - 18, '#ffc030');
          E(g, x + 4, 224 - h, 4, 4, '#c82a10');
        }
        for (x = 0; x < 256; x += 128) { R(g, x + 50, 60, 24, 164, '#5a1a10'); for (var yy = 60; yy < 224; yy += 8) R(g, x + 50 + ((yy / 8) & 1) * 6, yy, 12, 7, '#8a2a14'); }
      }) }
    ] };
    // ---- CLOUD : au-dessus des nuages, nuages-serveurs, pluie de données
    BG.cloud = { base: grad([[0, '#2a5ac8'], [0.55, '#7ab4f0'], [1, '#d8ecff']]), layers: [
      { f: 0.05, frames: layer(512, 224, 1, function (g) {
        E(g, 420, 40, 18, 18, '#fff6c0'); E(g, 420, 40, 14, 14, '#ffffff');
        rnd = G.rng(11);
        for (var i = 0; i < 14; i++) { var x = Math.floor(rnd() * 512), y = 120 + Math.floor(rnd() * 60), w = 30 + Math.floor(rnd() * 40); E(g, x, y, w, 10, '#e8f2ff'); E(g, x - w / 3, y - 6, w / 2, 8, '#ffffff'); }
        R(g, 0, 180, 512, 44, '#e8f2ff');
      }) },
      { f: 0.25, frames: layer(384, 224, 1, function (g) {
        for (var i = 0; i < 3; i++) {
          var x = 40 + i * 128, y = 70 + (i & 1) * 30;
          E(g, x + 30, y + 20, 34, 18, '#ffffff'); E(g, x + 10, y + 26, 20, 12, '#ffffff'); E(g, x + 52, y + 26, 22, 12, '#ffffff'); E(g, x + 30, y + 34, 40, 8, '#d0e0f8');
          for (var k = 0; k < 3; k++) { R(g, x + 14, y + 14 + k * 7, 32, 5, '#c8d8f0'); P(g, x + 40, y + 16 + k * 7, '#3a8ae8'); P(g, x + 42, y + 16 + k * 7, '#40e070'); }
          E(g, x + 30, y + 2, 4, 4, '#ffffff'); mini(g, '@', x + 28, y + 0, '#3a8ae8');
        }
      }) },
      { f: 0.5, ms: 70, frames: layer(256, 224, 8, function (g, f) {
        rnd = G.rng(77);
        for (var i = 0; i < 18; i++) { var x = Math.floor(rnd() * 64) * 4, sp = 1 + Math.floor(rnd() * 2), y0 = Math.floor(rnd() * 224); for (var k = 0; k < 4; k++) { var y = md(y0 + f * 4 * sp + k * 7, 224); mini(g, ((i + k) & 1) ? '1' : '0', x, y, k === 3 ? 'rgba(255,255,255,0.75)' : 'rgba(150,220,255,0.45)'); } }
      }) }
    ] };
    // ---- SIÈGE SOCIAL : tour de verre, salle du conseil, moquette rouge, tableaux de courbes
    BG.board = { base: grad([[0, '#1a1030'], [0.5, '#5a2a5a'], [0.75, '#e08a5a'], [1, '#3a1a20']]), layers: [
      { f: 0.08, frames: layer(512, 224, 1, function (g) {
        rnd = G.rng(21);
        for (var i = 0; i < 30; i++) { var w = 10 + Math.floor(rnd() * 26), h = 40 + Math.floor(rnd() * 100), x = Math.floor(rnd() * 512); R(g, x, 170 - h, w, h, '#2a1a3a'); for (var yy = 174 - h; yy < 168; yy += 5) for (var xx = x + 2; xx < x + w - 1; xx += 3) if (rnd() > 0.55) P(g, xx, yy, '#ffd890'); }
        for (var x2 = 0; x2 < 512; x2 += 32) R(g, x2, 0, 2, 224, 'rgba(160,200,230,0.35)');
        for (var y2 = 30; y2 < 224; y2 += 40) R(g, 0, y2, 512, 1, 'rgba(160,200,230,0.3)');
      }) },
      { f: 0.35, frames: layer(320, 224, 1, function (g) {
        R(g, 0, 0, 320, 20, '#3a1a10'); R(g, 0, 18, 320, 2, '#e8c040');
        R(g, 0, 130, 320, 94, '#5a2a18'); R(g, 0, 130, 320, 2, '#e8c040'); for (var x = 0; x < 320; x += 40) { R(g, x + 4, 140, 32, 60, '#4a2010'); R(g, x + 5, 141, 30, 1, '#7a4028'); }
        for (x = 0; x < 320; x += 160) {
          R(g, x + 20, 50, 48, 36, '#e8c040'); R(g, x + 23, 53, 42, 30, '#f8f4e8'); L(g, x + 26, 78, x + 40, 66, 1, '#20a040'); L(g, x + 40, 66, x + 48, 72, 1, '#20a040'); L(g, x + 48, 72, x + 62, 56, 1, '#20a040'); R(g, x + 59, 55, 4, 2, '#e02020');
          R(g, x + 100, 44, 30, 40, '#e8c040'); R(g, x + 103, 47, 24, 34, '#3a2a2a'); E(g, x + 115, 60, 6, 7, '#e8b8a0'); R(g, x + 107, 70, 16, 11, '#1a1a22'); R(g, x + 109, 52, 12, 3, '#a0a0a8');
        }
        R(g, 0, 200, 320, 24, '#8a1020'); for (x = 0; x < 320; x += 8) P(g, x, 204, '#a8182a');
      }) }
    ] };
  }
  S.drawBackground = function (ctx, theme, camX, camY) {
    var B = BG[theme] || BG.openspace; camX = camX || 0;
    ctx.drawImage(B.base, 0, 0, 1, 224, 0, 0, G.W || 416, G.H || 224);
    var t = now();
    for (var i = 0; i < B.layers.length; i++) {
      var Ly = B.layers[i], fr = Ly.frames.length > 1 ? Ly.frames[Math.floor(t / (Ly.ms || 200)) % Ly.frames.length] : Ly.frames[0];
      var w = fr.width, ox = -md(Math.round(camX * Ly.f), w), oy = Math.round(-(camY || 0) * Ly.f);
      for (var x = ox; x < (G.W || 416); x += w) ctx.drawImage(fr, x, oy);
    }
  };

  function initRest() {
    buildEnemies(); buildProjectiles(); buildItems(); buildNPCs(); buildProps(); buildFX(); buildIcons(); buildLogo(); buildTiles(); buildBackgrounds();
  }

  /* ================= INIT ================= */
  S.init = function () {
    if (inited) return; inited = true;
    if (!FONT) buildFont();
    HERO = buildHero();
    buildPortraits();
    if (typeof initRest === "function") initRest();
  };
})();
