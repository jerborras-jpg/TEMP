/* Niveau 15 — La salle de visio : « Vous m'entendez ? » */
/* Attaque originale « IMAGE FIGÉE » : les participants se figent, puis la vidéo repart d'un coup vers vous */
function figee(b, api) {
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 50, y = b.y + 60 + (i % 3) * 22;
    const s = api.eShot(x, y, Math.PI / 2, 95, '🥶', 22);
    s.gel = 0.5 + (i % 3) * 0.15; s.gelFor = 0.9;
  }
  api.SFX.alarm(); api.bossSay('Vous êtes figés ! Non, c\'est moi !');
  return 3.0;
}
/* Attaque originale « ÉCHO » : la même salve revient trois fois, de plus en plus large */
function echo(b, api) {
  for (let k = 0; k < 3; k++) {
    api.after(k * 0.5, () => {
      if (!api.boss) return;
      api.fan(b.x, b.y + 40, api.aim(b.x, b.y + 40), 5 + k * 2, 0.5 + k * 0.25, 170, k ? '🔉' : '🔊', 20);
      api.SFX.ring();
    });
  }
  api.bossSay('Vous m\'entendez ? entendez ? entendez ?');
  return 2.8;
}
/* caption painted flat on the room floor (stays sharp under the relief of the furniture), with a light outline */
function floorLabel(h, s, x, y, col, size = 9) {
  const g = h.floorG; g.save(); g.font = '800 ' + size + 'px ' + h.F_UI; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
HDS.registerLevel({
  id: 15,
  name: 'La salle de visio : « Vous m\'entendez ? »',
  clock: { day: 'JEU', from: 10 * 60, to: 12 * 60 + 5 },
  bossAt: 96,
  panic: {
    lines: ["Vous m'entendez ?", "On ne vous voit pas !", "Vous êtes en sourdine !", "Le câble ne rentre pas !", "Ça fait un écho !", "On commence dans 2 minutes !", "Le partage d'écran ne marche pas !"],
    rings: ['bell', 'desk', 'mobile', 'notif', 'vibrate', 'dtmf', 'busy', 'hold'],
  },
  scrollSpeed: 60,
  bg: {
    floor: '#F8F4FA', floorAlt: '#EFE6F3',
    corridor: '#E9E4FA', line: '#7B5BD6',
    plan: [['ecran', 'table'], ['hdmi', 'cam'], ['table', 'micro'], ['cam', 'ecran'], ['micro', 'hdmi'], ['table', 'cam']],
    props: {
      ecran(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'ÉCRAN DE LA SALLE', col: h.C.prune });
        h.table(x + 88, y + 176, 118, 30, 'rect'); for (let i = 0; i < 3; i++) h.chair(x + 48 + i * 40, y + 202, 0);
        g.fillStyle = '#2B2D3A'; h.rr(x + 8, y + 20, 160, 128, 6); g.fill();   // the big wall screen (video call grid)
        const cols = ['#CC3366', '#2F6FE0', '#3DDC84', '#FBC303', '#973A73', '#FF8A3D'];
        for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
          g.fillStyle = cols[(r * 3 + c) % 6]; h.rr(x + 13 + c * 51, y + 25 + r * 60, 48, 56, 4); g.fill();
          h.em(['🙂', '😶', '🥶', '🙋', '🎤', '😴'][(r * 3 + c) % 6], x + 37 + c * 51, y + 53 + r * 60, 22);
        }
      },
      table(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'SALLE JUPITER', col: h.C.prune });
        for (let i = 0; i < 6; i++) h.chair(x + 38 + (i % 3) * 50, y + (i < 3 ? 50 : 162), i < 3 ? Math.PI : 0, '#973A73');
        h.table(x + 88, y + 106, 140, 84, 'rect', '#C9A77C');
        h.em('☕', x + 50, y + 100, 20); h.em('📋', x + 128, y + 104, 20); h.em('🍪', x + 88, y + 110, 16);
        floorLabel(h, '(réservée par 3 personnes)', x + 88, y + 194, h.C.rose, 8);
      },
      hdmi(g, x, y, h) {
        h.room(x, y, { floor: 'wood' });
        h.table(x + 88, y + 110, 150, 150, 'rect', '#D7D2C8');   // the meeting table where the cables pile up
        g.strokeStyle = '#333'; g.lineWidth = 5; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x + 20, y + 190); g.bezierCurveTo(x + 20, y + 100, x + 150, y + 140, x + 120, y + 70); g.stroke();
        g.lineCap = 'butt';
        g.fillStyle = '#555'; h.rr(x + 104, y + 44, 32, 28, 3); g.fill();
        g.fillStyle = '#C9D1DE'; h.rr(x + 40, y + 40, 40, 20, 3); g.fill();
        h.label('HDMI', x + 60, y + 50, h.C.texte, 9);
        h.label('USB-C', x + 120, y + 58, '#fff', 8);
        h.em('🔌', x + 88, y + 120, 28);
        floorLabel(h, '« ça ne rentre dans aucun port »', x + 88, y + 28, h.C.rose, 9);
        floorLabel(h, '(retournez-le. Non, l\'autre sens.)', x + 88, y + 198, h.C.prune, 8);
      },
      cam(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'WEBCAM', col: h.C.prune });
        h.table(x + 88, y + 92, 130, 76, 'rect'); h.chair(x + 50, y + 140, 0); h.chair(x + 126, y + 140, 0); h.plant(x + 24, y + 196, 0.9);
        g.fillStyle = '#2B2D3A'; h.rr(x + 56, y + 50, 64, 50, 10); g.fill();
        g.fillStyle = '#7B5BD6'; g.beginPath(); g.arc(x + 88, y + 75, 16, 0, h.TAU); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 88, y + 75, 6, 0, h.TAU); g.fill();
        g.fillStyle = '#FF5A5A'; g.beginPath(); g.arc(x + 108, y + 58, 3, 0, h.TAU); g.fill();
        g.fillStyle = '#555B68'; g.fillRect(x + 84, y + 100, 8, 30); h.rr(x + 62, y + 128, 52, 8, 3); g.fill();
        floorLabel(h, '« on ne me voit pas ? »', x + 88, y + 168, h.C.rose, 9);
        floorLabel(h, '(le cache est fermé)', x + 88, y + 184, h.C.texte, 8);
      },
      micro(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'MICRO / HAUT-PARLEUR', col: h.C.prune });
        h.table(x + 88, y + 90, 110, 84, 'oval'); for (let i = 0; i < 6; i++) { const a = i / 6 * h.TAU; h.chair(x + 88 + Math.cos(a) * 70, y + 90 + Math.sin(a) * 50, a + Math.PI / 2); }
        h.em('🎤', x + 88, y + 90, 32);
        g.strokeStyle = '#CC3366'; g.lineWidth = 3; g.lineCap = 'round';
        for (let r = 1; r <= 3; r++) { g.beginPath(); g.arc(x + 88, y + 90, 36 + r * 14, -0.8, 0.8); g.stroke(); g.beginPath(); g.arc(x + 88, y + 90, 36 + r * 14, Math.PI - 0.8, Math.PI + 0.8); g.stroke(); }
        g.lineCap = 'butt';
        floorLabel(h, 'IIIIIIIIIIIIIII !', x + 88, y + 176, h.C.rose, 11);
        floorLabel(h, '(le Larsen, ça se partage)', x + 88, y + 196, h.C.texte, 8);
      },
    },
    signs: [['VOUS M\'ENTENDEZ ?', 140, '#7B5BD6'], ['EN SOURDINE', 560], ['PARTAGE D\'ÉCRAN', 980, '#7B5BD6']],
  },
  music: {   // lo-fi détendu (composition originale)
    bpm: 80, swing: 0.25,
    lead: HDS.api.N(`. . A4 . C5 . . . E5 . D5 . C5 . . .
                     . . G4 . B4 . . . D5 . C5 . B4 . . .
                     . . F4 . A4 . C5 . E5 . . . D5 . C5 .
                     B4 . . . G4 . . . . . . . . . . .`),
    bass: HDS.api.N(`F2 . . . . . F2 . C3 . . . . . . .
                     E2 . . . . . E2 . B2 . . . . . . .
                     D2 . . . . . D2 . A2 . . . . . . .
                     C2 . . . . . C2 . G2 . . . . . . .`),
    chords: HDS.api.Ch(`F3+A3+C4+E4 . . . . . . . . . . . . . . . E3+G3+B3+D4 . . . . . . . . . . . . . . . D3+F3+A3+C4 . . . . . . . . . . . . . . . C3+E3+G3+B3 . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`k . . . s . . h . . k . s . . h`),
    leadType: 'sine', leadVol: 0.12, bassType: 'sine', bassVol: 0.26, padType: 'triangle', padVol: 0.012,
  },
  bossMusic: {
    bpm: 180, swing: 0,
    lead: HDS.api.N(`D5 D5 . A5 . D5 . A5 D6 . C6 . A5 . G5 .   Bb4 Bb4 . F5 . Bb4 . F5 Bb5 . A5 . F5 . E5 .
             C5 C5 . G5 . C5 . G5 C6 . Bb5 . G5 . F5 .   A5 . C#6 . E6 . . A6 . E6 . C#6 . A5 . .`),
    bass: HDS.api.riff(['D2', 'Bb1', 'C2', 'A1'], [0, 0, 12, 0, 7, 0, 12, 0]),
    arp: null,
    drums: HDS.api.Dr(`kh . h k sh . hk h kh . h k sh h hk sh`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.14, arpType: 'square', arpVol: 0.03,
  },
  enemies: {
    larsen: { name: 'Le Larsen', em: '🔊', hp: 3, size: 40, score: 200, col: '#CC3366', atk: 'sifflet', cd: [1.7, 2.4], spin: 0,
      say: ['IIIIIIIIIIII !', 'Coupez un micro !', 'Qui a le son ouvert ?', 'Éloignez le téléphone du haut-parleur !'],
      kill: ['Silence ✔', 'Micro coupé', 'Ouf, le calme'], voice: 1.5 },
    fige: { name: 'Visage figé', em: '🥶', hp: 4, size: 42, score: 260, col: '#2F6FE0', atk: 'pixels', cd: [2, 2.8], noChair: true,
      say: ['…', 'Vous m\'entendez ? (image gelée)', 'Ma connexion est instable.', 'Je suis en pause. Ou pas.'],
      kill: ['Image débloquée ✔', 'Reconnexion…', 'Je vous vois, là !'], voice: 0.8 },
    invit: { name: 'Invitation', em: '📩', hp: 2, size: 36, score: 120, col: '#FBC303', atk: 'pile', cd: [2.2, 3], noChair: true, spin: 1,
      say: ['Réunion : point sur le point', 'Vous avez 14 invitations', 'Accepter ? Peut-être ?', 'Déplacée à 14h. Puis 15h.'],
      kill: ['Refusée ✔', 'Déclinée poliment', 'Ajoutée à l\'agenda… non'], voice: 1.3 },
    echo: { name: 'Écho', em: '🗣️', hp: 5, size: 42, score: 320, col: '#973A73', atk: 'resonance', cd: [2.2, 3],
      say: ['Echo… echo… echo…', 'Vous m\'entendez ? entendez ?', 'Je répète : je répète.', 'On vous entend en double !'],
      kill: ['Plus d\'écho ✔', 'Fin de la répétition', 'Silence enfin'], voice: 0.7 },
    webcam: { name: 'La webcam du fond', em: '📹', hp: 16, size: 50, score: 850, col: '#7B5BD6', atk: 'regard', cd: [2.2, 3], tough: true, noChair: true,
      say: ['On me voit ? On ne me voit pas ?', 'Je filme le plafond.', 'Le voyant est vert, donc je filme.', 'Je zoome. Trop.'],
      kill: ['Caméra coupée ✔', 'Cache fermé', 'Zoom arrière'],
      draw(ctx, e, api) {
        const s = e.d.size;
        ctx.fillStyle = 'rgba(51,51,51,.15)'; ctx.beginPath(); ctx.ellipse(e.x + 10, e.y + 22, s * 0.5, s * 0.22, 0, 0, api.TAU); ctx.fill();
        ctx.fillStyle = '#2B2D3A'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
        api.rr(e.x - s * 0.55, e.y - s * 0.38, s * 1.1, s * 0.76, 10); ctx.fill(); ctx.stroke();
        const lx = e.x + Math.max(-4, Math.min(4, (api.player.x - e.x) / 40)), ly = e.y + Math.max(-3, Math.min(3, (api.player.y - e.y) / 80));
        ctx.fillStyle = e.d.col; ctx.beginPath(); ctx.arc(lx, ly, s * 0.28, 0, api.TAU); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(lx, ly, s * 0.1, 0, api.TAU); ctx.fill();
        ctx.fillStyle = Math.floor(e.t * 2) % 2 ? '#FF5A5A' : '#6b2a2a'; ctx.beginPath(); ctx.arc(e.x + s * 0.4, e.y - s * 0.26, 3, 0, api.TAU); ctx.fill();
        if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.6)'; api.rr(e.x - s * 0.55, e.y - s * 0.38, s * 1.1, s * 0.76, 10); ctx.fill(); }
      } },
  },
  attacks: {
    sifflet(e, api) {
      api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 5, 0.7, 165, '〰️', 20, { spin: 0 });
      api.SFX.alarm();
    },
    pixels(e, api) {
      for (let i = 0; i < 3; i++) { const s = api.eShot(e.x + (i - 1) * 16, e.y + 12, api.aim(e.x, e.y) + (i - 1) * 0.3, 120, '🟦', 18); s.gel = 0.5; s.gelFor = 0.7; }
      api.SFX.ticket();
    },
    pile(e, api) {
      for (let i = 0; i < 4; i++) api.after(i * 0.18, () => api.eShot(e.x, e.y + 12, api.aim(e.x, e.y), 150, '📩', 20));
      api.SFX.mail();
    },
    resonance(e, api) {
      for (let k = 0; k < 2; k++) api.after(k * 0.45, () => api.fan(e.x, e.y + 10, api.aim(e.x, e.y), 3 + k * 2, 0.5, 160 - k * 15, k ? '🔉' : '🔊', 20));
      api.SFX.ring();
    },
    regard(e, api) {
      api.fan(e.x, e.y + 14, api.aim(e.x, e.y), 5, 0.6, 195, '🔴', 18);
      for (let i = 0; i < 6; i++) api.eShot(e.x, e.y, i / 6 * api.TAU + e.t, 115, '📷', 18);
      api.SFX.printer();
    },
  },
  patterns: {
    /* le visage se fige en plein vol puis repart d'un coup */
    gele(e, dt, api) {
      if (e.st === 0) { e.y += 130 * dt; e.x = e.x0 + Math.sin(e.t * 2 + e.phase) * 30; if (e.y > 90 + (e.x0 % 80)) { e.st = 1; e.w = 0.9; } }
      else if (e.st === 1) { e.w -= dt; if (e.w <= 0) { e.st = 2; e.vx = (api.player.x - e.x) * 0.9; } }
      else { e.y += 170 * dt; e.x += e.vx * dt * 0.8; }
    },
    /* l'écho rebondit d'un bord à l'autre */
    rebond(e, dt) {
      e.y += e.vy * 0.6 * dt;
      e.x = 240 + Math.sin(e.t * 1.6 + e.phase) * 190 * (e.x0 > 240 ? 1 : -1);
    },
    /* le larsen descend en spirale serrée */
    siffle(e, dt) {
      e.y += e.vy * dt;
      e.x = e.x0 + Math.sin(e.t * 5 + e.phase) * 38;
    },
  },
  killLines: ['Micro coupé ✔', 'Vous êtes en sourdine', 'Réunion terminée !', 'Image débloquée', 'Ça aurait pu être un mail', 'On vous entend, là !'],
  onUpdate(dt, api) {
    const bs = api.bullets;
    for (let i = 0; i < bs.length; i++) {
      const s = bs[i];
      if (s.gel && !s.gd && s.t > s.gel) {                      // la vidéo se fige…
        s.gd = 1; s.gx = s.vx; s.gy = s.vy; s.vx = 0; s.vy = 0;
      } else if (s.gd === 1 && s.t > s.gel + s.gelFor) {        // …puis repart d'un coup vers le joueur
        s.gd = 2;
        const a = api.aim(s.x, s.y); s.vx = Math.cos(a) * 205; s.vy = Math.sin(a) * 205;
      }
    }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('JEUDI 10H00', 'Niveau 15 — La salle de visio'));
    at(2.5, () => stream('larsen', 5, 'T', 0, 0.4, 'siffle', { vy: 105 }));
    at(5,  () => line('invit', 6, 'sine', { vy: 105 }));
    at(8,  () => { spawn('fige', 110, -40, 'gele'); spawn('fige', 250, -80, 'gele'); spawn('fige', 380, -40, 'gele'); });
    at(11, () => { stream('invit', 6, 'L', 90, 0.28, 'swoop'); stream('larsen', 4, 'R', 150, 0.4, 'swoop'); });
    at(14, () => { spawn('echo', 130, -40, 'hover', { ty: 160, stay: 6 }); spawn('echo', 350, -40, 'hover', { ty: 200, stay: 6 }); });
    at(17, () => vform('larsen', 7, 'down', { vy: 120 }));
    at(20, () => { spawn('webcam', 240, -50, 'hover', { ty: 150, stay: 8, drop: 'weapon' }); line('invit', 4, 'down', { vy: 120 }); });
    at(21.5, () => banner('10H15', '« On attend encore deux personnes. »'));
    at(24, () => stream('fige', 5, 'L', 80, 0.45, 'swoop'));
    at(27, () => { loopWave('invit', 5, 'R'); line('larsen', 4, 'siffle', { vy: 100 }); });
    at(30, () => { spawn('echo', 90, -40, 'rebond', { vy: 90 }); spawn('echo', 390, -40, 'rebond', { vy: 90 }); spawn('echo', 240, -90, 'rebond', { vy: 90 }); });
    at(33, () => stream('urgent', 6, 'T', 0, 0.35, 'kamikaze'));
    at(36, () => { spawn('webcam', 120, -50, 'hover', { ty: 160, stay: 7 }); spawn('webcam', 360, -50, 'hover', { ty: 200, stay: 7, drop: 'battery' }); });
    at(39, () => stream('invit', 7, 'L', 110, 0.22, 'swoop'));
    at(42, () => { spawn('fige', 80, -40, 'gele'); spawn('fige', 190, -70, 'gele'); spawn('fige', 300, -40, 'gele'); spawn('fige', 410, -70, 'gele'); });
    at(43.5, () => banner('11H', '« Vous partagez votre écran ? » Non.'));
    at(46, () => { stream('larsen', 6, 'T', 0, 0.3, 'siffle', { vy: 110 }); });
    at(49, () => { spawn('echo', 240, -50, 'hover', { ty: 150, stay: 8, drop: 'life' }); stream('invit', 6, 'R', 100, 0.25, 'swoop'); });
    at(52, () => { loopWave('larsen', 5, 'L'); });
    at(55, () => { spawn('webcam', 240, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }); stream('fige', 4, 'R', 140, 0.5, 'swoop'); });
    at(58, () => { line('invit', 7, 'sine', { vy: 110 }); });
    at(61, () => { spawn('echo', 80, -40, 'rebond', { vy: 95 }); spawn('echo', 400, -40, 'rebond', { vy: 95 }); stream('larsen', 5, 'T', 0, 0.35, 'siffle', { vy: 110 }); });
    at(64, () => stream('urgent', 8, 'T', 0, 0.3, 'kamikaze'));
    at(66.5, () => banner('11H30', 'Le micro de la salle est en sourdine'));
    at(67, () => { for (let i = 0; i < 5; i++) spawn('fige', 50 + i * 95, -40 - (i % 2) * 50, 'gele'); });
    at(70, () => { spawn('webcam', 100, -50, 'hover', { ty: 170, stay: 7 }); spawn('webcam', 380, -50, 'hover', { ty: 170, stay: 7 }); spawn('echo', 240, -80, 'hover', { ty: 220, stay: 7, drop: 'bomb' }); });
    at(73, () => { stream('invit', 8, 'L', 100, 0.2, 'swoop'); stream('invit', 8, 'R', 160, 0.2, 'swoop'); });
    at(77, () => { vform('larsen', 7, 'siffle', { vy: 115 }); });
    at(80, () => { loopWave('invit', 5, 'L'); spawn('echo', 240, -60, 'hover', { ty: 160, stay: 6 }); });
    at(83, () => { for (let i = 0; i < 5; i++) spawn('echo', 60 + i * 90, -40 - (i % 2) * 50, 'hover', { ty: 150 + (i % 2) * 45, stay: 5 }); });
    at(86.5, () => banner('11H55', 'On termine… dans 40 minutes.'));
    at(88, () => { stream('larsen', 6, 'L', 90, 0.22, 'swoop'); stream('fige', 5, 'R', 140, 0.35, 'swoop'); });
    at(91, () => { spawn('webcam', 110, -50, 'hover', { ty: 160, stay: 5 }); spawn('webcam', 370, -50, 'hover', { ty: 160, stay: 5 }); line('invit', 5, 'down', { vy: 135 }); });
    // renforts de densité
    at(3.5, () => stream('invit', 4, 'L', 130, 0.3, 'swoop'));
    at(6.5, () => stream('stagiaire', 5, 'R', 100, 0.3, 'swoop'));
    at(12.5, () => stream('urgent', 4, 'T', 0, 0.4, 'kamikaze'));
    at(15.5, () => line('invit', 5, 'down', { vy: 130 }));
    at(25.5, () => stream('commercial', 3, 'L', 120, 0.5, 'swoop'));
    at(28.5, () => stream('urgent', 4, 'T', 0, 0.35, 'kamikaze'));
    at(31.5, () => line('larsen', 4, 'siffle', { vy: 105 }));
    at(37.5, () => stream('stagiaire', 6, 'R', 90, 0.25, 'swoop'));
    at(44.5, () => stream('invit', 6, 'L', 140, 0.25, 'swoop'));
    at(47.5, () => stream('commercial', 4, 'R', 110, 0.4, 'swoop'));
    at(53.5, () => stream('urgent', 5, 'T', 0, 0.35, 'kamikaze'));
    at(59.5, () => stream('stagiaire', 7, 'L', 80, 0.22, 'swoop'));
    at(62.5, () => line('invit', 5, 'down', { vy: 135 }));
    at(75, () => stream('commercial', 4, 'L', 100, 0.4, 'swoop'));
    at(78.5, () => stream('urgent', 6, 'T', 0, 0.3, 'kamikaze'));
    at(84.5, () => stream('stagiaire', 7, 'R', 90, 0.22, 'swoop'));
    at(93, () => line('larsen', 5, 'siffle', { vy: 120 }));
  },
  warning: ['⚠ ALERTE RÉUNION SANS FIN ⚠', 'L\'écran de la salle s\'allume tout seul'],
  boss: {
    name: 'LA RÉUNION QUI AURAIT PU ÊTRE UN MAIL',
    quote: 'Je vous mets en sourdine.',
    intro: ['LA RÉUNION INTERMINABLE', 'Qui aurait pu être un mail'],
    firstSay: 'Bonjour ! On attend encore deux personnes.',
    hp: 650,
    y: 170,
    hit: { w: 94, top: 64, bottom: 78 },   // compact : il circule dans tout l'écran
    turrets: [[-82, 26], [82, 26]],
    mouthY: 40,
    sway: 0.8,
    draw(ctx, b, api) {   // la réunion qui aurait pu être un mail : écran de visio, mosaïque de participants en sourdine, minuteur qui déborde
      const C = api.C, T = api.TAU, ph = b.phase, dying = b.dying > 0, t = b.t, rr = api.rr;
      ctx.fillStyle = 'rgba(40,40,40,.22)'; ctx.beginPath(); ctx.ellipse(10, 82, 90, 12, 0, 0, T); ctx.fill();
      ctx.fillStyle = '#5A606B'; ctx.fillRect(-6, 50, 12, 22); rr(-36, 68, 72, 8, 4); ctx.fill();   // pied
      for (const sd of [-1, 1]) {   // enceintes (tourelles)
        ctx.fillStyle = '#2E333B'; rr(sd * 82 - 12, 6, 24, 40, 6); ctx.fill();
        ctx.fillStyle = '#4A515C'; ctx.beginPath(); ctx.arc(sd * 82, 34, 7 + (ph > 1 && !dying ? Math.abs(Math.sin(t * 14)) * 2 : 0), 0, T); ctx.fill();
        ctx.beginPath(); ctx.arc(sd * 82, 16, 4, 0, T); ctx.fill();
      }
      ctx.fillStyle = '#1C1F26'; ctx.strokeStyle = C.prune; ctx.lineWidth = 4; rr(-70, -62, 140, 114, 10); ctx.fill(); ctx.stroke();   // l'écran
      ctx.fillStyle = '#2E333B'; ctx.beginPath(); ctx.arc(0, -56, 5, 0, T); ctx.fill(); ctx.fillStyle = dying ? '#555' : '#FF4A4A'; ctx.beginPath(); ctx.arc(0, -56, 2, 0, T); ctx.fill();   // webcam
      const faces = dying ? ['😴', '😴', '😴', '😴'] : ph === 3 ? ['😩', '🥱', '😵', '🤯'] : ph === 2 ? ['🥱', '😐', '😶', '🙄'] : ['🙂', '😐', '🥱', '😶'];
      for (let i = 0; i < 4; i++) {   // la mosaïque
        const x = -64 + (i % 2) * 65, y = -48 + Math.floor(i / 2) * 44;
        ctx.fillStyle = ['#3B4A63', '#4A3B57', '#3B5745', '#5A4A3B'][i]; rr(x, y, 61, 40, 4); ctx.fill();
        api.emoji(faces[i], x + 30, y + 18, 22);
        api.emoji('🔇', x + 52, y + 32, 10);
      }
      ctx.fillStyle = 'rgba(0,0,0,.6)'; rr(-64, 38, 128, 12, 3); ctx.fill();   // barre du bas : durée qui déborde
      const mins = dying ? 'TERMINÉE ✔' : ['1 h 12 / 5 min', '2 h 40 / 5 min', '4 h 03 / 5 min'][ph - 1];
      api.txt(mins, 0, 44, 8, dying ? '#3DDC84' : ph === 3 ? '#FF5A5A' : '#fff', { stroke: false });
      if (!dying && Math.floor(t * 1.5) % 3 === 0) {   // « Vous m'entendez ? »
        ctx.fillStyle = '#fff'; rr(-50, -84, 100, 18, 9); ctx.fill();
        api.txt('Vous m’entendez ?', 0, -75, 9, C.prune, { stroke: false });
      }
    },
    says: ['On attend encore deux personnes.', 'Vous m\'entendez ? Vous m\'entendez ?', 'Je partage mon écran… vous le voyez ?',
      'Vous êtes en sourdine.', 'Petit tour de table, 40 personnes.', 'Je reprends le point numéro un.',
      'Ça aurait pu être un mail ? Je transfère.', 'Prochaine réunion : juste après celle-ci.'],
    phaseLines: [null, ['PHASE 2', 'Tout le monde est en sourdine', 'Vous m\'entendez ? Non ? Je recommence !'],
      ['PHASE 3', 'La connexion devient instable', 'JE VOUS PERDS ! JE VOUS PERDS !']],
    phases: [
      [{ type: 'fan', em: '📩', n: 5, spread: 0.9, speed: 175, size: 22, cd: 1.4 },
       { type: 'custom', fn: echo, cd: 2.4 },
       { type: 'ring', em: '🔊', n: 14, speed: 115, cd: 1.5, sfx: 'ring' },
       { type: 'burst', em: '📩', n: 3, gap: 0.14, speed: 235, cd: 1.5 }],
      [{ type: 'custom', fn: figee, cd: 2.4 },
       { type: 'custom', fn: echo, cd: 2.0 },
       { type: 'fan', em: '📩', n: 9, spread: 1.4, speed: 175, cd: 1.3 },
       { type: 'summon', enemy: 'larsen', pattern: 'siffle', offsets: [-100, 100], cd: 1.5 },
       { type: 'spiral', em: '〰️', dur: 1.4, rate: 0.08, arms: 2, speed: 150, cd: 2 }],
      [{ type: 'beam', label: 'VOUS ÊTES EN SOURDINE', em: '🔇', say: 'VOUS ÊTES EN SOURDINE !', cd: 1.1 },
       { type: 'custom', fn: figee, cd: 2.0 },
       { type: 'custom', fn: echo, cd: 1.7 },
       { type: 'ring', em: '🔊', n: 18, speed: 135, cd: 1.2, from: 'turrets' },
       { type: 'spiral', em: '📩', dur: 2, rate: 0.06, arms: 3, speed: 160, cd: 2 },
       { type: 'fan', em: '🔴', n: 11, spread: 1.7, speed: 190, size: 20, cd: 1.1 }],
    ],
    summon: { type: 'invit', from: 2, every: [7, 4.5], pattern: ['down', 'sine'], offsets: [-110, 110] },
    deathSay: 'Merci à tous… la réunion est terminée.',
    clear: ['RÉUNION TERMINÉE ✔', 'Compte rendu : « RAS ». Il est midi cinq.'],
    bonus: 24000,
  },
  report: {
    headline: 'Jeudi 12h05 : fin de la réunion ! 🎬',
    rows: [['« Vous m\'entendez ? »', 'Prononcé 312 fois'], ['Câbles HDMI testés', 'Les 4. Le 5e est chez Martino.'], ['Réunions qui étaient des mails', 'Toutes']],
    stars: 4,
    quote: '« On fait un point sur ce point. »',
  },
});
