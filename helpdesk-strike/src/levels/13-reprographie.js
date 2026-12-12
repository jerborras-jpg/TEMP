/* Niveau 13 — Le local reprographie : l'imprimante possédée */
/* Attaque originale « BOURRAGE PAPIER » : une pluie de feuilles avec deux passages libres, qui se bloquent à mi-écran puis repartent */
function bourrage(b, api) {
  const g1 = Math.max(70, Math.min(410, api.player.x + api.rand(-60, 60)));
  const g2 = g1 < 240 ? g1 + 190 : g1 - 190;
  for (let x = 20; x < 470; x += 36) {
    if (Math.abs(x - g1) < 58 || Math.abs(x - g2) < 50) continue;
    const s = api.eShot(x, b.y + 60, Math.PI / 2, 150, '📄', 22);
    s.jam = 1;
  }
  api.SFX.printer(); api.shake(0.2); api.bossSay('BOURRAGE EN ZONE F !');
  return 2.6;
}
/* Attaque originale « RECTO-VERSO » : des feuilles qui descendent, se retournent et remontent */
function rectoVerso(b, api) {
  const n = 9;
  for (let i = 0; i < n; i++) {
    const s = api.eShot(b.x - 120 + i * 30, b.y + 50, Math.PI / 2 + (i - 4) * 0.05, 175, '📃', 22);
    s.flip = 0.9 + (i % 3) * 0.12;
  }
  api.SFX.mail(); return 2.3;
}
/* caption painted flat on the room floor (stays sharp under the relief of the furniture), with a light outline */
function floorLabel(h, s, x, y, col, size = 9) {
  const g = h.floorG; g.save(); g.font = '800 ' + size + 'px ' + h.F_UI; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
HDS.registerLevel({
  id: 13,
  name: "Le local reprographie : l'imprimante possédée",
  clock: { day: 'JEU', from: 9 * 60, to: 11 * 60 + 45 },
  bossAt: 98,
  panic: {
    lines: ["Il me faut 200 copies pour 10h !", "Bac 2 vide, encore !", "Elle imprime toute seule !", "Ça bourre en zone F !", "Mon scan est parti chez tout le monde !", "Elle a imprimé mon brouillon en rouge !"],
    rings: ['bell', 'desk', 'mobile', 'notif', 'fax', 'busy', 'hold', 'dtmf'],
  },
  scrollSpeed: 62,
  bg: {
    floorType: 'carrelage',   // sol réel (voir FLOORS dans engine.html)
    floor: '#FAF7F2', floorAlt: '#F1EBE3',
    corridor: '#FFF4D6', line: '#CC3366',
    plan: [['copieuse', 'ramettes'], ['toner', 'bac2'], ['ramettes', 'copieuse'], ['bac2', 'toner'], ['copieuse', 'bac2'], ['toner', 'ramettes']],
    props: {
      copieuse(g, x, y, h) {
        h.room(x, y, { floor: 'tile', name: 'COPIEUR MULTIFONCTION', col: h.C.prune });
        g.fillStyle = 'rgba(0,0,0,.2)'; h.rr(x + 24, y + 66, 136, 84, 6); g.fill();   // shadow of the copier
        g.fillStyle = '#D9DEE4'; h.rr(x + 20, y + 62, 136, 84, 6); g.fill();
        g.strokeStyle = '#7C8896'; g.lineWidth = 2.5; g.stroke();
        g.fillStyle = '#EEF1F4'; h.rr(x + 14, y + 44, 148, 24, 5); g.fill(); g.stroke();
        g.fillStyle = '#2B2B2B'; h.rr(x + 100, y + 76, 44, 22, 3); g.fill();
        g.fillStyle = '#FBC303'; g.font = '800 8px ' + h.F_UI; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BOURRAGE', x + 122, y + 87);
        g.fillStyle = '#C9A27A'; h.rr(x + 30, y + 150, 116, 30, 3); g.fill(); g.strokeStyle = '#9C7652'; g.stroke();   // sorting table
        h.em('📄', x + 56, y + 165, 16); h.em('📄', x + 88, y + 165, 16); h.em('📄', x + 120, y + 165, 16);
        floorLabel(h, '(ne pas ouvrir le capot)', x + 88, y + 196, h.C.rose, 8);
      },
      ramettes(g, x, y, h) {
        h.room(x, y, { floor: 'tile', name: 'STOCK PAPIER', col: h.C.prune, windows: false });
        g.fillStyle = '#8B97A6'; g.fillRect(x + 10, y + 36, 156, 2); g.fillRect(x + 10, y + 172, 156, 2);   // shelving rails
        h.plant(x + 150, y + 190, 0.8);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
          if (r === 0 && c === 2) continue;
          const px = x + 16 + c * 50 + (r % 2) * 6, py = y + 44 + r * 34;
          g.fillStyle = '#fff'; g.fillRect(px, py, 46, 30); g.strokeStyle = '#2F6FE0'; g.lineWidth = 2; g.strokeRect(px, py, 46, 30);
          g.fillStyle = '#2F6FE0'; g.fillRect(px, py + 10, 46, 9);
          h.label('A4 · 500', px + 23, py + 15, '#fff', 6);
        }
        floorLabel(h, '« il en reste ». Non.', x + 88, y + 196, h.C.rose, 8);
      },
      toner(g, x, y, h) {
        h.room(x, y, { floor: 'tile', name: 'ÉTAGÈRE TONER', col: h.C.prune, windows: false });
        g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 14, y + 34, 152, 150);
        g.fillStyle = '#B9C0CA'; g.fillRect(x + 12, y + 30, 152, 156); g.fillStyle = '#8B95A3'; g.fillRect(x + 12, y + 50, 152, 6); g.fillRect(x + 12, y + 110, 152, 6); g.fillRect(x + 12, y + 170, 152, 6);   // metal shelves
        const cols = ['#2B2B2B', '#2FB6D6', '#E0489A', '#FBC303'];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
          const px = x + 20 + c * 36, py = y + 26 + r * 60;
          g.fillStyle = cols[(c + r) % 4]; h.rr(px, py + 8, 28, 24, 4); g.fill();
          g.fillStyle = '#fff'; g.fillRect(px + 4, py + 18, 20, 5);
        }
        h.em('☁️', x + 150, y + 198, 14);
      },
      bac2(g, x, y, h) {
        h.room(x, y, { floor: 'tile', name: 'IMPRIMANTE D’ÉTAGE', col: h.C.prune });
        h.cabinet(x + 8, y + 94, 16, 62, '#8B97A6');   // the cupboard (where the paper is)
        g.fillStyle = '#EEF1F4'; h.rr(x + 20, y + 40, 136, 44, 5); g.fill(); g.strokeStyle = '#7C8896'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#2B2B2B'; h.rr(x + 30, y + 50, 116, 24, 3); g.fill();
        g.fillStyle = '#FF5A5A'; g.font = '800 11px ' + h.F_UI; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BAC 2 VIDE', x + 88, y + 62);
        g.fillStyle = '#E3E8EE'; h.rr(x + 28, y + 96, 120, 54, 4); g.fill(); g.stroke();
        h.em('💨', x + 88, y + 124, 26);
        floorLabel(h, '« Ajouter du papier »', x + 88, y + 170, h.C.rose, 10);
        floorLabel(h, '(il y en a, dans le placard)', x + 88, y + 188, h.C.prune, 8);
        h.em('📎', x + 22, y + 30, 14); h.em('🖇️', x + 154, y + 30, 14);
      },
    },
    signs: [['BAC 2 VIDE', 130, '#CC3366'], ['COPIES : 0,03 €', 520], ['BOURRAGE ZONE F', 880, '#CC3366'], ['MERCI DE REMETTRE DU PAPIER', 1250]],
  },
  music: {   // baroque façon clavecin (composition originale)
    bpm: 112, swing: 0,
    lead: HDS.api.N(`D5 A4 F4 A4 D5 A4 F4 A4 E5 A4 G4 A4 E5 A4 G4 A4
                     F5 A4 D5 A4 F5 A4 D5 A4 G5 Bb4 E5 Bb4 G5 Bb4 E5 Bb4
                     A5 C#5 E5 C#5 A5 C#5 E5 C#5 F5 D5 A4 D5 E5 C#5 A4 C#5
                     D5 . F5 . E5 . D5 . C#5 . E5 . D5 . . .
                     F5 C5 A4 C5 F5 C5 A4 C5 G5 C5 Bb4 C5 G5 C5 Bb4 C5
                     A5 F5 C5 F5 G5 E5 C5 E5 F5 D5 Bb4 D5 E5 C5 G4 C5
                     D5 Bb4 G4 Bb4 E5 C#5 A4 C#5 F5 D5 A4 D5 G5 E5 C#5 E5
                     F5 . E5 . D5 . C#5 . D5 . . . . . . .`),
    lead2: HDS.api.N(`D4 . . . E4 . . . C#4 . . . A3 . . .
                     D4 . . . F4 . . . G4 . . . E4 . . .
                     C#4 . . . E4 . . . F4 . . . G4 . . .
                     F4 . . . G4 . . . A4 . . . . . . .
                     A3 . . . C4 . . . Bb3 . . . E4 . . .
                     F4 . . . E4 . . . D4 . . . C4 . . .
                     Bb3 . . . A3 . . . D4 . . . C#4 . . .
                     D4 . . . A3 . . . D4 . . . . . . .`),
    bass: HDS.api.N(`D3 . D4 . D3 . D4 . A3 . D3 . A3 . D3 .
                     D3 . D4 . D3 . D4 . A3 . D3 . A3 . D3 .
                     A2 . A3 . A2 . A3 . E3 . A2 . E3 . A2 .
                     D3 . D4 . D3 . D4 . A3 . D3 . A3 . D3 .
                     F2 . F3 . F2 . F3 . C3 . F2 . C3 . F2 .
                     F2 . F3 . F2 . F3 . C3 . F2 . C3 . F2 .
                     G2 . G3 . G2 . G3 . D3 . G2 . D3 . G2 .
                     D3 . D4 . D3 . D4 . A3 . D3 . A3 . D3 .`),
    drums: HDS.api.Dr(`.`),
    leadType: 'square', leadVol: 0.08, leadGate: 0.42, lead2Type: 'triangle', lead2Vol: 0.16, bassType: 'triangle', bassVol: 0.3, bassGate: 0.5,
  },
  bossMusic: {
    bpm: 180, swing: 0,
    lead: HDS.api.N(`B4 B4 . B4 . E5 . G5 . F#5 . E5 . B4 . .   A4 A4 . A4 . D5 . F#5 . E5 . D5 . A4 . .
             G4 G4 . G4 . C5 . E5 . D5 . C5 . B4 . .   B4 . D#5 . F#5 . B5 . A5 . F#5 . D#5 . B4 .`),
    bass: HDS.api.riff(['E2', 'D2', 'C2', 'B1'], [0, 0, 12, 0, 0, 12, 0, 7]),
    arp: null,
    drums: HDS.api.Dr(`kh . h k sh . h k kh . hk . sh . h h`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.14, arpType: 'square', arpVol: 0.03,
  },
  enemies: {
    feuille: { name: 'Feuille coincée', em: '📄', hp: 2, size: 38, score: 130, col: '#2F6FE0', atk: 'froisse', cd: [1.5, 2.2], noChair: true, spin: 2,
      say: ['Je suis coincée !', 'Ouvrez le capot B !', 'Bourrage en zone F !', 'Je suis un peu froissée.'],
      kill: ['Dégagée ✔', 'Bourrage résolu', 'Feuille recyclée'], voice: 1.3 },
    toner: { name: 'Nuage de toner', em: '☁️', hp: 4, size: 46, score: 250, col: '#555', atk: 'poudre', cd: [2, 2.8], noChair: true,
      say: ['Atchoum !', 'Toner bientôt vide.', 'Remplacez la cartouche noire.'],
      kill: ['Cartouche changée ✔', 'Plus de poudre', 'Mains propres (non)'], voice: 0.8,
      draw(ctx, e, api) {
        const s = e.d.size;
        ctx.fillStyle = 'rgba(51,51,51,.12)'; ctx.beginPath(); ctx.ellipse(e.x + 10, e.y + 22, s * 0.5, s * 0.2, 0, 0, api.TAU); ctx.fill();
        for (let i = 0; i < 5; i++) {
          const a = i / 5 * api.TAU + e.t * 1.4;
          ctx.fillStyle = i % 2 ? '#555' : '#777';
          ctx.beginPath(); ctx.arc(e.x + Math.cos(a) * s * 0.3, e.y + Math.sin(a) * s * 0.2, s * 0.28, 0, api.TAU); ctx.fill();
        }
        ctx.fillStyle = '#444'; ctx.beginPath(); ctx.arc(e.x, e.y, s * 0.3, 0, api.TAU); ctx.fill();
        api.emoji('😷', e.x, e.y, s * 0.46);
        if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(e.x, e.y, s * 0.5, 0, api.TAU); ctx.fill(); }
      } },
    agrafeuse: { name: 'Agrafeuse nerveuse', em: '📎', hp: 5, size: 42, score: 300, col: '#CC3366', atk: 'agrafes', cd: [1.8, 2.5], noChair: true,
      say: ['Clac ! Clac !', "Plus d'agrafes… ah si !", 'Je mords (le papier).'],
      kill: ['Recharge nécessaire', 'Clac final', 'Agrafe tordue'], voice: 1.1, prop: '📎' },
    scanner: { name: 'Scanner qui balaie', em: '🔦', hp: 7, size: 44, score: 420, col: '#2FB6D6', atk: 'balayage', cd: [2.3, 3.1], tough: true, noChair: true,
      say: ['Numérisation en cours…', 'Envoyé à tout le monde.', 'Document illisible. Réessayez.'],
      kill: ['Scan terminé ✔', 'PDF corrompu', 'Fichier perdu (retrouvé)'], voice: 0.7 },
  },
  attacks: {
    froisse(e, api) { api.fan(e.x, e.y + 10, api.aim(e.x, e.y), 2, 0.35, 190, '📄', 20, { spin: 5 }); api.SFX.mail(); },
    poudre(e, api) { for (let i = 0; i < 7; i++) api.eShot(e.x, e.y, i / 7 * api.TAU + e.t, 100, '⚫', 18); api.SFX.printer(); },
    agrafes(e, api) {
      for (let i = 0; i < 3; i++) api.after(i * 0.16, () => { if (e.hp > 0) api.eShot(e.x, e.y + 12, api.aim(e.x, e.y), 235, '📎', 18, { spin: 8 }); });
      api.SFX.ticket();
    },
    balayage(e, api) {
      const base = api.aim(e.x, e.y);
      for (let i = -3; i <= 3; i++) api.eShot(e.x + i * 10, e.y + 14, base + i * 0.07, 165, '💡', 20);
      api.SFX.alarm();
    },
  },
  killLines: ['Bourrage résolu ✔', 'Bac 2 rempli !', 'Photocopie : 1 de moins', 'Toner remplacé', 'Dossier imprimé en double', 'Ticket clos (recto-verso)'],
  onUpdate(dt, api) {
    const bs = api.bullets;
    for (let i = 0; i < bs.length; i++) {
      const s = bs[i];
      if (s.jam === 1 && s.y > api.H * 0.45) { s.jam = 2; s.jt = 0.55; s.vyS = s.vy; s.vy = 0; s.vx = 0; s.em = '📰'; }
      else if (s.jam === 2) { s.jt -= dt; if (s.jt <= 0) { s.jam = 3; s.vy = s.vyS * 1.25; s.em = '📄'; } }
      if (s.flip !== undefined && s.flip !== null && s.t > s.flip && !s.fl) { s.fl = true; s.vy = -s.vy * 0.8; s.vx = (s.x < 240 ? 1 : -1) * 25; s.em = '📃'; }
    }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('JEUDI 9H00', "Niveau 13 — L'imprimante possédée"));
    at(3, () => stream('feuille', 6, 'L', 90, 0.3, 'swoop'));
    at(5.5, () => line('toner', 3, 'down', { vy: 100 }));
    at(8, () => { spawn('agrafeuse', 110, -40, 'hover', { ty: 150, stay: 6 }); spawn('agrafeuse', 370, -40, 'hover', { ty: 190, stay: 6 }); });
    at(11, () => { stream('feuille', 6, 'R', 120, 0.28, 'swoop'); stream('stagiaire', 5, 'L', 70, 0.3, 'swoop'); });
    at(14, () => stream('urgent', 6, 'T', 0, 0.35, 'kamikaze'));
    at(17, () => spawn('scanner', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'weapon' }));
    at(19, () => banner('9H30', '« Juste 300 copies, c\'est rapide ! »'));
    at(21, () => { stream('feuille', 5, 'L', 100, 0.3, 'swoop'); line('toner', 3, 'sine', { vy: 85 }); });
    at(24, () => vform('agrafeuse', 5, 'down', { vy: 105 }));
    at(27, () => { spawn('compta', 100, -40, 'dive', { ty: 170 }); spawn('compta', 240, -80, 'dive', { ty: 210 }); spawn('compta', 380, -40, 'dive', { ty: 170 }); spawn('scanner', 240, -120, 'hover', { ty: 130, stay: 7 }); });
    at(30, () => { stream('feuille', 7, 'R', 80, 0.22, 'swoop'); stream('feuille', 7, 'L', 150, 0.22, 'swoop'); });
    at(33, () => { spawn('toner', 100, -40, 'hover', { ty: 160, stay: 7 }); spawn('toner', 380, -40, 'hover', { ty: 160, stay: 7, drop: 'battery' }); });
    at(36, () => stream('urgent', 8, 'T', 0, 0.3, 'kamikaze'));
    at(39, () => { line('agrafeuse', 4, 'sine', { vy: 90 }); line('feuille', 5, 'down', { vy: 130 }); });
    at(42, () => { spawn('scanner', 120, -60, 'hover', { ty: 150, stay: 8 }); spawn('scanner', 360, -60, 'hover', { ty: 180, stay: 8, drop: 'weapon' }); });
    at(45, () => banner('10H00', 'Bac 2 vide. Bac 3 vide. Bac 1 : « CLAC »'));
    at(46, () => { loopWave('feuille', 5, 'L'); loopWave('feuille', 5, 'R'); });
    at(50, () => spawn('accueil', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'life' }));
    at(51, () => stream('commercial', 5, 'L', 90, 0.35, 'swoop'));
    at(54, () => { for (let i = 0; i < 5; i++) spawn('agrafeuse', 60 + i * 90, -40 - (i % 2) * 60, 'down', { vy: 110 }); });
    at(57, () => { spawn('toner', 140, -40, 'hover', { ty: 140, stay: 7 }); spawn('toner', 340, -40, 'hover', { ty: 190, stay: 7 }); stream('feuille', 6, 'L', 70, 0.25, 'swoop'); });
    at(60, () => stream('urgent', 8, 'T', 0, 0.28, 'kamikaze'));
    at(63, () => { spawn('scanner', 110, -60, 'hover', { ty: 150, stay: 8 }); spawn('scanner', 240, -100, 'hover', { ty: 190, stay: 8, drop: 'bomb' }); spawn('scanner', 370, -60, 'hover', { ty: 150, stay: 8 }); });
    at(66, () => { stream('feuille', 8, 'R', 100, 0.2, 'swoop'); });
    at(69, () => banner('10H30', "L'imprimante imprime toute seule"));
    at(70, () => { vform('feuille', 7, 'down', { vy: 135 }); line('toner', 3, 'sine', { vy: 90 }); });
    at(73, () => { stream('agrafeuse', 5, 'L', 80, 0.35, 'swoop'); stream('agrafeuse', 5, 'R', 160, 0.35, 'swoop'); });
    at(76, () => { for (let i = 0; i < 6; i++) spawn('compta', 50 + i * 76, -40 - (i % 2) * 50, 'dive', { ty: 150 + (i % 2) * 40 }); });
    at(79, () => { spawn('scanner', 130, -60, 'hover', { ty: 150, stay: 8, drop: 'weapon' }); spawn('scanner', 350, -60, 'hover', { ty: 150, stay: 8 }); spawn('toner', 240, -120, 'hover', { ty: 210, stay: 8 }); });
    at(82, () => { stream('urgent', 9, 'T', 0, 0.25, 'kamikaze'); stream('feuille', 7, 'L', 90, 0.22, 'swoop'); });
    at(85, () => { vform('agrafeuse', 7, 'down', { vy: 115 }); stream('commercial', 5, 'R', 70, 0.35, 'swoop'); });
    at(88, () => { spawn('toner', 110, -40, 'hover', { ty: 150, stay: 7 }); spawn('toner', 370, -40, 'hover', { ty: 150, stay: 7 }); stream('feuille', 8, 'R', 120, 0.2, 'swoop'); });
    at(90.5, () => banner('11H00', '« Qui a lancé 4 000 pages ? »'));
    at(92, () => { spawn('scanner', 100, -60, 'hover', { ty: 160, stay: 6 }); spawn('scanner', 380, -60, 'hover', { ty: 160, stay: 6 }); line('feuille', 6, 'down', { vy: 140 }); });
    at(95, () => { stream('urgent', 7, 'T', 0, 0.28, 'kamikaze'); stream('agrafeuse', 4, 'L', 100, 0.4, 'swoop'); });
    // renforts de densité (une vague toutes les 3 s)
    const mix = ['feuille', 'stagiaire', 'agrafeuse', 'feuille', 'commercial', 'toner'];
    for (let i = 0; i < 30; i++) {
      const t = 4 + i * 3.1, ty = mix[i % mix.length], side = i % 2 ? 'R' : 'L';
      if (ty === 'toner') at(t, () => line('toner', 2, 'sine', { vy: 85 }));
      else at(t, () => stream(ty, 4 + (i % 3), side, 60 + (i * 37) % 120, 0.28, 'swoop'));
    }
  },
  warning: ['⚠ BOURRAGE PAPIER EN ZONE F ⚠', "L'imprimante s'est réveillée. Seule."],
  boss: {
    name: 'LE COPIEUR POSSÉDÉ',
    quote: 'Bourrage papier en zone F',
    intro: ['LE COPIEUR POSSÉDÉ', 'MFP-9000 · bac 2 vide, rancune pleine'],
    firstSay: 'IMPRESSION DE 4 000 PAGES…',
    hp: 650,
    y: 170,
    hit: { w: 92, top: 70, bottom: 86 },   // compact : il circule dans tout l'écran
    turrets: [[-78, 42], [78, 42]],
    mouthY: 60,
    draw(ctx, b, api) {   // le copieur possédé : vitre aux yeux rouges, panneau « BOURRAGE », feuilles qui sortent en rafale
      const C = api.C, T = api.TAU, ph = b.phase, dying = b.dying > 0, t = b.t, rr = api.rr;
      ctx.fillStyle = 'rgba(40,40,40,.22)'; ctx.beginPath(); ctx.ellipse(10, 82, 88, 13, 0, 0, T); ctx.fill();
      for (const sd of [-1, 1]) {   // bacs papier latéraux (tourelles)
        ctx.fillStyle = '#BFC4CC'; rr(sd * 78 - 16, 30, 32, 26, 4); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(sd * 78 - 12, 34, 24, 8);
        ctx.fillStyle = C.prune; ctx.fillRect(sd * 78 - 12, 47, 24, 3);
      }
      ctx.fillStyle = dying ? '#C9CCD2' : '#E4E6EA'; ctx.strokeStyle = '#7C828C'; ctx.lineWidth = 4;   // corps
      rr(-64, -40, 128, 112, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#C8CCD3'; rr(-58, -2, 116, 34, 5); ctx.fill();   // tiroirs
      ctx.strokeStyle = '#9AA0A8'; ctx.lineWidth = 2; for (const y of [12, 26]) { ctx.beginPath(); ctx.moveTo(-50, y); ctx.lineTo(50, y); ctx.stroke(); }
      const lid = dying ? 0 : Math.max(0, Math.sin(t * (ph === 3 ? 9 : 3))) * (ph === 1 ? 4 : 10);   // couvercle qui claque
      ctx.save(); ctx.translate(0, -40); ctx.rotate(-lid * 0.02);
      ctx.fillStyle = '#5A606B'; rr(-66, -26 - lid, 132, 24, 6); ctx.fill();
      const glow = ph === 3 ? '#FF3B3B' : ph === 2 ? '#FF8A3B' : '#6FD3FF';   // la vitre d'exposition et ses « yeux »
      ctx.fillStyle = '#1E2230'; rr(-52, -22 - lid, 104, 14, 3); ctx.fill();
      ctx.fillStyle = dying ? '#555' : glow; const sc = (t * 70) % 100;
      ctx.fillRect(-50 + sc, -21 - lid, 4, 12);
      if (!dying) { ctx.beginPath(); ctx.ellipse(-20, -15 - lid, 8, 4, 0, 0, T); ctx.ellipse(20, -15 - lid, 8, 4, 0, 0, T); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = '#2B2F36'; rr(-56, -34, 50, 26, 4); ctx.fill();   // panneau de commande
      const blink = Math.floor(t * (ph * 3)) % 2 === 0;
      api.txt(dying ? 'VEILLE' : ph === 1 ? 'COPIE…' : 'BOURRAGE', -31, -21, 8, dying ? '#8FD3FF' : blink && ph > 1 ? '#FF5A5A' : '#3DDC84', { stroke: false });
      for (let i = 0; i < 3; i++) { ctx.fillStyle = [C.jaune, C.rose, '#3DDC84'][i]; ctx.beginPath(); ctx.arc(10 + i * 14, -22, 4, 0, T); ctx.fill(); }
      api.txt('ZONE F', 40, -8, 7, C.rose, { stroke: false });
      ctx.fillStyle = '#9AA0A8'; ctx.fillRect(-44, 64, 88, 8);   // bac de sortie + feuilles qui sortent
      if (!dying) for (let i = 0; i < 2 + ph; i++) {
        const k = (t * (0.8 + ph * 0.5) + i / (2 + ph)) % 1;
        ctx.save(); ctx.translate(-30 + i * 22, 60 + k * 26); ctx.rotate(Math.sin(k * 6 + i) * 0.4); ctx.globalAlpha = 1 - k;
        ctx.fillStyle = '#fff'; ctx.fillRect(-9, -12, 18, 24); ctx.strokeStyle = '#B0B4BA'; ctx.lineWidth = 1; ctx.strokeRect(-9, -12, 18, 24);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      if (ph === 3 && !dying) for (let i = 0; i < 4; i++) { const k = (t * 0.7 + i / 4) % 1; ctx.globalAlpha = (1 - k) * 0.6; ctx.fillStyle = '#2B2B2B'; ctx.beginPath(); ctx.arc(-40 + i * 26, -70 - k * 30, 6 + k * 10, 0, T); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (dying) { ctx.strokeStyle = '#3A3F48'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-40, -2); ctx.lineTo(-12, 30); ctx.lineTo(10, 10); ctx.lineTo(36, 50); ctx.stroke(); }
    },
    says: ['IMPRESSION EN COURS… (4 000 pages)', 'Bourrage papier en zone F.', 'Veuillez ajouter du papier. Veuillez.', "J'imprime ce que je veux.", 'Recto-verso ? Verso-recto.', 'Votre document est dans la file. Depuis 2019.', 'Je suis possédée. Ou juste en panne.', 'Cartouche non reconnue. Je boude.'],
    phaseLines: [null, ['PHASE 2', 'Elle imprime des feuilles en boucle', 'COPIES : 9 999 !'],
      ['PHASE 3', 'Possession totale en zone F', 'ERREUR 666 : TOUT IMPRIMER !']],
    phases: [
      [{ type: 'fan', em: '📄', n: 7, spread: 1.2, speed: 170, size: 22, cd: 1.4, aimed: true },
       { type: 'custom', fn: bourrage, cd: 2.5 },
       { type: 'ring', em: '⚫', n: 14, speed: 120, cd: 1.5, sfx: 'printer' },
       { type: 'burst', em: '📎', n: 4, gap: 0.13, speed: 240, cd: 1.5 }],
      [{ type: 'custom', fn: bourrage, cd: 2.2 },
       { type: 'custom', fn: rectoVerso, cd: 2.0 },
       { type: 'fan', em: '📄', n: 9, spread: 1.4, speed: 180, cd: 1.3, aimed: true },
       { type: 'ring', em: '⚫', n: 18, speed: 130, cd: 1.3, from: 'turrets' },
       { type: 'summon', enemy: 'feuille', pattern: 'kamikaze', offsets: [-100, 100], cd: 1.5 },
       { type: 'spiral', em: '📎', dur: 1.6, rate: 0.07, arms: 2, speed: 155, cd: 2 }],
      [{ type: 'beam', label: 'IMPRESSION EN COURS', em: '🖨️', say: 'IMPRESSION DANS 3… 2…', cd: 1.1 },
       { type: 'custom', fn: bourrage, cd: 1.9 },
       { type: 'custom', fn: rectoVerso, cd: 1.8 },
       { type: 'ring', em: '⚫', n: 22, speed: 140, cd: 1.1 },
       { type: 'spiral', em: '📎', dur: 2, rate: 0.055, arms: 3, speed: 165, cd: 1.9 },
       { type: 'burst', em: '📎', n: 6, gap: 0.1, speed: 255, cd: 1.3 },
       { type: 'fan', em: '📃', n: 11, spread: 1.7, speed: 195, size: 20, cd: 1.2 }],
    ],
    summon: { type: 'agrafeuse', from: 2, every: [8, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Plus de papier… ni de rancune. Merci.',
    clear: ['BOURRAGE RÉSOLU ✔', "Bac 2 rempli. L'imprimante dort, enfin."],
    bonus: 36000,
  },
  report: {
    headline: 'Jeudi 11h45 : zone F dégagée 🖨️',
    rows: [['Copies imprimées', '4 000 (dont 3 998 en trop)'], ['Bourrages résolus', 'Tous, même le dernier'], ['Bac 2', 'Enfin rempli']],
    stars: 4,
    quote: 'Veuillez retirer le papier coincé. Merci.',
  },
});
