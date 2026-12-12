/* Niveau 27 — Mercredi 16h : le matériel prêté jamais rendu (semaine 2) */
/* Bruitages : ventilateur de vidéoprojecteur, pages qui tournent, « clic » de rallonge */
const projo = api => { api.noise(0.5, 0.05, 700, { type: 'lowpass', f1: 400 }); api.tone(110, 0.45, 'sawtooth', 0.015); };
const pages = api => { for (let i = 0; i < 3; i++) api.noise(0.07, 0.07, 3000, { type: 'highpass', f1: 5000, delay: i * 0.08 }); };
const clic = api => api.tone(1200, 0.02, 'square', 0.03);
/* Attaque originale « PAGES ARRACHÉES » : les pages du carnet s'envolent en spirale ondulante */
function pagesArrachees(b, api) {
  for (let i = 0; i < 10; i++) { const s = api.eShot(b.x, b.y + 30, Math.PI / 2 + (i - 4.5) * 0.18, 130 + (i % 3) * 18, '📄', 20, { spin: 3 }); s.flut = i; }
  pages(api); api.bossSay('Page 12 : emprunté par « Moi ».');
  return 2.2;
}
/* Attaque originale « RETOUR EN RETARD » : des objets prêtés reviennent… de tous les côtés */
function retourRetard(b, api) {
  const items = ['📽️', '🔌', '🎧', '🖱️', '💻', '🔗'];
  for (let i = 0; i < 6; i++) {
    const left = i % 2 === 0, y = 120 + i * 42;
    api.eShot(left ? -10 : 490, y, left ? 0.18 : Math.PI - 0.18, 170, items[i], 22);
  }
  clic(api); api.bossSay('Rendu ! Avec 18 mois de retard.');
  return 2.3;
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
  id: 27,
  name: 'Mercredi 16h : le matériel jamais rendu',
  clock: { day: 'MER', from: 16 * 60, to: 18 * 60 + 20 },
  bossAt: 95,
  difficulty: { hp: 2.3, bullet: 1.62 },
  scrollSpeed: 58,
  panic: {
    lines: ["Qui a le vidéoprojecteur ?", "Il était là il y a 5 minutes !", "La rallonge est partie en séminaire !", "On l'a prêté à qui, l'adaptateur ?", "Le carnet de prêt est vide !", "Il revient quand, le portable ?"],
    rings: ['desk', 'mobile', 'notif', 'hold'],
  },
  bg: {
    floor: '#F7F5F9', floorAlt: '#EEE8F2',
    corridor: '#FFF4CF', line: '#FBC303',
    plan: [['armoire', 'planning'], ['_', 'salleVide'], ['planning', 'armoire'], ['salleVide', '_'], ['armoire', 'salleVide'], ['planning', 'armoire']],
    props: {
      armoire(g, x, y, h) {
        h.room(x, y, { floor: 'vinyl', name: 'ARMOIRE DE PRÊT', col: h.C.prune });
        // la grande armoire, portes grandes ouvertes… étagères vides
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 27, y + 31, 122, 64);
        g.fillStyle = '#B9AEC5'; g.fillRect(x + 24, y + 28, 122, 64); g.fillStyle = '#E6E1EC'; g.fillRect(x + 30, y + 32, 110, 56);
        g.fillStyle = '#9C8FA8'; for (let r = 1; r < 3; r++) g.fillRect(x + 30, y + 32 + r * 18.7, 110, 2);
        g.save(); g.fillStyle = '#9C8FA8'; g.translate(x + 26, y + 92); g.rotate(Math.PI / 2 + 0.6); g.fillRect(0, -3, 30, 6); g.restore();   // les portes ouvertes
        g.save(); g.fillStyle = '#9C8FA8'; g.translate(x + 144, y + 92); g.rotate(Math.PI / 2 - 0.6); g.fillRect(0, -3, 30, 6); g.restore();
        h.label('(vide)', x + 85, y + 50, '#666', 9); h.label('(vide)', x + 85, y + 69, '#666', 9);
        h.em('🔗', x + 124, y + 79, 14);
        h.desk(x + 49, y + 140, false);
      },
      planning(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'PLANNING DES PRÊTS', col: h.C.prune });
        g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 17, y + 27, 146, 110);
        g.fillStyle = '#F7F7F9'; g.fillRect(x + 14, y + 24, 146, 110); g.strokeStyle = '#9AA0A8'; g.lineWidth = 2; g.strokeRect(x + 14, y + 24, 146, 110);   // le tableau blanc
        const rows = ['PROJO', 'RALLONGE', 'PC PRÊT', 'CASQUE'];
        rows.forEach((r, i) => {
          h.label(r, x + 42, y + 44 + i * 26, '#333', 8);
          g.fillStyle = ['#FBC303', '#CC3366', '#2F6FE0', '#3DDC84'][i]; h.rr(x + 72, y + 37 + i * 26, 80, 14, 4); g.fill();
          h.label('RETOUR ?', x + 112, y + 44 + i * 26, '#fff', 8);
        });
        h.desk(x + 49, y + 156, true);
      },
      salleVide(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'SALLE B — PROJO ?', col: h.C.prune });
        g.fillStyle = '#F2F2F2'; g.fillRect(x + 30, y + 22, 116, 10); g.strokeStyle = '#BBB'; g.lineWidth = 1; g.strokeRect(x + 30, y + 22, 116, 10);   // l'écran, au mur
        plate(g, h, 'PAS DE SIGNAL', x + 88, y + 48, '#6B6F78', 9);
        for (let i = 0; i < 3; i++) { h.chair(x + 36, y + 98 + i * 32, Math.PI / 2); h.chair(x + 140, y + 98 + i * 32, -Math.PI / 2); }
        h.table(x + 88, y + 130, 76, 110, 'rect');
        g.strokeStyle = 'rgba(60,60,70,.6)'; g.lineWidth = 1.5; g.setLineDash([3, 3]); g.strokeRect(x + 76, y + 108, 24, 18); g.setLineDash([]);   // la place du projecteur… vide
        h.em('🔌', x + 110, y + 162, 14);
      },
    },
    signs: [['PRÊT : 5 MIN', 140], ['RETOUR ?', 540, '#CC3366'], ['CARNET DE PRÊTS', 930], ['EN SÉMINAIRE', 1280, '#973A73']],
  },
  music: { bpm: 76, swing: 0.3,   // blues lent façon film noir : gamme blues, saxo doux, rimshots, 12 mesures
    lead: HDS.api.N(`G4 . . . Bb4 . C5 . . . . . Eb5 . . .
                     C5 . . . . . . . Bb4 . G4 . . . . .
                     G4 . . . F#4 . F4 . Eb4 . . . C4 . . .
                     . . . . . . . . G4 . Bb4 . C5 . . .
                     F5 . . . . . Eb5 . C5 . . . Ab4 . . .
                     C5 . . . Bb4 . Ab4 . F4 . . . . . . .
                     G4 . . . Bb4 . C5 . Eb5 . . . F5 . F#5 .
                     G5 . . . . . . . . . . . . . . .
                     D5 . . . F5 . . . G5 . . . B4 . . .
                     C5 . . . Ab4 . . . F4 . . . . . . .
                     Eb4 . F4 . F#4 . G4 . Bb4 . . . C5 . . .
                     B4 . . . . . . . D5 . . . . . . .`),
    bass: HDS.api.N(`C2 . . . G2 . . . C3 . . . Bb2 . . .
                     C2 . . . G2 . . . C3 . . . Bb2 . . .
                     C2 . . . G2 . . . C3 . . . Bb2 . . .
                     C2 . . . G2 . . . C3 . . . Bb2 . . .
                     F2 . . . C3 . . . F3 . . . Eb3 . . .
                     F2 . . . C3 . . . F3 . . . Eb3 . . .
                     C2 . . . G2 . . . C3 . . . Bb2 . . .
                     C2 . . . G2 . . . C3 . . . Bb2 . . .
                     G2 . . . D3 . . . F3 . . . B2 . . .
                     F2 . . . C3 . . . F3 . . . Eb3 . . .
                     C2 . . . G2 . . . C3 . . . Bb2 . . .
                     G2 . . . D3 . . . F3 . . . B2 . . .`),
    chords: HDS.api.Ch(`C3+Eb3+G3+Bb3 . . . . . . . . . . . . . . .  C3+Eb3+G3+Bb3 . . . . . . . . . . . . . . .  C3+Eb3+G3+Bb3 . . . . . . . . . . . . . . .  C3+Eb3+G3+Bb3 . . . . . . . . . . . . . . .  F3+Ab3+C4+Eb4 . . . . . . . . . . . . . . .  F3+Ab3+C4+Eb4 . . . . . . . . . . . . . . .  C3+Eb3+G3+Bb3 . . . . . . . . . . . . . . .  C3+Eb3+G3+Bb3 . . . . . . . . . . . . . . .  G3+B3+D4+F4 . . . . . . . . . . . . . . .  F3+Ab3+C4+Eb4 . . . . . . . . . . . . . . .  C3+Eb3+G3+Bb3 . . . . . . . . . . . . . . .  G3+B3+D4+F4 . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`k . . . r . . h k . . . r . . h`),
    leadType: 'sawtooth', leadVol: 0.045, leadGate: 0.95, bassType: 'triangle', bassVol: 0.26, padType: 'sine', padVol: 0.011 },
  bossMusic: { bpm: 160, swing: 0,
    lead: HDS.api.N(`G4 . Bb4 . D5 . G5 . F5 . D5 . Bb4 . D5 .   Eb5 . G5 . Bb5 . G5 . F5 . D5 . C5 . . .
                     C5 . Eb5 . G5 . C6 . Bb5 . G5 . Eb5 . G5 .   F#5 . A5 . D5 . F#5 . G5 . . . D5 . . .`),
    bass: HDS.api.riff(['G1', 'Eb2', 'C2', 'D2'], [0, 12, 0, 12, 0, 12, 7, 12]),
    arp: null, drums: HDS.api.Dr(`kh . h k sh . h k kh . h . sh . hk h`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.13, arpType: 'square', arpVol: 0 },
  enemies: {
    projo: { name: 'Vidéoprojecteur « emprunté 5 minutes »', em: '📽️', hp: 6, size: 46, score: 350, col: '#2F6FE0', atk: 'lumiere', cd: [1.9, 2.6], tough: true, noChair: true,
      say: ['Emprunté en 2023. Pour 5 minutes.', 'Je préchauffe…', 'Pas de signal. Comme d’habitude.'], kill: ['Projo rapporté ✔', 'Retour en armoire'], voice: 0.85 },
    rallonge: { name: 'Rallonge partie en séminaire', em: '🔌', hp: 2, size: 36, score: 140, col: '#FBC303', atk: 'clic', cd: [1.5, 2.2], noChair: true, spin: 2,
      say: ['J’étais au séminaire de Lyon.', 'Je reviens bronzée.'], kill: ['Rallonge rendue ✔'], voice: 1.3 },
    adaptateur: { name: 'Adaptateur introuvable', em: '🔗', hp: 3, size: 38, score: 200, col: '#9C8FA8', atk: 'chaine', cd: [1.7, 2.4], noChair: true,
      say: ['USB-C vers… autre chose.', 'Je suis dans un sac. Quelque part.'], kill: ['Adaptateur retrouvé ✔'], voice: 1.2 },
    emprunteur: { name: 'Emprunteur pressé', em: '🙋', hp: 4, size: 40, score: 250, col: '#CC3366', atk: 'promesse', cd: [1.8, 2.5],
      say: ['Je le rends tout de suite !', 'Juste pour la réunion de 16h.', 'Je l’ai prêté à un collègue…'], kill: ['Matériel rendu ✔', 'Signé au carnet'], voice: 1.0 },
  },
  attacks: {
    lumiere(e, api) { api.fan(e.x, e.y + 16, Math.PI / 2, 5, 0.6, 170, '💡', 20); projo(api); },
    clic(e, api) { api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 210, '⚡', 18); clic(api); },
    chaine(e, api) { for (let i = 0; i < 3; i++) api.after(i * 0.12, () => api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 220, '🔗', 18)); clic(api); },
    promesse(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.5, 175, '⏰', 20); api.SFX.mail(); },
  },
  killLines: ['Rendu ✔', 'Retour au carnet', 'Prêt clôturé', 'Enfin rapporté', 'Rangé dans l’armoire', 'Signé'],
  onUpdate(dt, api) {
    const bs = api.bullets;
    for (let i = 0; i < bs.length; i++) { const s = bs[i]; if (s.flut !== undefined) s.vx += Math.sin(api.time * 5 + s.flut) * 160 * dt; }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('MERCREDI 16H00', 'Niveau 27 — Le matériel jamais rendu'));
    at(3, () => stream('rallonge', 6, 'L', 90, 0.3, 'swoop'));
    at(6, () => line('adaptateur', 4, 'down', { vy: 115 }));
    at(9, () => { spawn('emprunteur', 120, -40, 'hover', { ty: 150, stay: 6 }); spawn('emprunteur', 360, -40, 'hover', { ty: 190, stay: 6 }); });
    at(12, () => stream('stagiaire', 6, 'R', 110, 0.3, 'swoop'));
    at(15, () => stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'));
    at(18, () => spawn('projo', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'weapon' }));
    at(20, () => banner('16H15', '« Juste 5 minutes » (2023)'));
    at(22, () => stream('rallonge', 6, 'R', 140, 0.3, 'swoop'));
    at(25, () => vform('adaptateur', 5, 'down', { vy: 120 }));
    at(28, () => { spawn('compta', 110, -40, 'dive', { ty: 170 }); spawn('compta', 370, -40, 'dive', { ty: 170 }); spawn('emprunteur', 240, -80, 'hover', { ty: 140, stay: 6 }); });
    at(31, () => stream('commercial', 4, 'L', 90, 0.45, 'swoop'));
    at(34, () => line('rallonge', 5, 'sine', { vy: 90 }));
    at(37, () => { spawn('projo', 130, -60, 'hover', { ty: 150, stay: 8 }); spawn('projo', 350, -60, 'hover', { ty: 190, stay: 8, drop: 'battery' }); });
    at(40, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(43, () => stream('adaptateur', 5, 'L', 120, 0.3, 'swoop'));
    at(46, () => loopWave('rallonge', 5, 'L'));
    at(48, () => banner('17H00', 'La rallonge rentre de séminaire'));
    at(50, () => { spawn('emprunteur', 90, -40, 'hover', { ty: 160, stay: 7 }); spawn('emprunteur', 390, -40, 'hover', { ty: 160, stay: 7 }); spawn('manager', 240, -60, 'hover', { ty: 200, stay: 7, drop: 'life' }); });
    at(54, () => stream('stagiaire', 7, 'R', 90, 0.25, 'swoop'));
    at(57, () => spawn('projo', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }));
    at(60, () => { stream('rallonge', 5, 'L', 100, 0.3, 'swoop'); stream('adaptateur', 4, 'R', 170, 0.4, 'swoop'); });
    at(64, () => { spawn('projo', 110, -60, 'hover', { ty: 150, stay: 8 }); spawn('emprunteur', 370, -60, 'hover', { ty: 170, stay: 8 }); });
    at(67, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(70, () => line('adaptateur', 5, 'sine', { vy: 85 }));
    at(72, () => banner('17H40', 'Le carnet de prêts a disparu aussi'));
    at(74, () => { stream('rallonge', 6, 'L', 80, 0.25, 'swoop'); stream('rallonge', 6, 'R', 150, 0.25, 'swoop'); });
    at(78, () => { for (let i = 0; i < 5; i++) spawn('emprunteur', 60 + i * 90, -40 - (i % 2) * 50, 'down', { vy: 125 }); });
    at(81, () => { spawn('projo', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'bomb' }); spawn('adaptateur', 100, -60, 'hover', { ty: 190, stay: 7 }); spawn('adaptateur', 380, -60, 'hover', { ty: 190, stay: 7 }); });
    at(85, () => stream('commercial', 5, 'R', 100, 0.35, 'swoop'));
    at(88, () => { stream('urgent', 8, 'T', 0, 0.28, 'kamikaze'); line('stagiaire', 5, 'down', { vy: 135 }); });
    at(91.5, () => banner('18H00', 'Le carnet est revenu. Tout seul.'));
    at(4.5, () => stream('stagiaire', 4, 'R', 60, 0.3, 'swoop'));
    at(10.5, () => line('stagiaire', 4, 'down', { vy: 130 }));
    at(23.5, () => stream('stagiaire', 4, 'L', 70, 0.3, 'swoop'));
    at(33, () => line('stagiaire', 5, 'sine', { vy: 100 }));
    at(52.5, () => stream('urgent', 4, 'T', 0, 0.4, 'kamikaze'));
    at(62, () => line('stagiaire', 5, 'down', { vy: 135 }));
    at(76.5, () => stream('commercial', 4, 'L', 70, 0.4, 'swoop'));
    at(83.5, () => line('stagiaire', 5, 'down', { vy: 140 }));
  },
  warning: ['⚠ CARNET DE PRÊTS ⚠', 'Toutes les pages ont été remplies au crayon.'],
  boss: {
    name: 'LE CARNET DE PRÊTS',
    quote: 'Emprunté par : « Moi ». Rendu : « Bientôt ».',
    intro: ['LE CARNET DE PRÊTS', '214 prêts · 3 retours · 1 crayon'],
    firstSay: 'Signez ici. Et ici. Et rendez-le, surtout.',
    hp: 520,
    y: 170,
    hit: { w: 84, top: 82, bottom: 76 },
    turrets: [[-54, 70], [54, 70]],
    mouthY: 40,
    draw(ctx, b, api) {
      const ph = b.phase, dying = b.dying > 0, t = b.t, TAU = api.TAU, rr = api.rr, C = api.C;
      const T = (s, x, y, sz, col, w = 800) => { ctx.font = `${w} ${sz}px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
      const smoke = (x, y, n) => { for (let i = 0; i < n; i++) { const k = (t * 0.7 + i / n) % 1; ctx.fillStyle = `rgba(80,80,92,${0.38 * (1 - k)})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.1 + t) * 12 * k, y - k * 50, 6 + k * 13, 0, TAU); ctx.fill(); } };
      const eyes = (x, y, r, col) => { const ex = Math.max(-r * 0.4, Math.min(r * 0.4, (api.player.x - b.x) / 60)); for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + sd * r * 1.25, y, r, r * 1.1, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,40,.6)'; ctx.lineWidth = 2; ctx.stroke(); if (dying) { T('×', x + sd * r * 1.25, y + 1, r * 1.5, '#333'); continue; } ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.52, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.26, 0, TAU); ctx.fill(); if (ph === 3) { ctx.strokeStyle = '#2A1020'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + sd * r * 2.1, y - r * 1.3); ctx.lineTo(x + sd * r * 0.5, y - r * 0.8); ctx.stroke(); } } };
      ctx.fillStyle = 'rgba(30,20,30,.2)'; ctx.beginPath(); ctx.ellipse(6, 96, 86, 12, 0, 0, TAU); ctx.fill();
      // un carnet à spirale plein d'emprunts jamais rendus
      ctx.save(); ctx.translate(0, Math.sin(t * 2) * 2); ctx.rotate(Math.sin(t * 1.3) * 0.03);
      const cover = dying ? '#8A8494' : ph === 3 ? '#8A2E4A' : '#6E6278';
      ctx.fillStyle = cover; rr(-84, -66, 168, 138, 6); ctx.fill();
      ctx.fillStyle = '#FFFDF4'; rr(-78, -60, 156, 126, 4); ctx.fill();
      // coin de page qui se soulève (phases 2-3)
      if (ph >= 2 && !dying) { const f = Math.abs(Math.sin(t * (ph === 3 ? 6 : 3))); ctx.fillStyle = '#EDE7D6'; ctx.beginPath(); ctx.moveTo(78, 66); ctx.lineTo(78 - 30 * f, 66); ctx.lineTo(78, 66 - 30 * f); ctx.closePath(); ctx.fill(); }
      // lignes + marge
      ctx.strokeStyle = 'rgba(80,130,200,.35)'; ctx.lineWidth = 1; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-74, -30 + i * 13); ctx.lineTo(74, -30 + i * 13); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(220,60,60,.5)'; ctx.beginPath(); ctx.moveTo(-54, -58); ctx.lineTo(-54, 64); ctx.stroke();
      // la spirale
      for (let i = 0; i < 10; i++) { ctx.strokeStyle = '#8A8F99'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(-68 + i * 15, -66, 4, 8, 0, Math.PI, TAU * 1.05); ctx.stroke(); }
      T('PRÊTS DU SERVICE', 6, -44, 9, cover);
      eyes(30, -14, 8, ph === 3 ? '#E03030' : '#4A4256');
      ctx.strokeStyle = '#4A4256'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(18, 6); ctx.quadraticCurveTo(30, ph === 3 ? -2 : 12, 42, 6); ctx.stroke();
      const rows = [['Projo', '❌'], ['Rallonge', '?'], ['Adaptateur', '❌']];
      rows.forEach(([w, s], i) => { const y = -18 + i * 13 + (i ? 13 : 0); ctx.font = `700 8px ${api.F_FUN}`; ctx.textAlign = 'left'; ctx.fillStyle = '#2B3A6B'; ctx.fillText(w, -50, y + 6); ctx.textAlign = 'center'; T(dying ? '✔' : s, -6, y + 6, 9, dying ? '#1E9E57' : '#D23B3B'); });
      T(dying ? 'TOUT RENDU ✔' : 'Rendu le : jamais', 6, 52, 9, dying ? '#1E9E57' : '#D23B3B', 700);
      // le stylo attaché, qui gribouille
      const px = 64 + Math.sin(t * 7) * 4, py = 20 + Math.cos(t * 5) * 6;
      ctx.strokeStyle = '#999'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(78, -50); ctx.quadraticCurveTo(92, -10, px, py); ctx.stroke();
      ctx.save(); ctx.translate(px, py); ctx.rotate(0.6); ctx.fillStyle = '#2F6FE0'; rr(-3, -22, 6, 24, 2); ctx.fill(); ctx.fillStyle = '#333'; ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(3, 2); ctx.lineTo(0, 7); ctx.fill(); ctx.restore();
      // les deux marque-pages (canons)
      for (const sd of [-1, 1]) { ctx.fillStyle = sd < 0 ? C.rose : C.jaune; ctx.beginPath(); ctx.moveTo(sd * 54 - 6, 64); ctx.lineTo(sd * 54 + 6, 64); ctx.lineTo(sd * 54 + 6, 80); ctx.lineTo(sd * 54, 74); ctx.lineTo(sd * 54 - 6, 80); ctx.fill(); }
      // pages qui s'envolent (phase 3)
      if (ph === 3 && !dying) for (let i = 0; i < 3; i++) { const k = (t * 0.8 + i / 3) % 1; ctx.save(); ctx.translate(-60 + i * 50 + k * 30, -70 - k * 40); ctx.rotate(k * 6 + i); ctx.globalAlpha = 1 - k; ctx.fillStyle = '#FFFDF4'; ctx.fillRect(-8, -10, 16, 20); ctx.restore(); }
      ctx.restore();
    },
    look: { body: '#6E6278', trim: '#FBC303', seat: '#B9AEC5', seatLine: '#4A4256', turret: '📒', turretBg: '#FBC303', props: ['📽️', '🔌'], tie: null,
      heads: ['📒', '😒', '😤'], dead: '📗',
      screen: ['PRÊTS : 214', 'RETOURS : 3', 'EN RETARD'], screenBg: ['#fff', '#FFF4CF', '#CC3366'], screenFg: ['#4A4256', '#4A4256', '#fff'] },
    says: ['Date de retour : « vite ».', 'Emprunteur : illisible.', 'Le projo est parti en 2023.', 'La rallonge est en séminaire.', 'Rendre, c’est aussi partager.', 'J’ai une page pour vous.', 'Qui a écrit au feutre ?'],
    phaseLines: [null, ['PHASE 2', 'Les pages s’envolent', 'Vous n’avez rien vu !'],
      ['PHASE 3', 'Les retours en retard arrivent', 'TOUT REVIENT EN MÊME TEMPS !']],
    phases: [
      [{ type: 'fan', em: '📄', n: 5, spread: 0.9, speed: 160, size: 22, cd: 1.5 },
       { type: 'custom', fn: pagesArrachees, cd: 2.2 },
       { type: 'ring', em: '🔗', n: 12, speed: 120, cd: 1.7, sfx: 'usb' }],
      [{ type: 'custom', fn: retourRetard, cd: 2.2 },
       { type: 'custom', fn: pagesArrachees, cd: 2.0 },
       { type: 'burst', em: '⏰', n: 5, gap: 0.12, speed: 240, cd: 1.7 },
       { type: 'summon', enemy: 'rallonge', pattern: 'kamikaze', offsets: [-90, 90], cd: 1.6 },
       { type: 'spiral', em: '📄', dur: 1.5, rate: 0.08, arms: 2, speed: 150, cd: 2 }],
      [{ type: 'beam', label: 'FAISCEAU DU PROJO', em: '📽️', say: 'Le projo est revenu… ALLUMÉ !', cd: 1.2 },
       { type: 'custom', fn: retourRetard, cd: 2.0 },
       { type: 'custom', fn: pagesArrachees, cd: 1.8 },
       { type: 'ring', em: '💡', n: 18, speed: 140, cd: 1.3 },
       { type: 'fan', em: '🔌', n: 9, spread: 1.6, speed: 185, size: 20, cd: 1.3 }],
    ],
    summon: { type: 'adaptateur', from: 2, every: [8, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Tout est rendu… Je n’y crois pas.',
    clear: ['TOUT EST RENDU ✔', 'L’armoire de prêt est pleine. Une première.'],
    bonus: 36000,
  },
  report: {
    headline: 'Mercredi 18h20 : l’armoire est pleine 📽️',
    rows: [['Projo', 'Rentré (et il marche)'], ['Rallonge', 'Bronzée mais fonctionnelle'], ['Carnet de prêts', 'Nouveau. Au stylo.']],
    stars: 4,
    quote: '« Je peux vous emprunter le projo ? Juste 5 minutes. »',
  },
});
