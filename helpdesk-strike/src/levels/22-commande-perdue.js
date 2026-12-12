/* Niveau 22 — Lundi 9h : la commande de matériel perdue (semaine 2) */
/* Bruitages du niveau : klaxon de camionnette, scotch qu'on déroule, carton qui tombe */
const klaxon = api => { api.tone(415, 0.16, 'square', 0.035); api.tone(330, 0.22, 'square', 0.035, 0, 0.18); };
const scotch = api => api.noise(0.32, 0.08, 2600, { type: 'bandpass', f1: 900, q: 2 });
const carton = api => { api.noise(0.18, 0.14, 300); api.tone(90, 0.12, 'sine', 0.06, -30); };
/* Attaque originale « POINT RELAIS » : une rangée de colis tombe, sauf devant le point relais 📍 */
function pointRelais(b, api) {
  const gap = Math.max(80, Math.min(400, api.player.x + api.rand(-80, 80)));
  for (let x = 24; x < 470; x += 40) {
    if (Math.abs(x - gap) < 60) continue;
    api.eShot(x, b.y + 60, Math.PI / 2, 140, '📦', 22);
  }
  api.floater(gap, b.y + 90, '📍 point relais', '#3DDC84', 14);
  carton(api); api.bossSay('Votre colis est disponible en point relais.');
  return 2.4;
}
/* Attaque originale « AVIS DE PASSAGE » : des avis qui tournent autour du boss puis partent vers vous */
function avisDePassage(b, api) {
  for (let i = 0; i < 10; i++) api.eShot(b.x, b.y + 20, i / 10 * api.TAU, 120, '📝', 20, { spin: 2 });
  api.bossSay('Vous étiez absent. (Vous étiez là.)'); scotch(api);
  return 1.9;
}
HDS.registerLevel({
  id: 22,
  name: 'Lundi 9h : la commande de matériel perdue',
  clock: { day: 'LUN', from: 9 * 60, to: 11 * 60 + 40 },
  bossAt: 92,
  difficulty: { hp: 2.05, bullet: 1.5 },
  scrollSpeed: 56,
  panic: {
    lines: ["Mon écran devait arriver vendredi !", "Le livreur dit qu'il est passé !", "C'est signé par « Personne » !", "Le colis est au deuxième sous-sol ?", "On a reçu 40 souris et zéro clavier !", "Qui a commandé un frigo ?"],
    rings: ['desk', 'mobile', 'notif', 'busy', 'hold'],
  },
  bg: {
    floorType: 'entrepot',   // sol réel (voir FLOORS dans engine.html)
    floor: '#FAF7F2', floorAlt: '#F2EBDF',
    corridor: '#FFF4CF', line: '#FBC303',
    plan: [['quai', 'cartons'], ['bons', '_'], ['cartons', 'quai'], ['_', 'bons'], ['quai', 'cartons'], ['bons', 'quai']],
    props: {
      quai(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.10)'; h.rr(x + 4, y + 14, 176, 200, 10); g.fill();
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#D9C9A8'; g.lineWidth = 3; g.stroke();
        g.fillStyle = '#E8E1D2'; g.fillRect(x + 10, y + 120, 156, 70);
        for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#FBC303' : '#333'; g.fillRect(x + 10 + i * 26, y + 112, 26, 8); }
        h.em('🚚', x + 60, y + 80, 40); h.em('📦', x + 130, y + 160, 26); h.em('📦', x + 100, y + 170, 20);
        h.label('QUAI DE LIVRAISON', x + 88, y + 26, h.C.prune, 10);
      },
      cartons(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - (r % 2); c++) {
          const bx = x + 14 + c * 38 + (r % 2) * 19, by = y + 150 - r * 40;
          g.fillStyle = '#D9B98A'; g.fillRect(bx, by, 34, 36); g.strokeStyle = '#A88554'; g.lineWidth = 2; g.strokeRect(bx, by, 34, 36);
          g.fillStyle = '#C49A62'; g.fillRect(bx + 14, by, 6, 36);
        }
        h.label('« ON NE SAIT PAS »', x + 88, y + 26, h.C.rose, 9);
      },
      bons(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        for (let i = 0; i < 3; i++) {
          g.save(); g.translate(x + 50 + i * 40, y + 110); g.rotate(-0.15 + i * 0.12);
          g.fillStyle = '#FFFBEA'; g.fillRect(-26, -40, 52, 74); g.strokeStyle = '#C9B98A'; g.strokeRect(-26, -40, 52, 74);
          g.fillStyle = '#BBB'; for (let k = 0; k < 5; k++) g.fillRect(-18, -30 + k * 10, 36, 3);
          g.restore();
        }
        h.label('SIGNÉ : PERSONNE', x + 88, y + 176, h.C.rose, 10);
        h.label('BONS DE LIVRAISON', x + 88, y + 26, h.C.prune, 10);
      },
    },
    signs: [['LIVRAISONS', 150], ['COLIS ?', 560, '#CC3366'], ['POINT RELAIS', 950], ['EN TRANSIT', 1290, '#973A73']],
  },
  music: { bpm: 132, swing: 0.08,
    lead: HDS.api.N(`G4 . B4 . D5 . B4 . C5 . E5 . D5 . . .   A4 . C5 . E5 . C5 . B4 . D5 . G4 . . .
                     G4 . B4 . D5 . G5 . F#5 . E5 . D5 . B4 .   C5 . A4 . F#4 . A4 . G4 . . . . . . .`),
    bass: HDS.api.N(`G2 . . G3 G2 . . G3 C3 . . C3 D3 . . D3   A2 . . A3 A2 . . A3 D3 . . D3 G2 . . G3
                     G2 . . G3 G2 . . G3 E2 . . E3 B2 . . B2   C3 . . C3 D3 . . D3 G2 . D3 . G2 . . .`),
    arp: HDS.api.riff(['G4', 'C5', 'A4', 'D5'], [0, 4, 7, 12]).map((n, i) => i % 4 === 2 ? n : null),
    drums: HDS.api.Dr(`k . h . s . h k k . h . s . h h`),
    leadType: 'square', leadVol: 0.065, bassType: 'triangle', bassVol: 0.3, arpType: 'square', arpVol: 0.03 },
  bossMusic: { bpm: 160, swing: 0,
    lead: HDS.api.N(`E5 . E5 . G5 . E5 . D5 . C5 . B4 . . .   C5 . C5 . E5 . C5 . B4 . A4 . G#4 . . .
                     A4 . C5 . E5 . A5 . G5 . E5 . C5 . E5 .   D5 . B4 . G#4 . B4 . A4 . . . . . . .`),
    bass: HDS.api.riff(['A1', 'F1', 'D2', 'E1'], [0, 12, 0, 12, 0, 12, 7, 12]),
    arp: null, drums: HDS.api.Dr(`kh . h k sh . h . kh . h k sh . hk h`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.13, arpType: 'square', arpVol: 0 },
  enemies: {
    colis: { name: 'Colis introuvable', em: '📦', hp: 3, size: 40, score: 200, col: '#D9B98A', atk: 'cartons', cd: [1.8, 2.6], noChair: true,
      say: ['Je suis au dépôt de Lyon !', 'Je suis peut-être à Lyon.', 'Livré (selon moi).'], kill: ['Colis retrouvé ✔', 'Réceptionné !', 'Déballé'], voice: 1.1 },
    vraiPC: { name: 'Le vrai PC commandé', em: '🎁', hp: 2, size: 38, score: 0, col: '#3DDC84', atk: null, noChair: true, sayChance: 0.9,
      say: ['Ne tirez pas, je suis le vrai PC !', "C'est moi, le PC du nouveau !", 'Je suis enfin là !'],
      kill: ["Oups, c'était le vrai PC…"],
      onDeath(e, api) { api.addScore(-600); api.floater(e.x, e.y - 20, '−600 : c’était le vrai PC !', '#CC3366', 14); } },
    bonliv: { name: 'Bon signé « Personne »', em: '📋', hp: 2, size: 36, score: 140, col: '#FBC303', atk: 'bon', cd: [1.6, 2.2], noChair: true, spin: 1,
      say: ['Signé : illisible.', 'Reçu par : le mur.'], kill: ['Bon classé', 'Signature vérifiée'], voice: 1.3 },
    camion: { name: 'Camionnette pressée', em: '🚚', hp: 7, size: 48, score: 400, col: '#2F6FE0', atk: 'klaxon', cd: [2, 2.8], tough: true, noChair: true,
      say: ['Je repasse demain !', 'Pas le temps, je klaxonne !', "J'ai sonné. Deux fois."], kill: ['Livraison faite ✔', 'Camion déchargé'], voice: 0.7 },
    suivi: { name: 'Lien de suivi', em: '🔎', hp: 4, size: 40, score: 250, col: '#973A73', atk: 'suivi', cd: [1.9, 2.6], noChair: true,
      say: ['Colis en cours d’acheminement.', 'Statut : quelque part.', 'Mis à jour il y a 9 jours.'], kill: ['Suivi clôturé', 'Colis localisé ✔'], voice: 1.0 },
  },
  attacks: {
    cartons(e, api) { api.fan(e.x, e.y + 14, api.aim(e.x, e.y), 3, 0.6, 160, '📦', 20); carton(api); },
    bon(e, api) { api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 200, '📃', 20, { spin: 4 }); api.SFX.mail(); },
    klaxon(e, api) { api.fan(e.x, e.y + 16, Math.PI / 2, 5, 1.0, 170, '📢', 20); klaxon(api); },
    suivi(e, api) { api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 130, '📍', 20, { homing: 1.2 }); api.SFX.ticket(); },
  },
  killLines: ['Colis réceptionné ✔', 'Bon de livraison signé', 'Retrouvé au sous-sol', 'Inventorié', 'Carton aplati', 'Réclamation close'],
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('LUNDI 9H00', 'Niveau 22 — La commande perdue'));
    at(3, () => stream('colis', 5, 'L', 90, 0.35, 'swoop'));
    at(6, () => line('bonliv', 4, 'down', { vy: 115 }));
    at(8, () => spawn('vraiPC', 240, -40, 'down', { vy: 90 }));
    at(10, () => { spawn('suivi', 120, -40, 'hover', { ty: 150, stay: 6 }); spawn('suivi', 360, -40, 'hover', { ty: 190, stay: 6 }); });
    at(13, () => stream('stagiaire', 6, 'R', 110, 0.3, 'swoop'));
    at(16, () => stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'));
    at(18, () => spawn('camion', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'weapon' }));
    at(20, () => banner('9H30', 'Le colis a été livré… au voisin'));
    at(22, () => stream('colis', 5, 'R', 140, 0.35, 'swoop'));
    at(25, () => { vform('bonliv', 5, 'down', { vy: 120 }); spawn('vraiPC', 80, -60, 'down', { vy: 95 }); });
    at(28, () => { spawn('compta', 110, -40, 'dive', { ty: 170 }); spawn('compta', 370, -40, 'dive', { ty: 170 }); spawn('suivi', 240, -80, 'hover', { ty: 140, stay: 6 }); });
    at(31, () => stream('commercial', 4, 'L', 90, 0.45, 'swoop'));
    at(34, () => line('colis', 4, 'sine', { vy: 90 }));
    at(37, () => { spawn('camion', 130, -60, 'hover', { ty: 150, stay: 8 }); spawn('camion', 350, -60, 'hover', { ty: 190, stay: 8, drop: 'battery' }); });
    at(40, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(43, () => stream('bonliv', 5, 'L', 120, 0.3, 'swoop'));
    at(46, () => { loopWave('colis', 4, 'L'); spawn('vraiPC', 400, -40, 'down', { vy: 100 }); });
    at(48, () => banner('10H15', 'Bon signé par « Personne »'));
    at(50, () => { spawn('suivi', 90, -40, 'hover', { ty: 160, stay: 7 }); spawn('suivi', 390, -40, 'hover', { ty: 160, stay: 7 }); spawn('manager', 240, -60, 'hover', { ty: 200, stay: 7, drop: 'life' }); });
    at(54, () => stream('stagiaire', 7, 'R', 90, 0.25, 'swoop'));
    at(57, () => spawn('camion', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }));
    at(60, () => { stream('colis', 5, 'L', 100, 0.3, 'swoop'); stream('bonliv', 4, 'R', 170, 0.4, 'swoop'); });
    at(64, () => { spawn('camion', 110, -60, 'hover', { ty: 150, stay: 8 }); spawn('suivi', 370, -60, 'hover', { ty: 170, stay: 8 }); });
    at(67, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(70, () => { line('suivi', 4, 'sine', { vy: 85 }); spawn('vraiPC', 240, -80, 'down', { vy: 100 }); });
    at(72, () => banner('11H00', 'Il est au deuxième sous-sol. Peut-être.'));
    at(74, () => { stream('colis', 6, 'L', 80, 0.25, 'swoop'); stream('colis', 6, 'R', 150, 0.25, 'swoop'); });
    at(78, () => { for (let i = 0; i < 5; i++) spawn('bonliv', 60 + i * 90, -40 - (i % 2) * 50, 'down', { vy: 125 }); });
    at(81, () => { spawn('camion', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'bomb' }); spawn('suivi', 100, -60, 'hover', { ty: 190, stay: 7 }); spawn('suivi', 380, -60, 'hover', { ty: 190, stay: 7 }); });
    at(85, () => stream('commercial', 5, 'R', 100, 0.35, 'swoop'));
    at(88, () => { stream('urgent', 8, 'T', 0, 0.28, 'kamikaze'); line('stagiaire', 5, 'down', { vy: 135 }); });
    at(90.5, () => banner('11H30', 'Statut : en cours d’acheminement'));
    at(4.5, () => stream('stagiaire', 4, 'R', 60, 0.3, 'swoop'));
    at(11.5, () => line('stagiaire', 4, 'down', { vy: 130 }));
    at(24, () => stream('stagiaire', 4, 'L', 70, 0.3, 'swoop'));
    at(33, () => line('stagiaire', 5, 'sine', { vy: 100 }));
    at(52.5, () => stream('urgent', 4, 'T', 0, 0.4, 'kamikaze'));
    at(62, () => line('stagiaire', 5, 'down', { vy: 135 }));
    at(76.5, () => stream('commercial', 4, 'L', 70, 0.4, 'swoop'));
    at(83.5, () => line('stagiaire', 5, 'down', { vy: 140 }));
  },
  warning: ['⚠ NUMÉRO DE SUIVI INCONNU ⚠', 'Votre colis arrive. Il arrive toujours.'],
  boss: {
    name: 'LE NUMÉRO DE SUIVI',
    quote: 'En cours d’acheminement depuis 2019.',
    intro: ['LE NUMÉRO DE SUIVI', 'FR-0000-??? · statut : quelque part'],
    firstSay: 'Bonjour ! Votre colis est en route. Depuis 2019.',
    hp: 480,
    look: { body: '#A88554', trim: '#FBC303', seat: '#D9B98A', seatLine: '#7A5A30', turret: '📦', turretBg: '#C49A62', props: ['🚚', '📍'], tie: null,
      heads: ['🔎', '🤔', '😤'], dead: '📭',
      screen: ['EN TRANSIT', 'AU DÉPÔT', 'PERDU ?'], screenBg: ['#fff', '#FFF4CF', '#CC3366'], screenFg: ['#7A5A30', '#7A5A30', '#fff'] },
    says: ['Votre colis a quitté le dépôt. Ou pas.', 'Livraison prévue entre 8h et 20h.', 'Nous avons essayé de vous joindre.', 'Colis remis au gardien. Quel gardien ?', 'Signature requise : la vôtre.', 'Délai estimé : bientôt.', 'Le transporteur a changé de transporteur.'],
    phaseLines: [null, ['PHASE 2', 'Colis réexpédié à l’expéditeur', 'Retour à la case départ !'],
      ['PHASE 3', 'Adresse introuvable', 'VOUS ÉTIEZ ABSENT !']],
    phases: [
      [{ type: 'fan', em: '📦', n: 5, spread: 0.9, speed: 160, size: 22, cd: 1.5 },
       { type: 'custom', fn: pointRelais, cd: 2.4 },
       { type: 'ring', em: '📃', n: 12, speed: 120, cd: 1.7, sfx: 'mail' }],
      [{ type: 'custom', fn: pointRelais, cd: 2.2 },
       { type: 'custom', fn: avisDePassage, cd: 1.9 },
       { type: 'burst', em: '📦', n: 5, gap: 0.12, speed: 240, cd: 1.7 },
       { type: 'summon', enemy: 'colis', pattern: 'kamikaze', offsets: [-90, 90], cd: 1.6 },
       { type: 'spiral', em: '📍', dur: 1.5, rate: 0.08, arms: 2, speed: 150, cd: 2 }],
      [{ type: 'beam', label: 'TOURNÉE DE LIVRAISON', em: '🚚', say: 'Je repasse… MAINTENANT !', cd: 1.2 },
       { type: 'custom', fn: pointRelais, cd: 2.0 },
       { type: 'custom', fn: avisDePassage, cd: 1.7 },
       { type: 'ring', em: '📦', n: 18, speed: 140, cd: 1.3 },
       { type: 'fan', em: '📝', n: 11, spread: 1.7, speed: 190, size: 20, cd: 1.2 }],
    ],
    summon: { type: 'bonliv', from: 2, every: [8, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Colis… livré. Signé : vous. Enfin.',
    clear: ['COLIS LIVRÉ ✔', 'Il était derrière la porte du local ménage.'],
    bonus: 33000,
  },
  report: {
    headline: 'Lundi 11h40 : le colis est arrivé 📦',
    rows: [['Colis retrouvés', '40 souris, 1 clavier'], ['Bons signés', 'Par quelqu’un de réel'], ['Point relais', 'La boulangerie d’en face']],
    stars: 4,
    quote: '« Ah, et on a aussi reçu un frigo. »',
  },
});
