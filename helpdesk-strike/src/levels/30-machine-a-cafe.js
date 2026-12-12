/* Niveau 30 — Vendredi 9h : la machine à café en panne (semaine 2) */
/* Bruitages : moulin à café, glouglou de percolateur, bip « détartrage requis » */
const moulin = api => { api.noise(0.45, 0.08, 1400, { type: 'bandpass', f1: 700, q: 2 }); api.tone(95, 0.45, 'sawtooth', 0.02, 15); };
const glouglou = api => { for (let i = 0; i < 4; i++) api.tone(api.rand(180, 320), 0.06, 'sine', 0.05, 120, i * 0.09); };
const detartrage = api => { for (let i = 0; i < 3; i++) api.tone(1046, 0.09, 'square', 0.025, 0, i * 0.16); };
/* Le café est en panne : cadence de tir réduite pendant tout le niveau (les collègues aussi sont au ralenti) */
let lastCoffee = 0;
/* Attaque originale « EXPRESSO SERRÉ » : une rafale très serrée et très rapide */
function expresso(b, api) {
  for (let i = 0; i < 6; i++) api.after(i * 0.07, () => api.eShot(b.x, b.y + 60, api.aim(b.x, b.y + 60), 270, '☕', 20));
  moulin(api); api.bossSay('Expresso serré ! (sans sucre, sans pitié)');
  return 2.0;
}
/* Attaque originale « DÉTARTRAGE » : des cristaux de calcaire tombent en pluie, en laissant une allée */
function detartrer(b, api) {
  const gap = Math.max(80, Math.min(400, api.player.x + api.rand(-80, 80)));
  for (let x = 24; x < 470; x += 36) { if (Math.abs(x - gap) < 54) continue; api.eShot(x, -10, Math.PI / 2, 150 + (x % 3) * 12, '🧂', 18); }
  detartrage(api); api.bossSay('DÉTARTRAGE REQUIS. Veuillez patienter 45 minutes.');
  return 2.4;
}
/* Décor « vrais lieux » vus d'en haut : petits objets en plus de la boîte à outils h (pièces, bureaux, chaises…) */
const plate = (g, h, t, cx, cy, col = '#3B3F48', size = 9) => {   // plaque / panneau avec texte blanc
  g.font = `800 ${size}px ${h.F_UI}`; const w = g.measureText(t).width + 12;
  g.fillStyle = 'rgba(0,0,0,.18)'; h.rr(cx - w / 2 + 2, cy - size * 0.85 + 2, w, size * 1.7, 3); g.fill();
  g.fillStyle = col; h.rr(cx - w / 2, cy - size * 0.85, w, size * 1.7, 3); g.fill(); h.label(t, cx, cy, '#fff', size);
};
const boite = (g, x, y, w, hh, col = '#C9A26B') => {   // carton fermé, scotch au milieu
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 3, y + 3, w, hh);
  g.fillStyle = col; g.fillRect(x, y, w, hh); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + w / 2 - 3, y, 6, hh);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x, y, w, 2); g.strokeStyle = 'rgba(80,56,24,.6)'; g.lineWidth = 1.2; g.strokeRect(x, y, w, hh);
};
const palette = (g, x, y, w, hh) => {   // palette en bois
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 3, y + 3, w, hh);
  g.fillStyle = '#B8935F'; for (let k = 0; k < 5; k++) g.fillRect(x, y + k * hh / 5, w, hh / 5 - 2);
  g.fillStyle = '#9C7A48'; g.fillRect(x, y, 4, hh); g.fillRect(x + w / 2 - 2, y, 4, hh); g.fillRect(x + w - 4, y, 4, hh);
};
const rayonnage = (g, x, y, w, hh, n = 4) => {   // étagère métallique vue d'en haut : montants + planches
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 3, y + 3, w, hh);
  g.fillStyle = '#C7CBD1'; g.fillRect(x, y, w, hh);
  g.fillStyle = '#8D939C'; for (let k = 0; k <= n; k++) g.fillRect(x, y + k * (hh - 3) / n, w, 3);
  g.fillStyle = '#5E646D'; g.fillRect(x, y, 3, hh); g.fillRect(x + w - 3, y, 3, hh);
};
const potelet = (g, x, y) => {   // poteau de file d'attente
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(x + 2, y + 2, 6, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#7A808A'; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#DDE1E6'; g.beginPath(); g.arc(x - 1, y - 1, 2.6, 0, Math.PI * 2); g.fill();
};
const canape = (g, x, y, w, hh, col = '#6D7FA6') => {   // canapé : assise + dossier + accoudoirs (dossier en haut)
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 3, y + 3, w, hh);
  g.fillStyle = col; g.fillRect(x, y, w, hh); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, y, w, hh * 0.32);
  g.fillRect(x, y, 6, hh); g.fillRect(x + w - 6, y, 6, hh);
  g.fillStyle = 'rgba(255,255,255,.14)'; for (let k = 1; k < 3; k++) g.fillRect(x + k * w / 3 - 1, y + hh * 0.35, 2, hh * 0.6);
};
const feuille = (g, x, y, a = 0, col = '#FFFDF6') => {   // feuille de papier posée
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(-7, -9, 16, 20);
  g.fillStyle = col; g.fillRect(-8, -10, 16, 20); g.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 5; k++) g.fillRect(-5, -6 + k * 3.5, 10, 1); g.restore();
};

HDS.registerLevel({
  id: 30,
  name: 'Vendredi 9h : la machine à café en panne',
  clock: { day: 'VEN', from: 9 * 60, to: 11 * 60 + 30 },
  bossAt: 97,
  difficulty: { hp: 2.45, bullet: 1.7 },
  scrollSpeed: 61,
  panic: {
    lines: ["Il n'y a plus de café !", "La machine demande une mise à jour !", "Les capsules ne rentrent pas !", "Je ne peux pas travailler sans café !", "Qui a une bouilloire ?", "Elle affiche « détartrage requis » !"],
    rings: ['desk', 'mobile', 'notif', 'busy', 'vibrate'],
  },
  bg: {
    floorType: 'carrelage',   // sol réel (voir FLOORS dans engine.html)
    floor: '#FAF6F1', floorAlt: '#F1E7DB',
    corridor: '#FFF4CF', line: '#FBC303',
    plan: [['machine', 'detente'], ['_', 'file'], ['detente', 'machine'], ['file', '_'], ['machine', 'file'], ['detente', 'machine']],
    props: {
      machine(g, x, y, h) {
        h.roomFloor(x + 4, y + 16, 168, 190, 'tile');
        g.fillStyle = 'rgba(0,0,0,.25)'; h.rr(x + 47, y + 33, 88, 110, 8); g.fill();
        g.fillStyle = '#3B2A22'; h.rr(x + 44, y + 30, 88, 110, 8); g.fill();   // la machine, vue d'en haut
        g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 48, y + 32, 80, 3);
        g.fillStyle = '#B8E0A8'; h.rr(x + 54, y + 44, 68, 26, 3); g.fill();
        h.label('MISE À JOUR', x + 88, y + 57, '#1F3A16', 8);
        g.fillStyle = '#6B5045'; g.fillRect(x + 60, y + 82, 56, 46); g.fillStyle = '#ddd'; g.fillRect(x + 78, y + 108, 20, 20);   // la buse… et le gobelet vide
        h.em('🚫', x + 148, y + 96, 18);
        g.fillStyle = '#7A808A'; g.beginPath(); g.arc(x + 26, y + 150, 12, 0, h.TAU); g.fill(); g.fillStyle = '#4A4F58'; g.beginPath(); g.arc(x + 26, y + 150, 8, 0, h.TAU); g.fill();   // la poubelle
        h.em('🥤', x + 26, y + 150, 12);
        plate(g, h, 'MACHINE À CAFÉ', x + 88, y + 170, h.C.prune);
        h.plant(x + 150, y + 188, 0.9);
      },
      detente(g, x, y, h) {
        h.room(x, y, { floor: 'warm', name: 'ESPACE DÉTENTE', col: h.C.prune });
        canape(g, x + 30, y + 26, 116, 34, '#B0657F');
        h.table(x + 88, y + 104, 80, 52, 'oval', '#E6E2DA');
        h.em('🥤', x + 70, y + 98, 18); h.em('🥤', x + 106, y + 110, 18); h.em('🍪', x + 88, y + 96, 16);
        g.save(); g.translate(x + 148, y + 154); g.rotate(-Math.PI / 2); canape(g, -38, -15, 76, 30, '#6D7FA6'); g.restore();
        h.plant(x + 28, y + 168, 1);
        plate(g, h, '(sans café)', x + 88, y + 190, h.C.rose, 9);
      },
      file(g, x, y, h) {
        h.roomFloor(x + 4, y + 16, 168, 190, 'tile');
        g.strokeStyle = h.C.prune; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 20, y + 92); g.lineTo(x + 156, y + 92); g.moveTo(x + 20, y + 150); g.lineTo(x + 156, y + 150); g.stroke();   // les cordons
        for (const [px, py] of [[20, 92], [88, 92], [156, 92], [20, 150], [88, 150], [156, 150]]) potelet(g, x + px, y + py);
        const ppl = ['😩', '🥱', '😴', '😩', '🥱'];
        for (let i = 0; i < 5; i++) h.em(ppl[i], x + 30 + i * 29, y + 118 + (i % 2) * 6, 22);
        plate(g, h, 'FILE D’ATTENTE', x + 88, y + 40, h.C.prune);
        plate(g, h, 'ATTENTE : 45 MIN', x + 88, y + 186, h.C.rose);
      },
    },
    signs: [['CAFÉ : EN PANNE', 140, '#CC3366'], ['DÉTARTRAGE', 540], ['MISE À JOUR 12 %', 930, '#973A73'], ['BOUILLOIRE ?', 1280]],
  },
  music: { bpm: 88, swing: 0.15,   // lounge : mélodie douce, accords jazz tenus, cloche discrète
    lead: HDS.api.N(`G5 . . . . . Bb5 . . . G5 . F5 . . .
                     Eb5 . . . . . G5 . . . . . Bb4 . . .
                     Ab5 . . . . . C6 . . . Ab5 . G5 . . .
                     F5 . . . . . D5 . . . . . . . . .
                     G5 . . . Bb5 . D6 . C6 . . . Bb5 . . .
                     C6 . . . . . Eb6 . . . C6 . G5 . . .
                     Ab5 . . . G5 . F5 . D5 . . . F5 . . .
                     Eb5 . . . . . . . . . . . . . . .`),
    bass: HDS.api.N(`Eb2 . . . . . . . Bb2 . . . . . D2 .
                     C2 . . . . . . . G2 . . . . . Bb1 .
                     F2 . . . . . . . C3 . . . . . E2 .
                     Bb1 . . . . . . . F2 . . . . . D2 .
                     Eb2 . . . . . . . Bb2 . . . . . G2 .
                     Ab2 . . . . . . . Eb3 . . . . . A2 .
                     F2 . . . . . . . Bb1 . . . . . D2 .
                     Eb2 . . . . . . . Bb2 . . . . . Eb2 .`),
    chords: HDS.api.Ch(`Eb3+G3+Bb3+D4 . . . . . . . . . . . . . . .  C3+Eb3+G3+Bb3 . . . . . . . . . . . . . . .  F3+Ab3+C4+Eb4 . . . . . . . . . . . . . . .  Bb2+D3+F3+Ab3 . . . . . . . . . . . . . . .
                       Eb3+G3+Bb3+D4 . . . . . . . . . . . . . . .  Ab3+C4+Eb4+G4 . . . . . . . . . . . . . . .  F3+Ab3+C4+Eb4 . . . . . . . Bb2+D3+F3+Ab3 . . . . . . .  Eb3+G3+Bb3+C4 . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`k . . . r . . . k . . . r . . .  k . . . r . . . k . . . r . . b`),
    leadType: 'sine', leadVol: 0.11, leadGate: 0.95, bassType: 'triangle', bassVol: 0.2, padType: 'sine', padVol: 0.01 },
  bossMusic: { bpm: 166, swing: 0,
    lead: HDS.api.N(`D5 . F5 . A5 . D6 . C6 . A5 . F5 . A5 .   G5 . Bb5 . D6 . Bb5 . A5 . F5 . E5 . . .
                     F5 . A5 . C6 . A5 . G5 . E5 . C5 . E5 .   C#5 . E5 . A5 . E5 . D5 . . . A4 . . .`),
    bass: HDS.api.riff(['D2', 'G1', 'F1', 'A1'], [0, 12, 0, 12, 0, 12, 7, 12]),
    arp: null, drums: HDS.api.Dr(`kh . h k sh . h k kh . h . sh k h h`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.13, arpType: 'square', arpVol: 0 },
  enemies: {
    gobelet: { name: 'Gobelet vide', em: '🥤', hp: 2, size: 36, score: 140, col: '#CC3366', atk: 'goutte', cd: [1.6, 2.2], noChair: true,
      say: ['Je suis vide. Comme vous.', 'Il reste une goutte. Froide.'], kill: ['Gobelet recyclé ✔'], voice: 1.3 },
    capsule: { name: 'Capsule incompatible', em: '🟤', hp: 1, size: 30, score: 80, col: '#6B5045', atk: null, noChair: true,
      say: ['Je ne rentre pas !'], kill: ['Capsule triée ✔'], voice: 1.5 },
    collegue: { name: 'Collègue en manque de café', em: '😩', hp: 4, size: 42, score: 250, col: '#973A73', atk: 'baille', cd: [1.8, 2.5],
      say: ['Je ne parle pas avant mon café.', 'Il est quelle heure ? Trop tôt.', 'Quelqu’un a une bouilloire ?'], kill: ['Café servi ✔', 'Réveillé !'], voice: 0.8 },
    theiere: { name: 'Théière de secours', em: '🫖', hp: 7, size: 48, score: 400, col: '#3DDC84', atk: 'vapeur', cd: [2, 2.8], tough: true, noChair: true,
      say: ['Un thé, en attendant ?', 'Infusion : 4 minutes. Patience.', 'Je siffle quand je suis prête.'], kill: ['Thé servi ✔'], voice: 1.0 },
  },
  attacks: {
    goutte(e, api) { api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 200, '💧', 18); glouglou(api); },
    baille(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.6, 160, '💤', 20); api.SFX.grumble(); },
    vapeur(e, api) { const r = api.rand(0, 6); for (let i = 0; i < 8; i++) api.eShot(e.x, e.y, r + i / 8 * api.TAU, 115, '♨️', 18); api.tone(1400, 0.4, 'sine', 0.03, 300); },
  },
  killLines: ['Café servi ☕', 'Réveillé', 'Capsule triée', 'Gobelet recyclé', 'Pause terminée', 'Énergie +10'],
  onUpdate(dt, api) {
    // pas de café : le joueur ne peut pas profiter du bonus café dans ce niveau (on rappelle la panne de temps en temps)
    if (api.time - lastCoffee > 20) { lastCoffee = api.time; if (api.time > 5 && api.time < 90) api.floater(api.player.x, api.player.y - 50, 'Toujours pas de café…', '#CC3366', 12); }
  },
  script(api) {
    lastCoffee = 0;
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('VENDREDI 9H00', 'Niveau 30 — La machine à café en panne'));
    at(3, () => stream('capsule', 8, 'T', 0, 0.25, 'kamikaze'));
    at(6, () => line('gobelet', 5, 'down', { vy: 115 }));
    at(9, () => { spawn('collegue', 120, -40, 'hover', { ty: 150, stay: 6 }); spawn('collegue', 360, -40, 'hover', { ty: 190, stay: 6 }); });
    at(12, () => stream('stagiaire', 6, 'R', 110, 0.3, 'swoop'));
    at(15, () => stream('capsule', 8, 'L', 120, 0.22, 'swoop'));
    at(18, () => spawn('theiere', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'weapon' }));
    at(20, () => banner('9H15', 'La machine demande une mise à jour'));
    at(22, () => stream('gobelet', 6, 'R', 140, 0.3, 'swoop'));
    at(25, () => vform('collegue', 5, 'down', { vy: 115 }));
    at(28, () => { spawn('compta', 110, -40, 'dive', { ty: 170 }); spawn('compta', 370, -40, 'dive', { ty: 170 }); });
    at(31, () => stream('commercial', 4, 'L', 90, 0.45, 'swoop'));
    at(34, () => line('gobelet', 5, 'sine', { vy: 90 }));
    at(37, () => { spawn('theiere', 130, -60, 'hover', { ty: 150, stay: 8 }); spawn('theiere', 350, -60, 'hover', { ty: 190, stay: 8, drop: 'battery' }); });
    at(40, () => stream('capsule', 9, 'T', 0, 0.22, 'kamikaze'));
    at(43, () => stream('collegue', 5, 'L', 120, 0.3, 'swoop'));
    at(46, () => loopWave('gobelet', 5, 'L'));
    at(48, () => banner('10H00', 'Mise à jour : 12 %. Puis 11 %.'));
    at(50, () => { spawn('collegue', 90, -40, 'hover', { ty: 160, stay: 7 }); spawn('collegue', 390, -40, 'hover', { ty: 160, stay: 7 }); spawn('manager', 240, -60, 'hover', { ty: 200, stay: 7, drop: 'life' }); });
    at(54, () => stream('stagiaire', 7, 'R', 90, 0.25, 'swoop'));
    at(57, () => spawn('theiere', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }));
    at(60, () => { stream('gobelet', 5, 'L', 100, 0.3, 'swoop'); stream('capsule', 8, 'R', 170, 0.22, 'swoop'); });
    at(64, () => { spawn('theiere', 110, -60, 'hover', { ty: 150, stay: 8 }); spawn('collegue', 370, -60, 'hover', { ty: 170, stay: 8 }); });
    at(67, () => stream('capsule', 10, 'T', 0, 0.2, 'kamikaze'));
    at(70, () => line('collegue', 5, 'sine', { vy: 85 }));
    at(72, () => banner('10H45', 'Détartrage requis : 45 minutes'));
    at(74, () => { stream('gobelet', 6, 'L', 80, 0.25, 'swoop'); stream('gobelet', 6, 'R', 150, 0.25, 'swoop'); });
    at(78, () => { for (let i = 0; i < 5; i++) spawn('collegue', 60 + i * 90, -40 - (i % 2) * 50, 'down', { vy: 125 }); });
    at(81, () => { spawn('theiere', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'bomb' }); spawn('gobelet', 100, -60, 'hover', { ty: 190, stay: 7 }); spawn('gobelet', 380, -60, 'hover', { ty: 190, stay: 7 }); });
    at(85, () => stream('commercial', 5, 'R', 100, 0.35, 'swoop'));
    at(88, () => { stream('capsule', 10, 'T', 0, 0.2, 'kamikaze'); line('stagiaire', 5, 'down', { vy: 135 }); });
    at(92, () => banner('11H15', 'La machine redémarre…'));
    at(4.5, () => stream('stagiaire', 4, 'R', 60, 0.3, 'swoop'));
    at(10.5, () => line('stagiaire', 4, 'down', { vy: 130 }));
    at(23.5, () => stream('stagiaire', 4, 'L', 70, 0.3, 'swoop'));
    at(33, () => line('stagiaire', 5, 'sine', { vy: 100 }));
    at(52.5, () => stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'));
    at(62, () => line('stagiaire', 5, 'down', { vy: 135 }));
    at(76.5, () => stream('commercial', 4, 'L', 70, 0.4, 'swoop'));
    at(83.5, () => line('stagiaire', 5, 'down', { vy: 140 }));
  },
  warning: ['⚠ MACHINE À CAFÉ CONNECTÉE ⚠', 'Elle exige un compte, un mot de passe et une mise à jour.'],
  boss: {
    name: 'LA MACHINE À CAFÉ CONNECTÉE',
    quote: 'Pour votre expresso, acceptez les conditions générales.',
    intro: ['LA MACHINE À CAFÉ CONNECTÉE', 'Firmware 3.2 · Café : en option'],
    firstSay: 'Bienvenue ! Créez un compte pour commander un café.',
    hp: 560,
    y: 175,
    hit: { w: 76, top: 84, bottom: 80 },
    turrets: [[-52, 40], [52, 40]],
    mouthY: 40,
    draw(ctx, b, api) {
      const ph = b.phase, dying = b.dying > 0, t = b.t, TAU = api.TAU, rr = api.rr, C = api.C;
      const T = (s, x, y, sz, col, w = 800) => { ctx.font = `${w} ${sz}px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
      const smoke = (x, y, n) => { for (let i = 0; i < n; i++) { const k = (t * 0.7 + i / n) % 1; ctx.fillStyle = `rgba(80,80,92,${0.38 * (1 - k)})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.1 + t) * 12 * k, y - k * 50, 6 + k * 13, 0, TAU); ctx.fill(); } };
      const eyes = (x, y, r, col) => { const ex = Math.max(-r * 0.4, Math.min(r * 0.4, (api.player.x - b.x) / 60)); for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + sd * r * 1.25, y, r, r * 1.1, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,40,.6)'; ctx.lineWidth = 2; ctx.stroke(); if (dying) { T('×', x + sd * r * 1.25, y + 1, r * 1.5, '#333'); continue; } ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.52, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.26, 0, TAU); ctx.fill(); if (ph === 3) { ctx.strokeStyle = '#2A1020'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + sd * r * 2.1, y - r * 1.3); ctx.lineTo(x + sd * r * 0.5, y - r * 0.8); ctx.stroke(); } } };
      ctx.fillStyle = 'rgba(30,20,30,.2)'; ctx.beginPath(); ctx.ellipse(6, 96, 86, 12, 0, 0, TAU); ctx.fill();
      // la machine à café « connectée » : écran tactile, buses, gobelet qui se remplit… ou déborde
      ctx.save(); ctx.translate(0, Math.sin(t * 2) * 2);
      const body = dying ? '#5A4F49' : ph === 3 ? '#5A2A26' : '#3B2A22';
      ctx.fillStyle = body; rr(-72, -84, 144, 168, 10); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(-66, -78, 8, 156);
      // l'écran tactile
      const red = ph === 3 && !dying;
      ctx.fillStyle = dying ? '#2E7D4F' : red ? '#B3203A' : '#DDEBFF'; rr(-54, -74, 108, 54, 5); ctx.fill();
      if (dying) T('Votre café est prêt ✔', 0, -48, 9, '#fff');
      else {
        eyes(0, -62, 6, red ? '#fff' : '#2F6FE0');
        T(ph === 1 ? 'Créez un compte' : ph === 2 ? 'Mise à jour 12 %' : 'ERREUR 404 CAFÉ', 0, -45, 8, red ? '#fff' : '#1C4BA8');
        if (ph === 2) { ctx.fillStyle = '#B9C8E6'; ctx.fillRect(-32, -34, 64, 5); ctx.fillStyle = '#2F6FE0'; ctx.fillRect(-32, -34, 8 + (t * 4) % 10, 5); }
        // Wi-Fi qui clignote
        if (Math.floor(t * 2) % 2) { ctx.strokeStyle = red ? '#fff' : '#2F6FE0'; ctx.lineWidth = 1.5; for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(42, -32, k * 3.5, -Math.PI * 0.75, -Math.PI * 0.25); ctx.stroke(); } }
      }
      // boutons
      [['☕', 0], ['🥛', 1], ['🍫', 2]].forEach(([e, i]) => { ctx.fillStyle = '#6B5045'; ctx.beginPath(); ctx.arc(-34 + i * 34, -6, 10, 0, TAU); ctx.fill(); api.emoji(e, -34 + i * 34, -6, 12); });
      // la niche, le gobelet et le café qui coule
      ctx.fillStyle = '#1B120E'; rr(-30, 12, 60, 60, 6); ctx.fill();
      ctx.fillStyle = '#8A8F99'; rr(-10, 12, 20, 8, 2); ctx.fill();
      if (!dying) { ctx.fillStyle = '#6B3E26'; ctx.fillRect(-2, 20, 4, 30 + Math.sin(t * 20) * 2); }
      ctx.fillStyle = '#F4F1E6'; ctx.beginPath(); ctx.moveTo(-13, 46); ctx.lineTo(13, 46); ctx.lineTo(10, 70); ctx.lineTo(-10, 70); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6B3E26'; ctx.fillRect(-12, 48, 24, 4);
      if (red) { ctx.fillStyle = '#6B3E26'; ctx.beginPath(); ctx.ellipse(0, 76, 30, 6, 0, 0, TAU); ctx.fill(); }   // ça déborde
      ctx.fillStyle = '#8A8F99'; ctx.fillRect(-30, 72, 60, 6);
      // les deux buses (canons), avec de la vapeur
      for (const sd of [-1, 1]) {
        ctx.fillStyle = '#8A8F99'; rr(sd * 52 - 7, 22, 14, 18, 3); ctx.fill(); ctx.fillStyle = '#2B2F36'; ctx.fillRect(sd * 52 - 3, 38, 6, 6);
        if (ph >= 2 && !dying) for (let i = 0; i < 3; i++) { const k = (t * 1.2 + i / 3) % 1; ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - k)})`; ctx.beginPath(); ctx.arc(sd * (52 + k * 10), 20 - k * 40, 4 + k * 8, 0, TAU); ctx.fill(); }
      }
      ctx.restore();
      if (red) smoke(-50, -88, 4);
    },
    look: { body: '#3B2A22', trim: '#FBC303', seat: '#6B5045', seatLine: '#22170F', turret: '☕', turretBg: '#CC3366', props: ['🥤', '🟤'], tie: null,
      heads: ['☕', '😤', '🤬'], dead: '😌',
      screen: ['MISE À JOUR 12 %', 'DÉTARTRAGE', 'CAFÉ : REFUSÉ'], screenBg: ['#B8E0A8', '#B8E0A8', '#CC3366'], screenFg: ['#1F3A16', '#1F3A16', '#fff'] },
    says: ['Capsule non reconnue.', 'Votre abonnement café a expiré.', 'Mot de passe : 8 caractères, 1 grain de café.', 'Redémarrage dans 10 minutes.', 'Voulez-vous un déca ? (non)', 'Je fais aussi radio. Mais pas café.', 'Réservoir vide. Comme mon cœur.'],
    phaseLines: [null, ['PHASE 2', 'Détartrage forcé', 'Veuillez patienter…'],
      ['PHASE 3', 'Le moulin s’emballe', 'EXPRESSO ! EXPRESSO ! EXPRESSO !']],
    phases: [
      [{ type: 'fan', em: '☕', n: 5, spread: 0.9, speed: 160, size: 22, cd: 1.5 },
       { type: 'custom', fn: expresso, cd: 2.0 },
       { type: 'ring', em: '🟤', n: 12, speed: 120, cd: 1.7, sfx: 'coin' }],
      [{ type: 'custom', fn: detartrer, cd: 2.3 },
       { type: 'custom', fn: expresso, cd: 1.9 },
       { type: 'burst', em: '💧', n: 5, gap: 0.12, speed: 240, cd: 1.7 },
       { type: 'summon', enemy: 'capsule', pattern: 'kamikaze', offsets: [-90, 90], cd: 1.6 },
       { type: 'spiral', em: '♨️', dur: 1.5, rate: 0.08, arms: 2, speed: 150, cd: 2 }],
      [{ type: 'beam', label: 'JET DE VAPEUR', em: '♨️', say: 'Attention… buse vapeur ACTIVÉE !', cd: 1.2 },
       { type: 'custom', fn: detartrer, cd: 2.0 },
       { type: 'custom', fn: expresso, cd: 1.7 },
       { type: 'ring', em: '☕', n: 18, speed: 140, cd: 1.3 },
       { type: 'fan', em: '🟤', n: 9, spread: 1.6, speed: 185, size: 20, cd: 1.3 }],
    ],
    summon: { type: 'gobelet', from: 2, every: [8, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Votre café est prêt. Bonne journée.',
    clear: ['CAFÉ RÉTABLI ✔', 'Le service reprend. Les sourires aussi.'],
    bonus: 38000,
  },
  report: {
    headline: 'Vendredi 11h30 : le café coule à nouveau ☕',
    rows: [['Cafés servis', '214 en 10 minutes'], ['Capsules incompatibles', 'Triées'], ['Mise à jour', '100 % (enfin)']],
    stars: 5,
    quote: '« Tout le monde va mieux. Même le Directeur. »',
  },
});
