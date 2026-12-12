/* Niveau 3 — Mardi 16h50 : 8 PC à préparer pour demain 8h */
HDS.registerLevel({
  id: 3,
  name: 'Mardi 16h50 : 8 PC pour demain 8h',
  clock: { day: 'MAR', from: 16 * 60 + 50, to: 19 * 60 + 30 },
  bossAt: 90,
  // panic before the boss: phones and shouting users (voices)
  panic: {
    lines: ["Il en faut huit, pas sept !", "Les mises à jour sont bloquées à trois pour cent !", "C'est pour demain huit heures, pas huit heures cinq !", "Il manque un chargeur !", "Ils sont prêts les PC ? Et là ?", "On a une étiquette pour chacun ?"],
    rings: ["desk", "mobile", "bell", "notif", "busy"],
  },
  scrollSpeed: 58,
  bg: {
    floorType: 'entrepot',   // sol réel (voir FLOORS dans engine.html)
    floor: '#FAF5F7', floorAlt: '#F4EAEF',
    plan: [['cartons', 'master'], ['stock', 'cartons'], ['bureaux', 'stock'], ['master', 'cartons'], ['cartons', 'bureaux'], ['stock', 'master']],
    signs: [['DÉBALLAGE ↑', 110, '#B8864B'], ['CLONAGE EN COURS…', 520, '#CC3366'], ['DEMAIN 8H : BIENVENUE !', 960], ['↑ ENCORE 8 PC', 1330, '#CC3366']],
    props: {
      // zone de déballage : cartons sur palettes, papier bulle et chips de calage partout
      cartons(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        const F = h.floorG;
        F.fillStyle = 'rgba(251,195,3,.35)'; for (let k = -10; k < 190; k += 16) { F.save(); F.beginPath(); F.rect(x + 2, y + 2, 172, 4); F.rect(x + 2, y + 222, 172, 4); F.clip(); F.fillRect(x + k, y, 8, 230); F.restore(); }   // marquage jaune au sol
        const pallet = (px, py, pw, ph) => { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(px + 3, py + 4, pw, ph); g.fillStyle = '#B48A5A'; g.fillRect(px, py, pw, ph); g.fillStyle = '#8E6A42'; for (let k = 0; k < 5; k++) g.fillRect(px, py + 2 + k * (ph - 4) / 4, pw, 2); };
        pallet(x + 4, y + 112, 148, 76); pallet(x + 24, y + 0, 130, 108);
        const boxes = [[8, 120, 70, 60], [84, 130, 62, 50], [30, 50, 66, 54], [104, 58, 52, 48], [56, 4, 72, 44]];
        boxes.forEach(([bx, by, bw, bh]) => {
          g.fillStyle = 'rgba(51,51,51,.18)'; h.rr(x + bx + 4, y + by + 6, bw, bh, 3); g.fill();
          g.fillStyle = '#E3C79B'; g.strokeStyle = '#B8864B'; g.lineWidth = 2; h.rr(x + bx, y + by, bw, bh, 3); g.fill(); g.stroke();
          g.fillStyle = 'rgba(251,195,3,.75)'; g.fillRect(x + bx + bw / 2 - 6, y + by, 12, bh);                  // adhésif
          g.strokeStyle = 'rgba(140,100,50,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + bx, y + by + bh / 2); g.lineTo(x + bx + bw, y + by + bh / 2); g.stroke();   // rabats
          h.label('FRAGILE', x + bx + bw / 2, y + by + bh - 10, '#973A73', 7);
        });
        for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(255,255,255,.95)'; g.strokeStyle = 'rgba(51,51,51,.12)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x + 6 + h.R() * 160, y + 186 + h.R() * 30, 5, 3, h.R() * 3, 0, h.TAU); g.fill(); g.stroke(); }
        h.em('📦', x + 160, y + 204, 20);
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        plate('LIVRAISON : 8 COLIS', x + 80, y + 214, h.C.prune, 9);
      },
      // l'atelier de clonage : un établi, quatre PC qui avancent (ou pas)
      master(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'vinyl', name: 'BANC DE CLONAGE', col: h.C.prune });
        h.table(x + 88, y + 82, 164, 76, 'rect', '#A9AEB5'); g.fillStyle = '#000'; h.table(x + 88, y + 150, 164, 50, 'rect', '#A9AEB5'); g.fillStyle = '#000';   // établis
        for (let i = 0; i < 4; i++) {
          const mx = x + 12 + (i % 2) * 80, my = y + 46 + Math.floor(i / 2) * 76, pc = [100, 99, 37, 12][i];
          g.fillStyle = 'rgba(0,0,0,.25)'; h.rr(mx + 3, my + 3, 72, 44, 5); g.fill();
          g.fillStyle = '#333'; h.rr(mx, my, 72, 44, 5); g.fill();
          g.fillStyle = '#2F6FE0'; g.fillRect(mx + 4, my + 4, 64, 36);
          g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(mx + 9, my + 27, 54, 6);
          g.fillStyle = '#FBC303'; g.fillRect(mx + 9, my + 27, 54 * pc / 100, 6);
          h.em(i === 0 ? '✔' : '⏳', mx + 36, my + 15, 13);
        }
        h.chair(x + 48, y + 196, 0); h.chair(x + 128, y + 196, 0);
        h.em('💾', x + 22, y + 182, 15); h.em('🖱️', x + 156, y + 180, 14);
        h.label('MASTER v14_FINAL_vrai', x + 88, y + 178, '#CC3366', 9);
      },
      // la réserve : rayonnages métalliques, PC et écrans en cartons
      stock(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'vinyl', name: 'STOCK PC & ÉCRANS', col: h.C.prune, windows: false });
        for (let r = 0; r < 3; r++) {
          const sy = y + 32 + r * 58;
          g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 13, sy + 3, 152, 42);
          g.fillStyle = '#9AA0A8'; g.fillRect(x + 10, sy, 152, 42);                               // étagère métallique
          g.fillStyle = '#7C828C'; g.fillRect(x + 10, sy, 4, 42); g.fillRect(x + 158, sy, 4, 42);
          for (let i = 0; i < 4; i++) {
            g.fillStyle = '#fff'; g.strokeStyle = '#973A73'; g.lineWidth = 1.5; h.rr(x + 18 + i * 36, sy + 4, 32, 34, 3); g.fill(); g.stroke();
            h.em(r === 2 && i === 3 ? '❓' : '🖥️', x + 34 + i * 36, sy + 21, 18);
          }
        }
        h.label('CÂBLES : 0 (cherchez)', x + 88, y + 200, '#CC3366', 10);
      },
      // l'open space des nouveaux : huit bureaux vides, personne ne sait qui s'assoit où
      bureaux(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.roomFloor(x + 2, y + 10, 172, 204, 'carpet');
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        plate('8 BUREAUX VIDES', x + 88, y + 24, h.C.prune, 10);
        for (let i = 0; i < 4; i++) {
          h.desk(x + 4 + (i % 2) * 86, y + 52 + Math.floor(i / 2) * 76, i % 2 === 1);
          g.fillStyle = '#FBC303'; g.fillRect(x + 28 + (i % 2) * 86, y + 44 + Math.floor(i / 2) * 76, 24, 12);   // étiquette nominative… vide
          h.label('?', x + 40 + (i % 2) * 86, y + 51 + Math.floor(i / 2) * 76, '#973A73', 9);
        }
        h.label('« BIENVENUE ! » (à imprimer)', x + 88, y + 204, '#CC3366', 9);
      },
    },
  },
  music: {   // surf rock rapide en mi mineur : guitare en tremolo (doubles croches), toms en fin de phrase
    lead: HDS.api.N(`E5 E5 E5 E5 E5 E5 E5 E5 G5 G5 G5 G5 F#5 F#5 F#5 F#5 E5 E5 E5 E5 D5 D5 D5 D5 B4 B4 B4 B4 D5 D5 D5 D5
                     E5 E5 E5 E5 E5 E5 E5 E5 A5 A5 A5 A5 G5 G5 G5 G5 F#5 F#5 F#5 F#5 E5 E5 E5 E5 D#5 D#5 D#5 D#5 B4 B4 B4 B4
                     C5 C5 C5 C5 C5 C5 C5 C5 E5 E5 E5 E5 D5 D5 D5 D5 C5 C5 C5 C5 B4 B4 B4 B4 G4 G4 G4 G4 B4 B4 B4 B4
                     A4 A4 A4 A4 C5 C5 C5 C5 E5 E5 E5 E5 D#5 D#5 D#5 D#5 E5 E5 E5 E5 E5 E5 E5 E5 B4 B4 B4 B4 . . . .`),
    bass: HDS.api.N(`E2 . E2 . E3 . E2 . E2 . E2 . E3 . B2 . E2 . E2 . E3 . E2 . E2 . E2 . E3 . B2 .
                     E2 . E2 . E3 . E2 . E2 . E2 . E3 . B2 . B1 . B1 . B2 . B1 . B1 . B1 . B2 . F#2 .
                     C2 . C2 . C3 . C2 . C2 . C2 . C3 . G2 . C2 . C2 . C3 . C2 . C2 . C2 . C3 . G2 .
                     A1 . A1 . A2 . A1 . A1 . A1 . A2 . E2 . B1 . B1 . B2 . B1 . B1 . B1 . B2 . F#2 .`),
    drums: HDS.api.Dr(`k . h . s . h k k . h . s . h h k . h . s . h k k . h . s t t t`),
    bpm: 168, swing: 0, leadType: 'sawtooth', leadVol: 0.0504, leadGate: 0.45, bassType: 'square', bassVol: 0.102, bassGate: 0.6,
  },
  bossMusic: {   // surf rock du boss, gamme orientale (mi phrygien dominant), à fond
    lead: HDS.api.N(`E5 E5 E5 E5 F5 F5 F5 F5 G#5 G#5 G#5 G#5 A5 A5 A5 A5 G#5 G#5 G#5 G#5 F5 F5 F5 F5 E5 E5 E5 E5 . . . .
                     E5 E5 E5 E5 F5 F5 F5 F5 G#5 G#5 G#5 G#5 B5 B5 B5 B5 A5 A5 A5 A5 G#5 G#5 G#5 G#5 F5 F5 F5 F5 E5 E5 E5 E5
                     D5 D5 D5 D5 E5 E5 E5 E5 F5 F5 F5 F5 G#5 G#5 G#5 G#5 F5 F5 F5 F5 E5 E5 E5 E5 D5 D5 D5 D5 C5 C5 C5 C5
                     B4 B4 B4 B4 C5 C5 C5 C5 D5 D5 D5 D5 E5 E5 E5 E5 F5 F5 F5 F5 E5 E5 E5 E5 . . . . . . . .`),
    bass: HDS.api.N(`E2 E2 E3 E2 E2 E2 E3 E2 E2 E2 E3 E2 F2 F2 E3 E2 E2 E2 E3 E2 E2 E2 E3 E2 E2 E2 E3 E2 F2 F2 E3 E2
                     D2 D2 D3 D2 D2 D2 D3 D2 D2 D2 D3 D2 Eb2 Eb2 D3 D2 E2 E2 E3 E2 E2 E2 E3 E2 E2 E2 E3 E2 F2 F2 E3 E2
                     D2 D2 D3 D2 D2 D2 D3 D2 D2 D2 D3 D2 Eb2 Eb2 D3 D2 D2 D2 D3 D2 D2 D2 D3 D2 D2 D2 D3 D2 Eb2 Eb2 D3 D2
                     C2 C2 C3 C2 C2 C2 C3 C2 C2 C2 C3 C2 C#2 C#2 C3 C2 E2 E2 E3 E2 E2 E2 E3 E2 E2 E2 E3 E2 F2 F2 E3 E2`),
    drums: HDS.api.Dr(`k h s h k k s h k h s h k k s s`),
    bpm: 192, swing: 0, leadType: 'sawtooth', leadVol: 0.044, leadGate: 0.4, bassType: 'square', bassVol: 0.088, bassGate: 0.5,
  },
  enemies: {
    carton: {
      name: 'Le Carton Double Cannelure', em: '📦', hp: 14, size: 52, score: 700, col: '#E3C79B', tough: true, noChair: true, voice: 0.6,
      atk: 'cacahuetes', cd: [2.0, 2.8],
      say: ['« Ouvrez-moi avec un cutter. Un VRAI. »', '« Ne me jetez pas, je suis le carton de la garantie. »', '« Je contiens 8 PC. Et 400 g de polystyrène. »', '« Le scotch, c’est ma faiblesse. »'],
      kill: ['Déballé ✔', 'Polystyrène partout…', 'Carton plié. Tri sélectif !'],
      onDeath(e, api) { for (let i = 0; i < 8; i++) api.eShot(e.x, e.y, i / 8 * api.TAU + 0.4, 105, '⚪', 16); api.floater(e.x, e.y - 30, 'POUF… DU POLYSTYRÈNE', '#973A73', 14); },
    },
    barre: {
      name: 'La Barre de mise à jour', em: '🔄', hp: 4, size: 42, score: 250, col: '#2F6FE0', noChair: true, spin: 2.5, voice: 1.1,
      atk: 'sablier', cd: [1.9, 2.8],
      say: ['« Ne pas éteindre votre ordinateur »', '« 27 %… 27 %… 27 %… »', '« Redémarrage dans 5… ou 50 minutes. »', '« Mise à jour 2 sur 11 »', '« Veuillez patienter… encore. »'],
      kill: ['Installation annulée', 'Redémarrage… sans toi', '100 % (menteur)'],
    },
    rh: {
      name: 'Le Mail des RH', em: '📧', hp: 3, size: 40, score: 200, col: '#FBC303', noChair: true, spin: 0, voice: 1.3,
      atk: 'rhmail', cd: [1.8, 2.6], prop: '📱',
      say: ['« Ah et il leur faut aussi un téléphone ! »', '« Petite précision : 9 personnes, pas 8. »', '« Ils aimeraient un badge, aussi ! »', '« Envoyé à 16h47. Pour demain 8h. »', '« Merci d’avance !! 😊 »'],
      kill: ['Répondu à tous (oups)', 'Message lu ✔', 'Accusé de réception'],
    },
    pilote: {
      name: 'Le Pilote Introuvable', em: '💿', hp: 2, size: 38, score: 150, col: '#CC3366', noChair: true, spin: 4, voice: 0.9,
      atk: 'cd', cd: [2.0, 3.0],
      say: ['« Pilote… introuvable. »', '« Téléchargez-moi sur le site du fabricant. »', '« Je suis sur le CD. Quel lecteur ? »', '« Aucun périphérique détecté. »'],
      kill: ['Pilote installé ?', 'Périphérique inconnu', 'Rayé à vie'],
    },
    alim: {
      name: "L'Alimentation Oubliée", em: '🔌', hp: 5, size: 44, score: 300, col: '#973A73', noChair: true, voice: 0.8,
      atk: 'prises', cd: [1.7, 2.4],
      say: ['« Ah… elle n’était pas dans la boîte. »', '« Prise européenne ou autre ? »', '« Il manque un câble. Toujours un. »', '« Rallonge ? Multiprise ? Miracle ? »'],
      kill: ['Branché ✔', 'Court-circuit', 'Alim retrouvée (dans l’autre carton)'],
    },
  },
  attacks: {
    cacahuetes(e, api) { api.fan(e.x, e.y + 14, api.aim(e.x, e.y), 5, 0.9, 120, '⚪', 18); api.SFX.printer(); },
    sablier(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.45, 150, '⏳', 22, { spin: 4 }); api.SFX.ticket(); },
    rhmail(e, api) { api.eShot(e.x, e.y + 12, api.aim(e.x, e.y), 175, '📧'); api.eShot(e.x, e.y + 12, api.aim(e.x, e.y) + 0.35, 130, '📱', 22, { homing: 1.2 }); api.SFX.mail(); },
    cd(e, api) { api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 190, '💿', 22, { spin: 8 }); api.SFX.usb(); },
    prises(e, api) { for (let i = -1; i <= 1; i++) api.eShot(e.x + i * 22, e.y + 14, Math.PI / 2 + i * 0.12, 150, '🔌', 20); api.SFX.ring(); },
  },
  killLines: ['Un de moins sur la liste !', 'Ticket résolu (en 4 min)', 'Master validé ✔', 'Encore 7 PC…', 'Il est 17h02, courage', 'Martin approuve', 'Café ? Pas le temps.'],
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('MARDI 16H50', '« 8 PC prêts pour demain 8h. » (reçu à 16h47)'));
    at(3,  () => line('rh', 4, 'down', { vy: 105 }));
    at(6,  () => { spawn('carton', 150, -50, 'hover', { ty: 150, stay: 7 }); spawn('barre', 340, -40, 'sine', { vy: 95 }); });
    at(9,  () => stream('barre', 5, 'L', 90, 0.4, 'swoop'));
    at(12, () => stream('pilote', 5, 'R', 140, 0.35, 'swoop'));
    at(15, () => { spawn('alim', 110, -40, 'dive', { ty: 170 }); spawn('alim', 370, -80, 'dive', { ty: 190 }); });
    at(19, () => { stream('pilote', 6, 'T', 0, 0.4, 'kamikaze'); line('barre', 3, 'sine', { vy: 80 }); });
    at(22, () => banner('17H15', '« Le master ? C’est le v14_FINAL_vrai. »'));
    at(24, () => vform('rh', 5, 'down', { vy: 95 }));
    at(28, () => spawn('carton', W / 2, -60, 'hover', { ty: 160, stay: 8, drop: 'weapon' }));
    at(31, () => stream('barre', 6, 'R', 100, 0.3, 'swoop'));
    at(34, () => { line('pilote', 5, 'sine', { vy: 85 }); spawn('carton', 100, -60, 'hover', { ty: 130, stay: 8 }); });
    at(37, () => { spawn('alim', 100, -40, 'hover', { ty: 140, stay: 6 }); spawn('alim', 380, -40, 'hover', { ty: 190, stay: 6, drop: 'coffee' }); });
    at(41, () => loopWave('rh', 4, 'L'));
    at(44, () => banner('18H05', '« Windows : mise à jour 1 sur 14 »'));
    at(46, () => stream('barre', 7, 'L', 70, 0.28, 'swoop'));
    at(49, () => { spawn('carton', 120, -60, 'hover', { ty: 140, stay: 8, drop: 'battery' }); spawn('carton', 360, -60, 'hover', { ty: 190, stay: 8 }); });
    at(53, () => stream('pilote', 7, 'T', 0, 0.35, 'kamikaze'));
    at(56, () => { vform('barre', 7, 'down', { vy: 85 }); line('rh', 3, 'sine', { vy: 75 }); });
    at(60, () => { for (let i = 0; i < 5; i++) spawn('alim', 60 + i * 90, -40 - (i % 2) * 50, 'dive', { ty: 150 + (i % 2) * 40 }); });
    at(64, () => banner('18H40', '« Ah et il leur faut un téléphone. » 📱'));
    at(66, () => { stream('rh', 6, 'L', 80, 0.3, 'swoop'); stream('rh', 6, 'R', 150, 0.3, 'swoop'); });
    at(70, () => { spawn('carton', 150, -60, 'hover', { ty: 150, stay: 8, drop: 'bomb' }); spawn('carton', 330, -60, 'hover', { ty: 180, stay: 8, drop: 'weapon' }); });
    at(74, () => loopWave('barre', 5, 'R'));
    at(77, () => stream('pilote', 8, 'T', 0, 0.3, 'kamikaze'));
    at(80, () => { spawn('alim', W / 2, -50, 'hover', { ty: 190, stay: 6, drop: 'life' }); line('rh', 5, 'down', { vy: 135 }); });
    at(85, () => { vform('barre', 7, 'down', { vy: 95 }); });
  },
  warning: ['⚠ MISE À JOUR EN COURS ⚠', 'Ne pas éteindre votre ordinateur. Ni 99 %.'],
  boss: {
    name: 'LA MISE À JOUR 99 %',
    quote: 'NE PAS ÉTEINDRE VOTRE ORDINATEUR',
    intro: ['LA MISE À JOUR 99 %', '« Préparation de Windows… » depuis 17h02'],
    firstSay: 'Préparation de Windows… Ne pas éteindre.',
    hp: 460,
    y: 168,
    hit: { w: 92, top: 72, bottom: 78 },
    turrets: [[-76, 44], [76, 44]],
    draw(ctx, b, api) {   // un écran géant figé sur « Préparation… 99 % » (retour à 12 %, puis il s'emballe)
      const C = api.C, TAU = api.TAU, ph = b.phase - 1, t = b.t, dead = b.dying > 0;
      ctx.fillStyle = 'rgba(40,30,40,.22)'; ctx.beginPath(); ctx.ellipse(4, 80, 84, 12, 0, 0, TAU); ctx.fill();
      // pied et socle
      ctx.fillStyle = '#5A5F6A'; ctx.fillRect(-10, 52, 20, 18); ctx.fillStyle = '#3B3F48'; api.rr(-46, 66, 92, 10, 5); ctx.fill();
      // cadre de l'écran
      ctx.fillStyle = '#23262C'; api.rr(-96, -72, 192, 128, 12); ctx.fill();
      ctx.fillStyle = '#3B3F48'; api.rr(-96, -72, 192, 6, 3); ctx.fill();
      const jit = ph === 2 && !dead ? (Math.random() - 0.5) * 3 : 0;
      ctx.save(); ctx.translate(jit, 0);
      ctx.fillStyle = dead ? '#1E9E57' : ph === 2 && Math.floor(t * 8) % 2 ? '#B3203A' : '#1F5FD1'; ctx.fillRect(-86, -62, 172, 104);
      // les points qui tournent
      for (let i = 0; i < 6; i++) { const a = t * (3 + ph * 3) - i * 0.45; ctx.globalAlpha = 1 - i * 0.14; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(Math.cos(a) * 14, -32 + Math.sin(a) * 14, 3, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
      const pct = dead ? 100 : ph === 0 ? 99 : ph === 1 ? 12 + Math.floor((t * 3) % 30) : 99;
      api.txt(dead ? 'Bienvenue ✔' : 'Préparation…', 0, 2, 11, '#fff', { stroke: false });
      api.txt(`${pct} %`, 0, 20, 16, ph === 2 && !dead ? '#FBC303' : '#fff', { stroke: false });
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-60, 32, 120, 6); ctx.fillStyle = '#fff'; ctx.fillRect(-60, 32, 120 * pct / 100, 6);
      ctx.restore();
      api.txt('NE PAS ÉTEINDRE', 0, -50, 7.5, 'rgba(255,255,255,.8)', { stroke: false });
      // haut-parleurs du cadre (les tourelles)
      for (const sd of [-1, 1]) { ctx.fillStyle = ph === 2 ? C.rose : C.jaune; ctx.beginPath(); ctx.arc(sd * 76, 44, 9, 0, TAU); ctx.fill(); ctx.fillStyle = '#23262C'; ctx.beginPath(); ctx.arc(sd * 76, 44, 4, 0, TAU); ctx.fill(); }
      if (ph >= 1 && !dead) for (let i = 0; i < 3; i++) { const k = (t * 0.9 + i / 3) % 1; ctx.globalAlpha = (1 - k) * 0.6; ctx.fillStyle = '#9AA0A8'; ctx.beginPath(); ctx.arc(70 - i * 30 + k * 10, -76 - k * 30, 7 + k * 10, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }   // il chauffe
      if (dead) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-40, -60); ctx.lineTo(-10, -20); ctx.lineTo(-30, 10); ctx.stroke(); }
    },
    says: ['99 %. Je suis à 99 %. Laissez-moi finir.', 'Ne pas éteindre votre ordinateur !', 'Cela peut prendre plusieurs minutes. Ou heures.',
      'Je télécharge 14 mises à jour. Pardon, 15.', 'Les PC sont prêts ? Pas avant que je finisse.', 'Redémarrage requis. Dans un instant.',
      'Je suis à 99 % depuis 17h02.', 'Un petit café ? J’en ai pour un moment.'],
    phaseLines: [null, ['PHASE 2', '« Retour à 12 %. C’est normal. »', 'Oups, retour à 12 %…'],
      ['PHASE 3', '« Annulation des modifications »', 'Annulation des modifications… ne touchez à rien !']],
    phases: [
      [{ type: 'fan', em: '⏳', n: 5, spread: 0.9, speed: 160, spin: 4, cd: 1.6, sfx: 'ticket' },
       {
         type: 'custom', fn(b, api) {
           const gx = api.clamp(api.player.x + api.rand(-50, 50), 80, api.W - 80);
           for (let x = 18; x <= api.W - 18; x += 34) if (Math.abs(x - gx) > 64) api.eShot(x, b.y + 74, Math.PI / 2, 125, '⏳', 20, { spin: 3 });
           api.SFX.alarm(); api.bossSay('Redémarrage dans 10 minutes !'); return 2.4;
         },
       },
       { type: 'aimed', em: '🔄', speed: 190, cd: 1.6 }],
      [{ type: 'ring', from: 'turrets', em: '🔄', n: 10, speed: 120, spin: 4, cd: 1.7, sfx: 'whoosh' },
       { type: 'spiral', em: '⏳', dur: 1.6, rate: 0.08, arms: 2, speed: 140, cd: 2.2 },
       {
         type: 'custom', fn(b, api) {
           const gx = api.clamp(api.player.x + api.rand(-50, 50), 80, api.W - 80);
           for (let x = 18; x <= api.W - 18; x += 34) if (Math.abs(x - gx) > 60) api.eShot(x, b.y + 74, Math.PI / 2, 145, '⏳', 20, { spin: 3 });
           api.SFX.alarm(); return 2.0;
         },
       },
       { type: 'fan', em: '💿', n: 7, spread: 1.3, speed: 160, spin: 8, cd: 1.5 }],
      [{ type: 'beam', label: 'REDÉMARRAGE FORCÉ', em: '🔌', say: 'REDÉMARRAGE FORCÉ !!!', cd: 1 },
       { type: 'spiral', em: '🔄', dur: 2.0, rate: 0.06, step: -0.4, arms: 3, speed: 135, cd: 2.3 },
       {
         type: 'custom', fn(b, api) {
           const gx = api.clamp(api.player.x + api.rand(-40, 40), 80, api.W - 80);
           for (let x = 18; x <= api.W - 18; x += 34) if (Math.abs(x - gx) > 58) api.eShot(x, b.y + 74, Math.PI / 2, 160, '⏳', 20, { spin: 3 });
           api.SFX.alarm(); return 1.8;
         },
       },
       { type: 'ring', em: '⏳', n: 18, speed: 140, spin: 3, cd: 1.3 },
       { type: 'fan', em: '🔄', n: 9, spread: 1.5, speed: 190, size: 20, cd: 1.3 }],
    ],
    summon: { type: 'pilote', from: 2, every: [8, 6], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: '100 %… Redémarrage… Bienvenue ?',
    clear: ['8 PC PRÊTS ✔', 'Le 9e arrive demain. Surprise.'],
    bonus: 20000,
  },
  report: {
    headline: 'Mardi 19h30 : 8 PC prêts (et 1 en route)',
    rows: [['Cause racine', 'Annonce RH à 16h47'], ['Solution appliquée', 'Master + courage + pizza'], ['Temps de résolution', '2h40 (la barre : 3h12)']],
    stars: 4,
    quote: '« Ah au fait, ils arrivent à 8h. Du MATIN. »',
  },
});
