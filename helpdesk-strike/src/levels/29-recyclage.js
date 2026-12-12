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
        h.roomFloor(x + 4, y + 30, 168, 178, '#7E807B');   // l'aire bétonnée
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 20, y + 62, 144, 128);
        g.fillStyle = '#3D8C5A'; g.fillRect(x + 16, y + 58, 144, 128);   // la benne, vue d'en haut
        g.fillStyle = '#2E6E46'; for (let k = 0; k < 6; k++) g.fillRect(x + 16 + k * 28, y + 58, 4, 128);
        g.fillStyle = '#26402F'; g.fillRect(x + 26, y + 68, 124, 108);
        const j = ['📺', '🖨️', '💾', '⌨️', '📟', '🖱️', '💿', '🔌'];
        for (let i = 0; i < 8; i++) h.em(j[i], x + 44 + (i % 4) * 30, y + 88 + Math.floor(i / 4) * 34 + (i % 2) * 6, 20);
        plate(g, h, 'DEEE ♻', x + 88, y + 162, '#2E6E46', 11);
        plate(g, h, 'BENNE DE RECYCLAGE', x + 88, y + 38, h.C.prune);
      },
      musee(g, x, y, h) {
        h.room(x, y, { floor: 'tile', name: 'MUSÉE DU SERVICE', col: h.C.prune });
        h.table(x + 88, y + 94, 128, 86, 'rect', '#E6E2DA');   // la vitrine
        g.fillStyle = '#C9C3B5'; h.rr(x + 40, y + 60, 96, 60, 6); g.fill(); g.fillStyle = '#1C4A2A'; h.rr(x + 50, y + 68, 76, 42, 4); g.fill();
        h.label('C:\\> _', x + 88, y + 89, '#7DFF9B', 11);
        g.fillStyle = '#B9B3A6'; g.fillRect(x + 60, y + 122, 56, 8);
        g.strokeStyle = '#B03A4A'; g.lineWidth = 3; g.beginPath();   // le cordon de musée
        g.moveTo(x + 24, y + 156); g.quadraticCurveTo(x + 44, y + 168, x + 64, y + 156); g.moveTo(x + 112, y + 156); g.quadraticCurveTo(x + 132, y + 168, x + 152, y + 156); g.stroke();
        for (const px of [24, 64, 112, 152]) potelet(g, x + px, y + 156);
        plate(g, h, '« ÇA PEUT ENCORE SERVIR »', x + 88, y + 188, h.C.rose, 8);
      },
      serveurMystere(g, x, y, h) {
        h.roomFloor(x + 4, y + 30, 168, 178, 'dark');   // le fond du local, mal éclairé
        h.rack(x + 58, y + 50, 60, 148);
        for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(210,210,210,.35)'; g.beginPath(); g.arc(x + 18 + h.R() * 140, y + 56 + h.R() * 146, 3 + h.R() * 4, 0, h.TAU); g.fill(); }   // moutons de poussière
        g.strokeStyle = 'rgba(235,235,235,.5)'; g.lineWidth = 1; g.beginPath(); for (let k = 0; k < 5; k++) { g.moveTo(x + 118, y + 50); g.lineTo(x + 142 - k * 5, y + 50 + k * 7); } g.stroke();   // toile d'araignée
        g.fillStyle = '#FBC303'; g.save(); g.translate(x + 88, y + 124); g.rotate(-0.12); g.fillRect(-60, -11, 120, 22);
        g.fillStyle = h.C.texte; g.font = `800 8px ${h.F_UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NE PAS ÉTEINDRE (?)', 0, 0); g.restore();
        plate(g, h, 'SERVEUR DU FOND', x + 88, y + 34, h.C.prune);
      },
    },
    signs: [['RECYCLAGE', 140], ['30 KG', 540, '#CC3366'], ['NE PAS ÉTEINDRE', 930], ['DEEE ♻', 1280, '#3D8C5A']],
  },
  music: { bpm: 170, swing: 0,   // breakbeat / drum'n'bass : rythme cassé rapide, basse grave, nappes planantes
    lead: HDS.api.N(`A5 . . . . . . . F5 . . . . . . .
                     G5 . . . . . A5 . . . . . D5 . . .
                     C6 . . . . . . . A5 . . . . . . .
                     Bb5 . . . A5 . . . G5 . . . . . . .
                     A5 . . . . . . . D6 . . . . . . .
                     C6 . . . A5 . . . F5 . . . . . . .
                     G5 . . . . . Bb5 . . . A5 . . . . .
                     D5 . . . . . . . . . . . . . . .`),
    bass: HDS.api.N(`D2 . D2 . . D2 . . D2 . . D2 . . D2 .
                     Bb1 . Bb1 . . Bb1 . . C2 . . C2 . . Bb1 .
                     C2 . C2 . . C2 . . C2 . . C2 . . C2 .
                     A1 . A1 . . A1 . . A1 . . A1 . . A1 .
                     D2 . D2 . . D2 . . F2 . . F2 . . D2 .
                     Bb1 . Bb1 . . Bb1 . . Bb1 . . Bb1 . . Bb1 .
                     G1 . G1 . . G1 . . A1 . . A1 . . G1 .
                     D2 . D2 . . D2 . . D2 . . D2 . . D2 .`),
    arp: HDS.api.riff(['D4', 'Bb3', 'C4', 'A3', 'D4', 'Bb3', 'G3', 'A3'], [0, 7, 12, 7]).map((n, i) => i % 2 === 0 ? n : null),
    chords: HDS.api.Ch(`D3+F3+A3 . . . . . . . . . . . . . . .  Bb2+D3+F3 . . . . . . . . . . . . . . .  C3+E3+G3 . . . . . . . . . . . . . . .  A2+C3+E3 . . . . . . . . . . . . . . .
                       D3+F3+A3 . . . . . . . . . . . . . . .  Bb2+D3+F3 . . . . . . . . . . . . . . .  G2+Bb2+D3 . . . . . . . A2+C#3+E3 . . . . . . .  D3+F3+A3 . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`k . h . sh . h k . h . k sh . h h  k . h . sh . h k . h k . sh . sh h`),
    leadType: 'sine', leadVol: 0.1, bassType: 'sawtooth', bassVol: 0.075, bassGate: 0.8, arpType: 'square', arpVol: 0.018, padType: 'triangle', padVol: 0.014 },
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
    y: 175,
    hit: { w: 88, top: 84, bottom: 70 },
    turrets: [[-54, 20], [54, 20]],
    mouthY: 30,
    draw(ctx, b, api) {
      const ph = b.phase, dying = b.dying > 0, t = b.t, TAU = api.TAU, rr = api.rr, C = api.C;
      const T = (s, x, y, sz, col, w = 800) => { ctx.font = `${w} ${sz}px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
      const smoke = (x, y, n) => { for (let i = 0; i < n; i++) { const k = (t * 0.7 + i / n) % 1; ctx.fillStyle = `rgba(80,80,92,${0.38 * (1 - k)})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.1 + t) * 12 * k, y - k * 50, 6 + k * 13, 0, TAU); ctx.fill(); } };
      const eyes = (x, y, r, col) => { const ex = Math.max(-r * 0.4, Math.min(r * 0.4, (api.player.x - b.x) / 60)); for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + sd * r * 1.25, y, r, r * 1.1, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,40,.6)'; ctx.lineWidth = 2; ctx.stroke(); if (dying) { T('×', x + sd * r * 1.25, y + 1, r * 1.5, '#333'); continue; } ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.52, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.26, 0, TAU); ctx.fill(); if (ph === 3) { ctx.strokeStyle = '#2A1020'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + sd * r * 2.1, y - r * 1.3); ctx.lineTo(x + sd * r * 0.5, y - r * 0.8); ctx.stroke(); } } };
      ctx.fillStyle = 'rgba(30,20,30,.2)'; ctx.beginPath(); ctx.ellipse(6, 96, 86, 12, 0, 0, TAU); ctx.fill();
      // un vieux serveur beige couvert de poussière, son petit écran cathodique posé dessus
      const rattle = ph === 3 && !dying ? Math.sin(t * 45) * 1.8 : 0;
      ctx.save(); ctx.translate(rattle, Math.sin(t * 1.8) * 1.5);
      const beige = dying ? '#A9A397' : ph === 3 ? '#C9A78F' : '#D6CDB5';
      // l'écran cathodique (dessus)
      ctx.fillStyle = '#CFC6AE'; rr(-34, -86, 68, 50, 6); ctx.fill(); ctx.strokeStyle = 'rgba(80,70,50,.4)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = dying ? '#222' : '#0E2A17'; rr(-27, -80, 54, 36, 6); ctx.fill();
      if (!dying) { T(ph === 3 ? 'SURCHAUFFE' : 'UPTIME', 0, -70, 8, ph === 3 ? '#FF6B5A' : '#7DFF9B', 400); T(ph === 3 ? '!!!' : '9862 J', 0, -56, 9, ph === 3 ? '#FF6B5A' : '#7DFF9B', 400); if (Math.floor(t * 3) % 2) { ctx.fillStyle = '#7DFF9B'; ctx.fillRect(14, -52, 5, 2); } }
      ctx.fillStyle = '#B9B09A'; ctx.fillRect(-12, -36, 24, 6);
      // le boîtier
      ctx.fillStyle = beige; rr(-86, -30, 172, 96, 6); ctx.fill(); ctx.strokeStyle = 'rgba(80,70,50,.45)'; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-82, -26, 164, 4);
      // la poussière
      ctx.fillStyle = 'rgba(120,110,95,.35)'; for (let i = 0; i < 40; i++) { const x = -82 + ((i * 53) % 164), y = -28 + ((i * 29) % 90); ctx.fillRect(x, y, 2, 2); }
      ctx.fillStyle = 'rgba(160,150,135,.4)'; rr(-86, -30, 172, 8, 4); ctx.fill();
      // toile d'araignée dans le coin
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-86, -30); ctx.lineTo(-86 + 26 * Math.cos(k * 0.5), -30 + 26 * Math.sin(k * 0.5)); ctx.stroke(); } for (let r = 8; r <= 24; r += 8) { ctx.beginPath(); ctx.arc(-86, -30, r, 0, Math.PI / 2); ctx.stroke(); }
      // les deux lecteurs de disquette (canons)
      for (const sd of [-1, 1]) { ctx.fillStyle = '#BDB49D'; rr(sd * 54 - 26, 12, 52, 16, 2); ctx.fill(); ctx.fillStyle = '#2B2F36'; ctx.fillRect(sd * 54 - 20, 18, 40, 3); ctx.fillStyle = (Math.floor(t * 4 + sd) % 2 && !dying) ? '#3DDC84' : '#4A4F44'; ctx.fillRect(sd * 54 + 16, 24, 4, 2); }
      // visage : deux voyants pour les yeux, la grille d'aération pour la bouche
      eyes(0, -6, 8, ph === 3 ? '#E03030' : '#6B7C8F');
      ctx.fillStyle = 'rgba(60,55,45,.55)'; for (let i = 0; i < 6; i++) ctx.fillRect(-22 + i * 8, 38, 4, 18);
      ctx.fillStyle = '#fff'; rr(-60, 42, 40, 12, 2); ctx.fill(); T('NE PAS ÉTEINDRE', -40, 48, 6, '#D23B3B');
      ctx.fillStyle = dying ? '#555' : (Math.floor(t * 9) % 2 ? '#FFB020' : '#5A4A20'); ctx.beginPath(); ctx.arc(70, 50, 3.5, 0, TAU); ctx.fill();   // voyant disque dur
      if (ph >= 2 && !dying) for (let i = 0; i < 2; i++) { const k = (t * 0.6 + i / 2) % 1; ctx.fillStyle = `rgba(170,160,140,${0.5 * (1 - k)})`; ctx.beginPath(); ctx.arc(-70 + i * 140 + Math.sin(t) * 6, -30 - k * 30, 8 + k * 12, 0, TAU); ctx.fill(); }   // nuages de poussière
      ctx.restore();
      if (ph === 3 && !dying) smoke(0, -90, 5);
    },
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
