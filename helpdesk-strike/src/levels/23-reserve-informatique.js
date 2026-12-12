/* Niveau 23 — Lundi 14h : la réserve du service informatique (semaine 2) */
/* Bruitages : tiroir qui grince, câbles qui s'emmêlent, bric-à-brac qui dégringole */
const grince = api => { api.tone(180, 0.35, 'sawtooth', 0.02, 120); api.tone(240, 0.25, 'sawtooth', 0.015, -60, 0.2); };
const emmele = api => api.noise(0.25, 0.08, 1800, { type: 'bandpass', f1: 600, q: 3 });
const degringole = api => { for (let i = 0; i < 4; i++) api.tone(api.rand(300, 700), 0.05, 'square', 0.02, -200, i * 0.07); };
/* Attaque originale « SAC DE NŒUDS » : des câbles qui serpentent en vague */
function sacDeNoeuds(b, api) {
  for (let i = 0; i < 9; i++) {
    const s = api.eShot(b.x - 160 + i * 40, b.y + 50, Math.PI / 2, 120, '➰', 22, { spin: 3 });
    s.wig = i;
  }
  emmele(api); api.bossSay('Je les avais rangés. Avant.');
  return 2.3;
}
/* Attaque originale « AU CAS OÙ » : il garde tout, et vous renvoie tout */
function auCasOu(b, api) {
  const junk = ['🖱️', '🔌', '💿', '📼', '⌨️'];
  for (let i = 0; i < 7; i++) api.eShot(b.x, b.y + 30, Math.PI / 2 + (i - 3) * 0.22, 150 + i * 6, junk[i % junk.length], 20);
  degringole(api); api.bossSay('Ça peut toujours servir !');
  return 1.8;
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
  id: 23,
  name: 'Lundi 14h : la réserve du service info',
  clock: { day: 'LUN', from: 14 * 60, to: 16 * 60 + 30 },
  bossAt: 93,
  difficulty: { hp: 2.1, bullet: 1.52 },
  scrollSpeed: 54,
  panic: {
    lines: ["Il me faut un câble, n'importe lequel !", "Vous avez un chargeur pour ça ?", "Il reste des souris ?", "C'est quoi ce câble violet ?", "On garde ça pour le SAV ?", "La réserve est fermée à clé !"],
    rings: ['desk', 'bell', 'notif', 'vibrate'],
  },
  bg: {
    floorType: 'entrepot',   // sol réel (voir FLOORS dans engine.html)
    floor: '#F6F4F8', floorAlt: '#ECE7F0',
    corridor: '#FFF4CF', line: '#FBC303',
    plan: [['etagere', 'tiroir'], ['bacs', '_'], ['tiroir', 'etagere'], ['_', 'bacs'], ['etagere', 'tiroir'], ['bacs', 'etagere']],
    props: {
      etagere(g, x, y, h) {
        h.room(x, y, { floor: 'vinyl', name: 'RÉSERVE INFO', col: h.C.prune });
        const junk = ['🖱️', '⌨️', '💿', '📼', '🔌', '🖨️', '📠', '💾', '🎧'];
        for (let k = 0; k < 2; k++) {
          const sx = x + 22 + k * 80;
          rayonnage(g, sx, y + 28, 54, 170, 4);
          for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) h.em(junk[Math.floor(h.R() * junk.length)], sx + 14 + c * 26, y + 50 + r * 41, 17);
        }
      },
      tiroir(g, x, y, h) {
        h.roomFloor(x + 4, y + 14, 168, 196, 'vinyl');
        h.cabinet(x + 14, y + 40, 148, 34, '#B9B3A6');   // le meuble à tiroirs
        g.fillStyle = '#8E887B'; g.fillRect(x + 40, y + 74, 96, 40); g.fillStyle = '#E6E1D6'; g.fillRect(x + 44, y + 76, 88, 34);   // le tiroir ouvert
        const cs = ['#FF5A5A', '#2F6FE0', '#FBC303', '#3DDC84', '#973A73', '#333'];
        for (let i = 0; i < 12; i++) { g.strokeStyle = cs[i % 6]; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 50 + i * 7, y + 82); g.bezierCurveTo(x + 20 + i * 12, y + 150, x + 160 - i * 9, y + 130, x + 40 + i * 9, y + 184); g.stroke(); }
        plate(g, h, 'TIROIR À CÂBLES', x + 88, y + 24);
        plate(g, h, 'NE PAS OUVRIR', x + 88, y + 200, h.C.rose);
      },
      bacs(g, x, y, h) {
        h.room(x, y, { floor: 'vinyl', name: 'BACS DE TRI', col: h.C.prune });
        const lab = ['AU CAS OÙ', 'SAV ?', 'VIEUX', 'DIVERS'], col = ['#5B8FD6', '#E0A93A', '#9A6FB5', '#4FAE6A'];
        for (let i = 0; i < 4; i++) {
          const bx = x + 16 + (i % 2) * 76, by = y + 32 + Math.floor(i / 2) * 86;
          g.fillStyle = 'rgba(0,0,0,.2)'; h.rr(bx + 3, by + 3, 68, 74, 6); g.fill();
          g.fillStyle = col[i]; h.rr(bx, by, 68, 74, 6); g.fill();                        // bac en plastique
          g.fillStyle = 'rgba(0,0,0,.25)'; h.rr(bx + 6, by + 18, 56, 50, 4); g.fill();     // l'intérieur
          g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(bx + 26, by + 3, 16, 3);       // la poignée
          h.label(lab[i], bx + 34, by + 11, '#fff', 8); h.em(['🔌', '📦', '🖱️', '❓'][i], bx + 34, by + 44, 22);
        }
      },
    },
    signs: [['RÉSERVE', 140], ['ÇA PEUT SERVIR', 540, '#CC3366'], ['INVENTAIRE ?', 930], ['CÂBLES', 1280, '#973A73']],
  },
  music: { bpm: 150, swing: 0.3,   // jazz swing big band : basse marchante, trompette en shuffle, cuivres piqués
    lead: HDS.api.N(`D5 . . F5 G5 . . F5 D5 . . . Bb4 . . .
                     B4 . . D5 F5 . . D5 G5 . . . F5 . . .
                     Eb5 . . G5 C6 . . Bb5 G5 . . Eb5 C5 . . .
                     F5 . . A5 C6 . . A5 Eb5 . . . . . . .
                     D5 . . F5 Bb5 . . A5 G5 . . F5 D5 . . .
                     Eb5 . . G5 Db5 . . Eb5 G5 . . . Bb4 . . .
                     C5 . . Eb5 G5 . . F5 A4 . . C5 Eb5 . . .
                     D5 . . . Bb4 . . . . . . . . . . .`),
    bass: HDS.api.N(`Bb2 . . . D3 . . . F3 . . . G3 . . .
                     G2 . . . B2 . . . D3 . . . F3 . . .
                     C3 . . . Eb3 . . . G3 . . . A3 . . .
                     F2 . . . A2 . . . C3 . . . Eb3 . . .
                     Bb2 . . . C3 . . . D3 . . . F3 . . .
                     Eb3 . . . G3 . . . Bb2 . . . Db3 . . .
                     C3 . . . Eb3 . . . F2 . . . A2 . . .
                     Bb2 . . . F2 . . . G2 . . . A2 . . .`),
    arp: HDS.api.N(`. . . . . . F4 . . . . . . . D4 .
                    . . . . . . F4 . . . . . . . B3 .
                    . . . . . . G4 . . . . . . . Eb4 .
                    . . . . . . A4 . . . . . . . Eb4 .
                    . . . . . . F4 . . . . . . . D4 .
                    . . . . . . G4 . . . . . . . Db4 .
                    . . . . . . G4 . . . . . . . A3 .
                    . . . . . . F4 . . . . . . . D4 .`),
    chords: HDS.api.Ch(`Bb3+D4+G4 . . . . . . . . . . . . . . .  G3+B3+F4 . . . . . . . . . . . . . . .  C4+Eb4+Bb4 . . . . . . . . . . . . . . .  F3+A3+Eb4 . . . . . . . . . . . . . . .
                       Bb3+D4+G4 . . . . . . . . . . . . . . .  Eb3+G3+Db4 . . . . . . . . . . . . . . .  C4+Eb4+Bb4 . . . . . . . F3+A3+Eb4 . . . . . . .  Bb3+D4+F4 . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`k . h . hr . . h h . . . hr . . h`),
    leadType: 'square', leadVol: 0.05, leadGate: 0.7, bassType: 'triangle', bassVol: 0.2, bassGate: 0.85,
    arpType: 'sawtooth', arpVol: 0.03, padType: 'triangle', padVol: 0.012 },
  bossMusic: { bpm: 156, swing: 0,
    lead: HDS.api.N(`D5 . F5 . D5 . A4 . Bb4 . A4 . G4 . A4 .   D5 . F5 . A5 . G5 . F5 . E5 . D5 . . .
                     C5 . E5 . G5 . E5 . F5 . D5 . Bb4 . G4 .   A4 . C#5 . E5 . A5 . G5 . E5 . C#5 . . .`),
    bass: HDS.api.riff(['D2', 'Bb1', 'C2', 'A1'], [0, 0, 12, 0, 7, 0, 12, 0]),
    arp: null, drums: HDS.api.Dr(`kh . h . sh . h k kh . h k sh . h h`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.13, arpType: 'square', arpVol: 0 },
  enemies: {
    cable: { name: 'Câble « au cas où »', em: '➰', hp: 2, size: 36, score: 140, col: '#2F6FE0', atk: 'noeud', cd: [1.7, 2.4], noChair: true, spin: 2,
      say: ['Je sers à quelque chose.', 'Je suis en USB-quelque chose.', 'On m’a gardé par prudence.'], kill: ['Câble enroulé ✔', 'Étiqueté et rangé', 'Recyclé'], voice: 1.2 },
    souris: { name: 'Souris à boule', em: '🖱️', hp: 3, size: 38, score: 200, col: '#9C8FA8', atk: 'boule', cd: [1.8, 2.5], noChair: true,
      say: ['Il faut nettoyer ma boule.', 'Je saute un peu, c’est normal.', 'J’ai connu Windows 3.1.'], kill: ['Boule nettoyée ✔', 'Souris recyclée'], voice: 1.3 },
    chargeur: { name: 'Chargeur mystère', em: '🔌', hp: 3, size: 38, score: 200, col: '#333', atk: 'jus', cd: [1.6, 2.3], noChair: true,
      say: ['Je vais sur… quelque chose.', '19 volts. Ou 12. On verra.', 'Mon appareil a disparu en 2014.'], kill: ['Chargeur identifié ✔', 'Il allait sur le fax !'], voice: 0.9 },
    boite: { name: 'Boîte vide gardée pour le SAV', em: '🎁', hp: 7, size: 48, score: 400, col: '#D9B98A', atk: 'vide', cd: [2.1, 2.9], tough: true, noChair: true,
      say: ['On ne jette pas la boîte !', 'Le SAV exige l’emballage d’origine.', 'Je suis vide. Et fière.'], kill: ['Boîte aplatie ✔', 'Direction le tri !'], voice: 0.8 },
  },
  attacks: {
    noeud(e, api) { const r = api.rand(0, 6); for (let i = 0; i < 5; i++) api.eShot(e.x, e.y, r + i / 5 * api.TAU, 115, '➰', 18, { spin: 4 }); emmele(api); },
    boule(e, api) { const s = api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 170, '⚪', 16); s.bounce = 1; api.SFX.hit(); },
    jus(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.5, 190, '⚡', 20); api.SFX.usb(); },
    vide(e, api) { api.fan(e.x, e.y + 16, Math.PI / 2, 6, 1.2, 150, '📦', 20); grince(api); },
  },
  killLines: ['Rangé ✔', 'Étiqueté', 'Jeté (enfin)', 'Ça ne servira plus', 'Recyclé', 'Tri fait'],
  onUpdate(dt, api) {
    const bs = api.bullets;
    for (let i = 0; i < bs.length; i++) {
      const s = bs[i];
      if (s.wig !== undefined) s.vx = Math.sin(api.time * 4 + s.wig) * 70;
      if (s.bounce === 1 && (s.x < 12 || s.x > 468)) { s.vx = -s.vx; s.bounce = 2; }
    }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('LUNDI 14H00', 'Niveau 23 — La réserve du service info'));
    at(3, () => stream('cable', 6, 'L', 90, 0.3, 'swoop'));
    at(6, () => line('souris', 4, 'down', { vy: 115 }));
    at(9, () => { spawn('chargeur', 120, -40, 'hover', { ty: 150, stay: 6 }); spawn('chargeur', 360, -40, 'hover', { ty: 190, stay: 6 }); });
    at(12, () => stream('stagiaire', 6, 'R', 110, 0.3, 'swoop'));
    at(15, () => stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'));
    at(18, () => spawn('boite', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'weapon' }));
    at(20, () => banner('14H20', '« Il me faut juste un câble. Un. »'));
    at(22, () => stream('cable', 6, 'R', 140, 0.3, 'swoop'));
    at(25, () => vform('souris', 5, 'down', { vy: 120 }));
    at(28, () => { spawn('compta', 110, -40, 'dive', { ty: 170 }); spawn('compta', 370, -40, 'dive', { ty: 170 }); spawn('chargeur', 240, -80, 'hover', { ty: 140, stay: 6 }); });
    at(31, () => stream('commercial', 4, 'L', 90, 0.45, 'swoop'));
    at(34, () => line('cable', 5, 'sine', { vy: 90 }));
    at(37, () => { spawn('boite', 130, -60, 'hover', { ty: 150, stay: 8 }); spawn('boite', 350, -60, 'hover', { ty: 190, stay: 8, drop: 'battery' }); });
    at(40, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(43, () => stream('souris', 5, 'L', 120, 0.3, 'swoop'));
    at(46, () => loopWave('cable', 5, 'L'));
    at(48, () => banner('15H00', 'Trouvé : 47 câbles. Le bon : non.'));
    at(50, () => { spawn('chargeur', 90, -40, 'hover', { ty: 160, stay: 7 }); spawn('chargeur', 390, -40, 'hover', { ty: 160, stay: 7 }); spawn('manager', 240, -60, 'hover', { ty: 200, stay: 7, drop: 'life' }); });
    at(54, () => stream('stagiaire', 7, 'R', 90, 0.25, 'swoop'));
    at(57, () => spawn('boite', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }));
    at(60, () => { stream('cable', 5, 'L', 100, 0.3, 'swoop'); stream('souris', 4, 'R', 170, 0.4, 'swoop'); });
    at(64, () => { spawn('boite', 110, -60, 'hover', { ty: 150, stay: 8 }); spawn('chargeur', 370, -60, 'hover', { ty: 170, stay: 8 }); });
    at(67, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(70, () => line('souris', 5, 'sine', { vy: 85 }));
    at(72, () => banner('15H45', 'La boîte « au cas où » est pleine'));
    at(74, () => { stream('cable', 6, 'L', 80, 0.25, 'swoop'); stream('cable', 6, 'R', 150, 0.25, 'swoop'); });
    at(78, () => { for (let i = 0; i < 5; i++) spawn('chargeur', 60 + i * 90, -40 - (i % 2) * 50, 'down', { vy: 125 }); });
    at(81, () => { spawn('boite', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'bomb' }); spawn('souris', 100, -60, 'hover', { ty: 190, stay: 7 }); spawn('souris', 380, -60, 'hover', { ty: 190, stay: 7 }); });
    at(85, () => stream('commercial', 5, 'R', 100, 0.35, 'swoop'));
    at(88, () => { stream('urgent', 8, 'T', 0, 0.28, 'kamikaze'); line('stagiaire', 5, 'down', { vy: 135 }); });
    at(91, () => banner('16H15', 'Le tiroir du bas bouge tout seul'));
    at(4.5, () => stream('stagiaire', 4, 'R', 60, 0.3, 'swoop'));
    at(10.5, () => line('stagiaire', 4, 'down', { vy: 130 }));
    at(23.5, () => stream('stagiaire', 4, 'L', 70, 0.3, 'swoop'));
    at(33, () => line('stagiaire', 5, 'sine', { vy: 100 }));
    at(52.5, () => stream('urgent', 4, 'T', 0, 0.4, 'kamikaze'));
    at(62, () => line('stagiaire', 5, 'down', { vy: 135 }));
    at(76.5, () => stream('commercial', 4, 'L', 70, 0.4, 'swoop'));
    at(83.5, () => line('stagiaire', 5, 'down', { vy: 140 }));
  },
  warning: ['⚠ LE TIROIR S’OUVRE ⚠', 'Personne ne l’a rangé depuis 2008.'],
  boss: {
    name: 'LE TIROIR À CÂBLES',
    quote: 'Tout y est. Rien ne se trouve.',
    intro: ['LE TIROIR À CÂBLES', 'Contient : tout · Trouvable : rien'],
    firstSay: 'Vous cherchez un câble ? J’en ai 400.',
    hp: 500,
    y: 170,
    hit: { w: 86, top: 80, bottom: 76 },
    turrets: [[-78, 18], [78, 18]],
    mouthY: 30,
    draw(ctx, b, api) {
      const ph = b.phase, dying = b.dying > 0, t = b.t, TAU = api.TAU, rr = api.rr, C = api.C;
      const T = (s, x, y, sz, col, w = 800) => { ctx.font = `${w} ${sz}px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
      const smoke = (x, y, n) => { for (let i = 0; i < n; i++) { const k = (t * 0.7 + i / n) % 1; ctx.fillStyle = `rgba(80,80,92,${0.38 * (1 - k)})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.1 + t) * 12 * k, y - k * 50, 6 + k * 13, 0, TAU); ctx.fill(); } };
      const eyes = (x, y, r, col) => { const ex = Math.max(-r * 0.4, Math.min(r * 0.4, (api.player.x - b.x) / 60)); for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + sd * r * 1.25, y, r, r * 1.1, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,40,.6)'; ctx.lineWidth = 2; ctx.stroke(); if (dying) { T('×', x + sd * r * 1.25, y + 1, r * 1.5, '#333'); continue; } ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.52, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.26, 0, TAU); ctx.fill(); if (ph === 3) { ctx.strokeStyle = '#2A1020'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + sd * r * 2.1, y - r * 1.3); ctx.lineTo(x + sd * r * 0.5, y - r * 0.8); ctx.stroke(); } } };
      ctx.fillStyle = 'rgba(30,20,30,.2)'; ctx.beginPath(); ctx.ellipse(6, 96, 86, 12, 0, 0, TAU); ctx.fill();
      // un caisson de bureau dont le tiroir du haut déborde de câbles emmêlés
      const shake = ph === 3 && !dying ? Math.sin(t * 38) * 2 : 0;
      ctx.save(); ctx.translate(shake, Math.sin(t * 2) * 2);
      const metal = dying ? '#8E949C' : ph === 3 ? '#8E6E7E' : '#A4AAB3';
      // câbles qui sortent (derrière le tiroir)
      const cols = ['#2F6FE0', '#FBC303', '#E03030', '#3DDC84', '#CC3366', '#333', '#F2F2F2'];
      const nC = dying ? 3 : 5 + ph * 2;
      for (let i = 0; i < nC; i++) {
        const sd = i % 2 ? 1 : -1, a = t * (dying ? 0.5 : 2 + ph) + i * 1.7, len = 40 + (i % 3) * 16;
        ctx.strokeStyle = cols[i % cols.length]; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
        const x0 = -50 + i * (100 / Math.max(1, nC - 1)), y0 = -54;
        const x2 = x0 + sd * (30 + Math.sin(a) * 20), y2 = y0 - len + (dying ? len * 0.8 : 0);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + sd * 40, y0 - 30 + Math.cos(a) * 14, x2 - sd * 40, y2 + 20, x2, y2); ctx.stroke();
        ctx.fillStyle = '#ddd'; ctx.fillRect(x2 - 3, y2 - 4, 6, 8);                                        // la prise au bout
      }
      ctx.lineCap = 'butt';
      // le caisson
      ctx.fillStyle = metal; rr(-70, -40, 140, 116, 6); ctx.fill(); ctx.strokeStyle = 'rgba(40,40,50,.45)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-66, -36, 132, 4);
      for (let k = 0; k < 2; k++) { ctx.strokeStyle = 'rgba(40,40,50,.35)'; ctx.strokeRect(-62, 6 + k * 34, 124, 30); ctx.fillStyle = '#5E646C'; rr(-14, 18 + k * 34, 28, 5, 2); ctx.fill(); }
      // le tiroir ouvert (vu de face, tiré vers nous)
      ctx.fillStyle = dying ? '#9AA0A8' : '#B9BEC6'; rr(-78, -62, 156, 26, 4); ctx.fill(); ctx.strokeStyle = 'rgba(40,40,50,.5)'; ctx.stroke();
      ctx.fillStyle = '#fff'; rr(-30, -56, 60, 13, 2); ctx.fill(); T(dying ? 'RANGÉ ✔' : 'CÂBLES (DIVERS)', 0, -49, 7, dying ? '#1E9E57' : '#555');
      // visage : deux ports réseau pour les yeux, la poignée pour la bouche
      eyes(0, -16, 9, ph === 3 ? '#E03030' : '#2F6FE0');
      ctx.fillStyle = '#5E646C'; rr(-18, 2 + (ph === 3 ? 2 : 0), 36, 6, 3); ctx.fill();
      // les deux prises qui pendent (canons)
      for (const sd of [-1, 1]) { ctx.strokeStyle = '#333'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sd * 66, -30); ctx.quadraticCurveTo(sd * 84, -10, sd * 78, 10); ctx.stroke(); ctx.fillStyle = C.jaune; ctx.beginPath(); ctx.arc(sd * 78, 18, 10, 0, TAU); ctx.fill(); api.emoji('🔌', sd * 78, 18, 14); }
      if (ph >= 2 && !dying && Math.floor(t * 8) % 3 === 0) api.emoji('⚡', 40 * Math.sin(t * 3), -70, 16);
      ctx.restore();
      if (ph === 3 && !dying) smoke(-50, -70, 4);
    },
    look: { body: '#9C8FA8', trim: '#FBC303', seat: '#C9C3B5', seatLine: '#6E6278', turret: '🔌', turretBg: '#2F6FE0', props: ['➰', '🖱️'], tie: null,
      heads: ['🗄️', '😬', '🤯'], dead: '📭',
      screen: ['RANGÉ (NON)', 'EMMÊLÉ', 'NŒUD GORDIEN'], screenBg: ['#fff', '#FFF4CF', '#973A73'], screenFg: ['#6E6278', '#6E6278', '#fff'] },
    says: ['Le câble HDMI ? Tout au fond.', 'Ce câble ? C’est celui du minitel.', 'J’ai aussi des souris à boule !', 'On ne jette rien ici.', 'Le chargeur va sur le fax.', 'Démêlez-moi si vous l’osez.', 'J’ai un adaptateur pour tout. Sauf ça.'],
    phaseLines: [null, ['PHASE 2', 'Les câbles se rebellent', 'Ils étaient rangés ! (non)'],
      ['PHASE 3', 'Le grand nœud', 'TOUT EST BRANCHÉ À TOUT !']],
    phases: [
      [{ type: 'fan', em: '➰', n: 5, spread: 0.9, speed: 160, size: 22, cd: 1.5 },
       { type: 'custom', fn: sacDeNoeuds, cd: 2.3 },
       { type: 'ring', em: '🔌', n: 12, speed: 120, cd: 1.7, sfx: 'usb' }],
      [{ type: 'custom', fn: sacDeNoeuds, cd: 2.1 },
       { type: 'custom', fn: auCasOu, cd: 1.8 },
       { type: 'burst', em: '⚡', n: 5, gap: 0.12, speed: 240, cd: 1.7 },
       { type: 'summon', enemy: 'cable', pattern: 'kamikaze', offsets: [-90, 90], cd: 1.6 },
       { type: 'spiral', em: '➰', dur: 1.5, rate: 0.08, arms: 2, speed: 150, cd: 2 }],
      [{ type: 'beam', label: 'CÂBLE DE 30 MÈTRES', em: '🔌', say: 'Je me déroule… JUSQU’À VOUS !', cd: 1.2 },
       { type: 'custom', fn: sacDeNoeuds, cd: 1.9 },
       { type: 'custom', fn: auCasOu, cd: 1.6 },
       { type: 'ring', em: '➰', n: 18, speed: 140, cd: 1.3 },
       { type: 'spiral', em: '⚡', dur: 2, rate: 0.06, arms: 3, speed: 160, cd: 2.0 }],
    ],
    summon: { type: 'souris', from: 2, every: [8, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'D’accord… je me laisse ranger.',
    clear: ['TIROIR RANGÉ ✔', 'Câbles étiquetés. Le HDMI était dedans.'],
    bonus: 34000,
  },
  report: {
    headline: 'Lundi 16h30 : la réserve est rangée 🗄️',
    rows: [['Câbles étiquetés', '412'], ['Chargeurs identifiés', '3 sur 58'], ['Boîtes « au cas où »', 'Aplaties (sauf une)']],
    stars: 4,
    quote: '« Ah, finalement j’avais pas besoin de câble. »',
  },
});
