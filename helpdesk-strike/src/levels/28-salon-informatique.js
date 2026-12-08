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
        g.fillStyle = 'rgba(51,51,51,.10)'; h.rr(x + 4, y + 14, 176, 200, 10); g.fill();
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#CC3366'; h.rr(x + 16, y + 40, 144, 34, 6); g.fill();
        h.label('SOLUTION 360° CLOUD IA', x + 88, y + 57, '#fff', 8);
        g.fillStyle = '#F3E5EE'; h.rr(x + 26, y + 120, 124, 50, 6); g.fill();
        h.em('🖊️', x + 50, y + 140, 18); h.em('👜', x + 88, y + 140, 18); h.em('🍬', x + 126, y + 140, 18); h.em('🧑‍💼', x + 88, y + 100, 26);
        h.label('STAND ' + (1 + Math.floor(h.R() * 60)), x + 88, y + 26, h.C.prune, 10);
      },
      stand2(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#2F6FE0'; h.rr(x + 16, y + 40, 144, 34, 6); g.fill();
        h.label('DISRUPTEZ VOS TICKETS', x + 88, y + 57, '#fff', 8);
        g.fillStyle = '#2B2B2B'; h.rr(x + 44, y + 86, 88, 56, 4); g.fill(); g.fillStyle = '#2F6FE0'; g.fillRect(x + 48, y + 90, 80, 48);
        h.label(':(', x + 88, y + 114, '#fff', 14);
        h.em('🎈', x + 30, y + 170, 18); h.em('🎈', x + 146, y + 170, 18);
        h.label('DÉMO EN DIRECT', x + 88, y + 26, h.C.prune, 10);
      },
      scene(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#973A73'; g.fillRect(x + 10, y + 40, 156, 60);
        h.label('CONFÉRENCE : L’AVENIR DU TICKET', x + 88, y + 70, '#fff', 7);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { g.fillStyle = '#E3D5DE'; g.beginPath(); g.arc(x + 26 + c * 25, y + 122 + r * 26, 8, 0, h.TAU); g.fill(); }
        h.em('🎤', x + 88, y + 108, 16);
        h.label('GRANDE SALLE', x + 88, y + 26, h.C.prune, 10);
      },
    },
    signs: [['SALON IT 2026', 140], ['GOODIES', 540, '#CC3366'], ['DÉMO À 11H', 930], ['SORTIE ?', 1280, '#973A73']],
  },
  music: { bpm: 126, swing: 0.06,
    lead: HDS.api.N(`C5 . E5 . G5 . C6 . B5 . G5 . A5 . G5 .   F5 . A5 . C6 . A5 . G5 . E5 . D5 . . .
                     E5 . G5 . B5 . G5 . A5 . F5 . D5 . F5 .   E5 . D5 . C5 . G4 . C5 . . . . . . .`),
    bass: HDS.api.N(`C2 . C3 . C2 . C3 . A1 . A2 . A1 . A2 .   F1 . F2 . F1 . F2 . G1 . G2 . G1 . G2 .
                     E2 . E3 . E2 . E3 . D2 . D3 . D2 . D3 .   G1 . G2 . G1 . G2 . C2 . C3 . C2 . . .`),
    arp: HDS.api.riff(['C5', 'A4', 'F4', 'G4'], [0, 4, 7, 12]).map((n, i) => i % 2 ? null : n),
    drums: HDS.api.Dr(`k . h . s . h . k . h . s . h h`),
    leadType: 'square', leadVol: 0.06, bassType: 'triangle', bassVol: 0.3, arpType: 'sine', arpVol: 0.05 },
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
