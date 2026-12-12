/* Niveau 12 — La salle serveur : la clim a lâché */
/* Attaque originale « CANICULE » : une rangée d'air brûlant tombe, avec un passage frais à trouver */
function canicule(b, api) {
  const gapC = Math.max(90, Math.min(390, api.player.x + api.rand(-90, 90))), gw = 70;
  for (let x = 20; x < 470; x += 38) {
    if (Math.abs(x - gapC) < gw) continue;
    api.eShot(x, b.y + 70, Math.PI / 2, 135, '🔥', 22);
  }
  api.SFX.whoosh(); api.shake(0.2); api.bossSay('Passage frais par ici… peut-être.');
  return 2.4;
}
/* Attaque originale « FUITE DE LIQUIDE » : des gouttes qui rebondissent sur le sol */
function fuite(b, api) {
  for (let i = 0; i < 7; i++) {
    const s = api.eShot(40 + i * 66 + api.rand(-12, 12), b.y + 40, Math.PI / 2, 120 + (i % 3) * 25, '💧', 20);
    s.splash = 1;
  }
  api.SFX.blocked(); return 2.2;
}
/* caption painted flat on the room floor (stays sharp under the relief of the furniture), with a light outline */
function floorLabel(h, s, x, y, col, size = 9) {
  const g = h.floorG; g.save(); g.font = '800 ' + size + 'px ' + h.F_UI; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
HDS.registerLevel({
  id: 12,
  name: 'La salle serveur : la clim a lâché',
  clock: { day: 'MAR', from: 13 * 60, to: 15 * 60 + 40 },
  bossAt: 94,
  panic: {
    lines: ["Il fait 38 degrés dans le bureau !", "Mes mails mettent trois jours !", "Le serveur de fichiers a chaud !", "J'entends un bruit d'avion !", "Qui a ouvert la porte de la salle ?", "Ça sent le chaud, là !"],
    rings: ['bell', 'desk', 'mobile', 'notif', 'vibrate', 'dtmf', 'busy'],
  },
  scrollSpeed: 58,
  bg: {
    floorType: 'plancher',   // sol réel (voir FLOORS dans engine.html)
    floor: '#F4F7FA', floorAlt: '#E7EEF5',
    corridor: '#E3F1FB', line: '#2F6FE0',
    plan: [['baie', 'baie'], ['thermo', 'chemin'], ['baie', 'clim'], ['chemin', 'baie'], ['clim', 'thermo'], ['baie', 'chemin']],
    props: {
      baie(g, x, y, h) {
        // a rack room: two rows of racks, a cold aisle in the middle, the door at the end of the aisle
        h.room(x, y, { floor: 'tech', door: 'b', windows: false, name: 'BAIE B-' + (1 + Math.floor(h.R() * 9)), col: '#6B7C8F' });
        for (let k = 0; k < 2; k++) {
          const bx = x + 14 + k * 92;
          g.fillStyle = 'rgba(0,0,0,.22)'; h.rr(bx + 3, y + 27, 56, 158, 3); g.fill();
          g.fillStyle = '#39424E'; h.rr(bx, y + 24, 56, 158, 3); g.fill();
          for (let i = 0; i < 9; i++) {
            g.fillStyle = '#56606D'; g.fillRect(bx + 4, y + 29 + i * 17, 48, 13);
            const c = ['#3DDC84', '#FBC303', '#FF5A5A', '#3DDC84', '#2F6FE0'];
            for (let j = 0; j < 3; j++) { g.fillStyle = c[Math.floor(h.R() * c.length)]; g.fillRect(bx + 7 + j * 6, y + 33 + i * 17, 3.5, 3.5); }
            g.fillStyle = '#2B323B'; g.fillRect(bx + 28, y + 34 + i * 17, 20, 4);
          }
        }
        g.fillStyle = 'rgba(80,160,255,.18)'; g.fillRect(x + 72, y + 24, 32, 160);   // cold aisle
        h.em('❄️', x + 88, y + 60, 12);
      },
      thermo(g, x, y, h) {
        h.room(x, y, { floor: 'tech', windows: false, name: 'SALLE SERVEUR', col: h.C.prune });
        h.cabinet(x + 72, y + 174, 52, 22, '#7C8794');   // the spare-parts cupboard
        g.fillStyle = '#F4F4F6'; h.rr(x + 22, y + 28, 50, 168, 6); g.fill();               // big wall thermometer on its board
        g.fillStyle = '#ddd'; h.rr(x + 30, y + 34, 22, 140, 11); g.fill();
        g.fillStyle = '#FF5A5A'; h.rr(x + 34, y + 54, 14, 120, 7); g.fill();
        g.beginPath(); g.arc(x + 41, y + 178, 17, 0, h.TAU); g.fill();
        g.strokeStyle = '#999'; g.lineWidth = 1.5;
        for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(x + 56, y + 44 + i * 16); g.lineTo(x + 64, y + 44 + i * 16); g.stroke(); }
        floorLabel(h, '38 °C', x + 118, y + 70, '#FF5A5A', 22);
        floorLabel(h, '(consigne : 21)', x + 118, y + 96, h.C.prune, 9);
        h.em('🥵', x + 112, y + 132, 26); h.em('🔥', x + 150, y + 150, 18);
      },
      chemin(g, x, y, h) {
        // open technical area: a cable tray between two racks, over the raised floor
        h.roomFloor(x + 2, y + 10, 172, 200, 'tech');
        h.rack(x + 4, y + 58, 26, 70); h.rack(x + 146, y + 58, 26, 70);
        g.fillStyle = '#B9C3CE'; g.fillRect(x + 8, y + 70, 160, 46);
        g.strokeStyle = '#7C8896'; g.lineWidth = 2; g.strokeRect(x + 8, y + 70, 160, 46);
        const cs = ['#FF5A5A', '#2F6FE0', '#FBC303', '#3DDC84', '#CC3366', '#333'];
        for (let i = 0; i < 14; i++) { g.strokeStyle = cs[i % 6]; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 10, y + 76 + (i % 7) * 6); g.bezierCurveTo(x + 60, y + 60 + (i * 5) % 30, x + 110, y + 130 - (i * 7) % 30, x + 166, y + 76 + (i % 5) * 8); g.stroke(); }
        floorLabel(h, 'CHEMIN DE CÂBLES', x + 88, y + 36, h.C.prune, 10);
        floorLabel(h, '(ne pas tirer sur le bleu)', x + 88, y + 150, h.C.rose, 8);
        h.em('🔌', x + 40, y + 180, 20); h.em('🧶', x + 140, y + 182, 20);
      },
      clim(g, x, y, h) {
        h.room(x, y, { floor: 'tech', windows: false, name: 'CLIMATISATION', col: h.C.prune });
        g.fillStyle = 'rgba(0,0,0,.22)'; h.rr(x + 24, y + 44, 136, 120, 8); g.fill();   // the air-conditioning unit (seen from above)
        g.fillStyle = '#DCE6F0'; h.rr(x + 20, y + 40, 136, 120, 8); g.fill();
        g.strokeStyle = '#7C8896'; g.lineWidth = 3; g.stroke();
        g.fillStyle = '#2B2B2B'; g.beginPath(); g.arc(x + 88, y + 100, 42, 0, h.TAU); g.fill();
        g.strokeStyle = '#999'; g.lineWidth = 3;
        for (let i = 0; i < 6; i++) { const a = i / 6 * h.TAU + 0.3; g.beginPath(); g.moveTo(x + 88, y + 100); g.lineTo(x + 88 + Math.cos(a) * 38, y + 100 + Math.sin(a) * 38); g.stroke(); }
        h.em('❄️', x + 30, y + 52, 14);
        g.fillStyle = '#FBC303'; h.rr(x + 30, y + 168, 116, 24, 4); g.fill();
        h.label('EN PANNE · NE PAS OUVRIR', x + 88, y + 180, h.C.texte, 8);
        h.em('🧯', x + 152, y + 30, 14);
      },
    },
    signs: [['ÉTEIGNEZ LES LUMIÈRES', 120], ['38 °C', 520, '#FF5A5A'], ['PORTE FERMÉE SVP', 900], ['CLIM : EN PANNE', 1250, '#CC3366']],
  },
  music: {   // techno industrielle froide (composition originale)
    bpm: 132, swing: 0,
    lead: HDS.api.N(`A3 . . A3 . . C4 . A3 . . Bb3 . . G3 .
                     A3 . . A3 . . E4 . D4 . . C4 . . Bb3 .
                     A3 . . A3 . . C4 . A3 . . Bb3 . . G3 .
                     F3 . . F3 . . G3 . A3 . . . . . . .
                     A3 . A4 . A3 . G4 . A3 . F4 . E4 . D4 .
                     C4 . . Bb3 . . A3 . . . E3 . F3 . G3 .
                     A3 . A4 . A3 . G4 . A3 . F4 . E4 . F4 .
                     E4 . . D4 . . C4 . Bb3 . . A3 . . . .`),
    bass: HDS.api.N(`. . A1 A1 . . A1 A1 . . A1 A1 . . A2 A1
                     . . A1 A1 . . A1 A1 . . A1 A1 . . A2 A1
                     . . A1 A1 . . A1 A1 . . A1 A1 . . A2 A1
                     . . F1 F1 . . F1 F1 . . F1 F1 . . F2 F1
                     . . A1 A1 . . A1 A1 . . A1 A1 . . A2 A1
                     . . A1 A1 . . A1 A1 . . A1 A1 . . A2 A1
                     . . A1 A1 . . A1 A1 . . A1 A1 . . A2 A1
                     . . E1 E1 . . E1 E1 . . E1 E1 . . E2 E1`),
    chords: HDS.api.Ch(`A3+C4+E4 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . F3+A3+C4 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . E3+G#3+B3 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`kh . h . kt . h . kh . h . kt . ho . kh . h . kt . h . kh . h t kt t ho .`),
    leadType: 'sawtooth', leadVol: 0.05, leadGate: 0.55, bassType: 'square', bassVol: 0.07, bassGate: 0.5, padType: 'sine', padVol: 0.014,
  },
  bossMusic: {
    bpm: 168, swing: 0,
    lead: HDS.api.N(`D5 . D5 F5 . D5 . A5 . G5 . F5 . D5 . .   C5 . C5 E5 . C5 . G5 . F5 . E5 . C5 . .
             Bb4 . Bb4 D5 . Bb4 . F5 . E5 . D5 . Bb4 . .   A4 . C#5 . E5 . A5 . G5 . E5 . C#5 . A4 . .`),
    bass: HDS.api.riff(['D2', 'C2', 'Bb1', 'A1'], [0, 0, 12, 0, 0, 12, 0, 12]),
    arp: null,
    drums: HDS.api.Dr(`kh . h . sh . h k kh . h k sh . hk h`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.14, arpType: 'square', arpVol: 0.03,
  },
  enemies: {
    surchauffe: { name: 'Serveur en surchauffe', em: '🖥️', hp: 6, size: 46, score: 360, col: '#FF5A5A', atk: 'chaleur', cd: [1.9, 2.7], tough: true, noChair: true,
      say: ['Je suis à 95 degrés !', 'Je ralentis un peu…', 'Throttling en cours.', 'Personne ne me ventile ?'],
      kill: ["Arrêt d'urgence ✔", 'Extinction propre', 'Refroidi (enfin)'], voice: 0.8, prop: '🌡️' },
    ventilo: { name: 'Ventilateur volant', em: '🌀', hp: 3, size: 40, score: 200, col: '#2F6FE0', atk: 'souffle', cd: [1.7, 2.5], noChair: true, spin: 7,
      say: ['Wouuuuuuuh !', "Je brasse de l'air !", 'Je tourne, je tourne…'],
      kill: ['Hélice cassée', 'Plus de vent', 'Silence enfin'], voice: 1.2 },
    bouffee: { name: 'Bouffée de chaleur', em: '♨️', hp: 2, size: 36, score: 140, col: '#FBC303', atk: 'rafale', cd: [1.6, 2.2], noChair: true,
      say: ['Pfffouuuu !', 'Ça chauffe !'], kill: ['Refroidie', 'Pschhhh'], voice: 1.0 },
    disque: { name: 'Disque dur qui claque', em: '💽', hp: 4, size: 38, score: 250, col: '#973A73', atk: 'clic', cd: [1.8, 2.6], noChair: true, spin: 3,
      say: ['Clic… clic… clic…', 'Je cherche mes secteurs.', 'Tic-tic-tic-tic !'],
      kill: ['Sauvegarde ? Quelle sauvegarde ?', 'Dernier clic', 'RAID : 1 sur 2 ✔'], voice: 0.9 },
  },
  attacks: {
    chaleur(e, api) { api.fan(e.x, e.y + 14, Math.PI / 2, 5, 0.9, 140, '🔥', 20); api.SFX.printer(); },
    souffle(e, api) { api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 215, '💨', 22, { spin: 6 }); api.SFX.whoosh(); },
    rafale(e, api) { api.fan(e.x, e.y + 10, api.aim(e.x, e.y), 3, 0.7, 165, '♨️', 18); api.SFX.mail(); },
    clic(e, api) {
      const n = 8, r = api.rand(0, 6);
      for (let i = 0; i < n; i++) api.eShot(e.x, e.y, r + i / n * api.TAU, 110, '💾', 18);
      api.SFX.ticket();
    },
  },
  killLines: ['Refroidi ✔', 'Température : -2 °C', 'Ventilation rétablie', 'Alerte résolue', 'Ça chauffait trop', 'Ticket clos (au frais)'],
  onUpdate(dt, api) {
    const bs = api.bullets;
    for (let i = 0; i < bs.length; i++) {
      const s = bs[i];
      if (s.splash === 1 && s.y > api.H * 0.62) { s.splash = 2; s.vy = -s.vy * 0.45; s.vx = (s.x < 240 ? -1 : 1) * 50; s.em = '💦'; }
    }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('MARDI 13H00', "Niveau 12 — La clim a lâché"));
    at(3, () => stream('ventilo', 5, 'L', 90, 0.35, 'swoop'));
    at(6, () => line('bouffee', 4, 'down', { vy: 115 }));
    at(9, () => { spawn('disque', 120, -40, 'hover', { ty: 150, stay: 6 }); spawn('disque', 360, -40, 'hover', { ty: 190, stay: 6 }); });
    at(12, () => stream('stagiaire', 6, 'R', 110, 0.3, 'swoop'));
    at(15, () => stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'));
    at(18, () => spawn('surchauffe', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'weapon' }));
    at(20, () => banner('13H45', '« Il fait chaud, non ? » — Le serveur'));
    at(22, () => stream('ventilo', 5, 'R', 140, 0.35, 'swoop'));
    at(25, () => vform('bouffee', 5, 'down', { vy: 120 }));
    at(28, () => { spawn('compta', 110, -40, 'dive', { ty: 170 }); spawn('compta', 370, -40, 'dive', { ty: 170 }); spawn('disque', 240, -80, 'hover', { ty: 140, stay: 6 }); });
    at(31, () => stream('commercial', 4, 'L', 90, 0.45, 'swoop'));
    at(34, () => line('ventilo', 4, 'sine', { vy: 90 }));
    at(37, () => { spawn('surchauffe', 130, -60, 'hover', { ty: 150, stay: 8 }); spawn('surchauffe', 350, -60, 'hover', { ty: 190, stay: 8, drop: 'battery' }); });
    at(40, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(43, () => stream('bouffee', 5, 'L', 120, 0.3, 'swoop'));
    at(46, () => { loopWave('ventilo', 4, 'L'); });
    at(48, () => banner('14H30', 'Le thermomètre dépasse la graduation'));
    at(50, () => { spawn('disque', 90, -40, 'hover', { ty: 160, stay: 7 }); spawn('disque', 390, -40, 'hover', { ty: 160, stay: 7 }); spawn('manager', 240, -60, 'hover', { ty: 200, stay: 7, drop: 'life' }); });
    at(54, () => stream('stagiaire', 7, 'R', 90, 0.25, 'swoop'));
    at(57, () => spawn('accueil', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }));
    at(60, () => { stream('ventilo', 5, 'L', 100, 0.3, 'swoop'); stream('bouffee', 4, 'R', 170, 0.4, 'swoop'); });
    at(64, () => { spawn('surchauffe', 110, -60, 'hover', { ty: 150, stay: 8 }); spawn('surchauffe', 370, -60, 'hover', { ty: 170, stay: 8 }); });
    at(67, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(70, () => line('disque', 4, 'sine', { vy: 85 }));
    at(72, () => banner('15H00', 'Le disque clique. Personne ne panique.'));
    at(74, () => { stream('ventilo', 6, 'L', 80, 0.25, 'swoop'); stream('ventilo', 6, 'R', 150, 0.25, 'swoop'); });
    at(78, () => { for (let i = 0; i < 5; i++) spawn('bouffee', 60 + i * 90, -40 - (i % 2) * 50, 'down', { vy: 125 }); });
    at(81, () => { spawn('surchauffe', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'bomb' }); spawn('disque', 100, -60, 'hover', { ty: 190, stay: 7 }); spawn('disque', 380, -60, 'hover', { ty: 190, stay: 7 }); });
    at(85, () => stream('commercial', 5, 'R', 100, 0.35, 'swoop'));
    at(88, () => { stream('urgent', 8, 'T', 0, 0.28, 'kamikaze'); line('stagiaire', 5, 'down', { vy: 135 }); });
    at(90.5, () => banner('15H30', 'La porte de la salle est restée ouverte'));
    at(91, () => { spawn('surchauffe', 120, -60, 'hover', { ty: 160, stay: 6 }); spawn('surchauffe', 360, -60, 'hover', { ty: 160, stay: 6 }); });
    // renforts de densité
    at(4.5, () => stream('stagiaire', 4, 'R', 60, 0.3, 'swoop'));
    at(10.5, () => line('stagiaire', 4, 'down', { vy: 130 }));
    at(16.5, () => stream('bouffee', 3, 'L', 70, 0.4, 'swoop'));
    at(23.5, () => stream('stagiaire', 4, 'L', 70, 0.3, 'swoop'));
    at(33, () => line('stagiaire', 5, 'sine', { vy: 100 }));
    at(41.5, () => stream('ventilo', 3, 'R', 80, 0.4, 'swoop'));
    at(52.5, () => stream('urgent', 4, 'T', 0, 0.4, 'kamikaze'));
    at(62, () => line('stagiaire', 5, 'down', { vy: 135 }));
    at(69, () => stream('bouffee', 4, 'L', 90, 0.3, 'swoop'));
    at(76.5, () => stream('commercial', 4, 'L', 70, 0.4, 'swoop'));
    at(83.5, () => line('stagiaire', 5, 'down', { vy: 140 }));
    at(86.5, () => stream('ventilo', 4, 'L', 70, 0.3, 'swoop'));
  },
  warning: ['⚠ ALERTE TEMPÉRATURE 45 °C ⚠', 'La climatisation se réveille. Pas de bonne humeur.'],
  boss: {
    name: 'LA CLIM GÉANTE',
    quote: 'Je souffle le chaud. Et le chaud.',
    intro: ['LA CLIM GÉANTE', 'CLIM-01 · ne refroidit plus rien'],
    firstSay: 'Pffffff… (ça sent le brûlé)',
    hp: 540,
    y: 150,
    hit: { w: 118, top: 70, bottom: 90 },
    turrets: [[-90, 55], [90, 55]],
    mouthY: 50,
    draw(ctx, b, api) {
      const ph = b.phase, dying = b.dying > 0, t = b.t, rr = api.rr;
      const spin = t * (ph === 1 ? 5 : ph === 2 ? 11 : 22) * (dying ? 0.2 : 1);
      ctx.fillStyle = 'rgba(51,51,51,.18)'; ctx.beginPath(); ctx.ellipse(14, 112, 118, 16, 0, 0, api.TAU); ctx.fill();
      ctx.strokeStyle = '#7C8896'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 100, 20); ctx.bezierCurveTo(sd * 150, 10 + Math.sin(t * 3) * 6, sd * 170, 70, sd * 200, 60); ctx.stroke(); }
      ctx.lineCap = 'butt';
      ctx.fillStyle = ph === 3 ? '#E8D3CF' : '#E3ECF4'; ctx.strokeStyle = '#6B7C8F'; ctx.lineWidth = 4;
      rr(-112, -64, 224, 170, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.5)'; rr(-106, -58, 14, 158, 6); ctx.fill();
      ctx.fillStyle = '#B4C2D0';
      for (let i = 0; i < 8; i++) ctx.fillRect(-96 + i * 26, -50, 18, 5);
      const fx = 0, fy = 28, fr = 52;
      ctx.fillStyle = '#2B2B2B'; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, api.TAU); ctx.fill();
      ctx.strokeStyle = '#6B7C8F'; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(spin);
      ctx.fillStyle = ph === 3 ? '#FF5A5A' : '#9CC6E8';
      for (let i = 0; i < 6; i++) {
        ctx.save(); ctx.rotate(i / 6 * api.TAU);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(18, -14, 44, -6); ctx.quadraticCurveTo(28, 10, 0, 6); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, api.TAU); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.5;
      for (let r = 16; r <= 50; r += 17) { ctx.beginPath(); ctx.arc(fx, fy, r, 0, api.TAU); ctx.stroke(); }
      ctx.fillStyle = '#1B1B1B'; rr(-100, 88, 70, 14, 3); ctx.fill();
      ctx.fillStyle = dying ? '#3DDC84' : ph === 3 ? '#FF5A5A' : '#FBC303';
      ctx.font = `800 10px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(dying ? '21 °C ✔' : ph === 1 ? '38 °C' : ph === 2 ? '47 °C' : '99 °C', -65, 95);
      for (let i = 0; i < 4; i++) {
        const on = Math.floor(t * (ph * 3) + i * 1.3) % 2 === 0;
        ctx.fillStyle = on ? (ph === 3 ? '#FF3B3B' : ['#3DDC84', '#FBC303', '#FF5A5A', '#3DDC84'][i]) : '#8794A0';
        ctx.beginPath(); ctx.arc(40 + i * 16, 96, 4, 0, api.TAU); ctx.fill();
      }
      ctx.save(); ctx.translate(-72, -30); ctx.rotate(-0.12);
      ctx.fillStyle = '#FBC303'; ctx.fillRect(-26, -10, 52, 20);
      ctx.fillStyle = api.C.rose; ctx.font = `800 8px ${api.F_UI}`; ctx.fillText('EN PANNE', 0, 0); ctx.restore();
      if (!dying) for (let i = 0; i < 5; i++) {
        const k = (t * 0.7 + i / 5) % 1;
        api.emoji(ph === 1 ? '❄️' : '🔥', -80 + i * 40 + Math.sin(t * 3 + i) * 8, 110 + k * 30, 14 + (ph - 1) * 2);
      }
      if (ph === 3 || dying) for (let i = 0; i < 6; i++) {
        const k = (t * 0.6 + i / 6) % 1;
        ctx.globalAlpha = (1 - k) * 0.5; ctx.fillStyle = '#999';
        ctx.beginPath(); ctx.arc(Math.sin(i * 2.1 + t) * 40 + (i - 3) * 14, -70 - k * 60, 10 + k * 14, 0, api.TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    says: ['Pfffffff… ouiiin…', "Je soufflais froid. Avant.", "On m'a dit « tu tiens jusqu'à vendredi »", "Mon dernier entretien date de 2017.", "J'ai fait ce que j'ai pu. C'était 38.", "Pensez à fermer la porte !", "Mes ventilos ont des états d'âme.", 'Je suis très tendue du compresseur.'],
    phaseLines: [null, ['PHASE 2', 'Le compresseur se met à hurler', 'BRRRRRRRRRRR !!!'],
      ['PHASE 3', 'Température critique : 99 °C', 'JE SUIS UNE CHAUDIÈRE !']],
    phases: [
      [{ type: 'fan', em: '🔥', n: 5, spread: 0.9, speed: 165, size: 22, cd: 1.5 },
       { type: 'custom', fn: canicule, cd: 2.4 },
       { type: 'ring', em: '💨', n: 12, speed: 120, cd: 1.7, sfx: 'whoosh' },
       { type: 'fan', em: '♨️', n: 7, spread: 1.2, speed: 170, cd: 1.5, aimed: true }],
      [{ type: 'custom', fn: canicule, cd: 2.2 },
       { type: 'custom', fn: fuite, cd: 2.0 },
       { type: 'burst', em: '🔥', n: 5, gap: 0.12, speed: 240, cd: 1.7 },
       { type: 'ring', em: '💨', n: 16, speed: 130, cd: 1.3, from: 'turrets' },
       { type: 'summon', enemy: 'ventilo', pattern: 'kamikaze', offsets: [-90, 90], cd: 1.6 },
       { type: 'spiral', em: '🔥', dur: 1.5, rate: 0.08, arms: 2, speed: 150, cd: 2 }],
      [{ type: 'beam', label: 'SURCHAUFFE', em: '🌡️', say: 'SURCHAUFFE DANS 3… 2…', cd: 1.2 },
       { type: 'custom', fn: canicule, cd: 2.0 },
       { type: 'custom', fn: fuite, cd: 1.8 },
       { type: 'ring', em: '🔥', n: 20, speed: 140, cd: 1.2 },
       { type: 'spiral', em: '💨', dur: 2, rate: 0.06, arms: 3, speed: 160, cd: 2.0 },
       { type: 'fan', em: '🔥', n: 11, spread: 1.7, speed: 190, size: 20, cd: 1.2 }],
    ],
    summon: { type: 'bouffee', from: 2, every: [8, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Ouf… 21 degrés. Je me sens renaître.',
    clear: ['CLIM RÉPARÉE ✔', "Il fait 21 °C. Quelqu'un a trouvé la télécommande."],
    bonus: 32000,
  },
  report: {
    headline: 'Mardi 15h40 : on respire enfin ❄️',
    rows: [['Température salle', '21 °C (et ça tient)'], ['Serveurs sauvés', 'Tous (même celui de 2009)'], ['Porte de la salle', 'Fermée. Pour de bon.']],
    stars: 4,
    quote: "« Il fait frais. Quelqu'un a un pull ? »",
  },
});
