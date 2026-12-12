/* Niveau 29 — Jeudi 17h : la benne du vieux matériel (semaine 2) */
/* Bruitages : imprimante matricielle, modem qui se connecte, écran cathodique qui s'allume */
const matricielle = api => { for (let i = 0; i < 10; i++) api.tone(api.rand(380, 620), 0.025, 'square', 0.02, 0, i * 0.03); };
const modem = api => { api.tone(1650, 0.25, 'sine', 0.025); api.tone(2100, 0.2, 'square', 0.012, -300, 0.25); api.noise(0.35, 0.05, 3000, { type: 'highpass', f1: 2000, delay: 0.45 }); };
const cathodique = api => { api.tone(9000, 0.15, 'sine', 0.005); api.noise(0.2, 0.1, 400); };
/* Attaque originale « MAUVAIS CÂBLE » : quelqu'un débranche… tout clignote et des éclairs tombent */
function mauvaisCable(b, api) {
  const n = 7;
  for (let i = 0; i < n; i++) api.after(i * 0.1, () => api.eShot(40 + i * 66 + api.rand(-15, 15), -10, Math.PI / 2, 230, '⚡', 22));
  api.shake(0.4); api.SFX.alarm(); api.bossSay('Qui a débranché le câble gris ?!');
  return 2.3;
}
/* Attaque originale « PAPIER LISTING » : une bande de papier perforé qui ondule vers vous */
function listing(b, api) {
  for (let i = 0; i < 12; i++) { const s = api.eShot(b.x, b.y + 50 + i * 4, Math.PI / 2, 140, '📃', 18); s.lst = i; }
  matricielle(api); api.bossSay('Impression du rapport de 1994…');
  return 2.4;
}
HDS.registerLevel({
  id: 29,
  name: 'Jeudi 17h : la benne du vieux matériel',
  clock: { day: 'JEU', from: 17 * 60, to: 19 * 60 },
  bossAt: 96,
  difficulty: { hp: 2.4, bullet: 1.67 },
  scrollSpeed: 60,
  panic: {
    lines: ["On ne jette pas le serveur du fond !", "Ce PC contient la compta de 1998 !", "L'écran pèse 30 kilos !", "Personne ne sait ce que fait ce boîtier !", "On garde les disquettes, au cas où ?", "Le camion de recyclage est là !"],
    rings: ['bell', 'desk', 'busy', 'dtmf'],
  },
  bg: {
    floorType: 'entrepot',   // sol réel (voir FLOORS dans engine.html)
    floor: '#F5F6F2', floorAlt: '#E9EBE2',
    corridor: '#FFF4CF', line: '#FBC303',
    plan: [['benne', 'musee'], ['_', 'serveurMystere'], ['musee', 'benne'], ['serveurMystere', '_'], ['benne', 'serveurMystere'], ['musee', 'benne']],
    props: {
      benne(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.10)'; h.rr(x + 4, y + 14, 176, 200, 10); g.fill();
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#3D8C5A'; g.beginPath(); g.moveTo(x + 14, y + 90); g.lineTo(x + 162, y + 90); g.lineTo(x + 150, y + 190); g.lineTo(x + 26, y + 190); g.closePath(); g.fill();
        const j = ['📺', '🖨️', '💾', '⌨️', '📟', '🖱️'];
        for (let i = 0; i < 6; i++) h.em(j[i], x + 34 + i * 22, y + 80 - (i % 2) * 10, 20);
        h.label('DEEE ♻', x + 88, y + 150, '#fff', 12);
        h.label('BENNE DE RECYCLAGE', x + 88, y + 26, h.C.prune, 10);
      },
      musee(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#C9C3B5'; h.rr(x + 30, y + 50, 116, 90, 8); g.fill(); g.fillStyle = '#1C4A2A'; h.rr(x + 42, y + 60, 92, 66, 6); g.fill();
        h.label('C:\\> _', x + 88, y + 93, '#7DFF9B', 11);
        g.fillStyle = '#B9B3A6'; g.fillRect(x + 60, y + 140, 56, 12);
        h.label('« ÇA PEUT ENCORE SERVIR »', x + 88, y + 176, h.C.rose, 8);
        h.label('MUSÉE DU SERVICE', x + 88, y + 26, h.C.prune, 10);
      },
      serveurMystere(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#39424E'; h.rr(x + 54, y + 44, 68, 150, 4); g.fill();
        for (let i = 0; i < 6; i++) { g.fillStyle = '#56606D'; g.fillRect(x + 58, y + 52 + i * 22, 60, 16); g.fillStyle = i % 2 ? '#3DDC84' : '#FBC303'; g.fillRect(x + 62, y + 57 + i * 22, 4, 4); }
        g.fillStyle = '#FBC303'; g.save(); g.translate(x + 88, y + 120); g.rotate(-0.12); g.fillRect(-60, -11, 120, 22);
        g.fillStyle = h.C.texte; g.font = `800 8px ${h.F_UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NE PAS ÉTEINDRE (?)', 0, 0); g.restore();
        h.label('SERVEUR DU FOND', x + 88, y + 26, h.C.prune, 10);
      },
    },
    signs: [['RECYCLAGE', 140], ['30 KG', 540, '#CC3366'], ['NE PAS ÉTEINDRE', 930], ['DEEE ♻', 1280, '#3D8C5A']],
  },
  music: { bpm: 116, swing: 0.12,
    lead: HDS.api.N(`E4 . G4 . B4 . E5 . D5 . B4 . A4 . B4 .   C5 . . B4 . A4 . G4 F#4 . E4 . . . . .
                     E4 . G4 . B4 . E5 . F#5 . E5 . D5 . B4 .   C5 . A4 . F#4 . A4 . G4 . F#4 . E4 . . .`),
    bass: HDS.api.N(`E2 . . . E2 . B1 . E2 . . . E2 . B1 .   A1 . . . A1 . E2 . B1 . . . B1 . F#2 .
                     E2 . . . E2 . B1 . G2 . . . D2 . A1 .   A1 . . . B1 . . . E2 . B1 . E2 . . .`),
    arp: HDS.api.riff(['E4', 'A4', 'E4', 'B4'], [0, 3, 7, 12]).map((n, i) => i % 4 === 0 || i % 4 === 3 ? n : null),
    drums: HDS.api.Dr(`k . . h s . h . k . k h s . . h`),
    leadType: 'square', leadVol: 0.06, bassType: 'square', bassVol: 0.08, arpType: 'triangle', arpVol: 0.05 },
  bossMusic: { bpm: 150, swing: 0,
    lead: HDS.api.N(`E5 . E5 . E5 . D5 . E5 . G5 . F#5 . D5 .   B4 . B4 . B4 . A4 . B4 . D5 . C#5 . A4 .
                     C5 . E5 . G5 . E5 . F#5 . A5 . G5 . E5 .   D#5 . F#5 . B5 . F#5 . E5 . . . B4 . . .`),
    bass: HDS.api.riff(['E1', 'B1', 'C2', 'B1'], [0, 0, 12, 0, 0, 12, 0, 12]),
    arp: null, drums: HDS.api.Dr(`k . h k s . h . k k h . s . s h`),
    leadType: 'sawtooth', leadVol: 0.045, bassType: 'square', bassVol: 0.09, arpType: 'square', arpVol: 0 },
  enemies: {
    crt: { name: 'Écran cathodique de 30 kg', em: '📺', hp: 9, size: 50, score: 500, col: '#6B7C8F', atk: 'cathode', cd: [2.1, 2.9], tough: true, noChair: true,
      say: ['Je pèse 30 kilos. Bon courage.', 'Bzzzzz… (sifflement aigu)', 'J’affiche 256 couleurs !'], kill: ['Recyclé ✔', 'Direction la benne'], voice: 0.7 },
    matricielle: { name: 'Imprimante matricielle', em: '🖨️', hp: 5, size: 44, score: 300, col: '#9C9279', atk: 'matrice', cd: [1.9, 2.6], noChair: true,
      say: ['Griiit-griiit-griiit…', 'J’imprime le rapport de 1994.', 'Papier listing chargé !'], kill: ['Dernière ligne imprimée ✔'], voice: 0.9 },
    disquette: { name: 'Disquette « au cas où »', em: '💾', hp: 2, size: 34, score: 140, col: '#2F6FE0', atk: 'disk', cd: [1.5, 2.1], noChair: true, spin: 3,
      say: ['1,44 Mo de pure puissance !', 'Disque 3 sur 12.'], kill: ['Formatée ✔'], voice: 1.4 },
    terminal: { name: 'Vieux terminal', em: '📟', hp: 3, size: 38, score: 200, col: '#3D8C5A', atk: 'modem', cd: [1.7, 2.4], noChair: true,
      say: ['Connexion en cours… 56 kbit/s.', 'Tapez 36… quelque chose.'], kill: ['Déconnecté ✔'], voice: 1.1 },
  },
  attacks: {
    cathode(e, api) { api.fan(e.x, e.y + 16, Math.PI / 2, 5, 1.0, 150, '🟩', 20); cathodique(api); },
    matrice(e, api) { for (let i = 0; i < 4; i++) api.after(i * 0.1, () => api.eShot(e.x + (i - 1.5) * 12, e.y + 14, Math.PI / 2, 190, '📃', 18)); matricielle(api); },
    disk(e, api) { api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 215, '💾', 18, { spin: 6 }); api.SFX.mail(); },
    modem(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.5, 175, '📶', 18); modem(api); },
  },
  killLines: ['Recyclé ♻', 'Direction la benne', 'Données effacées', 'Démonté', 'Pièce de musée', 'Adieu, vieil ami'],
  onUpdate(dt, api) {
    const bs = api.bullets;
    for (let i = 0; i < bs.length; i++) { const s = bs[i]; if (s.lst !== undefined) s.vx = Math.sin(api.time * 4 + s.lst * 0.5) * 110; }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('JEUDI 17H00', 'Niveau 29 — La benne du vieux matériel'));
    at(3, () => stream('disquette', 7, 'L', 90, 0.28, 'swoop'));
    at(6, () => line('terminal', 4, 'down', { vy: 115 }));
    at(9, () => { spawn('matricielle', 120, -40, 'hover', { ty: 150, stay: 6 }); spawn('matricielle', 360, -40, 'hover', { ty: 190, stay: 6 }); });
    at(12, () => stream('stagiaire', 6, 'R', 110, 0.3, 'swoop'));
    at(15, () => stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'));
    at(18, () => spawn('crt', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'weapon' }));
    at(20, () => banner('17H15', 'L’écran pèse 30 kg. Bon courage.'));
    at(22, () => stream('disquette', 7, 'R', 140, 0.28, 'swoop'));
    at(25, () => vform('terminal', 5, 'down', { vy: 120 }));
    at(28, () => { spawn('compta', 110, -40, 'dive', { ty: 170 }); spawn('compta', 370, -40, 'dive', { ty: 170 }); spawn('matricielle', 240, -80, 'hover', { ty: 140, stay: 6 }); });
    at(31, () => stream('commercial', 4, 'L', 90, 0.45, 'swoop'));
    at(34, () => line('disquette', 6, 'sine', { vy: 90 }));
    at(37, () => { spawn('crt', 130, -60, 'hover', { ty: 150, stay: 8 }); spawn('crt', 350, -60, 'hover', { ty: 190, stay: 8, drop: 'battery' }); });
    at(40, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(43, () => stream('terminal', 5, 'L', 120, 0.3, 'swoop'));
    at(46, () => loopWave('disquette', 5, 'L'));
    at(48, () => banner('17H45', 'Le serveur du fond fait un bruit'));
    at(50, () => { spawn('matricielle', 90, -40, 'hover', { ty: 160, stay: 7 }); spawn('matricielle', 390, -40, 'hover', { ty: 160, stay: 7 }); spawn('manager', 240, -60, 'hover', { ty: 200, stay: 7, drop: 'life' }); });
    at(54, () => stream('stagiaire', 7, 'R', 90, 0.25, 'swoop'));
    at(57, () => spawn('crt', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }));
    at(60, () => { stream('disquette', 6, 'L', 100, 0.28, 'swoop'); stream('terminal', 4, 'R', 170, 0.4, 'swoop'); });
    at(64, () => { spawn('crt', 110, -60, 'hover', { ty: 150, stay: 8 }); spawn('matricielle', 370, -60, 'hover', { ty: 170, stay: 8 }); });
    at(67, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(70, () => line('terminal', 5, 'sine', { vy: 85 }));
    at(72, () => banner('18H20', 'Personne ne sait ce qu’il fait'));
    at(74, () => { stream('disquette', 7, 'L', 80, 0.22, 'swoop'); stream('disquette', 7, 'R', 150, 0.22, 'swoop'); });
    at(78, () => { for (let i = 0; i < 5; i++) spawn('terminal', 60 + i * 90, -40 - (i % 2) * 50, 'down', { vy: 125 }); });
    at(81, () => { spawn('crt', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'bomb' }); spawn('matricielle', 100, -60, 'hover', { ty: 190, stay: 7 }); spawn('matricielle', 380, -60, 'hover', { ty: 190, stay: 7 }); });
    at(85, () => stream('commercial', 5, 'R', 100, 0.35, 'swoop'));
    at(88, () => { stream('urgent', 8, 'T', 0, 0.28, 'kamikaze'); line('stagiaire', 5, 'down', { vy: 135 }); });
    at(92, () => banner('18H45', 'On va devoir l’éteindre…'));
    at(4.5, () => stream('stagiaire', 4, 'R', 60, 0.3, 'swoop'));
    at(10.5, () => line('stagiaire', 4, 'down', { vy: 130 }));
    at(23.5, () => stream('stagiaire', 4, 'L', 70, 0.3, 'swoop'));
    at(33, () => line('stagiaire', 5, 'sine', { vy: 100 }));
    at(52.5, () => stream('urgent', 4, 'T', 0, 0.4, 'kamikaze'));
    at(62, () => line('stagiaire', 5, 'down', { vy: 135 }));
    at(76.5, () => stream('commercial', 4, 'L', 70, 0.4, 'swoop'));
    at(83.5, () => line('stagiaire', 5, 'down', { vy: 140 }));
  },
  warning: ['⚠ SERVEUR NON IDENTIFIÉ ⚠', 'Si on l’éteint, tout s’arrête. Personne ne sait pourquoi.'],
  boss: {
    name: 'LE SERVEUR DU FOND',
    quote: 'Ne m’éteignez pas. Vous ne savez pas ce que je fais.',
    intro: ['LE SERVEUR DU FOND', 'En service depuis 1997 · fonction : inconnue'],
    firstSay: 'Uptime : 9 862 jours. Ne touchez à rien.',
    hp: 560,
    look: { body: '#39424E', trim: '#FBC303', seat: '#6B7C8F', seatLine: '#22282F', turret: '🗄️', turretBg: '#6B7C8F', props: ['📺', '💾'], tie: null,
      heads: ['🤖', '😠', '👾'], dead: '💤',
      screen: ['UPTIME 9862 J', 'ERREUR 0x0042', 'NE PAS ÉTEINDRE'], screenBg: ['#1C4A2A', '#1C4A2A', '#CC3366'], screenFg: ['#7DFF9B', '#7DFF9B', '#fff'] },
    says: ['Je fais tourner… quelque chose.', 'Mon disque dur a 27 ans.', 'Le mot de passe est sur un post-it. Derrière moi.', 'Si vous m’éteignez, la paie s’arrête. Peut-être.', 'Je parle encore à un fax.', 'Mon ventilateur a des opinions.', 'Je redémarre en 45 minutes.'],
    phaseLines: [null, ['PHASE 2', 'Le serveur se défend', 'Accès refusé. Depuis 1997.'],
      ['PHASE 3', 'Mode sans échec', 'JE SUIS INDISPENSABLE !']],
    phases: [
      [{ type: 'fan', em: '💾', n: 5, spread: 0.9, speed: 160, size: 22, cd: 1.5 },
       { type: 'custom', fn: listing, cd: 2.4 },
       { type: 'ring', em: '📃', n: 12, speed: 120, cd: 1.7, sfx: 'printer' }],
      [{ type: 'custom', fn: mauvaisCable, cd: 2.3 },
       { type: 'custom', fn: listing, cd: 2.2 },
       { type: 'burst', em: '⚡', n: 5, gap: 0.12, speed: 240, cd: 1.7 },
       { type: 'summon', enemy: 'disquette', pattern: 'kamikaze', offsets: [-90, 90], cd: 1.6 },
       { type: 'spiral', em: '💾', dur: 1.5, rate: 0.08, arms: 2, speed: 150, cd: 2 }],
      [{ type: 'beam', label: 'FAISCEAU CATHODIQUE', em: '📺', say: 'Préchauffage du tube… TERMINÉ !', cd: 1.2 },
       { type: 'custom', fn: mauvaisCable, cd: 2.0 },
       { type: 'custom', fn: listing, cd: 2.0 },
       { type: 'ring', em: '⚡', n: 18, speed: 140, cd: 1.3 },
       { type: 'fan', em: '🟩', n: 9, spread: 1.6, speed: 185, size: 20, cd: 1.3 }],
    ],
    summon: { type: 'terminal', from: 2, every: [8, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Arrêt du système… Il était temps.',
    clear: ['SERVEUR ÉTEINT ✔', 'Rien ne s’est arrêté. Il ne faisait rien.'],
    bonus: 37000,
  },
  report: {
    headline: 'Jeudi 19h : la benne est pleine ♻',
    rows: [['Matériel recyclé', '1,2 tonne'], ['Écrans de 30 kg', 'Portés à deux'], ['Serveur du fond', 'Éteint. Rien n’a cassé.']],
    stars: 5,
    quote: '« On garde juste les disquettes. Pour la déco. »',
  },
});
