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
        h.room(x, y, { floor: 'carpet', name: 'BUREAU DU NOUVEAU', col: h.C.prune });
        // un bureau tout neuf… sans ordinateur
        g.fillStyle = 'rgba(0,0,0,.18)'; h.rr(x + 52, y + 74, 78, 46, 4); g.fill();
        g.fillStyle = '#C9A27A'; h.rr(x + 49, y + 70, 78, 46, 4); g.fill(); g.strokeStyle = '#9C7652'; g.lineWidth = 1.5; g.stroke();
        g.strokeStyle = 'rgba(80,60,40,.6)'; g.lineWidth = 1; g.setLineDash([3, 3]); g.strokeRect(x + 71, y + 76, 34, 14); g.setLineDash([]);   // la place du futur écran
        h.chair(x + 88, y + 128, 0);
        h.em('📝', x + 112, y + 102, 16);
        h.plant(x + 30, y + 182, 1);
        g.fillStyle = '#FBC303'; g.save(); g.translate(x + 120, y + 176); g.rotate(-0.1); g.fillRect(-36, -12, 72, 24);
        g.fillStyle = h.C.texte; g.font = `800 8px ${h.F_UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PC : BIENTÔT', 0, 0); g.restore();
      },
      accueil(g, x, y, h) {
        h.room(x, y, { floor: 'warm', name: 'LIVRET D’ACCUEIL', col: h.C.prune });
        for (const cx of [54, 88, 122]) { h.chair(x + cx, y + 52, Math.PI); h.chair(x + cx, y + 154, 0); }
        h.table(x + 88, y + 103, 124, 78, 'rect', '#E6E2DA');
        h.em('🎉', x + 50, y + 96, 22); h.em('☕', x + 88, y + 112, 20); h.em('🥐', x + 126, y + 96, 20);
        plate(g, h, 'BIENVENUE ! (le PC arrive)', x + 88, y + 188, h.C.rose, 8);
      },
      porteBadge(g, x, y, h) {
        h.roomFloor(x + 4, y + 14, 168, 196, 'vinyl');
        // la cloison, la porte (fermée) et le lecteur de badge
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 4, y + 112, 168, 6);
        g.fillStyle = '#5A5F6A'; g.fillRect(x + 4, y + 104, 50, 8); g.fillRect(x + 122, y + 104, 50, 8);
        g.fillStyle = '#80868F'; g.fillRect(x + 4, y + 104, 50, 2); g.fillRect(x + 122, y + 104, 50, 2);
        g.fillStyle = '#9C7652'; g.fillRect(x + 54, y + 104, 68, 8); g.fillStyle = '#C9A27A'; g.fillRect(x + 54, y + 104, 68, 3);
        g.fillStyle = '#D9DCE0'; g.beginPath(); g.arc(x + 112, y + 116, 3, 0, h.TAU); g.fill();
        g.fillStyle = '#2B2F36'; h.rr(x + 134, y + 118, 18, 24, 3); g.fill();
        g.fillStyle = '#FF5A5A'; g.beginPath(); g.arc(x + 143, y + 126, 4, 0, h.TAU); g.fill();
        h.em('💳', x + 74, y + 156, 22);
        plate(g, h, 'ACCÈS REFUSÉ', x + 88, y + 66, h.C.rose, 10);
        h.plant(x + 26, y + 188, 0.9);
      },
    },
    signs: [['BIENVENUE', 140], ['ACCÈS REFUSÉ', 540, '#CC3366'], ['COMPTE : EN COURS', 930], ['PC : COMMANDÉ', 1280, '#973A73']],
  },
  music: { bpm: 124, swing: 0.08,   // pop joyeuse façon ukulélé : accords pincés, claps, mélodie guillerette
    lead: HDS.api.N(`A4 . C5 . F5 . . E5 F5 . G5 . A5 . . .
                     G5 . E5 . C5 . . D5 E5 . . . G5 . . .
                     F5 . D5 . A4 . . C5 D5 . F5 . A5 . . .
                     G5 . F5 . D5 . Bb4 . C5 . . . . . . .
                     A5 . . G5 F5 . C5 . F5 . A5 . C6 . . .
                     Bb5 . G5 . E5 . . . G5 . . . E5 . C5 .
                     D5 . F5 . A5 . . G5 F5 . D5 . Bb4 . D5 .
                     C5 . E5 . G5 . E5 . F5 . . . . . . .`),
    bass: HDS.api.N(`F2 . . . C3 . . . F2 . . . A2 . . .
                     C3 . . . G2 . . . C3 . . . E2 . . .
                     D2 . . . A2 . . . D2 . . . F2 . . .
                     Bb2 . . . F2 . . . Bb2 . . . D2 . . .
                     F2 . . . C3 . . . F2 . . . A2 . . .
                     C3 . . . G2 . . . C3 . . . E2 . . .
                     D2 . . . A2 . . . D2 . . . F2 . . .
                     C3 . . . G2 . . . C3 . . . C2 . . .`),
    arp: HDS.api.N(`F4 . A4 C5 . A4 F4 . A4 C5 . A4 F4 . C5 A4
                    E4 . G4 C5 . G4 E4 . G4 C5 . G4 E4 . C5 G4
                    D4 . F4 A4 . F4 D4 . F4 A4 . F4 D4 . A4 F4
                    D4 . F4 Bb4 . F4 D4 . F4 Bb4 . F4 D4 . Bb4 F4
                    F4 . A4 C5 . A4 F4 . A4 C5 . A4 F4 . C5 A4
                    E4 . G4 C5 . G4 E4 . G4 C5 . G4 E4 . C5 G4
                    D4 . F4 A4 . F4 D4 . F4 A4 . F4 D4 . A4 F4
                    E4 . G4 C5 . G4 E4 . G4 C5 . G4 E4 . C5 G4`),
    drums: HDS.api.Dr(`k . h . sc . h . k . h k sc . h .`),
    leadType: 'square', leadVol: 0.05, leadGate: 0.6, bassType: 'triangle', bassVol: 0.25, bassGate: 0.7, arpType: 'triangle', arpVol: 0.04 },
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
    y: 175,
    hit: { w: 62, top: 84, bottom: 80 },
    turrets: [[-40, 64], [40, 64]],
    mouthY: 20,
    draw(ctx, b, api) {
      const ph = b.phase, dying = b.dying > 0, t = b.t, TAU = api.TAU, rr = api.rr, C = api.C;
      const T = (s, x, y, sz, col, w = 800) => { ctx.font = `${w} ${sz}px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
      const smoke = (x, y, n) => { for (let i = 0; i < n; i++) { const k = (t * 0.7 + i / n) % 1; ctx.fillStyle = `rgba(80,80,92,${0.38 * (1 - k)})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.1 + t) * 12 * k, y - k * 50, 6 + k * 13, 0, TAU); ctx.fill(); } };
      const eyes = (x, y, r, col) => { const ex = Math.max(-r * 0.4, Math.min(r * 0.4, (api.player.x - b.x) / 60)); for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + sd * r * 1.25, y, r, r * 1.1, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,40,.6)'; ctx.lineWidth = 2; ctx.stroke(); if (dying) { T('×', x + sd * r * 1.25, y + 1, r * 1.5, '#333'); continue; } ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.52, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.26, 0, TAU); ctx.fill(); if (ph === 3) { ctx.strokeStyle = '#2A1020'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + sd * r * 2.1, y - r * 1.3); ctx.lineTo(x + sd * r * 0.5, y - r * 0.8); ctx.stroke(); } } };
      ctx.fillStyle = 'rgba(30,20,30,.2)'; ctx.beginPath(); ctx.ellipse(6, 96, 86, 12, 0, 0, TAU); ctx.fill();
      // un vieux téléphone à clapet, ouvert, qui vibre et sonne
      const ring = ph >= 2 && !dying && Math.floor(t * 2) % 2 === 0, vib = ring ? Math.sin(t * 70) * 2.5 : 0;
      ctx.save(); ctx.translate(vib, Math.sin(t * 2.4) * 2);
      const shell = dying ? '#6E727A' : ph === 3 ? '#7A3A4A' : '#4A4F5C';
      // antenne
      ctx.fillStyle = '#2C2F38'; rr(34, -96, 8, 22, 3); ctx.fill(); ctx.beginPath(); ctx.arc(38, -97, 5, 0, TAU); ctx.fill();
      // moitié haute : l'écran
      ctx.fillStyle = shell; rr(-48, -80, 96, 78, 12); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#2C2F38'; rr(-14, -74, 28, 4, 2); ctx.fill();                                         // écouteur
      const scr = dying ? '#1A1A1A' : ph === 3 ? '#E9B0B0' : '#A9D18E';
      ctx.fillStyle = scr; rr(-38, -64, 76, 54, 4); ctx.fill();
      if (!dying) {
        for (let i = 0; i < 4; i++) { ctx.fillStyle = '#2E4A20'; ctx.fillRect(-32 + i * 5, -58 - i * 2 + 6, 3, 2 + i * 2); }   // réseau
        ctx.strokeStyle = '#2E4A20'; ctx.lineWidth = 1.5; ctx.strokeRect(18, -58, 14, 7); ctx.fillStyle = '#2E4A20'; ctx.fillRect(20, -56, ph === 3 ? 3 : 9, 3);   // batterie
        eyes(0, -34, 7, '#2E4A20');
        T(ph === 1 ? 'Bienvenue !' : ph === 2 ? '3 appels manqués' : 'Batterie faible', 0, -16, 7, '#2E4A20');
        if (ph === 3) { ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-30, -60); ctx.lineTo(-8, -40); ctx.lineTo(-20, -20); ctx.moveTo(-8, -40); ctx.lineTo(10, -48); ctx.stroke(); }
      }
      // la charnière
      ctx.fillStyle = '#2C2F38'; rr(-40, -4, 80, 10, 5); ctx.fill();
      // moitié basse : le clavier
      ctx.fillStyle = shell; rr(-46, 6, 92, 80, 12); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.stroke();
      ctx.fillStyle = C.jaune; rr(-14, 12, 28, 10, 4); ctx.fill();                                             // bouton central
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
      keys.forEach((k, i) => { const kx = -28 + (i % 3) * 28, ky = 30 + Math.floor(i / 3) * 13, lit = ring && (i + Math.floor(t * 8)) % 5 === 0;
        ctx.fillStyle = lit ? '#FBC303' : '#C9CDD4'; rr(kx - 10, ky - 5, 20, 10, 3); ctx.fill(); T(k, kx, ky, 7, '#333'); });
      // les deux haut-parleurs (canons)
      for (const sd of [-1, 1]) { ctx.fillStyle = '#2C2F38'; ctx.beginPath(); ctx.arc(sd * 40, 64, 7, 0, TAU); ctx.fill(); ctx.fillStyle = C.rose; ctx.beginPath(); ctx.arc(sd * 40, 64, 3, 0, TAU); ctx.fill(); }
      if (ring) for (const sd of [-1, 1]) { ctx.strokeStyle = C.jaune; ctx.lineWidth = 2.5; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.arc(sd * 50, -40, 10 + k * 8, sd < 0 ? Math.PI * 0.7 : -Math.PI * 0.3, sd < 0 ? Math.PI * 1.3 : Math.PI * 0.3); ctx.stroke(); } api.emoji('🎵', sd * 66, -66 + Math.sin(t * 6) * 4, 16); }
      ctx.restore();
      if (ph === 3 && !dying) smoke(40, -98, 3);
    },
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
