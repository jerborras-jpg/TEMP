/* Niveau 28 — Jeudi 11h : le salon informatique (semaine 2) */
/* Bruitages : brouhaha de salon, larsen de micro de démo, jingle de stand */
const brouhaha = api => api.noise(0.6, 0.05, 900, { type: 'bandpass', f1: 500, q: 1 });
const larsen = api => api.tone(2600, 0.35, 'sine', 0.02, 400);
const jingle = api => { [784, 988, 1175, 1568].forEach((f, i) => api.tone(f, 0.08, 'triangle', 0.05, 0, i * 0.08)); };
/* Attaque originale « PLUIE DE GOODIES » : stylos, tote bags et clés USB tombent en cascade */
function goodies(b, api) {
  const g = ['🖊️', '👜', '🎈', '🧢', '🍬'];
  for (let i = 0; i < 9; i++) api.after(i * 0.07, () => api.eShot(30 + api.rand(0, 420), -10, Math.PI / 2 + api.rand(-0.15, 0.15), 150 + api.rand(0, 50), g[i % g.length], 20, { spin: 2 }));
  jingle(api); api.bossSay('Servez-vous, c’est offert ! (vous êtes inscrit à la newsletter)');
  return 2.2;
}
/* Attaque originale « ÉCRAN BLEU DE DÉMO » : un mur d'écrans bleus avec une brèche */
function ecranBleu(b, api) {
  const gap = Math.max(80, Math.min(400, api.player.x + api.rand(-70, 70)));
  for (let x = 30; x < 460; x += 44) { if (Math.abs(x - gap) < 56) continue; api.eShot(x, b.y + 70, Math.PI / 2, 140, '🟦', 20); }
  larsen(api); api.shake(0.2); api.bossSay('Ça marchait à la répétition !');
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
  id: 28,
  name: 'Jeudi 11h : le salon informatique',
  clock: { day: 'JEU', from: 11 * 60, to: 13 * 60 + 30 },
  bossAt: 96,
  difficulty: { hp: 2.35, bullet: 1.65 },
  scrollSpeed: 60,
  panic: {
    lines: ["Encore un stylo lumineux !", "Il m'a scanné mon badge !", "La démo a planté en direct !", "Je suis inscrit à 40 newsletters !", "Où est la sortie du salon ?", "Il reste des croissants au stand 12 ?"],
    rings: ['mobile', 'notif', 'vibrate', 'desk'],
  },
  bg: {
    floor: '#F9F6F8', floorAlt: '#F1E8EE',
    corridor: '#FFF4CF', line: '#FBC303',
    plan: [['stand', 'scene'], ['_', 'stand2'], ['scene', 'stand'], ['stand2', '_'], ['stand', 'stand2'], ['scene', 'stand']],
    props: {
      stand(g, x, y, h) {
        h.roomFloor(x + 6, y + 22, 164, 180, '#9E5A74');   // la moquette du stand
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 9, y + 30, 164, 6);
        g.fillStyle = '#5A5F6A'; g.fillRect(x + 6, y + 22, 164, 8); g.fillRect(x + 6, y + 22, 6, 80); g.fillRect(x + 164, y + 22, 6, 80);   // les cloisons
        g.fillStyle = '#CC3366'; h.rr(x + 16, y + 34, 144, 30, 5); g.fill();
        h.label('SOLUTION 360° CLOUD IA', x + 88, y + 49, '#fff', 8);
        h.em('🧑‍💼', x + 88, y + 94, 26);
        g.fillStyle = 'rgba(0,0,0,.2)'; h.rr(x + 29, y + 123, 124, 40, 6); g.fill();
        g.fillStyle = '#F2F0EC'; h.rr(x + 26, y + 120, 124, 40, 6); g.fill();   // le comptoir à goodies
        h.em('🖊️', x + 50, y + 140, 18); h.em('👜', x + 88, y + 140, 18); h.em('🍬', x + 126, y + 140, 18);
        plate(g, h, 'STAND ' + (1 + Math.floor(h.R() * 60)), x + 80, y + 186, h.C.prune);
        h.plant(x + 150, y + 186, 0.8);
      },
      stand2(g, x, y, h) {
        h.roomFloor(x + 6, y + 22, 164, 180, '#58739E');
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 9, y + 30, 164, 6);
        g.fillStyle = '#5A5F6A'; g.fillRect(x + 6, y + 22, 164, 8); g.fillRect(x + 6, y + 22, 6, 80); g.fillRect(x + 164, y + 22, 6, 80);
        g.fillStyle = '#2F6FE0'; h.rr(x + 16, y + 34, 144, 30, 5); g.fill();
        h.label('DISRUPTEZ VOS TICKETS', x + 88, y + 49, '#fff', 8);
        // la démo en direct : un grand écran sur pied… en écran bleu
        g.fillStyle = 'rgba(0,0,0,.25)'; h.rr(x + 47, y + 81, 88, 56, 4); g.fill();
        g.fillStyle = '#2B2B2B'; h.rr(x + 44, y + 78, 88, 56, 4); g.fill(); g.fillStyle = '#2F6FE0'; g.fillRect(x + 48, y + 82, 80, 48);
        h.label(':(', x + 88, y + 106, '#fff', 14);
        h.em('🎈', x + 28, y + 150, 18); h.em('🎈', x + 148, y + 150, 18);
        h.chair(x + 68, y + 160, 0); h.chair(x + 108, y + 160, 0);
        plate(g, h, 'DÉMO EN DIRECT', x + 88, y + 192, h.C.prune);
      },
      scene(g, x, y, h) {
        h.room(x, y, { floor: 'dark', name: 'GRANDE SALLE', col: h.C.prune });
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 13, y + 23, 152, 58);
        g.fillStyle = '#973A73'; g.fillRect(x + 10, y + 20, 156, 58); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 10, y + 20, 156, 4);   // la scène
        h.label('CONFÉRENCE :', x + 88, y + 36, '#fff', 9); h.label('L’AVENIR DU TICKET', x + 88, y + 50, '#fff', 9);
        h.em('🎤', x + 88, y + 67, 15);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) h.chair(x + 26 + c * 25, y + 110 + r * 32, 0, '#7A4A64');
      },
    },
    signs: [['SALON IT 2026', 140], ['GOODIES', 540, '#CC3366'], ['DÉMO À 11H', 930], ['SORTIE ?', 1280, '#973A73']],
  },
  music: { bpm: 120, swing: 0,   // disco : grosse caisse à chaque temps, charleston ouvert, basse en octaves, cordes
    lead: HDS.api.N(`E5 . . . A5 . G5 . E5 . . . D5 . E5 .
                     F#5 . . . A5 . . . F#5 . E5 . D5 . . .
                     E5 . . . A5 . G5 . E5 . . . C6 . B5 .
                     A5 . . . F#5 . . . D5 . . . . . . .
                     C6 . . . A5 . . . F5 . A5 . C6 . . .
                     D6 . . . B5 . . . G5 . B5 . D6 . . .
                     E6 . . . D6 . C6 . B5 . . . G#5 . . .
                     E5 . G#5 . B5 . E6 . . . . . . . . .`),
    bass: HDS.api.N(`A2 . A3 . A2 . A3 . A2 . A3 . A2 . A3 .
                     D2 . D3 . D2 . D3 . D2 . D3 . D2 . D3 .
                     A2 . A3 . A2 . A3 . A2 . A3 . A2 . A3 .
                     D2 . D3 . D2 . D3 . D2 . D3 . D2 . D3 .
                     F2 . F3 . F2 . F3 . F2 . F3 . F2 . F3 .
                     G2 . G3 . G2 . G3 . G2 . G3 . G2 . G3 .
                     E2 . E3 . E2 . E3 . E2 . E3 . E2 . E3 .
                     E2 . E3 . E2 . E3 . E2 . E3 . E2 . E3 .`),
    chords: HDS.api.Ch(`A3+C4+E4+G4 . . . . . . . . . . . . . . .  D3+F#3+A3+C4 . . . . . . . . . . . . . . .  A3+C4+E4+G4 . . . . . . . . . . . . . . .  D3+F#3+A3+C4 . . . . . . . . . . . . . . .
                       F3+A3+C4+E4 . . . . . . . . . . . . . . .  G3+B3+D4+F4 . . . . . . . . . . . . . . .  E3+G#3+B3+D4 . . . . . . . . . . . . . . .  E3+G#3+B3+D4 . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`k . o . kc . o . k . o . kc . o .`),
    leadType: 'sawtooth', leadVol: 0.042, leadGate: 0.85, bassType: 'square', bassVol: 0.08, bassGate: 0.5, padType: 'triangle', padVol: 0.01 },
  bossMusic: { bpm: 164, swing: 0,
    lead: HDS.api.N(`A4 . C5 . E5 . A5 . G#5 . E5 . B4 . E5 .   F5 . A5 . C6 . A5 . G#5 . E5 . B4 . . .
                     D5 . F5 . A5 . D6 . C6 . A5 . F5 . A5 .   G#5 . B5 . E5 . G#5 . A5 . . . E5 . . .`),
    bass: HDS.api.riff(['A1', 'F1', 'D2', 'E1'], [0, 12, 0, 12, 0, 12, 7, 12]),
    arp: null, drums: HDS.api.Dr(`kh . h k sh . h . kh . h k sh . h h`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.13, arpType: 'square', arpVol: 0 },
  enemies: {
    standiste: { name: 'Standiste enthousiaste', em: '🧑‍💼', hp: 4, size: 42, score: 250, col: '#CC3366', atk: 'goodie', cd: [1.7, 2.4],
      say: ['Vous avez 2 minutes ?', 'Je scanne votre badge ?', 'Notre solution fait tout. Tout.'], kill: ['Brochure prise ✔', 'Badge scanné (oups)'], voice: 1.1 },
    totebag: { name: 'Tote bag de goodies', em: '👜', hp: 3, size: 38, score: 200, col: '#FBC303', atk: 'sac', cd: [1.8, 2.5], noChair: true,
      say: ['J’ai 14 stylos dedans.', 'Et une clé USB de 128 Mo !'], kill: ['Sac vidé ✔'], voice: 1.2 },
    demo: { name: 'Démo qui plante', em: '🖥️', hp: 7, size: 48, score: 400, col: '#2F6FE0', atk: 'plantage', cd: [2, 2.8], tough: true, noChair: true,
      say: ['Ça marchait ce matin !', 'Il faut juste… redémarrer.', 'Le Wi-Fi du salon, vous savez…'], kill: ['Démo réussie ✔', 'Redémarrée !'], voice: 0.85 },
    stylo: { name: 'Stylo lumineux', em: '🖊️', hp: 1, size: 32, score: 80, col: '#3DDC84', atk: null, noChair: true,
      say: ['Je clignote !'], kill: ['Stylo rangé ✔'], voice: 1.5 },
  },
  attacks: {
    goodie(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.6, 175, '🖊️', 18); jingle(api); },
    sac(e, api) { const r = api.rand(0, 6); for (let i = 0; i < 6; i++) api.eShot(e.x, e.y, r + i / 6 * api.TAU, 120, '🍬', 18); brouhaha(api); },
    plantage(e, api) { api.fan(e.x, e.y + 16, Math.PI / 2, 5, 1.0, 165, '💥', 20); larsen(api); },
  },
  killLines: ['Brochure déclinée ✔', 'Pas de newsletter', 'Démo vue', 'Goodie rangé', 'Badge protégé', 'Contact pris'],
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('JEUDI 11H00', 'Niveau 28 — Le salon informatique'));
    at(3, () => stream('stylo', 7, 'T', 0, 0.3, 'kamikaze'));
    at(6, () => line('totebag', 4, 'down', { vy: 115 }));
    at(9, () => { spawn('standiste', 120, -40, 'hover', { ty: 150, stay: 6 }); spawn('standiste', 360, -40, 'hover', { ty: 190, stay: 6 }); });
    at(12, () => stream('commercial', 5, 'R', 110, 0.35, 'swoop'));
    at(15, () => stream('stylo', 6, 'L', 120, 0.3, 'swoop'));
    at(18, () => spawn('demo', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'weapon' }));
    at(20, () => banner('11H20', '« Vous avez deux minutes ? »'));
    at(22, () => stream('totebag', 5, 'R', 140, 0.35, 'swoop'));
    at(25, () => vform('standiste', 5, 'down', { vy: 115 }));
    at(28, () => { spawn('compta', 110, -40, 'dive', { ty: 170 }); spawn('compta', 370, -40, 'dive', { ty: 170 }); });
    at(31, () => stream('commercial', 5, 'L', 90, 0.4, 'swoop'));
    at(34, () => line('totebag', 5, 'sine', { vy: 90 }));
    at(37, () => { spawn('demo', 130, -60, 'hover', { ty: 150, stay: 8 }); spawn('demo', 350, -60, 'hover', { ty: 190, stay: 8, drop: 'battery' }); });
    at(40, () => stream('stylo', 8, 'T', 0, 0.28, 'kamikaze'));
    at(43, () => stream('standiste', 5, 'L', 120, 0.3, 'swoop'));
    at(46, () => loopWave('totebag', 4, 'L'));
    at(48, () => banner('12H00', 'Badge scanné 37 fois'));
    at(50, () => { spawn('standiste', 90, -40, 'hover', { ty: 160, stay: 7 }); spawn('standiste', 390, -40, 'hover', { ty: 160, stay: 7 }); spawn('manager', 240, -60, 'hover', { ty: 200, stay: 7, drop: 'life' }); });
    at(54, () => stream('commercial', 6, 'R', 90, 0.3, 'swoop'));
    at(57, () => spawn('demo', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }));
    at(60, () => { stream('totebag', 5, 'L', 100, 0.3, 'swoop'); stream('stylo', 6, 'R', 170, 0.3, 'swoop'); });
    at(64, () => { spawn('demo', 110, -60, 'hover', { ty: 150, stay: 8 }); spawn('standiste', 370, -60, 'hover', { ty: 170, stay: 8 }); });
    at(67, () => stream('stylo', 8, 'T', 0, 0.28, 'kamikaze'));
    at(70, () => line('standiste', 5, 'sine', { vy: 85 }));
    at(72, () => banner('12H45', 'La démo de 11h commence. En retard.'));
    at(74, () => { stream('totebag', 6, 'L', 80, 0.25, 'swoop'); stream('totebag', 6, 'R', 150, 0.25, 'swoop'); });
    at(78, () => { for (let i = 0; i < 5; i++) spawn('standiste', 60 + i * 90, -40 - (i % 2) * 50, 'down', { vy: 125 }); });
    at(81, () => { spawn('demo', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'bomb' }); spawn('totebag', 100, -60, 'hover', { ty: 190, stay: 7 }); spawn('totebag', 380, -60, 'hover', { ty: 190, stay: 7 }); });
    at(85, () => stream('commercial', 6, 'R', 100, 0.3, 'swoop'));
    at(88, () => { stream('stylo', 9, 'T', 0, 0.25, 'kamikaze'); line('stagiaire', 5, 'down', { vy: 135 }); });
    at(92, () => banner('13H15', 'Le micro de la démo fait larsen'));
    at(4.5, () => stream('stagiaire', 4, 'R', 60, 0.3, 'swoop'));
    at(10.5, () => line('stagiaire', 4, 'down', { vy: 130 }));
    at(23.5, () => stream('stagiaire', 4, 'L', 70, 0.3, 'swoop'));
    at(33, () => line('stagiaire', 5, 'sine', { vy: 100 }));
    at(52.5, () => stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'));
    at(62, () => line('stagiaire', 5, 'down', { vy: 135 }));
    at(76.5, () => stream('commercial', 4, 'L', 70, 0.4, 'swoop'));
    at(83.5, () => line('stagiaire', 5, 'down', { vy: 140 }));
  },
  warning: ['⚠ DÉMO EN DIRECT ⚠', 'Wi-Fi du salon : 4 personnes connectées, 3 000 en attente.'],
  boss: {
    name: 'LA DÉMO EN DIRECT',
    quote: 'Ça marchait à la répétition.',
    intro: ['LA DÉMO EN DIRECT', 'Grande salle · 11h (débute à 13h)'],
    firstSay: 'Bonjour à tous ! Alors… ça charge…',
    hp: 540,
    y: 170,
    hit: { w: 92, top: 78, bottom: 78 },
    turrets: [[-80, 36], [80, 36]],
    mouthY: 40,
    draw(ctx, b, api) {
      const ph = b.phase, dying = b.dying > 0, t = b.t, TAU = api.TAU, rr = api.rr, C = api.C;
      const T = (s, x, y, sz, col, w = 800) => { ctx.font = `${w} ${sz}px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
      const smoke = (x, y, n) => { for (let i = 0; i < n; i++) { const k = (t * 0.7 + i / n) % 1; ctx.fillStyle = `rgba(80,80,92,${0.38 * (1 - k)})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.1 + t) * 12 * k, y - k * 50, 6 + k * 13, 0, TAU); ctx.fill(); } };
      const eyes = (x, y, r, col) => { const ex = Math.max(-r * 0.4, Math.min(r * 0.4, (api.player.x - b.x) / 60)); for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + sd * r * 1.25, y, r, r * 1.1, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,40,.6)'; ctx.lineWidth = 2; ctx.stroke(); if (dying) { T('×', x + sd * r * 1.25, y + 1, r * 1.5, '#333'); continue; } ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.52, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.26, 0, TAU); ctx.fill(); if (ph === 3) { ctx.strokeStyle = '#2A1020'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + sd * r * 2.1, y - r * 1.3); ctx.lineTo(x + sd * r * 0.5, y - r * 0.8); ctx.stroke(); } } };
      ctx.fillStyle = 'rgba(30,20,30,.2)'; ctx.beginPath(); ctx.ellipse(6, 96, 86, 12, 0, 0, TAU); ctx.fill();
      // l'écran de la démo sur son pied : ça charge, puis plus de signal, puis l'écran bleu
      ctx.save(); ctx.translate(0, Math.sin(t * 2) * 2);
      // pied
      ctx.fillStyle = '#3B3F48'; ctx.fillRect(-8, 40, 16, 34); rr(-44, 72, 88, 10, 4); ctx.fill();
      // l'écran
      ctx.fillStyle = '#23262C'; rr(-74, -70, 148, 112, 8); ctx.fill();
      const scrCol = dying ? '#2E7D4F' : ph === 1 ? '#F4F4F6' : ph === 2 ? '#111' : '#1E5BD6';
      ctx.fillStyle = scrCol; ctx.fillRect(-66, -62, 132, 92);
      if (dying) { T('✔ Ça marche !', 0, -20, 15, '#fff'); T('(enfin)', 0, 4, 10, '#D8FFE6'); }
      else if (ph === 1) {
        for (let i = 0; i < 8; i++) { const a = t * 6 + i * TAU / 8; ctx.fillStyle = `rgba(47,111,224,${(i + 1) / 8})`; ctx.beginPath(); ctx.arc(Math.cos(a) * 14, -26 + Math.sin(a) * 14, 3.5, 0, TAU); ctx.fill(); }
        T('Ça charge…', 0, 8, 11, '#2F6FE0'); eyes(-44, -46, 5, '#2F6FE0');
      } else if (ph === 2) {
        const bars = ['#fff', '#FBC303', '#3DDC84', '#00E5FF', '#CC3366', '#E03030', '#2F6FE0'];
        bars.forEach((c, i) => { ctx.fillStyle = c; ctx.globalAlpha = 0.85; ctx.fillRect(-66 + i * 132 / 7, -62, 132 / 7, 56); }); ctx.globalAlpha = 1;
        ctx.fillStyle = '#111'; ctx.fillRect(-50, -6, 100, 26); T('PAS DE SIGNAL', 0, 7, 11, '#fff');
      } else {
        T(':(', -40, -36, 30, '#fff'); T('Votre démo a rencontré', 8, -6, 8, '#fff', 700); T('un problème.', 8, 6, 8, '#fff', 700);
        ctx.fillStyle = '#fff'; ctx.fillRect(-56, 16, 30 + ((t * 20) % 70), 4);
      }
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.moveTo(-66, -62); ctx.lineTo(-20, -62); ctx.lineTo(-56, 30); ctx.lineTo(-66, 30); ctx.fill();   // reflet
      ctx.fillStyle = '#FBC303'; ctx.beginPath(); ctx.arc(64, 36, 3, 0, TAU); ctx.fill();                                    // voyant
      // le micro (à gauche) et l'enceinte (à droite) = les canons
      ctx.fillStyle = '#555'; ctx.fillRect(-82, 42, 4, 36);
      ctx.fillStyle = '#2B2F36'; ctx.beginPath(); ctx.ellipse(-80, 34, 9, 12, -0.3, 0, TAU); ctx.fill(); ctx.strokeStyle = '#888'; ctx.lineWidth = 1; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(-88, 34 + i * 5); ctx.lineTo(-72, 30 + i * 5); ctx.stroke(); }
      ctx.fillStyle = '#2B2F36'; rr(70, 14, 22, 40, 4); ctx.fill(); ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(81, 26, 6, 0, TAU); ctx.arc(81, 44, 8, 0, TAU); ctx.fill();
      if (ph >= 2 && !dying) { ctx.strokeStyle = C.rose; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { const r = 8 + ((t * 30 + k * 10) % 30); ctx.globalAlpha = 1 - r / 38; ctx.beginPath(); ctx.arc(-80, 34, r, -0.8, 0.8); ctx.stroke(); } ctx.globalAlpha = 1; }
      ctx.restore();
      if (ph === 3 && !dying) smoke(60, -74, 4);
    },
    look: { body: '#2F6FE0', trim: '#FBC303', seat: '#CC3366', seatLine: '#1C4BA8', turret: '🎤', turretBg: '#CC3366', props: ['🖥️', '🎈'], tie: '#FBC303',
      heads: ['😃', '😅', '😱'], dead: '😌',
      screen: ['CHARGEMENT…', 'ERREUR 404', ':( REDÉMARRAGE'], screenBg: ['#fff', '#FFF4CF', '#2F6FE0'], screenFg: ['#1C4BA8', '#1C4BA8', '#fff'] },
    says: ['Normalement, là, ça marche.', 'Le Wi-Fi du salon, vous savez…', 'On va passer à la diapo suivante.', 'Qui a un adaptateur HDMI ?', 'C’est une version bêta. Très bêta.', 'Je vous montre sur mon téléphone.', 'Applaudissez, ça aide !'],
    phaseLines: [null, ['PHASE 2', 'La démo plante', 'Euh… on redémarre !'],
      ['PHASE 3', 'Écran bleu en grand écran', 'TOUT LE MONDE A VU !']],
    phases: [
      [{ type: 'fan', em: '🖊️', n: 5, spread: 0.9, speed: 160, size: 22, cd: 1.5 },
       { type: 'custom', fn: goodies, cd: 2.2 },
       { type: 'ring', em: '🎈', n: 12, speed: 120, cd: 1.7, sfx: 'coin' }],
      [{ type: 'custom', fn: ecranBleu, cd: 2.3 },
       { type: 'custom', fn: goodies, cd: 2.0 },
       { type: 'burst', em: '💥', n: 5, gap: 0.12, speed: 240, cd: 1.7 },
       { type: 'summon', enemy: 'stylo', pattern: 'kamikaze', offsets: [-90, 90], cd: 1.6 },
       { type: 'spiral', em: '🍬', dur: 1.5, rate: 0.08, arms: 2, speed: 150, cd: 2 }],
      [{ type: 'beam', label: 'LARSEN DU MICRO', em: '🎤', say: 'Un, deux… UN, DEUX !!!', cd: 1.2 },
       { type: 'custom', fn: ecranBleu, cd: 2.1 },
       { type: 'custom', fn: goodies, cd: 1.8 },
       { type: 'ring', em: '🟦', n: 18, speed: 140, cd: 1.3 },
       { type: 'fan', em: '💥', n: 9, spread: 1.6, speed: 185, size: 20, cd: 1.3 }],
    ],
    summon: { type: 'totebag', from: 2, every: [8, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Et voilà… ça marche ! Merci de votre patience.',
    clear: ['DÉMO RÉUSSIE ✔', 'Applaudissements. Et 3 kilos de goodies.'],
    bonus: 36000,
  },
  report: {
    headline: 'Jeudi 13h30 : retour du salon 🎈',
    rows: [['Goodies rapportés', '14 stylos, 6 tote bags'], ['Newsletters', '40 (désinscription : lundi)'], ['Démos réussies', '1 sur 9']],
    stars: 4,
    quote: '« On achète tout. Sauf la démo. »',
  },
});
