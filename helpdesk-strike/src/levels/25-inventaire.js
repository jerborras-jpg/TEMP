/* Niveau 25 — Mardi 15h : l'inventaire annuel (semaine 2) */
/* Bruitages : bip de douchette, étiqueteuse, « bip » d'erreur */
const bip = api => api.tone(2350, 0.06, 'square', 0.025);
const bipErreur = api => { api.tone(220, 0.12, 'square', 0.03); api.tone(196, 0.16, 'square', 0.03, 0, 0.14); };
const etiqueteuse = api => { for (let i = 0; i < 6; i++) api.tone(900 + i * 40, 0.025, 'square', 0.015, 0, i * 0.03); };
/* Attaque originale « TABLEUR » : une grille de cellules qui tombe, avec une colonne vide */
function tableur(b, api) {
  const gapCol = Math.floor(api.rand(1, 6));
  for (let c = 0; c < 7; c++) {
    if (c === gapCol) continue;
    for (let r = 0; r < 2; r++) api.eShot(48 + c * 64, b.y + 50 - r * 34, Math.PI / 2, 135, r ? '🔢' : '#️⃣', 20);
  }
  bipErreur(api); api.bossSay('Écart d’inventaire : colonne ' + 'ABCDEFG'[gapCol] + ' vide.');
  return 2.5;
}
/* Attaque originale « PC FANTÔMES » : ils apparaissent dans le fichier, puis disparaissent (traversent en ondulant) */
function fantomes(b, api) {
  for (let i = 0; i < 6; i++) { const s = api.eShot(b.x + (i - 2.5) * 46, b.y + 40, Math.PI / 2, 100 + i * 8, '👻', 22); s.ghost = i; }
  bip(api); api.bossSay('Ces PC existent. Dans le fichier.');
  return 2.1;
}
HDS.registerLevel({
  id: 25,
  name: "Mardi 15h : l'inventaire annuel",
  clock: { day: 'MAR', from: 15 * 60, to: 17 * 60 + 30 },
  bossAt: 94,
  difficulty: { hp: 2.2, bullet: 1.57 },
  scrollSpeed: 57,
  panic: {
    lines: ["Il manque 12 PC dans le fichier !", "Celui-là n'a pas d'étiquette !", "Le PC du bureau 3 est en double !", "Qui a la douchette ?", "C'est quel numéro de série ?", "Le fichier final, c'est lequel ?"],
    rings: ['desk', 'notif', 'vibrate', 'dtmf'],
  },
  bg: {
    floor: '#F5F8F6', floorAlt: '#E8F0EB',
    corridor: '#FFF4CF', line: '#FBC303',
    plan: [['parc', 'fichier'], ['_', 'etiquettes'], ['fichier', 'parc'], ['etiquettes', '_'], ['parc', 'etiquettes'], ['fichier', 'parc']],
    props: {
      parc(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.10)'; h.rr(x + 4, y + 14, 176, 200, 10); g.fill();
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        for (let i = 0; i < 2; i++) h.desk(x + 10 + i * 80, y + 70, i === 1);
        for (let i = 0; i < 2; i++) h.desk(x + 10 + i * 80, y + 140, i === 0);
        h.em('🏷️', x + 50, y + 60, 16); h.em('❓', x + 130, y + 130, 18);
        h.label('PARC INFORMATIQUE', x + 88, y + 26, h.C.prune, 10);
      },
      fichier(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#3DDC84'; g.lineWidth = 3; g.stroke();
        g.fillStyle = '#1F7A45'; g.fillRect(x + 10, y + 40, 156, 16);
        g.fillStyle = '#fff'; g.font = `800 8px ${h.F_UI}`; g.textAlign = 'left'; g.fillText('INVENTAIRE_FINAL_v12.xlsx', x + 14, y + 51);
        g.strokeStyle = '#C9D8CE'; g.lineWidth = 1;
        for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) {
          g.strokeRect(x + 10 + c * 31, y + 58 + r * 17, 31, 17);
          if (h.R() < 0.18) { g.fillStyle = '#FFD7D7'; g.fillRect(x + 11 + c * 31, y + 59 + r * 17, 29, 15); }
        }
        h.label('ÉCART : 12', x + 88, y + 26, h.C.rose, 10);
      },
      etiquettes(g, x, y, h) {
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.strokeStyle = '#E8D5E0'; g.lineWidth = 2; g.stroke();
        for (let i = 0; i < 6; i++) {
          const bx = x + 16 + (i % 2) * 76, by = y + 44 + Math.floor(i / 2) * 52;
          g.fillStyle = '#FFFBEA'; h.rr(bx, by, 68, 40, 4); g.fill(); g.strokeStyle = '#C9B98A'; g.stroke();
          g.fillStyle = '#333'; for (let k = 0; k < 14; k++) g.fillRect(bx + 6 + k * 4, by + 8, k % 3 ? 2 : 1, 18);
          h.label('INV-' + (1000 + Math.floor(h.R() * 9000)), bx + 34, by + 33, '#333', 7);
        }
        h.label('ÉTIQUETTES', x + 88, y + 26, h.C.prune, 10);
      },
    },
    signs: [['INVENTAIRE 2026', 140], ['ÉCART : 12', 540, '#CC3366'], ['BIP', 930], ['FICHIER FINAL ?', 1280, '#973A73']],
  },
  music: { bpm: 128, swing: 0,
    lead: HDS.api.N(`E5 . E5 . B4 . E5 . F#5 . E5 . D#5 . B4 .   C#5 . C#5 . A4 . C#5 . D#5 . C#5 . B4 . . .
                     E5 . G#5 . B5 . G#5 . A5 . F#5 . D#5 . B4 .   C#5 . D#5 . E5 . B4 . E5 . . . . . . .`),
    bass: HDS.api.N(`E2 . E3 . E2 . E3 . B1 . B2 . B1 . B2 .   A1 . A2 . A1 . A2 . B1 . B2 . B1 . B2 .
                     E2 . E3 . E2 . E3 . F#2 . F#3 . B1 . B2 .   A1 . A2 . B1 . B2 . E2 . E3 . E2 . . .`),
    arp: HDS.api.riff(['E5', 'B4', 'A4', 'B4'], [0, 4, 7, 4]).map((n, i) => i % 2 ? null : n),
    drums: HDS.api.Dr(`k . h h s . h . k . h h s . h k`),
    leadType: 'square', leadVol: 0.06, bassType: 'triangle', bassVol: 0.3, arpType: 'triangle', arpVol: 0.05 },
  bossMusic: { bpm: 162, swing: 0,
    lead: HDS.api.N(`B4 . D5 . F#5 . D5 . G5 . F#5 . E5 . D5 .   E5 . G5 . B5 . G5 . A5 . G5 . F#5 . . .
                     D5 . F#5 . A5 . F#5 . G5 . E5 . C#5 . A4 .   B4 . C#5 . D5 . F#5 . B4 . . . F#4 . . .`),
    bass: HDS.api.riff(['B1', 'E2', 'A1', 'F#1'], [0, 12, 0, 12, 0, 12, 7, 12]),
    arp: null, drums: HDS.api.Dr(`kh . h k sh . h . kh . h k sh . hk h`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.13, arpType: 'square', arpVol: 0 },
  enemies: {
    fantome: { name: 'PC fantôme', em: '👻', hp: 3, size: 40, score: 200, col: '#B9AEC5', atk: 'fantome', cd: [1.8, 2.5], noChair: true,
      say: ['J’existe dans le fichier !', 'Bureau 12. Quel bureau 12 ?', 'Hou… houuu… numéro de série !'], kill: ['Fantôme sorti du fichier ✔', 'Ligne supprimée'], voice: 1.4 },
    etiquette: { name: 'Étiquette qui se décolle', em: '🏷️', hp: 2, size: 36, score: 140, col: '#FBC303', atk: 'colle', cd: [1.6, 2.2], noChair: true, spin: 2,
      say: ['Je ne colle plus !', 'INV-4…? Le reste est parti.'], kill: ['Recollée ✔', 'Réimprimée'], voice: 1.3 },
    douchette: { name: 'Douchette capricieuse', em: '📟', hp: 4, size: 40, score: 250, col: '#2F6FE0', atk: 'scan', cd: [1.7, 2.4], noChair: true,
      say: ['BIP. Code inconnu.', 'Batterie : 2 %.', 'Je ne lis que les codes de 2011.'], kill: ['Scan réussi ✔', 'BIP valide'], voice: 1.1 },
    doublon: { name: 'PC en double', em: '💻', hp: 7, size: 48, score: 400, col: '#CC3366', atk: 'doublon', cd: [2, 2.8], tough: true, noChair: true,
      say: ['Je suis là deux fois.', 'Même numéro de série que mon voisin.', 'Je suis mon propre jumeau.'], kill: ['Doublon fusionné ✔'], voice: 0.85 },
  },
  attacks: {
    fantome(e, api) { const s = api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 125, '👻', 20, { homing: 0.9 }); s.ghost = 1; bip(api); },
    colle(e, api) { api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 200, '🏷️', 18, { spin: 5 }); etiqueteuse(api); },
    scan(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.35, 230, '🔴', 14); bip(api); },
    doublon(e, api) { api.fan(e.x - 12, e.y + 14, Math.PI / 2, 3, 0.7, 160, '💻', 20); api.fan(e.x + 12, e.y + 14, Math.PI / 2, 3, 0.7, 160, '💻', 20); bipErreur(api); },
  },
  killLines: ['Inventorié ✔', 'Ligne à jour', 'Étiqueté', 'BIP !', 'Écart −1', 'Fichier corrigé'],
  onUpdate(dt, api) {
    const bs = api.bullets;
    for (let i = 0; i < bs.length; i++) { const s = bs[i]; if (s.ghost !== undefined) s.vx = Math.sin(api.time * 3 + s.ghost) * 60; }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('MARDI 15H00', "Niveau 25 — L'inventaire annuel"));
    at(3, () => stream('etiquette', 6, 'L', 90, 0.3, 'swoop'));
    at(6, () => line('fantome', 4, 'down', { vy: 110 }));
    at(9, () => { spawn('douchette', 120, -40, 'hover', { ty: 150, stay: 6 }); spawn('douchette', 360, -40, 'hover', { ty: 190, stay: 6 }); });
    at(12, () => stream('stagiaire', 6, 'R', 110, 0.3, 'swoop'));
    at(15, () => stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'));
    at(18, () => spawn('doublon', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'weapon' }));
    at(20, () => banner('15H20', 'Le PC 42 est… introuvable'));
    at(22, () => stream('etiquette', 6, 'R', 140, 0.3, 'swoop'));
    at(25, () => vform('fantome', 5, 'down', { vy: 115 }));
    at(28, () => { spawn('compta', 110, -40, 'dive', { ty: 170 }); spawn('compta', 370, -40, 'dive', { ty: 170 }); spawn('douchette', 240, -80, 'hover', { ty: 140, stay: 6 }); });
    at(31, () => stream('commercial', 4, 'L', 90, 0.45, 'swoop'));
    at(34, () => line('etiquette', 5, 'sine', { vy: 90 }));
    at(37, () => { spawn('doublon', 130, -60, 'hover', { ty: 150, stay: 8 }); spawn('doublon', 350, -60, 'hover', { ty: 190, stay: 8, drop: 'battery' }); });
    at(40, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(43, () => stream('fantome', 5, 'L', 120, 0.3, 'swoop'));
    at(46, () => loopWave('etiquette', 5, 'L'));
    at(48, () => banner('16H00', 'Fichier : INVENTAIRE_FINAL_v12'));
    at(50, () => { spawn('douchette', 90, -40, 'hover', { ty: 160, stay: 7 }); spawn('douchette', 390, -40, 'hover', { ty: 160, stay: 7 }); spawn('manager', 240, -60, 'hover', { ty: 200, stay: 7, drop: 'life' }); });
    at(54, () => stream('stagiaire', 7, 'R', 90, 0.25, 'swoop'));
    at(57, () => spawn('doublon', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }));
    at(60, () => { stream('etiquette', 5, 'L', 100, 0.3, 'swoop'); stream('fantome', 4, 'R', 170, 0.4, 'swoop'); });
    at(64, () => { spawn('doublon', 110, -60, 'hover', { ty: 150, stay: 8 }); spawn('douchette', 370, -60, 'hover', { ty: 170, stay: 8 }); });
    at(67, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(70, () => line('fantome', 5, 'sine', { vy: 85 }));
    at(72, () => banner('16H45', 'Il y a deux PC 17. Aucun PC 18.'));
    at(74, () => { stream('etiquette', 6, 'L', 80, 0.25, 'swoop'); stream('etiquette', 6, 'R', 150, 0.25, 'swoop'); });
    at(78, () => { for (let i = 0; i < 5; i++) spawn('douchette', 60 + i * 90, -40 - (i % 2) * 50, 'down', { vy: 125 }); });
    at(81, () => { spawn('doublon', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'bomb' }); spawn('fantome', 100, -60, 'hover', { ty: 190, stay: 7 }); spawn('fantome', 380, -60, 'hover', { ty: 190, stay: 7 }); });
    at(85, () => stream('commercial', 5, 'R', 100, 0.35, 'swoop'));
    at(88, () => { stream('urgent', 8, 'T', 0, 0.28, 'kamikaze'); line('stagiaire', 5, 'down', { vy: 135 }); });
    at(91, () => banner('17H15', 'Le fichier « vraiment final » arrive'));
    at(4.5, () => stream('stagiaire', 4, 'R', 60, 0.3, 'swoop'));
    at(10.5, () => line('stagiaire', 4, 'down', { vy: 130 }));
    at(23.5, () => stream('stagiaire', 4, 'L', 70, 0.3, 'swoop'));
    at(33, () => line('stagiaire', 5, 'sine', { vy: 100 }));
    at(52.5, () => stream('urgent', 4, 'T', 0, 0.4, 'kamikaze'));
    at(62, () => line('stagiaire', 5, 'down', { vy: 135 }));
    at(76.5, () => stream('commercial', 4, 'L', 70, 0.4, 'swoop'));
    at(83.5, () => line('stagiaire', 5, 'down', { vy: 140 }));
  },
  warning: ['⚠ FICHIER EN LECTURE SEULE ⚠', 'Quelqu’un d’autre a ouvert l’inventaire.'],
  boss: {
    name: 'INVENTAIRE_FINAL_v12.xlsx',
    quote: 'Je suis la version finale. Comme les 11 autres.',
    intro: ['LE FICHIER D’INVENTAIRE', 'v12 · VRAIMENT_FINAL · (copie 3)'],
    firstSay: 'Ce fichier est verrouillé par : vous-même.',
    hp: 520,
    look: { body: '#1F7A45', trim: '#FBC303', seat: '#3DDC84', seatLine: '#145C33', turret: '📊', turretBg: '#3DDC84', props: ['🏷️', '📟'], tie: null,
      heads: ['📊', '😵', '🤬'], dead: '✅',
      screen: ['ÉCART : 12', '#REF!', '#VALEUR!'], screenBg: ['#fff', '#FFF4CF', '#CC3366'], screenFg: ['#1F7A45', '#1F7A45', '#fff'] },
    says: ['Voulez-vous enregistrer les modifications ?', 'La cellule B42 contient une formule.', 'Ce fichier est ouvert par Martin.', '12 PC ont disparu. Ou n’ont jamais existé.', 'Version de compatibilité : 2003.', 'Récupération automatique en cours…', 'Le tri a mélangé les colonnes.'],
    phaseLines: [null, ['PHASE 2', 'Erreur de formule', '#REF! #REF! #REF!'],
      ['PHASE 3', 'Le fichier ne répond plus', '(Ne répond pas)']],
    phases: [
      [{ type: 'fan', em: '#️⃣', n: 5, spread: 0.9, speed: 160, size: 22, cd: 1.5 },
       { type: 'custom', fn: tableur, cd: 2.5 },
       { type: 'ring', em: '🏷️', n: 12, speed: 120, cd: 1.7, sfx: 'ticket' }],
      [{ type: 'custom', fn: tableur, cd: 2.2 },
       { type: 'custom', fn: fantomes, cd: 2.0 },
       { type: 'burst', em: '🔢', n: 5, gap: 0.12, speed: 240, cd: 1.7 },
       { type: 'summon', enemy: 'fantome', pattern: 'kamikaze', offsets: [-90, 90], cd: 1.6 },
       { type: 'spiral', em: '#️⃣', dur: 1.5, rate: 0.08, arms: 2, speed: 150, cd: 2 }],
      [{ type: 'beam', label: 'RECALCUL EN COURS', em: '📊', say: 'Calcul… de… la… colonne… Z !', cd: 1.2 },
       { type: 'custom', fn: tableur, cd: 2.0 },
       { type: 'custom', fn: fantomes, cd: 1.8 },
       { type: 'ring', em: '🔢', n: 18, speed: 140, cd: 1.3 },
       { type: 'fan', em: '👻', n: 9, spread: 1.6, speed: 180, size: 20, cd: 1.3 }],
    ],
    summon: { type: 'etiquette', from: 2, every: [8, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Enregistré sous… INVENTAIRE_FINAL_v13.',
    clear: ['INVENTAIRE CLOS ✔', 'Écart : zéro. Personne n’y croit.'],
    bonus: 35000,
  },
  report: {
    headline: 'Mardi 17h30 : l’inventaire tombe juste 📊',
    rows: [['PC fantômes', 'Rayés du fichier'], ['Doublons', 'Fusionnés'], ['Version du fichier', 'v13 (la vraie)']],
    stars: 5,
    quote: '« Parfait. On refait tout l’an prochain. »',
  },
});
