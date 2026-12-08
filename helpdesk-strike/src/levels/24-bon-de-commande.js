/* Niveau 24 — Mardi 10h : le bon de commande à 7 signatures (semaine 2) */
/* Bruitages : coup de tampon, stylo qui gratte, imprimante à reçus */
const tampon = api => { api.noise(0.08, 0.2, 400); api.tone(70, 0.1, 'sine', 0.08, -20); };
const stylo = api => api.noise(0.22, 0.05, 3200, { type: 'bandpass', f1: 2200, q: 5 });
let sigs = 0;
/* Attaque originale « RETOUR À LA CASE DÉPART » : un cercle de formulaires qui revient vers le boss puis repart */
function retourCase(b, api) {
  for (let i = 0; i < 12; i++) { const s = api.eShot(b.x, b.y + 30, i / 12 * api.TAU, 150, '📝', 20); s.boomer = b.y; }
  tampon(api); api.bossSay('Il manque une signature. On recommence.');
  return 2.4;
}
/* Attaque originale « TAMPONS EN RAFALE » : une ligne de tampons « À REVOIR » qui balaie l'écran */
function rafaleTampons(b, api) {
  const fromLeft = api.rand(0, 1) < 0.5;
  for (let i = 0; i < 8; i++) api.after(i * 0.09, () => { api.eShot(fromLeft ? 30 + i * 58 : 450 - i * 58, b.y + 60, Math.PI / 2, 210, '❌', 20); tampon(api); });
  api.bossSay('À REVOIR. À REVOIR. À REVOIR.');
  return 2.0;
}
HDS.registerLevel({
  id: 24,
  name: 'Mardi 10h : le bon de commande à 7 visas',
  clock: { day: 'MAR', from: 10 * 60, to: 12 * 60 + 20 },
  bossAt: 94,
  difficulty: { hp: 2.15, bullet: 1.55 },
  scrollSpeed: 55,
  panic: {
    lines: ["Il manque la signature du N+2 !", "Le budget est sur l'autre ligne !", "C'est pas le bon formulaire !", "Il faut le refaire en trois exemplaires !", "Le directeur est en congés !", "On a perdu le parapheur !"],
    rings: ['desk', 'busy', 'notif', 'hold'],
  },
  bg: {
    floor: '#F8F5F9', floorAlt: '#EFE6F1',
    corridor: '#FFF4CF', line: '#FBC303',
    plan: [['bureauSig', 'parapheurs'], ['_', 'circuit'], ['parapheurs', 'bureauSig'], ['circuit', '_'], ['bureauSig', 'circuit'], ['parapheurs', 'bureauSig']],
    props: {
      bureauSig(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.10)'; h.rr(x + 4, y + 14, 176, 200, 10); g.fill();
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        h.desk(x + 49, y + 110, false);
        g.fillStyle = '#FFFBEA'; g.fillRect(x + 64, y + 104, 46, 30); g.strokeStyle = '#C9B98A'; g.strokeRect(x + 64, y + 104, 46, 30);
        h.em('✍️', x + 120, y + 96, 22); h.em('🖋️', x + 40, y + 170, 18);
        h.label('BUREAU DU N+' + (1 + Math.floor(h.R() * 4)), x + 88, y + 26, h.C.prune, 10);
      },
      parapheurs(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        for (let i = 0; i < 7; i++) { g.fillStyle = ['#CC3366', '#973A73', '#2F6FE0', '#FBC303', '#3DDC84', '#CC3366', '#973A73'][i]; h.rr(x + 30, y + 180 - i * 18, 116, 16, 3); g.fill(); }
        h.label('PARAPHEURS EN ATTENTE', x + 88, y + 26, h.C.prune, 9);
        h.label('(depuis mars)', x + 88, y + 42, h.C.rose, 8);
      },
      circuit(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        const pts = [[30, 60], [100, 60], [150, 100], [100, 140], [30, 140], [60, 185], [140, 185]];
        g.strokeStyle = h.C.prune; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath();
        pts.forEach(([px, py], i) => i ? g.lineTo(x + px, y + py) : g.moveTo(x + px, y + py)); g.stroke(); g.setLineDash([]);
        pts.forEach(([px, py], i) => { g.fillStyle = i < 3 ? '#3DDC84' : '#FBC303'; g.beginPath(); g.arc(x + px, y + py, 9, 0, h.TAU); g.fill(); h.label(String(i + 1), x + px, y + py, '#333', 9); });
        h.label('CIRCUIT DE VALIDATION', x + 88, y + 26, h.C.prune, 9);
      },
    },
    signs: [['VISA 1/7', 140], ['À REVOIR', 540, '#CC3366'], ['BUDGET ?', 930], ['URGENT (mars)', 1280, '#973A73']],
  },
  music: { bpm: 112, swing: 0.18,
    lead: HDS.api.N(`C5 . E5 . G5 . E5 . F5 . A5 . G5 . . .   E5 . G5 . C6 . G5 . A5 . F5 . E5 . . .
                     D5 . F5 . A5 . F5 . G5 . E5 . C5 . . .   B4 . D5 . G5 . F5 . E5 . D5 . C5 . . .`),
    bass: HDS.api.N(`C3 . G2 . C3 . G2 . F2 . C3 . F2 . C3 .   C3 . G2 . C3 . G2 . F2 . C3 . F2 . C3 .
                     D3 . A2 . D3 . A2 . G2 . D3 . G2 . D3 .   G2 . D3 . G2 . D3 . C3 . G2 . C3 . . .`),
    arp: HDS.api.riff(['C5', 'F4', 'D5', 'G4'], [0, 4, 7, 12]).map((n, i) => i % 4 === 0 ? n : null),
    drums: HDS.api.Dr(`k . h . s . h . k . h . s . h h`),
    leadType: 'triangle', leadVol: 0.13, bassType: 'triangle', bassVol: 0.28, arpType: 'square', arpVol: 0.025 },
  bossMusic: { bpm: 150, swing: 0,
    lead: HDS.api.N(`C5 . C5 . Eb5 . C5 . G5 . F5 . Eb5 . D5 .   C5 . C5 . Eb5 . G5 . Ab5 . G5 . F5 . . .
                     F5 . F5 . Ab5 . F5 . C6 . Bb5 . Ab5 . G5 .   G5 . F5 . Eb5 . D5 . C5 . . . G4 . . .`),
    bass: HDS.api.riff(['C2', 'Ab1', 'F1', 'G1'], [0, 12, 0, 12, 0, 12, 0, 7]),
    arp: null, drums: HDS.api.Dr(`k . h k s . h . k k h . s . h h`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.13, arpType: 'square', arpVol: 0 },
  enemies: {
    parapheur: { name: 'Parapheur qui circule', em: '📁', hp: 5, size: 44, score: 300, col: '#973A73', atk: 'paperasse', cd: [1.9, 2.6], noChair: true,
      say: ['Je passe de bureau en bureau.', 'Il me manque un visa !', 'On m’a oublié sur une chaise.'],
      kill: ['Visa obtenu ✍️'],
      onDeath(e, api) { sigs++; api.floater(e.x, e.y - 22, 'Visa ' + Math.min(sigs, 7) + ' / 7', '#3DDC84', 15); if (sigs === 7) { api.banner('BON VALIDÉ ✔', '7 visas sur 7. Un miracle.'); api.SFX.powerup(); api.addScore(5000); } } },
    tampon: { name: 'Tampon « À revoir »', em: '🖍️', hp: 3, size: 38, score: 200, col: '#CC3366', atk: 'tampon', cd: [1.7, 2.4], noChair: true,
      say: ['À REVOIR.', 'Mauvais formulaire.', 'Pas la bonne couleur d’encre.'], kill: ['Tampon « VALIDÉ » ✔', 'Encre épuisée'], voice: 1.1 },
    budget: { name: 'Ligne budgétaire', em: '💸', hp: 4, size: 40, score: 250, col: '#3DDC84', atk: 'budget', cd: [1.8, 2.5], noChair: true,
      say: ['Pas sur ce budget.', 'C’est sur l’exercice prochain.', 'Imputation : à voir.'], kill: ['Budget débloqué ✔', 'Ligne trouvée'], voice: 0.9 },
    valideur: { name: 'Le Valideur en réunion', em: '🧐', hp: 8, size: 48, score: 450, col: '#2F6FE0', atk: 'reunion', cd: [2.1, 2.9], tough: true,
      say: ['Je regarde ça cette semaine.', 'Envoyez-moi un rappel.', 'Je suis en réunion jusqu’à jeudi.'], kill: ['Signé entre deux réunions ✔'], voice: 0.75 },
  },
  attacks: {
    paperasse(e, api) { api.fan(e.x, e.y + 14, api.aim(e.x, e.y), 3, 0.6, 165, '📄', 20); stylo(api); },
    tampon(e, api) { api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 210, '❌', 20); tampon(api); },
    budget(e, api) { api.fan(e.x, e.y + 12, Math.PI / 2, 4, 0.9, 160, '🚫', 20); api.SFX.coin(); },
    reunion(e, api) { const r = api.rand(0, 6); for (let i = 0; i < 8; i++) api.eShot(e.x, e.y, r + i / 8 * api.TAU, 120, '📅', 18); api.SFX.ring(); },
  },
  killLines: ['Visé ✔', 'Signé', 'Validé', 'Approuvé (enfin)', 'Tamponné', 'Budget OK'],
  onUpdate(dt, api) {
    if (api.time < 0.2) sigs = 0;
    const bs = api.bullets;
    for (let i = 0; i < bs.length; i++) {
      const s = bs[i]; if (s.boomer === undefined) continue;
      s.age = (s.age || 0) + dt;
      if (s.age > 0.7 && !s.back) { s.back = 1; s.vx = -s.vx; s.vy = -s.vy; }                       // retour à la case départ…
      else if (s.age > 1.4 && s.back === 1) { s.back = 2; const a = api.aim(s.x, s.y); s.vx = Math.cos(a) * 160; s.vy = Math.sin(a) * 160; }   // …puis vers vous
    }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('MARDI 10H00', 'Niveau 24 — Le bon à 7 visas'));
    at(2, () => banner('OBJECTIF', 'Récupérer les 7 visas (📁)', '#3DDC84', 2.5));
    at(4, () => stream('tampon', 5, 'L', 90, 0.35, 'swoop'));
    at(7, () => spawn('parapheur', 240, -40, 'hover', { ty: 150, stay: 7 }));
    at(10, () => { spawn('budget', 120, -40, 'hover', { ty: 150, stay: 6 }); spawn('budget', 360, -40, 'hover', { ty: 190, stay: 6 }); });
    at(13, () => stream('stagiaire', 6, 'R', 110, 0.3, 'swoop'));
    at(16, () => { stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'); spawn('parapheur', 100, -40, 'hover', { ty: 170, stay: 7 }); });
    at(19, () => spawn('valideur', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'weapon' }));
    at(21, () => banner('10H30', 'Visa du N+1 : il est en congés'));
    at(23, () => stream('tampon', 5, 'R', 140, 0.35, 'swoop'));
    at(26, () => { vform('budget', 5, 'down', { vy: 120 }); spawn('parapheur', 380, -40, 'hover', { ty: 160, stay: 7 }); });
    at(29, () => { spawn('compta', 110, -40, 'dive', { ty: 170 }); spawn('compta', 370, -40, 'dive', { ty: 170 }); });
    at(32, () => stream('commercial', 4, 'L', 90, 0.45, 'swoop'));
    at(35, () => { line('tampon', 4, 'sine', { vy: 90 }); spawn('parapheur', 240, -60, 'hover', { ty: 140, stay: 7 }); });
    at(38, () => { spawn('valideur', 130, -60, 'hover', { ty: 150, stay: 8 }); spawn('valideur', 350, -60, 'hover', { ty: 190, stay: 8, drop: 'battery' }); });
    at(41, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(44, () => stream('budget', 5, 'L', 120, 0.3, 'swoop'));
    at(47, () => { loopWave('tampon', 4, 'L'); spawn('parapheur', 120, -40, 'hover', { ty: 180, stay: 7 }); });
    at(49, () => banner('11H00', 'Mauvais formulaire. On recommence.'));
    at(51, () => { spawn('budget', 90, -40, 'hover', { ty: 160, stay: 7 }); spawn('budget', 390, -40, 'hover', { ty: 160, stay: 7 }); spawn('manager', 240, -60, 'hover', { ty: 200, stay: 7, drop: 'life' }); });
    at(55, () => stream('stagiaire', 7, 'R', 90, 0.25, 'swoop'));
    at(58, () => { spawn('valideur', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }); spawn('parapheur', 400, -60, 'hover', { ty: 190, stay: 8 }); });
    at(61, () => { stream('tampon', 5, 'L', 100, 0.3, 'swoop'); stream('budget', 4, 'R', 170, 0.4, 'swoop'); });
    at(65, () => { spawn('valideur', 110, -60, 'hover', { ty: 150, stay: 8 }); spawn('parapheur', 370, -60, 'hover', { ty: 170, stay: 8 }); });
    at(68, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(71, () => line('budget', 4, 'sine', { vy: 85 }));
    at(73, () => banner('11H45', 'Le parapheur est sous une chaise'));
    at(75, () => { stream('tampon', 6, 'L', 80, 0.25, 'swoop'); stream('tampon', 6, 'R', 150, 0.25, 'swoop'); spawn('parapheur', 240, -60, 'hover', { ty: 160, stay: 7 }); });
    at(79, () => { for (let i = 0; i < 5; i++) spawn('budget', 60 + i * 90, -40 - (i % 2) * 50, 'down', { vy: 125 }); });
    at(82, () => { spawn('valideur', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'bomb' }); spawn('parapheur', 100, -60, 'hover', { ty: 190, stay: 7 }); });
    at(86, () => stream('commercial', 5, 'R', 100, 0.35, 'swoop'));
    at(89, () => { stream('urgent', 8, 'T', 0, 0.28, 'kamikaze'); line('stagiaire', 5, 'down', { vy: 135 }); });
    at(92, () => banner('12H15', 'Le circuit repart du début'));
    at(5.5, () => stream('stagiaire', 4, 'R', 60, 0.3, 'swoop'));
    at(11.5, () => line('stagiaire', 4, 'down', { vy: 130 }));
    at(24.5, () => stream('stagiaire', 4, 'L', 70, 0.3, 'swoop'));
    at(34, () => line('stagiaire', 5, 'sine', { vy: 100 }));
    at(53.5, () => stream('urgent', 4, 'T', 0, 0.4, 'kamikaze'));
    at(63, () => line('stagiaire', 5, 'down', { vy: 135 }));
    at(77.5, () => stream('commercial', 4, 'L', 70, 0.4, 'swoop'));
    at(84.5, () => line('stagiaire', 5, 'down', { vy: 140 }));
  },
  warning: ['⚠ CIRCUIT DE VALIDATION ⚠', 'Prévoir 7 visas, 3 exemplaires et un trombone.'],
  boss: {
    name: 'LE CIRCUIT DE VALIDATION',
    quote: 'Tout bon de commande finit par revenir.',
    intro: ['LE CIRCUIT DE VALIDATION', 'Délai de traitement : variable'],
    firstSay: 'Formulaire reçu. Il manque une signature.',
    hp: 500,
    look: { body: '#973A73', trim: '#FBC303', seat: '#CC3366', seatLine: '#6E2754', turret: '🖍️', turretBg: '#CC3366', props: ['📁', '✍️'], tie: '#FBC303',
      heads: ['🧐', '😑', '🤬'], dead: '✅',
      screen: ['VISA 3/7', 'À REVOIR', 'REFUSÉ'], screenBg: ['#fff', '#FFF4CF', '#CC3366'], screenFg: ['#973A73', '#973A73', '#fff'] },
    says: ['Merci de remplir en trois exemplaires.', 'L’encre bleue n’est pas acceptée.', 'Le N+3 doit aussi viser.', 'Ce n’est pas le bon modèle de bon.', 'Repassez après la commission.', 'Le trombone est mal placé.', 'Joignez trois devis. Comparables.'],
    phaseLines: [null, ['PHASE 2', 'Il manque une signature', 'Retour à la case départ !'],
      ['PHASE 3', 'Le budget est gelé', 'REFUSÉ SANS MOTIF !']],
    phases: [
      [{ type: 'fan', em: '📄', n: 5, spread: 0.9, speed: 160, size: 22, cd: 1.5 },
       { type: 'custom', fn: retourCase, cd: 2.4 },
       { type: 'ring', em: '❌', n: 12, speed: 120, cd: 1.7, sfx: 'blocked' }],
      [{ type: 'custom', fn: rafaleTampons, cd: 2.0 },
       { type: 'custom', fn: retourCase, cd: 2.2 },
       { type: 'burst', em: '🚫', n: 5, gap: 0.12, speed: 240, cd: 1.7 },
       { type: 'summon', enemy: 'tampon', pattern: 'kamikaze', offsets: [-90, 90], cd: 1.6 },
       { type: 'spiral', em: '📝', dur: 1.5, rate: 0.08, arms: 2, speed: 150, cd: 2 }],
      [{ type: 'beam', label: 'REFUS SANS MOTIF', em: '❌', say: 'Avis… DÉFAVORABLE !', cd: 1.2 },
       { type: 'custom', fn: rafaleTampons, cd: 1.8 },
       { type: 'custom', fn: retourCase, cd: 2.0 },
       { type: 'ring', em: '📝', n: 18, speed: 140, cd: 1.3 },
       { type: 'fan', em: '🚫', n: 11, spread: 1.7, speed: 190, size: 20, cd: 1.2 }],
    ],
    summon: { type: 'budget', from: 2, every: [8, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Bon… validé. Ne le dites à personne.',
    clear: ['BON DE COMMANDE VALIDÉ ✔', '7 visas. Livraison dans 6 à 8 semaines.'],
    bonus: 34000,
  },
  report: {
    headline: 'Mardi 12h20 : le bon est validé ✍️',
    rows: [['Visas obtenus', '7 sur 7'], ['Exemplaires', '3 (plus 1 « au cas où »)'], ['Délai de livraison', '6 à 8 semaines']],
    stars: 4,
    quote: '« Parfait. Maintenant il faut le bon de réception. »',
  },
});
