/* Niveau 26 — Mercredi 8h30 : le nouvel arrivant n'a pas de PC (semaine 2) */
/* Bruitages : sonnerie polyphonique du téléphone de prêt, bip de badge refusé, notifications */
const polyphonique = api => { [659, 784, 988, 784, 659, 523].forEach((f, i) => api.tone(f, 0.09, 'square', 0.025, 0, i * 0.1)); };
const badgeRefuse = api => { api.tone(330, 0.08, 'square', 0.03); api.tone(262, 0.18, 'square', 0.03, 0, 0.1); };
const notif = api => { api.tone(1320, 0.05, 'sine', 0.04); api.tone(1760, 0.08, 'sine', 0.03, 0, 0.06); };
/* Attaque originale « SMS EN RAFALE » : une pluie de bulles de SMS en zigzag */
function smsRafale(b, api) {
  for (let i = 0; i < 9; i++) api.after(i * 0.08, () => { const s = api.eShot(b.x + (i % 2 ? 40 : -40), b.y + 40, Math.PI / 2 + (i % 2 ? -0.25 : 0.25), 190, '💬', 18); s.zz = i; });
  notif(api); api.bossSay('1 nouveau message. 47 nouveaux messages.');
  return 2.0;
}
/* Attaque originale « CLAPET » : il s'ouvre et lance deux éventails qui se croisent */
function clapet(b, api) {
  api.fan(b.x - 70, b.y + 30, Math.PI / 2 + 0.35, 6, 0.9, 160, '📶', 18);
  api.fan(b.x + 70, b.y + 30, Math.PI / 2 - 0.35, 6, 0.9, 160, '📶', 18);
  polyphonique(api); api.bossSay('Clac ! (bruit de clapet très satisfaisant)');
  return 2.2;
}
HDS.registerLevel({
  id: 26,
  name: "Mercredi 8h30 : le nouveau n'a pas de PC",
  clock: { day: 'MER', from: 8 * 60 + 30, to: 11 * 60 },
  bossAt: 95,
  difficulty: { hp: 2.25, bullet: 1.6 },
  scrollSpeed: 58,
  panic: {
    lines: ["Son compte n'est pas créé !", "Son badge n'ouvre aucune porte !", "Le PC est commandé depuis 3 semaines !", "Il travaille sur quoi en attendant ?", "Il n'a pas de mot de passe !", "Il est assis sur une chaise sans bureau !"],
    rings: ['mobile', 'notif', 'vibrate', 'desk'],
  },
  bg: {
    floor: '#F7F6FA', floorAlt: '#ECEAF3',
    corridor: '#FFF4CF', line: '#FBC303',
    plan: [['bureauVide', 'accueil'], ['_', 'porteBadge'], ['accueil', 'bureauVide'], ['porteBadge', '_'], ['bureauVide', 'porteBadge'], ['accueil', 'bureauVide']],
    props: {
      bureauVide(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.10)'; h.rr(x + 4, y + 14, 176, 200, 10); g.fill();
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        h.desk(x + 49, y + 100, false);
        h.em('🪴', x + 30, y + 170, 20); h.em('📝', x + 140, y + 90, 16);
        g.fillStyle = '#FBC303'; g.save(); g.translate(x + 120, y + 160); g.rotate(-0.1); g.fillRect(-36, -12, 72, 24);
        g.fillStyle = h.C.texte; g.font = `800 8px ${h.F_UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PC : BIENTÔT', 0, 0); g.restore();
        h.label('BUREAU DU NOUVEAU', x + 88, y + 26, h.C.prune, 10);
      },
      accueil(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#F3E5EE'; h.rr(x + 20, y + 60, 136, 100, 8); g.fill();
        h.em('🎉', x + 50, y + 90, 24); h.em('☕', x + 88, y + 120, 22); h.em('🥐', x + 126, y + 90, 22);
        h.label('BIENVENUE ! (le PC arrive)', x + 88, y + 178, h.C.rose, 8);
        h.label('LIVRET D’ACCUEIL', x + 88, y + 26, h.C.prune, 10);
      },
      porteBadge(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#D6CFE0'; h.rr(x + 50, y + 44, 76, 150, 4); g.fill(); g.strokeStyle = '#9C8FA8'; g.lineWidth = 3; g.stroke();
        g.fillStyle = '#9C8FA8'; g.beginPath(); g.arc(x + 114, y + 120, 5, 0, h.TAU); g.fill();
        g.fillStyle = '#333'; h.rr(x + 136, y + 100, 22, 34, 4); g.fill();
        g.fillStyle = '#FF5A5A'; g.beginPath(); g.arc(x + 147, y + 110, 4, 0, h.TAU); g.fill();
        h.label('ACCÈS REFUSÉ', x + 88, y + 26, h.C.rose, 10);
      },
    },
    signs: [['BIENVENUE', 140], ['ACCÈS REFUSÉ', 540, '#CC3366'], ['COMPTE : EN COURS', 930], ['PC : COMMANDÉ', 1280, '#973A73']],
  },
  music: { bpm: 124, swing: 0.1,
    lead: HDS.api.N(`A4 . C#5 . E5 . A5 . G#5 . E5 . F#5 . . .   D5 . F#5 . A5 . F#5 . E5 . C#5 . B4 . . .
                     A4 . C#5 . E5 . C#5 . D5 . F#5 . E5 . D5 .   C#5 . B4 . A4 . E4 . A4 . . . . . . .`),
    bass: HDS.api.N(`A2 . . A2 E2 . . E2 F#2 . . F#2 C#3 . . C#3   D2 . . D2 A2 . . A2 E2 . . E2 B2 . . B2
                     A2 . . A2 E2 . . E2 D2 . . D2 A2 . . A2   E2 . . E2 E2 . . E2 A2 . E2 . A2 . . .`),
    arp: HDS.api.riff(['A4', 'F#4', 'D4', 'E4'], [0, 4, 7, 12]).map((n, i) => i % 4 === 1 ? n : null),
    drums: HDS.api.Dr(`k . h . s . h k . k h . s . h .`),
    leadType: 'square', leadVol: 0.06, bassType: 'triangle', bassVol: 0.3, arpType: 'sine', arpVol: 0.05 },
  bossMusic: { bpm: 158, swing: 0,
    lead: HDS.api.N(`E5 . G5 . E5 . B4 . C5 . B4 . A4 . G4 .   A4 . C5 . E5 . A5 . G5 . E5 . D5 . . .
                     C5 . E5 . G5 . C6 . B5 . G5 . E5 . G5 .   F#5 . D#5 . B4 . D#5 . E5 . . . B4 . . .`),
    bass: HDS.api.riff(['E1', 'A1', 'C2', 'B1'], [0, 12, 0, 12, 0, 12, 7, 12]),
    arp: null, drums: HDS.api.Dr(`kh . h k sh . h . kh k h . sh . h h`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.13, arpType: 'square', arpVol: 0 },
  enemies: {
    compte: { name: 'Compte pas encore créé', em: '👤', hp: 2, size: 36, score: 140, col: '#9C8FA8', atk: 'mdp', cd: [1.6, 2.3], noChair: true,
      say: ['Identifiant inconnu.', 'Je serai créé demain. Peut-être.', 'Mot de passe : à définir.'], kill: ['Compte créé ✔', 'Accès ouvert'], voice: 1.2 },
    badge: { name: 'Badge sans droits', em: '📛', hp: 3, size: 38, score: 200, col: '#CC3366', atk: 'badge', cd: [1.7, 2.4], noChair: true, spin: 1,
      say: ['Je n’ouvre que le local poubelles.', 'Bip. Refusé.', 'Mes droits sont en validation.'], kill: ['Droits accordés ✔', 'Porte ouverte'], voice: 1.1 },
    pcCommande: { name: 'PC « commandé il y a 3 semaines »', em: '📦', hp: 6, size: 46, score: 350, col: '#D9B98A', atk: 'attente', cd: [2, 2.7], tough: true, noChair: true,
      say: ['J’arrive ! (en mars)', 'Je suis en cours de préparation.', 'Il manque mon chargeur.'], kill: ['PC livré ✔', 'Déballé et installé'], voice: 0.85 },
    notifs: { name: 'Notification de bienvenue', em: '🔔', hp: 2, size: 36, score: 140, col: '#FBC303', atk: 'notif', cd: [1.5, 2.1], noChair: true,
      say: ['Bienvenue ! Changez votre mot de passe.', 'Formation obligatoire : 14 modules.'], kill: ['Notification lue ✔'], voice: 1.4 },
  },
  attacks: {
    mdp(e, api) { api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 205, '🔑', 20, { spin: 3 }); notif(api); },
    badge(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.55, 175, '⛔', 20); badgeRefuse(api); },
    attente(e, api) { const r = api.rand(0, 6); for (let i = 0; i < 8; i++) api.eShot(e.x, e.y, r + i / 8 * api.TAU, 115, '⏳', 18); api.SFX.ticket(); },
    notif(e, api) { api.fan(e.x, e.y + 10, Math.PI / 2, 4, 0.8, 170, '🔔', 18); notif(api); },
  },
  killLines: ['Accès créé ✔', 'Bienvenue !', 'Compte activé', 'Badge OK', 'PC installé', 'Session ouverte'],
  onUpdate(dt, api) {
    const bs = api.bullets;
    for (let i = 0; i < bs.length; i++) { const s = bs[i]; if (s.zz !== undefined) s.vx = Math.sin(api.time * 9 + s.zz) * 90; }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('MERCREDI 8H30', 'Niveau 26 — Le nouveau n’a pas de PC'));
    at(3, () => stream('compte', 6, 'L', 90, 0.3, 'swoop'));
    at(6, () => line('notifs', 5, 'down', { vy: 115 }));
    at(9, () => { spawn('badge', 120, -40, 'hover', { ty: 150, stay: 6 }); spawn('badge', 360, -40, 'hover', { ty: 190, stay: 6 }); });
    at(12, () => stream('stagiaire', 6, 'R', 110, 0.3, 'swoop'));
    at(15, () => stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'));
    at(18, () => spawn('pcCommande', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'weapon' }));
    at(20, () => banner('8H45', 'Il a un badge. Il n’ouvre rien.'));
    at(22, () => stream('compte', 6, 'R', 140, 0.3, 'swoop'));
    at(25, () => vform('notifs', 5, 'down', { vy: 120 }));
    at(28, () => { spawn('compta', 110, -40, 'dive', { ty: 170 }); spawn('compta', 370, -40, 'dive', { ty: 170 }); spawn('badge', 240, -80, 'hover', { ty: 140, stay: 6 }); });
    at(31, () => stream('commercial', 4, 'L', 90, 0.45, 'swoop'));
    at(34, () => line('compte', 5, 'sine', { vy: 90 }));
    at(37, () => { spawn('pcCommande', 130, -60, 'hover', { ty: 150, stay: 8 }); spawn('pcCommande', 350, -60, 'hover', { ty: 190, stay: 8, drop: 'battery' }); });
    at(40, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(43, () => stream('notifs', 6, 'L', 120, 0.3, 'swoop'));
    at(46, () => loopWave('compte', 5, 'L'));
    at(48, () => banner('9H30', 'On lui prête un vieux téléphone'));
    at(50, () => { spawn('badge', 90, -40, 'hover', { ty: 160, stay: 7 }); spawn('badge', 390, -40, 'hover', { ty: 160, stay: 7 }); spawn('manager', 240, -60, 'hover', { ty: 200, stay: 7, drop: 'life' }); });
    at(54, () => stream('stagiaire', 7, 'R', 90, 0.25, 'swoop'));
    at(57, () => spawn('pcCommande', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }));
    at(60, () => { stream('compte', 5, 'L', 100, 0.3, 'swoop'); stream('notifs', 4, 'R', 170, 0.4, 'swoop'); });
    at(64, () => { spawn('pcCommande', 110, -60, 'hover', { ty: 150, stay: 8 }); spawn('badge', 370, -60, 'hover', { ty: 170, stay: 8 }); });
    at(67, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(70, () => line('notifs', 5, 'sine', { vy: 85 }));
    at(72, () => banner('10H15', '14 modules de formation obligatoires'));
    at(74, () => { stream('compte', 6, 'L', 80, 0.25, 'swoop'); stream('compte', 6, 'R', 150, 0.25, 'swoop'); });
    at(78, () => { for (let i = 0; i < 5; i++) spawn('badge', 60 + i * 90, -40 - (i % 2) * 50, 'down', { vy: 125 }); });
    at(81, () => { spawn('pcCommande', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'bomb' }); spawn('notifs', 100, -60, 'hover', { ty: 190, stay: 7 }); spawn('notifs', 380, -60, 'hover', { ty: 190, stay: 7 }); });
    at(85, () => stream('commercial', 5, 'R', 100, 0.35, 'swoop'));
    at(88, () => { stream('urgent', 8, 'T', 0, 0.28, 'kamikaze'); line('stagiaire', 5, 'down', { vy: 135 }); });
    at(91.5, () => banner('10H45', 'Le téléphone de prêt sonne…'));
    at(4.5, () => stream('stagiaire', 4, 'R', 60, 0.3, 'swoop'));
    at(10.5, () => line('stagiaire', 4, 'down', { vy: 130 }));
    at(23.5, () => stream('stagiaire', 4, 'L', 70, 0.3, 'swoop'));
    at(33, () => line('stagiaire', 5, 'sine', { vy: 100 }));
    at(52.5, () => stream('urgent', 4, 'T', 0, 0.4, 'kamikaze'));
    at(62, () => line('stagiaire', 5, 'down', { vy: 135 }));
    at(76.5, () => stream('commercial', 4, 'L', 70, 0.4, 'swoop'));
    at(83.5, () => line('stagiaire', 5, 'down', { vy: 140 }));
  },
  warning: ['⚠ TÉLÉPHONE DE PRÊT ⚠', 'Modèle à clapet. Batterie : 3 jours. Indestructible.'],
  boss: {
    name: 'LE TÉLÉPHONE DE PRÊT',
    quote: 'J’ai survécu à tout. Même à la machine à laver.',
    intro: ['LE TÉLÉPHONE DE PRÊT', 'Modèle à clapet · antenne · 12 sonneries'],
    firstSay: 'Clac ! Bonjour, je suis votre téléphone provisoire.',
    hp: 520,
    look: { body: '#4A4F5C', trim: '#FBC303', seat: '#9C8FA8', seatLine: '#2C2F38', turret: '📱', turretBg: '#2F6FE0', props: ['📶', '🔋'], tie: null,
      heads: ['📞', '😏', '🤪'], dead: '📴',
      screen: ['1 BARRE', 'SMS : 47', 'SONNERIE 12'], screenBg: ['#B8E0A8', '#B8E0A8', '#CC3366'], screenFg: ['#1F3A16', '#1F3A16', '#fff'] },
    says: ['Pour écrire « bonjour », appuyez 9 fois.', 'Mémoire pleine : 50 SMS.', 'Ma batterie tient 3 jours. Moi, pour toujours.', 'Je n’ai pas d’appareil photo. Et alors ?', 'Changer la sonnerie ? Impossible.', 'Je capte mieux près de la fenêtre.', 'Clac. Clac. Clac.'],
    phaseLines: [null, ['PHASE 2', 'Mode vibreur activé', 'BZZZZT ! BZZZZT !'],
      ['PHASE 3', 'Sonnerie polyphonique maximale', 'TU-TU-TUDUDU-TU !']],
    phases: [
      [{ type: 'fan', em: '📶', n: 5, spread: 0.9, speed: 160, size: 22, cd: 1.5 },
       { type: 'custom', fn: smsRafale, cd: 2.0 },
       { type: 'ring', em: '🔔', n: 12, speed: 120, cd: 1.7, sfx: 'ring' }],
      [{ type: 'custom', fn: clapet, cd: 2.2 },
       { type: 'custom', fn: smsRafale, cd: 1.9 },
       { type: 'burst', em: '📞', n: 5, gap: 0.12, speed: 240, cd: 1.7 },
       { type: 'summon', enemy: 'notifs', pattern: 'kamikaze', offsets: [-90, 90], cd: 1.6 },
       { type: 'spiral', em: '💬', dur: 1.5, rate: 0.08, arms: 2, speed: 150, cd: 2 }],
      [{ type: 'beam', label: 'SONNERIE POLYPHONIQUE', em: '🎵', say: 'Attention… SONNERIE NUMÉRO 12 !', cd: 1.2 },
       { type: 'custom', fn: clapet, cd: 2.0 },
       { type: 'custom', fn: smsRafale, cd: 1.7 },
       { type: 'ring', em: '📶', n: 18, speed: 140, cd: 1.3 },
       { type: 'fan', em: '🔑', n: 9, spread: 1.6, speed: 185, size: 20, cd: 1.3 }],
    ],
    summon: { type: 'compte', from: 2, every: [8, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Batterie faible… Bienvenue au nouveau… clac.',
    clear: ['NOUVEAU ÉQUIPÉ ✔', 'PC, compte, badge : tout marche. Même le café.'],
    bonus: 35000,
  },
  report: {
    headline: 'Mercredi 11h : le nouveau a enfin un PC 💻',
    rows: [['Compte', 'Créé (mot de passe sur post-it : non)'], ['Badge', 'Ouvre enfin la cafétéria'], ['Téléphone de prêt', 'Rendu (il marche toujours)']],
    stars: 5,
    quote: '« Merci ! Et le Wi-Fi, c’est quoi le code ? »',
  },
});
