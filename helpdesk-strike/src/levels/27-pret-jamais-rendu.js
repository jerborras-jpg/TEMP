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
        g.fillStyle = 'rgba(51,51,51,.10)'; h.rr(x + 4, y + 14, 176, 200, 10); g.fill();
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#D6CFE0'; h.rr(x + 20, y + 40, 136, 150, 6); g.fill(); g.strokeStyle = '#9C8FA8'; g.lineWidth = 3; g.stroke();
        for (let r = 0; r < 3; r++) { g.fillStyle = '#B9AEC5'; g.fillRect(x + 24, y + 86 + r * 42, 128, 4); }
        h.label('(vide)', x + 88, y + 70, '#888', 9); h.label('(vide)', x + 88, y + 112, '#888', 9); h.em('🔗', x + 120, y + 150, 16);
        h.label('ARMOIRE DE PRÊT', x + 88, y + 26, h.C.prune, 10);
      },
      planning(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        const rows = ['PROJO', 'RALLONGE', 'PC PRÊT', 'CASQUE'];
        rows.forEach((r, i) => {
          h.label(r, x + 34, y + 56 + i * 36, '#333', 8);
          g.fillStyle = ['#FBC303', '#CC3366', '#2F6FE0', '#3DDC84'][i]; h.rr(x + 64, y + 48 + i * 36, 96, 14, 4); g.fill();
          h.label('RETOUR ?', x + 112, y + 55 + i * 36, '#fff', 7);
        });
        h.label('PLANNING DES PRÊTS', x + 88, y + 26, h.C.prune, 10);
      },
      salleVide(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#F2F2F2'; g.fillRect(x + 24, y + 44, 128, 74); g.strokeStyle = '#BBB'; g.strokeRect(x + 24, y + 44, 128, 74);
        h.label('PAS DE SIGNAL', x + 88, y + 82, '#999', 10);
        h.meeting(x + 20, y + 120);
        h.label('SALLE B — PROJO ?', x + 88, y + 26, h.C.prune, 10);
      },
    },
    signs: [['PRÊT : 5 MIN', 140], ['RETOUR ?', 540, '#CC3366'], ['CARNET DE PRÊTS', 930], ['EN SÉMINAIRE', 1280, '#973A73']],
  },
  music: { bpm: 120, swing: 0.16,
    lead: HDS.api.N(`F5 . . A5 . C6 . A5 G5 . F5 . E5 . . .   D5 . . F5 . A5 . F5 E5 . D5 . C5 . . .
                     Bb4 . D5 . F5 . Bb5 . A5 . G5 . F5 . E5 .   F5 . C5 . A4 . C5 . F4 . . . . . . .`),
    bass: HDS.api.N(`F2 . . . C3 . . . F2 . . . C3 . . .   D2 . . . A2 . . . D2 . . . A2 . . .
                     Bb1 . . . F2 . . . C2 . . . G2 . . .   F2 . . . C2 . . . F2 . C2 . F2 . . .`),
    arp: HDS.api.riff(['F4', 'D4', 'Bb3', 'C4'], [0, 4, 7, 12]).map((n, i) => i % 2 ? null : n),
    drums: HDS.api.Dr(`k . h . s . h . k k h . s . h .`),
    leadType: 'triangle', leadVol: 0.13, bassType: 'triangle', bassVol: 0.28, arpType: 'square', arpVol: 0.025 },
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
