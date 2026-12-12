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
        const F = h.floorG;
        // l'aire de manœuvre (bitume) avec la camionnette garée, le bord du quai, puis les palettes livrées
        F.fillStyle = '#5F6266'; F.fillRect(x + 2, y + 6, 172, 76);
        F.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 4; k++) F.fillRect(x + 10 + k * 50, y + 30, 3, 46);
        h.em('🚚', x + 64, y + 54, 40);
        for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#FBC303' : '#2B2B2B'; g.fillRect(x + 2 + i * 24.6, y + 82, 24.6, 8); }
        g.fillStyle = '#4A4E55'; g.fillRect(x + 60, y + 90, 56, 14); g.fillStyle = 'rgba(255,255,255,.2)'; for (let k = 0; k < 6; k++) g.fillRect(x + 64 + k * 9, y + 92, 5, 10);
        palette(g, x + 14, y + 124, 64, 56);
        boite(g, x + 18, y + 128, 26, 22); boite(g, x + 48, y + 128, 26, 22); boite(g, x + 18, y + 153, 26, 23, '#D4B07A'); boite(g, x + 48, y + 153, 26, 23);
        palette(g, x + 98, y + 146, 64, 56); boite(g, x + 104, y + 152, 52, 42, '#BF9760');
        h.em('📦', x + 132, y + 124, 20);
        plate(g, h, 'QUAI DE LIVRAISON', x + 88, y + 20, h.C.prune);
      },
      cartons(g, x, y, h) {
        const F = h.floorG;
        F.strokeStyle = '#D9B21E'; F.lineWidth = 3; F.setLineDash([10, 6]); F.strokeRect(x + 8, y + 34, 160, 172); F.setLineDash([]);   // zone de stockage peinte au sol
        const spots = [[14, 42], [92, 42], [14, 124], [92, 124]];
        for (const [px, py] of spots) {
          palette(g, x + px, y + py, 70, 74);
          for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) if (h.R() < 0.85) boite(g, x + px + 4 + c * 32, y + py + 4 + r * 34, 30, 32, h.R() < 0.3 ? '#D4B07A' : '#C9A26B');
        }
        plate(g, h, '« ON NE SAIT PAS »', x + 88, y + 20, h.C.rose);
      },
      bons(g, x, y, h) {
        h.room(x, y, { floor: 'vinyl', name: 'BONS DE LIVRAISON', col: h.C.prune });
        h.cabinet(x + 14, y + 26, 44, 22);
        h.desk(x + 80, y + 26, false);
        plate(g, h, 'SIGNÉ : PERSONNE', x + 88, y + 110, h.C.rose, 9);
        h.table(x + 88, y + 152, 124, 56, 'rect');
        for (let i = 0; i < 3; i++) feuille(g, x + 52 + i * 36, y + 150, -0.15 + i * 0.12, '#FFFBEA');
        h.chair(x + 88, y + 192, 0);
      },
    },
    signs: [['LIVRAISONS', 150], ['COLIS ?', 560, '#CC3366'], ['POINT RELAIS', 950], ['EN TRANSIT', 1290, '#973A73']],
  },
  music: { bpm: 118, swing: 0,   // western : sifflement, galop « clip-clop », basse sautillante
    lead: HDS.api.N(`E5 . . . . . B4 . E5 . F#5 . G5 . . .
                     F#5 . E5 . D5 . . . B4 . . . . . . .
                     E5 . . . . . B4 . E5 . G5 . A5 . . .
                     B5 . . . A5 . G5 . F#5 . . . . . . .
                     G5 . . . F#5 . E5 . D5 . . . E5 . . .
                     C5 . . . D5 . . . B4 . . . . . . .
                     E5 . . . G5 . B5 . A5 . G5 . F#5 . D5 .
                     E5 . . . . . . . . . . . . . . .`),
    bass: HDS.api.N(`E2 . B2 . E2 . B2 . E2 . B2 . E2 . B2 .
                     D2 . A2 . D2 . A2 . D2 . A2 . D2 . A2 .
                     E2 . B2 . E2 . B2 . E2 . B2 . E2 . B2 .
                     B1 . F#2 . B1 . F#2 . B1 . F#2 . B1 . F#2 .
                     G2 . D3 . G2 . D3 . G2 . D3 . G2 . D3 .
                     C2 . G2 . C2 . G2 . C2 . G2 . C2 . G2 .
                     E2 . B2 . E2 . B2 . E2 . B2 . E2 . B2 .
                     E2 . B2 . E2 . B2 . E2 . B2 . E2 . B2 .`),
    chords: HDS.api.Ch(`E3+G3+B3 . . . . . . . . . . . . . . .  D3+F#3+A3 . . . . . . . . . . . . . . .  E3+G3+B3 . . . . . . . . . . . . . . .  B2+D#3+F#3 . . . . . . . . . . . . . . .
                       G3+B3+D4 . . . . . . . . . . . . . . .  C3+E3+G3 . . . . . . . . . . . . . . .  E3+G3+B3 . . . . . . . . . . . . . . .  E3+G3+B3 . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`k . r r s . r r k . r r s . r r`),
    leadType: 'sine', leadVol: 0.14, leadGate: 0.95, bassType: 'triangle', bassVol: 0.26, bassGate: 0.5, padType: 'triangle', padVol: 0.012 },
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
    y: 170,
    hit: { w: 88, top: 82, bottom: 74 },
    turrets: [[-66, 52], [66, 52]],
    mouthY: 40,
    draw(ctx, b, api) {
      const ph = b.phase, dying = b.dying > 0, t = b.t, TAU = api.TAU, rr = api.rr, C = api.C;
      const T = (s, x, y, sz, col, w = 800) => { ctx.font = `${w} ${sz}px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
      const smoke = (x, y, n) => { for (let i = 0; i < n; i++) { const k = (t * 0.7 + i / n) % 1; ctx.fillStyle = `rgba(80,80,92,${0.38 * (1 - k)})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.1 + t) * 12 * k, y - k * 50, 6 + k * 13, 0, TAU); ctx.fill(); } };
      const eyes = (x, y, r, col) => { const ex = Math.max(-r * 0.4, Math.min(r * 0.4, (api.player.x - b.x) / 60)); for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + sd * r * 1.25, y, r, r * 1.1, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,40,.6)'; ctx.lineWidth = 2; ctx.stroke(); if (dying) { T('×', x + sd * r * 1.25, y + 1, r * 1.5, '#333'); continue; } ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.52, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.26, 0, TAU); ctx.fill(); if (ph === 3) { ctx.strokeStyle = '#2A1020'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + sd * r * 2.1, y - r * 1.3); ctx.lineTo(x + sd * r * 0.5, y - r * 0.8); ctx.stroke(); } } };
      ctx.fillStyle = 'rgba(30,20,30,.2)'; ctx.beginPath(); ctx.ellipse(6, 96, 86, 12, 0, 0, TAU); ctx.fill();
      // un colis géant, son étiquette et son code-barres ; il se cabosse au fil des phases
      const bob = Math.sin(t * 2.4) * 3, tilt = Math.sin(t * 1.6) * (ph === 3 ? 0.08 : 0.04);
      ctx.save(); ctx.translate(0, bob); ctx.rotate(tilt);
      const card = dying ? '#9A8C78' : ph === 3 ? '#B07A52' : '#C9A06A', cardD = dying ? '#7C705F' : ph === 3 ? '#8E5C3A' : '#A57D4B';
      ctx.fillStyle = cardD; ctx.beginPath(); ctx.moveTo(-84, -56); ctx.lineTo(-64, -80); ctx.lineTo(90, -80); ctx.lineTo(84, -56); ctx.closePath(); ctx.fill();   // dessus
      ctx.fillStyle = card; rr(-84, -56, 168, 126, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(80,50,20,.45)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#E3CFA4'; ctx.fillRect(-10, -80, 20, 150);                                   // ruban adhésif
      if (ph >= 2 && !dying) { ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.moveTo(40, -56); ctx.lineTo(84, -30); ctx.lineTo(84, -56); ctx.fill(); }   // coin enfoncé
      // l'étiquette
      ctx.save(); ctx.translate(-44, 14); ctx.rotate(ph >= 2 ? -0.06 : 0);
      ctx.fillStyle = '#fff'; rr(-34, -36, 68, 60, 4); ctx.fill(); ctx.strokeStyle = '#999'; ctx.lineWidth = 1; ctx.stroke();
      T('FR-0000-???', 0, -26, 8, '#333');
      ctx.fillStyle = '#222'; for (let i = 0; i < 22; i++) { const w = (i * 7) % 3 + 1; ctx.fillRect(-28 + i * 2.6, -16, w, 22); }   // code-barres
      T(dying ? 'LIVRÉ ✔' : ['EN TRANSIT', 'AU DÉPÔT', 'PERDU ?'][ph - 1], 0, 14, 8, dying ? '#1E9E57' : ph === 3 ? C.rose : '#7A5A30');
      if (ph >= 2 && !dying) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(18, 24); ctx.lineTo(34, 8); ctx.lineTo(34, 24); ctx.fill(); }   // déchirure
      ctx.restore();
      // tampon FRAGILE / RETOUR EXPÉDITEUR
      ctx.save(); ctx.translate(46, 44); ctx.rotate(-0.25);
      ctx.strokeStyle = '#D23B3B'; ctx.lineWidth = 2.5; rr(-34, -10, 68, 20, 3); ctx.stroke();
      T(ph === 1 ? 'FRAGILE' : 'RETOUR', 0, 0, 10, '#D23B3B'); ctx.restore();
      eyes(44, -20, 10, ph === 3 ? '#E03030' : '#7A5A30');
      // bouche : la fente du carton
      ctx.strokeStyle = '#5A3A18'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(30, 8); ctx.quadraticCurveTo(44, ph === 3 ? 0 : 16, 58, 8); ctx.stroke();
      // les deux rabats-canons
      for (const sd of [-1, 1]) { ctx.fillStyle = cardD; rr(sd * 66 - 13, 42, 26, 22, 3); ctx.fill(); api.emoji('📦', sd * 66, 53, 18); }
      api.emoji('📍', -70, -66 + Math.sin(t * 5) * 3, 18);
      if (dying) api.emoji('📭', 0, -10, 46);
      ctx.restore();
      if (ph === 3 && !dying) smoke(70, -84, 4);
    },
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
