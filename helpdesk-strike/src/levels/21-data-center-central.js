/* Niveau 21 — Le data center central : le Bug Originel (NIVEAU FINAL) */
/* Attaque originale « FORK BOMB » : des processus qui se dupliquent en plein vol */
function forkBomb(b, api) {
  const a0 = api.aim(b.x, b.y + 60);
  for (let i = 0; i < 4; i++) {
    const s = api.eShot(b.x + (i - 1.5) * 26, b.y + 60, a0 + (i - 1.5) * 0.3, 135, '🧬', 24, { spin: 3 });
    s.fork = 0.85;
  }
  api.SFX.usb(); api.bossSay('fork() ! fork() ! fork() !');
  return 2.4;
}
/* Attaque originale « COPIER-COLLER » : la volée du boss est collée depuis les deux bords */
function copierColler(b, api) {
  api.fan(b.x, b.y + 60, api.aim(b.x, b.y + 60), 5, 0.7, 165, '📋', 24);
  api.SFX.ticket(); api.bossSay('Ctrl+C…');
  api.after(0.9, () => {
    if (!api.boss) return;
    for (const sx of [24, 456]) api.fan(sx, 150, api.aim(sx, 150), 3, 0.5, 160, '📋', 24);
    api.SFX.ticket(); api.bossSay('…Ctrl+V !');
  });
  return 2.6;
}
/* Attaque originale « MUR DE PIXELS » : des rangées d'écran bleu avec un passage qui se décale */
function murPixels(b, api, rows, fast) {
  rows = rows || 4;
  let gx = Math.max(100, Math.min(380, api.player.x + api.rand(-60, 60)));
  for (let r = 0; r < rows; r++) {
    const cx = gx;
    api.after(r * (fast ? 0.62 : 0.8), () => {
      if (!api.boss) return;
      for (let x = 19; x < 480; x += 38) { if (Math.abs(x - cx) < 72) continue; api.eShot(x, -12, Math.PI / 2, 140, '🟦', 24); }
    });
    gx = Math.max(100, Math.min(380, gx + api.pick([-1, 1]) * api.rand(55, 100)));
  }
  api.SFX.whoosh();
  return rows * 0.8 + 1.4;
}
function mur4(b, api) { api.bossSay('Pixels corrompus !'); return murPixels(b, api, 4, false); }
function ecranBleu(b, api) {
  b.mem.bsod = b.t + 4.2;
  api.bossSay('ÉCRAN BLEU GÉNÉRAL !'); api.shake(0.4); api.SFX.alarm();
  const d = murPixels(b, api, 5, true);
  api.after(2.5, () => { if (api.boss) for (let k = 0; k < 8; k++) api.eShot(api.rand(20, 460), -20 - api.rand(0, 120), Math.PI / 2, 150, '🟦', 22); });
  return d + 0.6;
}
/* caption painted flat on the room floor (stays sharp under the relief of the furniture), with a light outline */
function floorLabel(h, s, x, y, col, size = 9) {
  const g = h.floorG; g.save(); g.font = '800 ' + size + 'px ' + h.F_UI; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
HDS.registerLevel({
  id: 21,
  name: 'Le data center central : le Bug Originel',
  clock: { day: 'LUN', from: 5, to: 3 * 60 + 33 },
  bossAt: 99,
  difficulty: { hp: 2.0, bullet: 1.5 },
  panic: {
    lines: ['Tous les voyants sont rouges !', 'Le compteur de tickets déborde !', 'Il y a un bug dans le bug !', 'La salle des machines tremble !', "On a besoin de toute l'équipe !", "Ça vient du tout premier fichier !"],
    rings: ['bell', 'desk', 'mobile', 'notif', 'vibrate', 'dtmf', 'busy', 'fax', 'hold'],
    people: ['🧑‍💻', '👩‍💻', '🧑‍🔧'],
    lead: 15,
  },
  scrollSpeed: 66,
  bg: {
    floorType: 'plancher',   // sol réel (voir FLOORS dans engine.html)
    floor: '#F3F7FC', floorAlt: '#E6EEF8',
    corridor: '#DDEBFF', line: '#00B7D5',
    plan: [['rack', 'fibre'], ['compteur', 'rack'], ['froid', 'noc'], ['rack', 'onduleur'], ['fibre', 'compteur'], ['noc', 'froid']],
    props: {
      rack(g, x, y, h) {
        h.room(x, y, { floor: 'tech', name: 'ALLÉE B · BAIES 12 À 14', col: h.C.prune, windows: false, door: 'b' });
        for (let c = 0; c < 3; c++) {
          const cx = x + 12 + c * 54;
          g.fillStyle = 'rgba(0,0,0,.22)'; h.rr(cx + 3, y + 33, 48, 150, 3); g.fill(); g.fillStyle = '#22263F'; h.rr(cx, y + 30, 48, 150, 3); g.fill();
          for (let r = 0; r < 9; r++) {
            const ry = y + 36 + r * 16;
            g.fillStyle = '#383D63'; g.fillRect(cx + 4, ry, 40, 12);
            const k = (r * 5 + c * 3) % 7;
            g.fillStyle = k === 0 ? '#FF5A5A' : k < 4 ? '#3DDC84' : '#00B7D5'; g.beginPath(); g.arc(cx + 38, ry + 6, 2.5, 0, h.TAU); g.fill();
            g.fillStyle = '#5A6090'; g.fillRect(cx + 8, ry + 4, 18, 2);
          }
        }
        floorLabel(h, 'uptime : 99,98 %', x + 40, y + 194, h.C.rose, 8);
      },
      fibre(g, x, y, h) {
        h.room(x, y, { floor: 'dark', name: 'FIBRE OPTIQUE', col: '#00B7D5', windows: false });
        h.rack(x + 10, y + 22, 156, 14); h.rack(x + 10, y + 182, 156, 14);   // the two fibre distribution frames
        
        const cols = ['#00E5FF', '#FF4FD8', '#FBC303', '#3DDC84', '#7C6BFF'];
        g.lineCap = 'round';
        for (let i = 0; i < 10; i++) {
          g.strokeStyle = cols[i % 5]; g.lineWidth = 3; g.globalAlpha = 0.9;
          g.beginPath(); g.moveTo(x + 14 + i * 16, y + 38);
          g.bezierCurveTo(x + 14 + i * 16 + (i % 2 ? 40 : -40), y + 90, x + 150 - i * 12, y + 130, x + 20 + i * 14, y + 178); g.stroke();
          g.fillStyle = cols[i % 5]; g.beginPath(); g.arc(x + 20 + i * 14, y + 178, 4, 0, h.TAU); g.fill();
        }
        g.globalAlpha = 1; g.lineCap = 'butt';
        floorLabel(h, '(ne pas plier)', x + 88, y + 160, '#FF8AE6', 9);
      },
      compteur(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'COMPTEUR GÉANT', col: h.C.prune });
        h.chair(x + 50, y + 172, Math.PI); h.chair(x + 126, y + 172, Math.PI);
        g.fillStyle = '#12162B'; h.rr(x + 8, y + 26, 160, 130, 6); g.fill();   // the giant wall display
        h.label('TICKETS DE L\'ANNÉE', x + 88, y + 46, '#7FE9FF', 9);
        h.label('412 873', x + 88, y + 84, '#FBC303', 26);
        for (let i = 0; i < 10; i++) { g.fillStyle = i % 3 === 0 ? '#FF5A5A' : '#3DDC84'; g.fillRect(x + 18 + i * 14, y + 150 - (i * 37 % 40) - 12, 10, (i * 37 % 40) + 12); }
        h.label('clos : 412 872', x + 88, y + 108, '#fff', 9);
        floorLabel(h, '« le dernier est en cours »', x + 88, y + 196, h.C.rose, 8);
      },
      froid(g, x, y, h) {
        h.room(x, y, { floor: 'tech', name: 'ALLÉE FROIDE', col: '#2F6FE0', windows: false });
        g.fillStyle = 'rgba(120,190,255,.22)'; g.fillRect(x + 6, y + 16, 164, 188);   // the cold air
        
        for (const cx of [x + 52, x + 124]) {
          g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, y + 90, 32, 0, h.TAU); g.fill(); g.strokeStyle = '#5BA7D6'; g.lineWidth = 3; g.stroke();
          g.fillStyle = '#9ED4F2'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(cx, y + 90); g.arc(cx, y + 90, 26, i * 1.256, i * 1.256 + 0.7); g.fill(); }
        }
        h.em('❄️', x + 30, y + 150, 24); h.em('❄️', x + 146, y + 150, 24); h.em('🌬️', x + 88, y + 150, 24);
        floorLabel(h, '18 °C · pull obligatoire', x + 88, y + 190, h.C.rose, 9);
      },
      noc(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'SALLE DE SUPERVISION', col: h.C.prune });
        h.table(x + 88, y + 160, 150, 30, 'rect'); for (let i = 0; i < 3; i++) h.chair(x + 40 + i * 48, y + 186, 0);
        for (let i = 0; i < 6; i++) {
          const mx = x + 12 + (i % 3) * 54, my = y + 28 + Math.floor(i / 3) * 50;
          g.fillStyle = '#22263F'; h.rr(mx, my, 48, 40, 4); g.fill();
          g.strokeStyle = i % 4 === 1 ? '#FF5A5A' : '#3DDC84'; g.lineWidth = 1.5; g.beginPath();
          for (let k = 0; k < 8; k++) { const px = mx + 4 + k * 5.5, py = my + 22 + Math.sin(i * 2 + k * 1.3) * 10; k ? g.lineTo(px, py) : g.moveTo(px, py); }
          g.stroke();
        }
        h.em('☕', x + 40, y + 160, 18); h.em('🎧', x + 88, y + 160, 18); h.em('🍕', x + 136, y + 160, 18);
        floorLabel(h, 'astreinte : toute l\'équipe', x + 88, y + 136, h.C.rose, 9);
      },
      onduleur(g, x, y, h) {
        h.room(x, y, { floor: 'tech', name: 'ONDULEUR', col: h.C.prune, windows: false });
        
        for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(0,0,0,.22)'; h.rr(x + 21 + i * 36, y + 47, 30, 96, 3); g.fill(); g.fillStyle = '#444B6B'; h.rr(x + 18 + i * 36, y + 44, 30, 96, 3); g.fill(); g.fillStyle = '#3DDC84'; g.fillRect(x + 22 + i * 36, y + 138 - 20 - (i * 17 % 50), 22, 20 + (i * 17 % 50)); }
        h.em('🔋', x + 50, y + 168, 24); h.em('⚡', x + 126, y + 168, 24);
        floorLabel(h, 'autonomie : 12 min (de suspense)', x + 88, y + 192, h.C.rose, 8);
      },
    },
    signs: [['ALLÉE CENTRALE', 120, '#00B7D5'], ['ZONE CRITIQUE', 560, '#CC3366'], ['NE PAS DÉBRANCHER', 1040]],
  },
  music: {   // metal 8-bit (composition originale)
    bpm: 168, swing: 0,
    lead: HDS.api.N(`B4 . . . E5 . . . D5 . B4 . A4 . G4 .
                     F#4 . . . . . E4 . F#4 . G4 . A4 . . .
                     B4 . . . E5 . F#5 . G5 . F#5 . E5 . D5 .
                     E5 . . . B4 . . . E4 . . . . . . .`),
    bass: HDS.api.N(`E2 E2 E2 E2 G2 . E2 E2 E2 E2 Bb2 . A2 . G2 .
                     D2 D2 D2 D2 F#2 . D2 D2 D2 D2 A2 . G2 . F#2 .
                     E2 E2 E2 E2 G2 . E2 E2 E2 E2 Bb2 . A2 . G2 .
                     C2 C2 C2 C2 D2 D2 D2 D2 E2 E2 E2 E2 E2 . . .`),
    drums: HDS.api.Dr(`kh k . k sk . k k kh k . k sk . ko k`),
    leadType: 'sawtooth', leadVol: 0.04, leadGate: 0.85, bassType: 'sawtooth', bassVol: 0.05, bassGate: 0.6,
  },
  bossMusic: {
    bpm: 200, swing: 0,
    lead: HDS.api.N(`E5 E5 . B5 . E6 . D6 . B5 . G5 . F5 . E5   C5 C5 . G5 . C6 . B5 . G5 . E5 . D#5 . E5
             A5 A5 . E6 . A6 . G6 . E6 . C6 . B5 . A5   B5 . F6 . B6 . A6 . F6 . D6 . B5 . E6 . .`),
    bass: HDS.api.riff(['E1', 'C2', 'A1', 'B1'], [0, 0, 12, 0, 0, 12, 0, 12]),
    arp: HDS.api.riff(['E4', 'G4', 'B4', 'E5'], [0, 0, 0, 0]).map((n, i) => i % 4 === 1 ? n : null),
    drums: HDS.api.Dr(`kh . h k sh . h k kh k h . sh . hk kh`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.15, arpType: 'square', arpVol: 0.03,
  },
  enemies: {
    bugE: { name: 'Bug élite', em: '🐛', hp: 5, size: 42, score: 320, col: '#4B8F3A', atk: 'bugfan', cd: [1.5, 2.2],
      say: ['Je suis un bug de production.', 'Reproductible : jamais.', 'Ça marche sur ma machine.', 'Je me multiplie !'],
      kill: ['Bug corrigé ✔', 'Correctif déployé', 'Régression évitée'], voice: 1.3 },
    virusE: { name: 'Virus mutant', em: '🦠', hp: 7, size: 44, score: 420, col: '#8A2BE2', atk: 'mutant', cd: [2, 2.8], spin: 1.5,
      say: ['Nouvelle variante !', 'Signature inconnue.', 'Je mute à chaque lecture.'],
      kill: ['Quarantaine ✔', 'Variante neutralisée', 'Analyse terminée'], voice: 0.8, noChair: true },
    trojan: { name: 'Cheval de Troie', em: '🐴', hp: 14, size: 52, score: 800, col: '#8B5A2B', atk: 'cheval', cd: [2.4, 3.2], tough: true,
      say: ['Un cadeau pour vous !', 'Joyeuses fêtes (pièce jointe).', 'Ouvrez, ça ne mord pas.'],
      kill: ['Cheval retiré ✔', 'Pièce jointe supprimée', 'Soldats renvoyés'], voice: 0.7, prop: '🎁' },
    bsod: { name: 'Écran bleu', em: '🟦', hp: 11, size: 48, score: 650, col: '#2F6FE0', atk: 'bleu', cd: [2.2, 3], tough: true, noChair: true,
      say: [':(', 'Votre appareil a rencontré un problème.', 'Redémarrage à 0 %…', 'Collecte des informations…'],
      kill: ['Redémarré ✔', 'Dump enregistré', '100 % terminé'], voice: 0.9,
      draw(ctx, e, api) {
        const s = e.d.size;
        ctx.fillStyle = 'rgba(51,51,51,.15)'; ctx.beginPath(); ctx.ellipse(e.x + 10, e.y + 18, s * 0.5, s * 0.25, 0, 0, api.TAU); ctx.fill();
        ctx.fillStyle = '#2F6FE0'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; api.rr(e.x - s * 0.55, e.y - s * 0.42, s * 1.1, s * 0.84, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(s * 0.5)}px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(':(', e.x - 4, e.y - 4);
        ctx.fillRect(e.x - s * 0.4, e.y + s * 0.18, s * 0.8 * ((e.t * 0.3) % 1), 4);
        if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.6)'; api.rr(e.x - s * 0.55, e.y - s * 0.42, s * 1.1, s * 0.84, 6); ctx.fill(); }
      } },
    rancon: { name: 'Rançongiciel', em: '🔒', hp: 8, size: 42, score: 470, col: '#CC3366', atk: 'rancon', cd: [1.9, 2.6],
      say: ['Vos fichiers sont… rangés.', 'Veuillez patienter (sinon pas).', 'Mot de passe : post-it.'],
      kill: ['Déchiffré ✔', 'Sauvegarde restaurée !', 'Clé retrouvée'], voice: 0.6 },
    glitch: { name: 'Glitch', em: '👾', hp: 4, size: 38, score: 250, col: '#00B7D5', atk: 'pixel', cd: [1.4, 2.0], noChair: true,
      say: ['Gl-gl-glitch !', 'Rendu corrompu.', '▒▒▒▒▒▒'], kill: ['Pixel perdu ✔', 'Image rafraîchie'], voice: 1.6 },
  },
  attacks: {
    bugfan(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 5, 0.8, 160, '🐛', 20); api.SFX.mail(); },
    mutant(e, api) {
      api.eShot(e.x - 14, e.y + 10, api.aim(e.x, e.y) - 0.2, 135, '🦠', 22, { homing: 1.4 });
      api.eShot(e.x + 14, e.y + 10, api.aim(e.x, e.y) + 0.2, 135, '🦠', 22, { homing: 1.4 });
      api.SFX.usb();
    },
    cheval(e, api) {
      for (let i = 0; i < 9; i++) api.eShot(e.x, e.y, i / 9 * api.TAU + e.t, 100, '🧬', 20, { spin: 3 });
      api.fan(e.x, e.y + 14, api.aim(e.x, e.y), 3, 0.35, 190, '🎁', 22);
      api.SFX.printer();
    },
    bleu(e, api) { api.fan(e.x, e.y + 14, Math.PI / 2, 7, 1.6, 150, '🟦', 20); api.SFX.ticket(); },
    rancon(e, api) {
      for (let i = 0; i < 3; i++) api.after(i * 0.14, () => { if (!e.dead) api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 205, '🔒', 20); });
      api.SFX.ring();
    },
    pixel(e, api) { api.fan(e.x, e.y + 10, api.aim(e.x, e.y), 3, 0.3, 175, '▪️', 22); api.SFX.mail(); },
  },
  patterns: {
    glitch(e, dt, api) {
      e.y += 72 * dt;
      if (e.gt === undefined) e.gt = 0.7;
      e.gt -= dt;
      if (e.gt <= 0) { e.gt = 0.9; e.x = Math.max(30, Math.min(450, e.x + api.pick([-1, 1]) * api.rand(50, 90))); e.flash = 0.12; }
    },
  },
  killLines: ['Ticket clos ✔', 'Bug corrigé !', 'Merci l\'équipe !', 'Redémarré (ça marche)', 'Correctif en prod', 'Compteur : −1'],
  onUpdate(dt, api) {
    const bs = api.bullets;
    for (let i = bs.length - 1; i >= 0; i--) {
      const s = bs[i];
      if (s.fork && s.t > s.fork) {                    // fork bomb : le processus se duplique
        s.fork = 0; s.dead = true;
        const a0 = Math.random() * 6.28;
        for (let k = 0; k < 5; k++) api.eShot(s.x, s.y, a0 + k / 5 * api.TAU, 105, '🔹', 18);
        api.sparkle(s.x, s.y, '#00B7D5', 6);
      }
    }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    const gl = (n, o) => { for (let i = 0; i < n; i++) spawn('glitch', 60 + (i + 0.5) * (360 / n), -30 - i * 25, 'glitch', o || {}); };
    at(0.3, () => banner('LUNDI 00H05', 'Niveau 21 — Le data center central'));
    at(3,  () => stream('bugE', 5, 'L', 90, 0.3, 'swoop'));
    at(6,  () => { gl(5); stream('urgent', 4, 'T', 0, 0.4, 'kamikaze'); });
    at(9,  () => { spawn('virusE', 130, -40, 'hover', { ty: 150, stay: 8 }); spawn('virusE', 350, -40, 'hover', { ty: 190, stay: 8 }); });
    at(12, () => stream('rancon', 5, 'R', 120, 0.35, 'swoop'));
    at(15, () => { spawn('bsod', 240, -60, 'hover', { ty: 150, stay: 9 }); vform('bugE', 5, 'down', { vy: 125 }); });
    at(18, () => { spawn('rancon', 100, -40, 'dive', { ty: 170 }); spawn('rancon', 240, -90, 'dive', { ty: 210 }); spawn('rancon', 380, -40, 'dive', { ty: 170 }); });
    at(20.5, () => banner('01H17', 'Le compteur de tickets passe à 400 000'));
    at(22, () => { gl(6); stream('bugE', 6, 'L', 80, 0.28, 'swoop'); });
    at(25, () => { spawn('trojan', 240, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }); stream('urgent', 6, 'T', 0, 0.35, 'kamikaze'); });
    at(28, () => { stream('virusE', 4, 'R', 100, 0.45, 'swoop'); });
    at(31, () => { spawn('bsod', 120, -60, 'hover', { ty: 160, stay: 8 }); spawn('bsod', 360, -60, 'hover', { ty: 200, stay: 8 }); });
    at(34, () => { vform('glitch', 7, 'glitch', { vy: 110 }); });
    at(37, () => { stream('rancon', 6, 'L', 90, 0.25, 'swoop'); stream('bugE', 6, 'R', 170, 0.25, 'swoop'); });
    at(40, () => { loopWave('virusE', 4, 'L'); loopWave('bugE', 4, 'R'); });
    at(43, () => { spawn('trojan', 120, -60, 'hover', { ty: 160, stay: 8 }); spawn('trojan', 360, -60, 'hover', { ty: 200, stay: 8, drop: 'life' }); });
    at(46, () => stream('urgent', 8, 'T', 0, 0.28, 'kamikaze'));
    at(48.5, () => banner('02H02', 'Les ventilateurs chantent en chœur'));
    at(50, () => { gl(7); spawn('bsod', 240, -60, 'hover', { ty: 150, stay: 8 }); });
    at(53, () => { stream('rancon', 7, 'R', 100, 0.25, 'swoop'); });
    at(56, () => { vform('bugE', 7, 'down', { vy: 130 }); spawn('virusE', 120, -50, 'hover', { ty: 190, stay: 7 }); spawn('virusE', 360, -50, 'hover', { ty: 190, stay: 7 }); });
    at(59, () => { spawn('trojan', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'bomb' }); stream('glitch', 6, 'L', 120, 0.3, 'swoop'); });
    at(62, () => { stream('bsod', 3, 'R', 90, 0.9, 'swoop'); });
    at(65, () => stream('urgent', 9, 'T', 0, 0.25, 'kamikaze'));
    at(68, () => { loopWave('rancon', 5, 'L'); loopWave('glitch', 5, 'R'); });
    at(70.5, () => banner('03H00', 'Tous les voyants passent au rouge'));
    at(72, () => { spawn('trojan', 110, -60, 'hover', { ty: 150, stay: 8 }); spawn('trojan', 370, -60, 'hover', { ty: 190, stay: 8, drop: 'weapon' }); gl(6); });
    at(75, () => { stream('bugE', 8, 'L', 80, 0.22, 'swoop'); stream('virusE', 4, 'R', 200, 0.5, 'swoop'); });
    at(78, () => { spawn('bsod', 100, -60, 'hover', { ty: 150, stay: 8 }); spawn('bsod', 240, -90, 'hover', { ty: 200, stay: 8, drop: 'battery' }); spawn('bsod', 380, -60, 'hover', { ty: 150, stay: 8 }); });
    at(81, () => { for (let i = 0; i < 6; i++) spawn('rancon', 50 + i * 76, -40 - (i % 2) * 50, 'dive', { ty: 150 + (i % 2) * 40 }); });
    at(84, () => { stream('urgent', 10, 'T', 0, 0.22, 'kamikaze'); gl(7); });
    at(87, () => { vform('virusE', 7, 'down', { vy: 125 }); stream('bugE', 6, 'L', 100, 0.25, 'swoop'); });
    at(90, () => { spawn('trojan', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'life' }); stream('rancon', 6, 'R', 150, 0.25, 'swoop'); });
    at(91, () => banner('03H33', 'Quelque chose de très ancien se réveille'));
    at(93.5, () => { gl(8); stream('urgent', 8, 'T', 0, 0.22, 'kamikaze'); });
    at(96, () => { stream('bugE', 6, 'R', 90, 0.22, 'swoop'); stream('rancon', 5, 'L', 160, 0.25, 'swoop'); });
    // renforts de densité
    const fill = [() => line('bugE', 4, 'down', { vy: 130 }), () => stream('urgent', 5, 'T', 0, 0.3, 'kamikaze'), () => stream('glitch', 4, 'L', 130, 0.3, 'swoop'),
      () => line('rancon', 4, 'sine', { vy: 95 }), () => stream('bugE', 5, 'R', 70, 0.25, 'swoop')];
    for (let k = 0, t = 4.5; t < 96; t += 3, k++) at(t, fill[k % fill.length]);
  },
  warning: ['⚠ BUG ORIGINEL DÉTECTÉ ⚠', 'Le tout premier bug. Celui de la ligne 1.'],
  boss: {
    name: 'LE BUG ORIGINEL',
    quote: '« Tout a commencé par moi. »',
    intro: ['LE BUG ORIGINEL', 'Version 0.0.1 · ligne 1 · le premier de tous'],
    firstSay: 'Compilation… erreur. Encore.',
    hp: 1000,
    y: 160,
    hit: { w: 88, top: 84, bottom: 80 },
    turrets: [[-58, 34], [58, 34]],
    mouthY: 46,
    draw(ctx, b, api) {
      const ph = b.phase, dying = b.dying > 0, t = b.t, TAU = api.TAU, rr = api.rr, C = api.C;
      const T = (s, x, y, sz, col, w = 800) => { ctx.font = `${w} ${sz}px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
      const smoke = (x, y, n) => { for (let i = 0; i < n; i++) { const k = (t * 0.7 + i / n) % 1; ctx.fillStyle = `rgba(80,80,92,${0.38 * (1 - k)})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.1 + t) * 12 * k, y - k * 50, 6 + k * 13, 0, TAU); ctx.fill(); } };
      const eyes = (x, y, r, col) => { const ex = Math.max(-r * 0.4, Math.min(r * 0.4, (api.player.x - b.x) / 60)); for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + sd * r * 1.25, y, r, r * 1.1, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,40,.6)'; ctx.lineWidth = 2; ctx.stroke(); if (dying) { T('×', x + sd * r * 1.25, y + 1, r * 1.5, '#333'); continue; } ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.52, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + sd * r * 1.25 + ex, y + r * 0.15, r * 0.26, 0, TAU); ctx.fill(); if (ph === 3) { ctx.strokeStyle = '#2A1020'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + sd * r * 2.1, y - r * 1.3); ctx.lineTo(x + sd * r * 0.5, y - r * 0.8); ctx.stroke(); } } };
      ctx.fillStyle = 'rgba(30,20,30,.2)'; ctx.beginPath(); ctx.ellipse(6, 96, 86, 12, 0, 0, TAU); ctx.fill();
      // le Bug originel : un insecte de code, plus ramassé, néon, qui se dédouble en glitchant et finit en écran bleu
      if (b.mem.bsod && t < b.mem.bsod && !dying) {   // écran bleu général : voile bleu plein écran
        const k = Math.min(1, (b.mem.bsod - t) / 0.8);
        ctx.save(); ctx.globalAlpha = 0.16 * k; ctx.fillStyle = '#1E5BD6'; ctx.fillRect(-b.x, -b.y, 480, api.H);
        ctx.globalAlpha = 0.5 * k; ctx.fillStyle = '#fff'; ctx.font = `800 70px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.fillText(':(', 0, 300 - b.y + 150);
        ctx.font = `800 13px ${api.F_UI}`; ctx.fillText('VOTRE SYSTÈME A RENCONTRÉ UN PROBLÈME', 0, 340 - b.y + 150); ctx.restore();
      }
      const glitch = !dying && ph >= 2 && Math.floor(t * 9) % 5 === 0;
      const col = dying ? '#555' : ph === 3 ? '#3A1030' : ph === 2 ? '#241848' : '#2B2B52', neon = dying ? '#aaa' : ph === 3 ? '#FF3B6B' : '#00E5FF';
      const body = (ox, c, alpha) => {
        ctx.save(); ctx.translate(ox, 0); ctx.globalAlpha = alpha;
        ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) {   // pattes
          const w = Math.sin(t * (ph === 3 ? 9 : 5) + i * 1.3 + (sd > 0 ? 1.2 : 0)) * 6, by = 4 + i * 20;
          ctx.beginPath(); ctx.moveTo(sd * 34, by); ctx.lineTo(sd * (62 + i * 4), by - 16 + w); ctx.lineTo(sd * (80 - i * 6), by + 26 + w * 0.5); ctx.stroke();
        }
        for (const sd of [-1, 1]) { ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(sd * 10, -58); ctx.quadraticCurveTo(sd * 34, -84 + Math.sin(t * 3 + sd) * 6, sd * 52, -76 + Math.cos(t * 4) * 6); ctx.stroke(); }   // antennes
        ctx.lineCap = 'butt';
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.ellipse(0, 48, 42, 34, 0, 0, TAU); ctx.fill();   // abdomen
        ctx.beginPath(); ctx.ellipse(0, 2, 38, 28, 0, 0, TAU); ctx.fill();    // thorax
        ctx.beginPath(); ctx.ellipse(0, -40, 30, 24, 0, 0, TAU); ctx.fill();  // tête
        ctx.restore();
      };
      if (glitch) { body(-8, '#00E5FF', 0.55); body(8, '#FF3DCB', 0.55); }
      body(0, col, 1);
      ctx.strokeStyle = neon; ctx.lineWidth = 2.5;
      for (const [y, rx, ry] of [[48, 42, 34], [2, 38, 28], [-40, 30, 24]]) { ctx.beginPath(); ctx.ellipse(0, y, rx, ry, 0, 0, TAU); ctx.stroke(); }
      // ailes de pixels
      if (!dying) for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) {
        const on = (Math.floor(t * 6) + i + (sd > 0 ? 2 : 0)) % 3;
        ctx.fillStyle = on === 0 ? '#00E5FF' : on === 1 ? '#FF3DCB' : '#7C6BFF'; ctx.globalAlpha = 0.8;
        ctx.fillRect(sd * (40 + (i % 3) * 11) - 5, -14 - Math.floor(i / 3) * 11 - Math.sin(t * 8) * 3, 10, 10);
      }
      ctx.globalAlpha = 1;
      // le code qui défile sur le thorax
      const code = ['if (x = 1) {', 'while(true){', 'NULL->next', 'goto 10;', '}} //?', 'int i = "a";', '0x00DEAD', 'return;'];
      for (let r = 0; r < 3; r++) { ctx.globalAlpha = 0.85; T(code[(r * 2 + Math.floor(t * (ph + 1) * 0.7)) % 8], 0, -10 + r * 10, 7, r % 2 ? '#3DDC84' : '#7FE9FF', 700); }
      ctx.globalAlpha = 1;
      // ventre : version, puis écran bleu
      if (ph >= 2 || dying) { ctx.fillStyle = dying ? '#FBC303' : '#1E5BD6'; rr(-26, 34, 52, 30, 5); ctx.fill(); T(dying ? ';' : ':(', -8, 47, 16, '#fff'); T(dying ? 'point-virgule' : 'ERR 0x0001', 0, 58, 6, '#fff', 700); }
      else T('v0.0.1', 0, 50, 10, '#3DDC84');
      // yeux qui suivent l'avion
      const ex = Math.max(-3, Math.min(3, (api.player.x - b.x) / 50));
      for (const sd of [-1, 1]) {
        ctx.fillStyle = dying ? '#ccc' : '#fff'; ctx.beginPath(); ctx.ellipse(sd * 13, -43, 10, 12, 0, 0, TAU); ctx.fill();
        if (dying) { T('×', sd * 13, -42, 13, '#333'); continue; }
        ctx.fillStyle = ph === 3 ? '#FF2D55' : ph === 2 ? '#FFB020' : '#00B7D5'; ctx.beginPath(); ctx.arc(sd * 13 + ex, -41, 5.5, 0, TAU); ctx.fill();
        ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(sd * 13 + ex, -41, 2.5, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = '#FF3DCB'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 6, -22); ctx.lineTo(sd * 18, -12 + Math.sin(t * 6) * 3); ctx.lineTo(sd * 12, -22); ctx.fill(); }   // mâchoires
      // canons : deux nœuds lumineux sous les ailes
      for (const sd of [-1, 1]) { ctx.fillStyle = neon; ctx.beginPath(); ctx.arc(sd * 58, 34, 7, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sd * 58, 34, 3, 0, TAU); ctx.fill(); }
      if (ph === 3 && !dying) { ctx.strokeStyle = '#FF3B6B'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-26, -6); ctx.lineTo(-8, 8); ctx.lineTo(-20, 22); ctx.moveTo(26, 30); ctx.lineTo(8, 42); ctx.stroke(); smoke(0, -80, 4); }
      if (glitch) { ctx.fillStyle = 'rgba(0,229,255,.5)'; ctx.fillRect(-84, -20 + (t * 70) % 100, 168, 5); }
    },
    says: ['Je suis le premier bug. Le tout premier.', 'Tous vos bugs sont mes enfants.', "Ça marche sur ma machine !", 'Avez-vous essayé de m\'éteindre et de me rallumer ?',
      "J'étais déjà là avant le premier ticket.", 'Reproductible ? Jamais. Présent ? Toujours.', 'Je suis dans chaque programme. Ligne 1.', 'Redémarrer ne me fait pas peur.'],
    phaseLines: [null, ['PHASE 2', 'Le bug se copie dans tout le système', 'JE SUIS PARTOUT !'],
      ['PHASE 3', 'Écran bleu général sur tout le data center', 'ERREUR FATALE… DE TOUTE L\'ÉQUIPE !']],
    phases: [
      [{ type: 'fan', em: '🐛', n: 5, spread: 0.9, speed: 170, size: 22, cd: 1.3 },
       { type: 'custom', fn: forkBomb, cd: 1.0 },
       { type: 'ring', em: '🔹', n: 14, speed: 115, cd: 1.4, sfx: 'printer' },
       { type: 'burst', em: '💠', n: 4, gap: 0.13, speed: 240, cd: 1.3 }],
      [{ type: 'custom', fn: copierColler, cd: 0.8 },
       { type: 'custom', fn: mur4, cd: 0.6 },
       { type: 'custom', fn: forkBomb, cd: 0.9 },
       { type: 'summon', enemy: 'bugE', pattern: 'down', offsets: [-100, 100], cd: 1.2 },
       { type: 'spiral', em: '💠', dur: 1.6, rate: 0.075, arms: 2, speed: 155, cd: 1.5 },
       { type: 'fan', em: '🐛', n: 9, spread: 1.4, speed: 175, cd: 1.2 }],
      [{ type: 'beam', label: 'SEGMENTATION FAULT', em: '💥', say: 'SEGMENTATION FAULT !', cd: 1.0 },
       { type: 'custom', fn: ecranBleu, cd: 0.8 },
       { type: 'custom', fn: copierColler, cd: 0.7 },
       { type: 'custom', fn: forkBomb, cd: 0.8 },
       { type: 'spiral', em: '💠', dur: 2, rate: 0.06, arms: 3, speed: 160, cd: 1.3 },
       { type: 'burst', em: '🐛', n: 5, gap: 0.11, speed: 245, cd: 1.1 },
       { type: 'ring', em: '🔹', n: 18, speed: 130, cd: 1.0 }],
    ],
    summon: { type: 'glitch', from: 2, every: [7, 4], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: "Je n'étais… qu'un point-virgule oublié.",
    clear: ['BUG ORIGINEL CORRIGÉ ✔', "Merci à toute l'équipe informatique !"],
    bonus: 50000,
  },
  report: {
    headline: 'Le Bug Originel est corrigé ! 🏆',
    rows: [['Tickets de l\'année', '412 873 clos. Enfin.'], ['Café de l\'équipe', 'Un petit lac'], ['Héros du jour', 'Toute l\'équipe, ensemble']],
    stars: 5,
    quote: "« Merci El Director, Martino, Dub's, Doudou, Gazeur, Rooky et RogerKool ! »",
  },
});
