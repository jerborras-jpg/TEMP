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
        h.room(x, y, { floor: 'wood', name: 'BUREAU DU N+' + (1 + Math.floor(h.R() * 4)), col: h.C.prune });
        h.cabinet(x + 14, y + 22, 74, 18, '#8A6A4A');   // la bibliothèque
        h.chair(x + 68, y + 84, Math.PI, '#5A4636'); h.chair(x + 108, y + 84, Math.PI, '#5A4636');   // les chaises des visiteurs
        h.desk(x + 49, y + 100, false);
        feuille(g, x + 116, y + 128, 0.2, '#FFFBEA');   // le parapheur à signer
        h.em('✍️', x + 140, y + 112, 20); h.em('🖋️', x + 36, y + 176, 18);
        h.plant(x + 150, y + 188, 1.1);
      },
      parapheurs(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'PARAPHEURS EN ATTENTE', col: h.C.prune });
        plate(g, h, '(depuis mars)', x + 88, y + 34, h.C.rose, 8);
        h.table(x + 88, y + 118, 132, 120, 'rect');
        const cols = ['#CC3366', '#973A73', '#2F6FE0', '#FBC303', '#3DDC84', '#CC3366', '#973A73'];
        for (let i = 0; i < 7; i++) {
          const bx = x + 36 + (i % 2) * 5, by = y + 160 - i * 14;
          g.fillStyle = 'rgba(0,0,0,.18)'; h.rr(bx + 2, by + 2, 100, 14, 3); g.fill();
          g.fillStyle = cols[i]; h.rr(bx, by, 100, 14, 3); g.fill();
          g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(bx + 8, by + 5, 30, 3);
        }
        h.chair(x + 88, y + 192, 0);
      },
      circuit(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'CIRCUIT DE VALIDATION', col: h.C.prune });
        const pts = [[34, 52], [100, 52], [146, 98], [100, 138], [34, 138], [56, 184], [140, 184]], F = h.floorG;
        F.strokeStyle = 'rgba(151,58,115,.85)'; F.lineWidth = 3; F.setLineDash([7, 5]); F.beginPath();   // le parcours, scotché au sol
        pts.forEach(([px, py], i) => i ? F.lineTo(x + px, y + py) : F.moveTo(x + px, y + py)); F.stroke(); F.setLineDash([]);
        pts.forEach(([px, py], i) => { h.table(x + px, y + py, 28, 28, 'oval', i < 3 ? '#5FBF7E' : '#E8B93A'); h.label(String(i + 1), x + px, y + py, '#2B2B2B', 11); });
      },
    },
    signs: [['VISA 1/7', 140], ['À REVOIR', 540, '#CC3366'], ['BUDGET ?', 930], ['URGENT (mars)', 1280, '#973A73']],
  },
  music: { bpm: 114, swing: 0,   // tango : rythme habanera, accords marqués, violon dramatique
    lead: HDS.api.N(`E5 . . . . . . . A5 . G#5 . A5 . B5 .
                     C6 . . . B5 . A5 . E5 . . . . . . .
                     D5 . . . . . . . G#5 . F5 . E5 . D5 .
                     B4 . . . . . . . E5 . . . . . . .
                     F5 . . . E5 . D5 . A5 . . . F5 . . .
                     E5 . . . C5 . A4 . C5 . E5 . A5 . . .
                     G#5 . . . F5 . E5 . D5 . C5 . B4 . G#4 .
                     A4 . . . . . . . . . . . . . . .`),
    bass: HDS.api.N(`A2 . . E2 A2 . E2 . A2 . . E2 A2 . E2 .
                     A2 . . E2 A2 . E2 . A2 . . E2 A2 . E2 .
                     E2 . . B1 E2 . B1 . E2 . . B1 E2 . B1 .
                     E2 . . B1 E2 . B1 . E2 . . B1 E2 . B1 .
                     D2 . . A1 D2 . A1 . D2 . . A1 D2 . A1 .
                     A2 . . E2 A2 . E2 . A2 . . E2 A2 . E2 .
                     E2 . . B1 E2 . B1 . E2 . . B1 E2 . B1 .
                     A2 . . E2 A2 . E2 . A2 . . E2 A2 . E2 .`),
    arp: HDS.api.N(`C4 . . C4 C4 . C4 . C4 . . C4 C4 . C4 .
                    C4 . . C4 C4 . C4 . C4 . . C4 C4 . C4 .
                    D4 . . D4 D4 . D4 . D4 . . D4 D4 . D4 .
                    D4 . . D4 D4 . D4 . D4 . . D4 D4 . D4 .
                    F4 . . F4 F4 . F4 . F4 . . F4 F4 . F4 .
                    E4 . . E4 E4 . E4 . E4 . . E4 E4 . E4 .
                    D4 . . D4 D4 . D4 . D4 . . D4 D4 . D4 .
                    C4 . . C4 C4 . C4 . C4 . . C4 C4 . C4 .`),
    chords: HDS.api.Ch(`A3+C4+E4 . . . . . . . . . . . . . . .  A3+C4+E4 . . . . . . . . . . . . . . .  E3+G#3+D4 . . . . . . . . . . . . . . .  E3+G#3+D4 . . . . . . . . . . . . . . .
                       D3+F3+A3 . . . . . . . . . . . . . . .  A3+C4+E4 . . . . . . . . . . . . . . .  E3+G#3+B3 . . . . . . . . . . . . . . .  A3+C4+E4 . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`k . . r k . r . k . . r k . r s`),
    leadType: 'sawtooth', leadVol: 0.05, leadGate: 0.85, bassType: 'triangle', bassVol: 0.27, bassGate: 0.6,
    arpType: 'square', arpVol: 0.02, padType: 'triangle', padVol: 0.01 },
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
    y: 170,
    hit: { w: 86, top: 84, bottom: 72 },
    turrets: [[-72, 52], [72, 52]],
    mouthY: 40,
    draw(ctx, b, api) {
      const ph = b.phase, dying = b.dying > 0, t = b.t, TAU = api.TAU, rr = api.rr, C = api.C;
      const T = (s, x, y, sz, col, w = 800) => { ctx.font = `${w} ${sz}px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
      const smoke = (x, y, n) => { for (let i = 0; i < n; i++) { const k = (t * 0.7 + i / n) % 1; ctx.fillStyle = `rgba(80,80,92,${0.38 * (1 - k)})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.1 + t) * 12 * k, y - k * 50, 6 + k * 13, 0, TAU); ctx.fill(); } };
      const eyes = (x, y, r, col) => { const ex = Math.max(-r * 0.4, Math.min(r * 0.4, (api.player.x - b.x) / 60)); for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + sd * r * 1.25, y, r, r * 1.1, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,40,.6)'; ctx.lineWidth = 2; ctx.stroke(); if (dying) { T('×', x + sd * r * 1.25, y + 1, r * 1.5, '#333'); continue; } ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.52, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.26, 0, TAU); ctx.fill(); if (ph === 3) { ctx.strokeStyle = '#2A1020'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + sd * r * 2.1, y - r * 1.3); ctx.lineTo(x + sd * r * 0.5, y - r * 0.8); ctx.stroke(); } } };
      ctx.fillStyle = 'rgba(30,20,30,.2)'; ctx.beginPath(); ctx.ellipse(6, 96, 86, 12, 0, 0, TAU); ctx.fill();
      // un parapheur géant qu'un tampon frappe sans relâche
      const open = dying ? 0.4 : 0.15 + Math.max(0, Math.sin(t * 1.5)) * 0.1;
      ctx.save(); ctx.translate(0, Math.sin(t * 2.2) * 2);
      const cover = dying ? '#6E6876' : ph === 3 ? '#A0203F' : C.prune;
      // pages qui dépassent
      ctx.fillStyle = '#F4F1E6'; rr(-76, -50, 152, 118, 4); ctx.fill();
      const tabs = ['#FBC303', '#3DDC84', '#2F6FE0', '#CC3366', '#F49AC0'];
      for (let i = 0; i < 5; i++) { ctx.fillStyle = tabs[i]; rr(78, -42 + i * 22, 12, 16, 3); ctx.fill(); }
      // la couverture
      ctx.fillStyle = cover; rr(-82, -56, 160, 124, 6); ctx.fill();
      ctx.strokeStyle = C.jaune; ctx.lineWidth = 2; ctx.strokeRect(-74, -48, 144, 108);
      for (const [cx, cy] of [[-82, -56], [78, -56], [-82, 68], [78, 68]]) { ctx.fillStyle = C.jaune; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (cx < 0 ? 14 : -14), cy); ctx.lineTo(cx, cy + (cy < 0 ? 14 : -14)); ctx.fill(); }
      ctx.fillStyle = '#F4F1E6'; rr(-46, -42, 92, 20, 3); ctx.fill(); T('PARAPHEUR · À SIGNER', 0, -32, 8, cover);
      eyes(0, -4, 10, ph === 3 ? '#E03030' : '#6E2754');
      ctx.strokeStyle = '#2A1020'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, 20); ctx.lineTo(14, 20); ctx.stroke();   // bouche pincée
      // les tampons déjà donnés
      const stamps = dying ? [['VALIDÉ ✔', '#1E9E57']] : [['EN ATTENTE', '#E0A020'], ['REFUSÉ', '#D23B3B'], ['DÉFAVORABLE', '#D23B3B']].slice(0, ph);
      stamps.forEach(([s, col], i) => { ctx.save(); ctx.translate(-30 + i * 34, 44 - (i % 2) * 6); ctx.rotate(-0.2 + i * 0.18); ctx.strokeStyle = col; ctx.lineWidth = 2; rr(-30, -9, 60, 18, 3); ctx.stroke(); T(s, 0, 0, 8, col); ctx.restore(); });
      // le grand tampon qui frappe (au-dessus)
      const hit = (t * (ph === 3 ? 3 : 1.8)) % 1, down = hit < 0.25 ? hit / 0.25 : hit < 0.4 ? 1 : 1 - (hit - 0.4) / 0.6;
      const sy = -96 + down * 22;
      ctx.fillStyle = '#5A3A26'; rr(36, sy - 22, 16, 22, 4); ctx.fill(); ctx.beginPath(); ctx.arc(44, sy - 26, 10, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2B2F36'; rr(26, sy, 36, 10, 2); ctx.fill();
      if (down === 1 && !dying) api.emoji('💥', 44, -60, 16);
      // les deux petits tampons-canons
      for (const sd of [-1, 1]) { ctx.fillStyle = '#5A3A26'; rr(sd * 72 - 5, 34, 10, 12, 3); ctx.fill(); ctx.fillStyle = C.rose; rr(sd * 72 - 11, 46, 22, 10, 2); ctx.fill(); }
      ctx.restore();
      if (ph === 3 && !dying) smoke(-60, -64, 3);
    },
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
