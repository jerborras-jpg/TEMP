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
/* Attaque originale « SNAPSHOT » : une volée de VM se fige (instantané), puis repart droit vers vous */
function snapshot(b, api) {
  for (let i = 0; i < 9; i++) { const s = api.eShot(b.x + (i - 4) * 34, b.y + 50, Math.PI / 2, 120, '🖥️', 20); s.snap = 0; }
  api.tone(2400, 0.05, 'square', 0.03); api.tone(2400, 0.05, 'square', 0.03, 0, 0.08);   // « clic-clic » de l'instantané
  api.bossSay('Snapshot ! … et restauration.');
  return 2.4;
}
/* Attaque originale « MIGRATION À CHAUD » : le boss se téléporte d'un nœud à l'autre en laissant un anneau de sauvegardes */
function migration(b, api) {
  for (let i = 0; i < 12; i++) api.eShot(b.x, b.y + 10, i / 12 * api.TAU, 130, '💾', 18);
  const nx = Math.max(130, Math.min(350, api.player.x + api.rand(-120, 120)));
  api.sparkle(b.x, b.y, '#F28C28', 20); b.x = nx; api.sparkle(b.x, b.y, '#F28C28', 20);
  api.noise(0.25, 0.12, 2600, { type: 'highpass', f1: 800 }); api.tone(300, 0.25, 'sine', 0.05, 900);
  for (let i = 0; i < 12; i++) api.eShot(b.x, b.y + 10, (i + 0.5) / 12 * api.TAU, 130, '💾', 18);
  api.bossSay('Migration à chaud : terminée en 0,3 seconde.');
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
        h.room(x, y, { floor: 'carpet', name: 'HORLOGE DU SERVICE', col: h.C.prune });
        // la grande horloge du service, que tout le monde regarde
        g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(x + 91, y + 81, 46, 0, h.TAU); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 88, y + 78, 46, 0, h.TAU); g.fill(); g.strokeStyle = h.C.prune; g.lineWidth = 5; g.stroke();
        g.fillStyle = h.C.prune; for (let k = 0; k < 12; k++) { const a = k / 12 * h.TAU; g.fillRect(x + 88 + Math.cos(a) * 37 - 2, y + 78 + Math.sin(a) * 37 - 2, 4, 4); }
        g.strokeStyle = '#333'; g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 88, y + 78); g.lineTo(x + 84, y + 58); g.stroke();
        g.lineWidth = 3; g.beginPath(); g.moveTo(x + 88, y + 78); g.lineTo(x + 85, y + 42); g.stroke(); g.lineCap = 'butt';
        plate(g, h, '16H59', x + 88, y + 136, h.C.rose, 11);
        h.desk(x + 8, y + 158, true); h.desk(x + 90, y + 158, true);
      },
      portemanteau(g, x, y, h) {
        h.roomFloor(x + 4, y + 14, 168, 194, 'vinyl');
        plate(g, h, 'PRÊT À PARTIR', x + 88, y + 26, h.C.prune);
        // le portemanteau sur pied, vu d'en haut : pied en croix, mât, et les affaires de chacun
        g.strokeStyle = '#6B4A2E'; g.lineWidth = 4; g.beginPath(); for (let k = 0; k < 4; k++) { const a = k * h.TAU / 4 + 0.4; g.moveTo(x + 88, y + 106); g.lineTo(x + 88 + Math.cos(a) * 30, y + 106 + Math.sin(a) * 30); } g.stroke();
        g.fillStyle = '#8A6440'; g.beginPath(); g.arc(x + 88, y + 106, 8, 0, h.TAU); g.fill();
        h.em('🧥', x + 62, y + 92, 30); h.em('🎒', x + 116, y + 116, 26);
        h.cabinet(x + 18, y + 166, 62, 22, '#C9A27A');   // la console de l'entrée
        h.em('🔑', x + 50, y + 177, 16);
        g.fillStyle = '#4A4E55'; h.rr(x + 104, y + 168, 56, 28, 3); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; for (let k = 0; k < 6; k++) g.fillRect(x + 108 + k * 9, y + 172, 4, 20);   // le paillasson
      },
      pileTickets(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: '« URGENT » × 47', col: h.C.rose });
        h.table(x + 88, y + 72, 124, 76, 'rect', '#C9A27A');
        for (let i = 0; i < 9; i++) {   // la pile de tickets, qui penche
          g.save(); g.translate(x + 88 + (h.R() - 0.5) * 20, y + 98 - i * 7); g.rotate((h.R() - 0.5) * 0.3);
          g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(-46, -6, 96, 14);
          g.fillStyle = ['#FFFBEA', '#FDE7B0', '#FFE0E8'][i % 3]; g.fillRect(-48, -8, 96, 14); g.strokeStyle = '#C9B98A'; g.lineWidth = 1; g.strokeRect(-48, -8, 96, 14);
          g.restore();
        }
        h.desk(x + 49, y + 128, false);
        for (let i = 0; i < 4; i++) feuille(g, x + 22 + i * 40 + h.R() * 10, y + 196, (h.R() - 0.5) * 1.2, '#FFFBEA');
      },
    },
    signs: [['16H59', 140, '#CC3366'], ['VOUS PARTEZ DÉJÀ ?', 540], ['C’EST POUR HIER', 930, '#973A73'], ['WEEK-END →', 1280]],
  },
  music: { bpm: 152, swing: 0,   // finale épique : marche héroïque, chœur en accords tenus, toms, batterie qui monte en puissance
    lead: HDS.api.N(`D5 . . . A4 . D5 . F#5 . . . E5 . D5 .
                     E5 . . . . . A4 . C#5 . E5 . A5 . . .
                     F#5 . . . E5 . D5 . B4 . D5 . F#5 . . .
                     G5 . . . F#5 . E5 . D5 . . . B4 . . .
                     A5 . . . F#5 . A5 . D6 . . . C#6 . B5 .
                     B5 . . . G5 . B5 . D6 . . . B5 . G5 .
                     A5 . . . . . G5 . F#5 . E5 . C#5 . E5 .
                     D5 . . . . . . . D6 . . . . . . .`),
    lead2: HDS.api.N(`B4 . . . F#4 . B4 . D5 . . . C#5 . B4 .
                     C#5 . . . . . F#4 . A4 . C#5 . F#5 . . .
                     D5 . . . C#5 . B4 . G4 . B4 . D5 . . .
                     E5 . . . D5 . C#5 . B4 . . . G4 . . .
                     F#5 . . . D5 . F#5 . B5 . . . A5 . G5 .
                     G5 . . . E5 . G5 . B5 . . . G5 . E5 .
                     F#5 . . . . . E5 . D5 . C#5 . A4 . C#5 .
                     B4 . . . . . . . B5 . . . . . . .`),
    bass: HDS.api.N(`D2 . D2 . D3 . D2 . D2 . D2 . D3 . D2 .
                     A1 . A1 . A2 . A1 . A1 . A1 . A2 . A1 .
                     B1 . B1 . B2 . B1 . B1 . B1 . B2 . B1 .
                     G1 . G1 . G2 . G1 . G1 . G1 . G2 . G1 .
                     D2 . D2 . D3 . D2 . D2 . D2 . D3 . D2 .
                     G1 . G1 . G2 . G1 . G1 . G1 . G2 . G1 .
                     A1 . A1 . A2 . A1 . A1 . A1 . A2 . A1 .
                     D2 . D2 . D3 . D2 . D2 . D2 . D3 . D2 .`),
    chords: HDS.api.Ch(`D3+F#3+A3 . . . . . . . . . . . . . . .  A2+C#3+E3 . . . . . . . . . . . . . . .  B2+D3+F#3 . . . . . . . . . . . . . . .  G2+B2+D3 . . . . . . . . . . . . . . .
                       D3+F#3+A3 . . . . . . . . . . . . . . .  G2+B2+D3 . . . . . . . . . . . . . . .  A2+C#3+E3 . . . . . . . . . . . . . . .  D3+F#3+A3 . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`k . . . s . . . k . . . s . . .
                      k . . . s . . . k . . . s . . .
                      k . h . s . h . k . h . s . s s
                      k . h . s . h . k . h . s . s s
                      k . h t s . h t k t h . s . s s
                      k . h t s . h t k t h . s . s s
                      k s s s k s s s k s t s t s s s
                      k . t . s . t . k t t t s s s s`),
    leadType: 'square', leadVol: 0.05, leadGate: 0.85, lead2Type: 'triangle', lead2Vol: 0.045, bassType: 'triangle', bassVol: 0.22, bassGate: 0.6,
    padType: 'sawtooth', padVol: 0.009 },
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
      if (s.snap !== undefined) {
        s.snap += dt;
        if (s.snap < 0.25) { /* flies a little */ }
        else if (s.snap < 0.95) { if (!s.frozen) { s.frozen = 1; s.fvx = s.vx; s.fvy = s.vy; } s.vx = 0; s.vy = 0; }
        else if (s.frozen === 1) { s.frozen = 2; const a = api.aim(s.x, s.y); s.vx = Math.cos(a) * 175; s.vy = Math.sin(a) * 175; }
      }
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
  warning: ['⚠ MAÎTRE PROXMOX ARRIVE ⚠', '16h59 : « Avant de partir… on migre tout le cluster ? »'],
  boss: {
    roam: false,   // le boss final garde son déplacement d'origine, en haut de l'écran
    name: 'MAÎTRE PROXMOX',
    quote: 'Une VM qui plante ? Je la restaure avant qu’elle tombe.',
    intro: ['MAÎTRE PROXMOX', 'Boss final · 3 nœuds · quorum : OK'],
    firstSay: 'Bonsoir ! Petite migration de tout le cluster avant 17h ?',
    hp: 640,
    y: 150,
    hit: { w: 112, top: 96, bottom: 70 },
    turrets: [[-92, 30], [92, 30]],
    mouthY: 20,
    draw(ctx, b, api) {
      const ph = b.phase, dying = b.dying > 0, t = b.t, rr = api.rr;
      // shadow + server-rack body (generic, no brand)
      ctx.fillStyle = 'rgba(51,51,51,.2)'; ctx.beginPath(); ctx.ellipse(10, 82, 120, 16, 0, 0, api.TAU); ctx.fill();
      ctx.fillStyle = '#23262E'; rr(-110, -14, 220, 92, 14); ctx.fill();
      ctx.strokeStyle = '#F28C28'; ctx.lineWidth = 4; ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = '#353A45'; rr(-100, -4 + i * 20, 200, 15, 3); ctx.fill();
        for (let k = 0; k < 6; k++) {
          const on = Math.floor(t * (3 + ph * 2) + i * 1.7 + k) % 3 !== 0;
          ctx.fillStyle = on ? (ph === 3 ? '#FF5A5A' : k % 2 ? '#3DDC84' : '#4FA3FF') : '#1B1D22';
          ctx.fillRect(-92 + k * 8, 1 + i * 20, 4, 4);
        }
        ctx.fillStyle = '#1B1D22'; rr(-20, 0 + i * 20, 110, 7, 2); ctx.fill();
      }
      // shoulders / hoodie
      ctx.fillStyle = '#1E2027'; ctx.beginPath(); ctx.moveTo(-74, -10); ctx.quadraticCurveTo(0, -46, 74, -10); ctx.lineTo(74, 2); ctx.lineTo(-74, 2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#F28C28'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-12, -30); ctx.lineTo(-16, 30); ctx.moveTo(12, -30); ctx.lineTo(16, 30); ctx.stroke();
      // gold medal (plain, no logo)
      const my = 34 + Math.sin(t * 3) * 2;
      ctx.fillStyle = '#E8B23A'; ctx.beginPath(); ctx.arc(0, my, 15, 0, api.TAU); ctx.fill();
      ctx.strokeStyle = '#B8861B'; ctx.lineWidth = 2; ctx.stroke();
      api.emoji('⭐', 0, my, 14, 0);
      // the photo head (falls back to a drawn face if the photo is not loaded)
      const R = 48, hy = -56 + (dying ? 6 : Math.sin(t * 2) * 2), img = api.face('boss');
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(2, hy + 4, R + 2, 0, api.TAU); ctx.fill();
      if (img) { ctx.save(); ctx.beginPath(); ctx.arc(0, hy, R, 0, api.TAU); ctx.clip(); ctx.drawImage(img, -R, hy - R, 2 * R, 2 * R); ctx.restore(); }
      else { ctx.fillStyle = '#E8B99A'; ctx.beginPath(); ctx.arc(0, hy, R, 0, api.TAU); ctx.fill(); }
      ctx.strokeStyle = ph === 3 ? '#FF5A5A' : '#F28C28'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, hy, R, 0, api.TAU); ctx.stroke();
      // crown of the master (phase 3) / snapshot flash
      if (ph === 3 && !dying) api.emoji('👑', 0, hy - R - 12 + Math.sin(t * 6) * 3, 30, Math.sin(t * 3) * 0.15);
      if (dying) api.emoji('😴', 40, hy - 40, 26, 0);
      // little status screen
      ctx.fillStyle = '#0E2A17'; rr(-62, 54, 124, 18, 4); ctx.fill();
      ctx.fillStyle = ph === 3 ? '#FF8A6A' : '#7DFF9B'; ctx.font = `800 10px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(dying ? 'SAUVEGARDE OK ✔' : ['QUORUM : OK', 'MIGRATION…', 'MODE MAÎTRE'][ph - 1], 0, 63);
    },
    says: ['Tu as fait un snapshot avant ?', 'Une VM, ça se restaure. Un week-end, non.', 'Mes sauvegardes ont des sauvegardes.', 'Trois nœuds, zéro panique.', 'Je migre à chaud. Même le café.', 'Le quorum est d’accord avec moi.', 'Tu veux un conteneur ou une VM ?', 'Je reboote, je reviens. 4 secondes.'],
    phaseLines: [null, ['PHASE 2', 'Migration à chaud', 'Je suis ici… et maintenant là !'],
      ['PHASE 3', 'Mode Maître ProxMox', 'RESTAURATION DE TOUT LE CLUSTER !']],
    phases: [
      [{ type: 'fan', em: '🖥️', n: 5, spread: 0.9, speed: 165, size: 22, cd: 1.4 },
       { type: 'custom', fn: snapshot, cd: 2.4 },
       { type: 'custom', fn: dedouble, cd: 2.2 },
       { type: 'ring', em: '💾', n: 14, speed: 125, cd: 1.6, sfx: 'ticket' }],
      [{ type: 'custom', fn: migration, cd: 2.0 },
       { type: 'custom', fn: compteRebours, cd: 2.4 },
       { type: 'custom', fn: snapshot, cd: 2.2 },
       { type: 'burst', em: '📦', n: 6, gap: 0.11, speed: 245, cd: 1.6 },
       { type: 'summon', enemy: 'ticket', pattern: 'kamikaze', offsets: [-90, 90], cd: 1.5 },
       { type: 'spiral', em: '🖥️', dur: 1.6, rate: 0.07, arms: 3, speed: 155, cd: 2 }],
      [{ type: 'beam', label: 'MIGRATION À CHAUD', em: '🔥', say: 'Migration… de… TOUT LE CLUSTER !', cd: 1.1 },
       { type: 'custom', fn: migration, cd: 1.8 },
       { type: 'custom', fn: snapshot, cd: 2.0 },
       { type: 'custom', fn: compteRebours, cd: 2.2 },
       { type: 'ring', em: '💾', n: 20, speed: 145, cd: 1.2 },
       { type: 'fan', em: '🖥️', n: 11, spread: 1.8, speed: 195, size: 20, cd: 1.1 }],
    ],
    summon: { type: 'relance', from: 2, every: [7, 4.5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Bien joué ! Sauvegarde validée. Bon week-end à tous !',
    clear: ['17H00 : BON WEEK-END ! ✔', 'Maître ProxMox valide : tout est sauvegardé.'],
    bonus: 45000,
  },
  report: {
    headline: 'Vendredi 17h00 : la semaine est finie 🎉',
    rows: [['Tickets « urgents »', '47 clos (dont 46 pas urgents)'], ['Le dernier ticket', 'C’était débranché'], ['Week-end', 'Mérité']],
    stars: 5,
    quote: "« Merci Martin, Gazeur, Doudou, Dub's, RogerKool, Gillin, El Director… et Maître ProxMox. À lundi ! »",
  },
});
