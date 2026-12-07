/* Niveau 31 — Vendredi 16h59 : le ticket « urgent » de la dernière minute (grand final de la semaine 2) */
/* Bruitages : tic-tac, alarme de fin de semaine, cloche de 17h */
const tictac = api => { api.tone(1800, 0.015, 'square', 0.02); api.tone(1500, 0.015, 'square', 0.02, 0, 0.25); };
const cloche = api => { [523, 659, 784, 1046].forEach((f, i) => api.tone(f, 0.6, 'sine', 0.05, 0, i * 0.15)); };
/* Attaque originale « TICKET QUI SE DÉDOUBLE » : chaque ticket lancé se scinde en deux en cours de route */
function dedouble(b, api) {
  for (let i = 0; i < 5; i++) { const s = api.eShot(b.x + (i - 2) * 40, b.y + 50, Math.PI / 2, 140, '🎫', 22); s.split = 1; }
  api.SFX.ticket(); api.bossSay('Ticket dupliqué ! Et re-dupliqué !');
  return 2.2;
}
/* Attaque originale « COMPTE À REBOURS » : une horloge de tickets qui tourne autour du boss */
function compteRebours(b, api) {
  const r0 = api.rand(0, 6);
  for (let k = 0; k < 3; k++) api.after(k * 0.35, () => { for (let i = 0; i < 12; i++) api.eShot(b.x, b.y + 20, r0 + k * 0.13 + i / 12 * api.TAU, 125 + k * 15, i % 3 ? '🎫' : '⏰', 18); tictac(api); });
  api.bossSay('Plus que 60 secondes avant le week-end !');
  return 2.6;
}
HDS.registerLevel({
  id: 31,
  name: 'Vendredi 16h59 : le ticket de dernière minute',
  clock: { day: 'VEN', from: 16 * 60 + 30, to: 16 * 60 + 59 },
  bossAt: 98,
  difficulty: { hp: 2.55, bullet: 1.75 },
  scrollSpeed: 64,
  panic: {
    lines: ["C'est urgent, c'est pour hier !", "Juste une petite question avant de partir !", "Mon PC fait un bruit bizarre depuis lundi !", "Vous partez déjà ?", "Ça peut pas attendre lundi !", "Il est 16h59, vous êtes encore là ?"],
    rings: ['bell', 'desk', 'mobile', 'dtmf', 'busy', 'fax', 'notif', 'vibrate', 'hold'],
    lead: 16,
  },
  bg: {
    floor: '#FAF5F7', floorAlt: '#F3E5EE',
    corridor: '#FFF4CF', line: '#FBC303',
    plan: [['horloge', 'portemanteau'], ['_', 'pileTickets'], ['portemanteau', 'horloge'], ['pileTickets', '_'], ['horloge', 'pileTickets'], ['portemanteau', 'horloge']],
    props: {
      horloge(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.10)'; h.rr(x + 4, y + 14, 176, 200, 10); g.fill();
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 88, y + 110, 62, 0, h.TAU); g.fill(); g.strokeStyle = h.C.prune; g.lineWidth = 5; g.stroke();
        g.fillStyle = h.C.prune; for (let k = 0; k < 12; k++) { const a = k / 12 * h.TAU; g.fillRect(x + 88 + Math.cos(a) * 50 - 2, y + 110 + Math.sin(a) * 50 - 2, 4, 4); }
        g.strokeStyle = '#333'; g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 88, y + 110); g.lineTo(x + 82, y + 82); g.stroke();
        g.lineWidth = 3; g.beginPath(); g.moveTo(x + 88, y + 110); g.lineTo(x + 84, y + 60); g.stroke(); g.lineCap = 'butt';
        h.label('16H59', x + 88, y + 194, h.C.rose, 12);
        h.label('HORLOGE DU SERVICE', x + 88, y + 26, h.C.prune, 10);
      },
      portemanteau(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#8A6440'; g.fillRect(x + 84, y + 50, 8, 140); g.fillRect(x + 60, y + 184, 56, 8);
        h.em('🧥', x + 64, y + 80, 30); h.em('🎒', x + 112, y + 96, 26); h.em('🔑', x + 88, y + 160, 16);
        h.label('PRÊT À PARTIR', x + 88, y + 26, h.C.prune, 10);
      },
      pileTickets(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        for (let i = 0; i < 9; i++) { g.save(); g.translate(x + 88 + (h.R() - 0.5) * 30, y + 180 - i * 15); g.rotate((h.R() - 0.5) * 0.3);
          g.fillStyle = ['#FFFBEA', '#FDE7B0', '#FFE0E8'][i % 3]; g.fillRect(-50, -8, 100, 16); g.strokeStyle = '#C9B98A'; g.strokeRect(-50, -8, 100, 16); g.restore(); }
        h.label('« URGENT » × 47', x + 88, y + 26, h.C.rose, 10);
      },
    },
    signs: [['16H59', 140, '#CC3366'], ['VOUS PARTEZ DÉJÀ ?', 540], ['C’EST POUR HIER', 930, '#973A73'], ['WEEK-END →', 1280]],
  },
  music: { bpm: 150, swing: 0,
    lead: HDS.api.N(`E5 . E5 . G5 . A5 . B5 . A5 . G5 . E5 .   D5 . D5 . F#5 . G5 . A5 . G5 . F#5 . D5 .
                     C5 . E5 . G5 . C6 . B5 . G5 . A5 . F#5 .   G5 . F#5 . E5 . D5 . E5 . . . B4 . . .`),
    bass: HDS.api.N(`E2 . E3 . E2 . E3 . E2 . E3 . E2 . B1 .   D2 . D3 . D2 . D3 . D2 . D3 . D2 . A1 .
                     C2 . C3 . C2 . C3 . D2 . D3 . D2 . D3 .   E2 . E3 . B1 . B2 . E2 . E3 . E2 . . .`),
    arp: HDS.api.riff(['E4', 'D4', 'C4', 'B3'], [0, 7, 12, 7]).map((n, i) => i % 2 ? null : n),
    drums: HDS.api.Dr(`k . h k s . h . k k h . s . h h`),
    leadType: 'square', leadVol: 0.065, bassType: 'triangle', bassVol: 0.3, arpType: 'square', arpVol: 0.03 },
  bossMusic: { bpm: 176, swing: 0,
    lead: HDS.api.N(`E5 . G5 . B5 . E6 . D6 . B5 . G5 . B5 .   C6 . B5 . A5 . G5 . F#5 . G5 . A5 . . .
                     A5 . C6 . E6 . C6 . B5 . G5 . E5 . G5 .   F#5 . A5 . D#5 . F#5 . E5 . . . B4 . . .`),
    bass: HDS.api.riff(['E1', 'C2', 'A1', 'B1'], [0, 12, 0, 12, 0, 12, 7, 12]),
    arp: null, drums: HDS.api.Dr(`kh . hk h sh . hk h kh . hk h sh k sh h`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.13, arpType: 'square', arpVol: 0 },
  enemies: {
    ticket: { name: 'Ticket « urgent »', em: '🎫', hp: 3, size: 38, score: 200, col: '#CC3366', atk: 'urgence', cd: [1.6, 2.3], noChair: true,
      say: ['C’est pour hier !', 'Priorité absolue (comme les 46 autres).', 'Ça prend 2 minutes. Promis.'],
      kill: ['Ticket clos ✔'],
      onDeath(e, api) { if (!e.copy && api.rand(0, 1) < 0.5) for (const dx of [-24, 24]) { const c = api.spawn('ticketBis', e.x + dx, e.y, 'down', { vy: 140 }); if (c) c.copy = true; } } },
    ticketBis: { name: 'Copie du ticket', em: '🎟️', hp: 1, size: 30, score: 60, col: '#FBC303', atk: null, noChair: true,
      say: ['Moi aussi je suis urgent !'], kill: ['Doublon fermé ✔'], voice: 1.5 },
    horloge: { name: 'Horloge de 16h59', em: '⏰', hp: 6, size: 46, score: 350, col: '#973A73', atk: 'tictac', cd: [1.9, 2.6], tough: true, noChair: true,
      say: ['Tic… tac… presque…', 'Encore une minute !', 'Je retarde un peu, exprès.'], kill: ['17h00 ✔'], voice: 0.9 },
    relance: { name: 'Relance automatique', em: '📨', hp: 2, size: 36, score: 140, col: '#2F6FE0', atk: 'relance', cd: [1.5, 2.1], noChair: true,
      say: ['Relance n°4 : des nouvelles ?', 'Je me permets de vous relancer.'], kill: ['Répondu ✔'], voice: 1.2 },
    retardataire: { name: 'Collègue « juste une question »', em: '🙋', hp: 4, size: 42, score: 250, col: '#FBC303', atk: 'question', cd: [1.8, 2.5],
      say: ['Juste une petite question…', 'Vous partez déjà ?', 'Ça prend deux secondes !'], kill: ['Question réglée ✔', 'À lundi !'], voice: 1.05 },
  },
  attacks: {
    urgence(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.5, 185, '❗', 18); api.SFX.ticket(); },
    tictac(e, api) { const r = api.rand(0, 6); for (let i = 0; i < 8; i++) api.eShot(e.x, e.y, r + i / 8 * api.TAU, 120, '⏰', 18); tictac(api); },
    relance(e, api) { api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 150, '📨', 18, { homing: 1.1 }); api.SFX.mail(); },
    question(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.6, 170, '❓', 20); api.SFX.grumble(); },
  },
  killLines: ['Ticket clos ✔', 'Résolu avant 17h', 'Bon week-end !', 'Relance traitée', 'À lundi', 'Priorité gérée'],
  onUpdate(dt, api) {
    const bs = api.bullets;
    for (let i = 0; i < bs.length; i++) {
      const s = bs[i];
      if (s.split === 1) { s.age = (s.age || 0) + dt; if (s.age > 0.8) { s.split = 2; api.eShot(s.x, s.y, Math.PI / 2 + 0.35, 150, '🎫', 18); api.eShot(s.x, s.y, Math.PI / 2 - 0.35, 150, '🎫', 18); } }
    }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('VENDREDI 16H30', 'Niveau 31 — Le ticket de la dernière minute'));
    at(3, () => stream('ticket', 6, 'L', 90, 0.3, 'swoop'));
    at(6, () => line('relance', 5, 'down', { vy: 120 }));
    at(9, () => { spawn('retardataire', 120, -40, 'hover', { ty: 150, stay: 6 }); spawn('retardataire', 360, -40, 'hover', { ty: 190, stay: 6 }); });
    at(12, () => stream('stagiaire', 6, 'R', 110, 0.28, 'swoop'));
    at(15, () => stream('urgent', 6, 'T', 0, 0.35, 'kamikaze'));
    at(18, () => spawn('horloge', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'weapon' }));
    at(20, () => banner('16H40', '« Juste une petite question… »'));
    at(22, () => stream('ticket', 6, 'R', 140, 0.3, 'swoop'));
    at(25, () => vform('relance', 6, 'down', { vy: 125 }));
    at(28, () => { spawn('manager', 110, -40, 'dive', { ty: 170 }); spawn('compta', 370, -40, 'dive', { ty: 170 }); spawn('retardataire', 240, -80, 'hover', { ty: 140, stay: 6 }); });
    at(31, () => stream('commercial', 5, 'L', 90, 0.4, 'swoop'));
    at(34, () => line('ticket', 5, 'sine', { vy: 95 }));
    at(37, () => { spawn('horloge', 130, -60, 'hover', { ty: 150, stay: 8 }); spawn('horloge', 350, -60, 'hover', { ty: 190, stay: 8, drop: 'battery' }); });
    at(40, () => stream('urgent', 8, 'T', 0, 0.28, 'kamikaze'));
    at(43, () => stream('relance', 6, 'L', 120, 0.28, 'swoop'));
    at(46, () => loopWave('ticket', 5, 'L'));
    at(48, () => banner('16H50', 'Le manteau est déjà sur le dos'));
    at(50, () => { spawn('retardataire', 90, -40, 'hover', { ty: 160, stay: 7 }); spawn('retardataire', 390, -40, 'hover', { ty: 160, stay: 7 }); spawn('accueil', 240, -60, 'hover', { ty: 200, stay: 7, drop: 'life' }); });
    at(54, () => stream('stagiaire', 7, 'R', 90, 0.24, 'swoop'));
    at(57, () => spawn('horloge', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }));
    at(60, () => { stream('ticket', 6, 'L', 100, 0.28, 'swoop'); stream('relance', 5, 'R', 170, 0.35, 'swoop'); });
    at(64, () => { spawn('horloge', 110, -60, 'hover', { ty: 150, stay: 8 }); spawn('retardataire', 370, -60, 'hover', { ty: 170, stay: 8 }); });
    at(67, () => stream('urgent', 8, 'T', 0, 0.26, 'kamikaze'));
    at(70, () => line('relance', 6, 'sine', { vy: 90 }));
    at(72, () => banner('16H55', '47 tickets « urgents » ouverts'));
    at(74, () => { stream('ticket', 7, 'L', 80, 0.22, 'swoop'); stream('ticket', 7, 'R', 150, 0.22, 'swoop'); });
    at(78, () => { for (let i = 0; i < 5; i++) spawn('retardataire', 60 + i * 90, -40 - (i % 2) * 50, 'down', { vy: 130 }); });
    at(81, () => { spawn('horloge', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'bomb' }); spawn('ticket', 100, -60, 'hover', { ty: 190, stay: 7 }); spawn('ticket', 380, -60, 'hover', { ty: 190, stay: 7 }); });
    at(85, () => stream('commercial', 6, 'R', 100, 0.3, 'swoop'));
    at(88, () => { stream('urgent', 9, 'T', 0, 0.24, 'kamikaze'); line('stagiaire', 6, 'down', { vy: 140 }); });
    at(93, () => banner('16H59', 'IL ARRIVE…', '#CC3366'));
    at(4.5, () => stream('stagiaire', 5, 'R', 60, 0.28, 'swoop'));
    at(10.5, () => line('stagiaire', 5, 'down', { vy: 135 }));
    at(23.5, () => stream('stagiaire', 5, 'L', 70, 0.28, 'swoop'));
    at(33, () => line('stagiaire', 6, 'sine', { vy: 105 }));
    at(52.5, () => stream('urgent', 5, 'T', 0, 0.35, 'kamikaze'));
    at(62, () => line('stagiaire', 6, 'down', { vy: 140 }));
    at(76.5, () => stream('commercial', 5, 'L', 70, 0.35, 'swoop'));
    at(83.5, () => line('stagiaire', 6, 'down', { vy: 145 }));
  },
  warning: ['⚠ TICKET « C’EST POUR HIER » ⚠', '16h59. Le dernier ticket de la semaine. Le pire.'],
  boss: {
    name: 'LE TICKET « C’EST POUR HIER »',
    quote: 'Priorité : critique. Description : « ça marche pas ».',
    intro: ['LE TICKET « C’EST POUR HIER »', 'Ouvert à 16h59 · Priorité : MAXIMALE'],
    firstSay: 'Bonjour, c’est urgent. Ça marche pas. Merci.',
    hp: 600,
    look: { body: '#CC3366', trim: '#FBC303', seat: '#973A73', seatLine: '#6E2754', turret: '🎫', turretBg: '#FBC303', props: ['⏰', '📨'], tie: '#FBC303',
      heads: ['😤', '🤬', '👹'], dead: '😴',
      screen: ['PRIORITÉ : HAUTE', 'PRIORITÉ : URGENTE', 'C’EST POUR HIER'], screenBg: ['#fff', '#FFF4CF', '#CC3366'], screenFg: ['#CC3366', '#CC3366', '#fff'] },
    says: ['Capture d’écran ? Non. Pourquoi ?', 'Ça marchait lundi. Je crois.', 'Le Directeur est en copie.', 'Il me le faut avant 17h. Hier.', 'J’ai déjà redémarré. Deux fois. Hier.', 'Vous pouvez venir maintenant ?', 'Je pars en week-end, débrouillez-vous !'],
    phaseLines: [null, ['PHASE 2', 'Le ticket se duplique', 'Je me suis renvoyé à moi-même !'],
      ['PHASE 3', '16h59 et 59 secondes', 'ÇA NE PEUT PAS ATTENDRE LUNDI !']],
    phases: [
      [{ type: 'fan', em: '🎫', n: 5, spread: 0.9, speed: 165, size: 22, cd: 1.4 },
       { type: 'custom', fn: dedouble, cd: 2.2 },
       { type: 'ring', em: '❗', n: 14, speed: 125, cd: 1.6, sfx: 'ticket' }],
      [{ type: 'custom', fn: compteRebours, cd: 2.4 },
       { type: 'custom', fn: dedouble, cd: 2.0 },
       { type: 'burst', em: '📨', n: 6, gap: 0.11, speed: 245, cd: 1.6 },
       { type: 'summon', enemy: 'ticket', pattern: 'kamikaze', offsets: [-90, 90], cd: 1.5 },
       { type: 'spiral', em: '🎫', dur: 1.6, rate: 0.07, arms: 3, speed: 155, cd: 2 }],
      [{ type: 'beam', label: 'URGENT URGENT URGENT', em: '❗', say: 'C’EST… POUR… HIER !!!', cd: 1.1 },
       { type: 'custom', fn: compteRebours, cd: 2.2 },
       { type: 'custom', fn: dedouble, cd: 1.8 },
       { type: 'ring', em: '⏰', n: 20, speed: 145, cd: 1.2 },
       { type: 'fan', em: '🎫', n: 11, spread: 1.8, speed: 195, size: 20, cd: 1.1 }],
    ],
    summon: { type: 'relance', from: 2, every: [7, 4.5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Ah… en fait c’était débranché. Bon week-end !',
    clear: ['17H00 : BON WEEK-END ! ✔', 'C’était débranché. Toute l’équipe peut partir.'],
    bonus: 45000,
  },
  report: {
    headline: 'Vendredi 17h00 : la semaine est finie 🎉',
    rows: [['Tickets « urgents »', '47 clos (dont 46 pas urgents)'], ['Le dernier ticket', 'C’était débranché'], ['Week-end', 'Mérité']],
    stars: 5,
    quote: "« Merci Martin, Gazeur, Doudou, Dub's, RogerKool, Gillin et El Director. À lundi ! »",
  },
});
