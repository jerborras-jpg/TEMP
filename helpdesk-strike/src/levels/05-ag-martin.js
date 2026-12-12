/* Niveau 5 — Mercredi 17h : Martin filme l'Assemblée générale */
HDS.registerLevel({
  id: 5,
  name: "Mercredi 17h : Martin filme l'AG",
  clock: { day: 'MER', from: 17 * 60, to: 20 * 60 },
  bossAt: 90,
  // panic before the boss: phones and shouting users (voices)
  panic: {
    lines: ["Le micro ne marche pas !", "Martin a tout préparé, il manque juste le son !", "On est en direct là ?", "Le lien de la visio, vite !", "On entend l'écho… l'écho… l'écho…", "Martin demande si la caméra tourne !"],
    rings: ["mobile", "notif", "vibrate", "desk", "hold"],
  },
  scrollSpeed: 52,
  bg: {
    floor: '#FAF5F7', floorAlt: '#F1E3EC',
    corridor: '#FFF4CF', line: '#FBC303',
    plan: [['scene', 'chaises'], ['regie', 'ecran'], ['chaises', 'regie'], ['trepied', 'scene'], ['ecran', 'chaises'], ['regie', 'trepied']],
    props: {
      // la scène de l'AG : estrade en bois, rideau, pupitre et micro, chaises des intervenants
      scene(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 10, y + 18, 164, 160);
        g.fillStyle = '#B98D61'; g.fillRect(x + 6, y + 12, 164, 160);                                       // estrade
        g.fillStyle = '#A27A50'; for (let k = 0; k < 16; k++) g.fillRect(x + 6, y + 20 + k * 10, 164, 1.5);
        g.fillStyle = '#7A5636'; g.fillRect(x + 6, y + 168, 164, 6);                                        // bord avant de l'estrade
        g.fillStyle = '#7B2D5E'; g.fillRect(x + 6, y + 12, 164, 14);                                        // rideau de fond
        g.fillStyle = 'rgba(255,255,255,.18)'; for (let k = 0; k < 12; k++) g.fillRect(x + 10 + k * 14, y + 12, 3, 14);
        g.fillStyle = 'rgba(0,0,0,.25)'; h.rr(x + 63, y + 68, 54, 40, 5); g.fill();
        g.fillStyle = '#C9A06A'; h.rr(x + 60, y + 64, 54, 40, 5); g.fill(); g.strokeStyle = h.C.prune; g.lineWidth = 2; g.stroke();   // pupitre
        h.em('🎤', x + 87, y + 80, 24);
        h.label('PUPITRE', x + 87, y + 116, h.C.prune, 10);
        h.chair(x + 26, y + 144, Math.PI); h.chair(x + 56, y + 144, Math.PI); h.chair(x + 118, y + 144, Math.PI); h.chair(x + 148, y + 144, Math.PI);
        plate('SCÈNE — AG', x + 88, y + 200, h.C.prune, 10);
      },
      // le public : rangées de chaises, quelques places réservées (en jaune)
      chaises(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.roomFloor(x + 2, y + 10, 172, 204, 'carpet');
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) h.chair(x + 20 + c * 27, y + 34 + r * 38, 0, (r + c) % 5 === 0 ? '#FBC303' : '#CC3366');
        plate('PUBLIC (+ visio)', x + 88, y + 196, h.C.prune, 10);
      },
      // la régie son & vidéo : console de mixage, portable, câbles par terre
      regie(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'dark', name: 'RÉGIE SON & VIDÉO', col: h.C.prune });
        h.table(x + 88, y + 98, 156, 86, 'rect', '#5A4A55'); g.fillStyle = '#000';                                                // grand pupitre de régie
        g.fillStyle = '#4A2540'; h.rr(x + 16, y + 98, 144, 44, 6); g.fill();                                // console
        for (let i = 0; i < 9; i++) {
          g.fillStyle = '#FAF5F7'; g.fillRect(x + 24 + i * 15, y + 104, 5, 32);
          g.fillStyle = i % 3 === 0 ? '#FBC303' : '#CC3366'; h.rr(x + 21 + i * 15, y + 106 + ((i * 7) % 20), 11, 8, 2); g.fill();
        }
        h.em('🎚️', x + 36, y + 74, 22); h.em('🎛️', x + 88, y + 74, 22); h.em('💻', x + 138, y + 74, 22);
        h.chair(x + 60, y + 160, 0); h.chair(x + 116, y + 160, 0);
        h.em('🔌', x + 30, y + 192, 18); h.em('➰', x + 88, y + 194, 18); h.em('🔌', x + 146, y + 192, 18);
      },
      // l'écran sur pied et l'ordre du jour, le vidéoprojecteur sur sa table
      ecran(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 18, y + 26, 148, 96);
        g.fillStyle = '#fff'; g.strokeStyle = h.C.texte; g.lineWidth = 3; h.rr(x + 14, y + 22, 148, 94, 4); g.fill(); g.stroke();   // écran sur pied
        g.fillStyle = '#5A5F6A'; g.fillRect(x + 10, y + 18, 156, 5);
        g.fillStyle = h.C.rose; g.fillRect(x + 28, y + 38, 70, 8);
        g.fillStyle = '#E3CBD9'; g.fillRect(x + 28, y + 54, 110, 6); g.fillRect(x + 28, y + 66, 96, 6); g.fillRect(x + 28, y + 78, 104, 6);
        h.label('ORDRE DU JOUR', x + 88, y + 102, h.C.prune, 10);
        h.table(x + 88, y + 158, 60, 40, 'rect', '#C9A27A'); g.fillStyle = '#000';
        g.fillStyle = '#E2E4E8'; h.rr(x + 74, y + 146, 28, 20, 4); g.fill(); g.fillStyle = '#2B2F36'; g.beginPath(); g.arc(x + 88, y + 146, 5, 0, h.TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(x + 82, y + 140); g.lineTo(x + 30, y + 118); g.lineTo(x + 146, y + 118); g.lineTo(x + 94, y + 140); g.fill();
        plate('VIDÉOPROJECTEUR', x + 88, y + 200, h.C.prune, 10);
      },
      // deux caméras sur trépied (vues d'en haut), câbles scotchés au sol
      trepied(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        const F = h.floorG; F.fillStyle = '#2B2F36';
        F.fillRect(x + 56, y + 150, 4, 70); F.fillRect(x + 124, y + 150, 4, 70); F.fillRect(x + 56, y + 216, 72, 4);   // gaffer au sol
        for (const cx of [x + 58, x + 126]) {
          g.strokeStyle = '#4A2540'; g.lineWidth = 4; g.lineCap = 'round';
          g.beginPath(); for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * h.TAU / 3; g.moveTo(cx, y + 110); g.lineTo(cx + Math.cos(a) * 34, y + 110 + Math.sin(a) * 34); } g.stroke(); g.lineCap = 'butt';
          g.fillStyle = 'rgba(0,0,0,.25)'; h.rr(cx - 15, y + 96, 34, 26, 5); g.fill();
          g.fillStyle = '#2B2F36'; h.rr(cx - 17, y + 93, 34, 26, 5); g.fill();                              // boîtier caméra
          g.fillStyle = '#5A5F6A'; g.beginPath(); g.arc(cx, y + 92, 9, 0, h.TAU); g.fill(); g.fillStyle = '#7FC4FF'; g.beginPath(); g.arc(cx, y + 92, 5, 0, h.TAU); g.fill();   // objectif
        }
        g.fillStyle = '#CC3366'; g.beginPath(); g.arc(x + 150, y + 40, 6, 0, h.TAU); g.fill();
        h.label('REC', x + 130, y + 44, h.C.rose, 11);
        plate('CAMÉRAS 1 · 2', x + 88, y + 22, h.C.prune, 10);
      },
    },
    signs: [['ASSEMBLÉE GÉNÉRALE →', 120], ['EN DIRECT ● REC', 600, '#CC3366'], ['SILENCE, ON TOURNE', 1080]],
  },
  music: {   // valse de gala à trois temps (mesures de 12 pas) : basse « boum », accords « tchi-tchi », violons à la sixte
    lead: HDS.api.N(`C5 . . . . . . . A4 . Bb4 . C5 . . . F5 . . . . . . . E5 . . . D5 . . .
                     C5 . . . Bb4 . . . . . . . G4 . . . A4 . . . . . . . F4 . G4 . A4 . . .
                     D5 . . . . . . . C5 . . . Bb4 . . . G4 . . . F4 . . . . . . . . . . .
                     F5 . . . . . . . E5 . F5 . G5 . . . C6 . . . . . . . Bb5 . . . A5 . . .
                     G5 . . . F5 . . . . . . . D5 . . . C5 . . . . . . . Bb4 . A4 . G4 . . .
                     E5 . . . . . . . D5 . . . C5 . . . E4 . . . F4 . . . . . . . . . . .`),
    lead2: HDS.api.N(`E4 . . . . . . . C4 . D4 . E4 . . . A4 . . . . . . . G4 . . . F4 . . .
                     E4 . . . D4 . . . . . . . Bb3 . . . C4 . . . . . . . A3 . Bb3 . C4 . . .
                     F4 . . . . . . . E4 . . . D4 . . . Bb3 . . . A3 . . . . . . . . . . .
                     A4 . . . . . . . G4 . A4 . Bb4 . . . E5 . . . . . . . D5 . . . C5 . . .
                     Bb4 . . . A4 . . . . . . . F4 . . . E4 . . . . . . . D4 . C4 . Bb3 . . .
                     G4 . . . . . . . F4 . . . E4 . . . G3 . . . A3 . . . . . . . . . . .`),
    bass: HDS.api.N(`F2 . . . . . . . . . . . F2 . . . . . . . . . . . C2 . . . . . . .
                     . . . . C2 . . . . . . . . . . . F2 . . . . . . . . . . . Bb1 . . .
                     . . . . . . . . C2 . . . . . . . . . . . F2 . . . . . . . . . . .
                     F2 . . . . . . . . . . . C2 . . . . . . . . . . . C2 . . . . . . .
                     . . . . D2 . . . . . . . . . . . F2 . . . . . . . . . . . C2 . . .
                     . . . . . . . . C2 . . . . . . . . . . . F2 . . . . . . . . . . .`),
    chords: HDS.api.Ch(`. . . . F3+A3+C4 . . . F3+A3+C4 . . . . . . .
                      F3+A3+C4 . . . F3+A3+C4 . . . . . . . C4+E4+Bb4 . . .
                      C4+E4+Bb4 . . . . . . . C4+E4+Bb4 . . . C4+E4+Bb4 . . .
                      . . . . F3+A3+C4 . . . F3+A3+C4 . . . . . . .
                      Bb3+D4+F4 . . . Bb3+D4+F4 . . . . . . . C4+E4+Bb4 . . .
                      C4+E4+Bb4 . . . . . . . F3+A3+C4 . . . F3+A3+C4 . . .
                      . . . . F3+A3+C4 . . . F3+A3+C4 . . . . . . .
                      C4+E4+G4 . . . C4+E4+G4 . . . . . . . C4+E4+Bb4 . . .
                      C4+E4+Bb4 . . . . . . . F3+A3+D4 . . . F3+A3+D4 . . .
                      . . . . F3+A3+C4 . . . F3+A3+C4 . . . . . . .
                      C4+E4+G4 . . . C4+E4+G4 . . . . . . . C4+E4+Bb4 . . .
                      C4+E4+Bb4 . . . . . . . F3+A3+C4 . . . F3+A3+C4 . . .`),
    drums: HDS.api.Dr(`k . . . h . . . h . . .`),
    bpm: 156, swing: 0, leadType: 'triangle', leadVol: 0.156, lead2Type: 'sine', lead2Vol: 0.06, bassType: 'triangle', bassVol: 0.32, bassGate: 0.8, padType: 'square', padVol: 0.0108,
  },
  bossMusic: {   // valse infernale du boss en ré mineur, deux fois plus nerveuse
    lead: HDS.api.N(`D5 . E5 . F5 . A5 . D6 . . . C#6 . A5 . E5 . . . C#5 . . . D5 . F5 . A5 . D6 .
                     F6 . . . E6 . D6 . C#6 . Bb5 . A5 . . . G5 . Bb5 . E5 . . . G5 . . . F5 . . .
                     E5 . . . D5 . . .`),
    bass: HDS.api.N(`D2 . . . . . . . . . . . A1 . . . . . . . . . . . D2 . . . . . . .
                     . . . . A1 . . . . . . . . . . . G1 . . . . . . . . . . . D2 . . .
                     . . . . . . . .`),
    chords: HDS.api.Ch(`. . . . D4+F4+A4 . . . D4+F4+A4 . . . . . . .
                      C#4+E4+A4 . . . C#4+E4+A4 . . . . . . . D4+F4+A4 . . .
                      D4+F4+A4 . . . . . . . C#4+E4+G4 . . . C#4+E4+G4 . . .
                      . . . . Bb3+D4+G4 . . . Bb3+D4+G4 . . . . . . .
                      D4+F4+A4 . . . D4+F4+A4 . . .`),
    drums: HDS.api.Dr(`k . . . sh . . . sh . h .`),
    bpm: 200, swing: 0, leadType: 'sawtooth', leadVol: 0.0495, bassType: 'triangle', bassVol: 0.308, bassGate: 0.7, padType: 'square', padVol: 0.011,
  },
  enemies: {
    larsen: { name: 'Le Micro qui siffle', em: '🎤', hp: 3, size: 40, score: 200, col: '#CC3366', atk: 'onde', cd: [2, 3], voice: 1.4,
      say: ['« Tchhhhh… Un, deux, un, deux… »', '« Pouet pouet ! »', '« SSSSIIIIIFFFF ! »', '« Test, test… ça sature ? »'],
      kill: ['Gain à zéro ✔', 'Retour de façade ✔'] },
    camera: { name: 'La Caméra qui recadre', em: '🎥', hp: 5, size: 44, score: 300, col: '#973A73', atk: 'flash', cd: [2.2, 3.2], prop: '🔦', voice: 0.8,
      say: ['« Recadrage… sur le plafond. »', '« Mise au point sur le néon ! »', '« Je zoome sur la sortie de secours. »', '« Plan large de la plante verte. »'],
      kill: ['Cadrage parfait ✔', 'Plan de coupe ✔'] },
    visio: { name: 'Participant en visio', em: '💻', hp: 4, size: 42, score: 250, col: '#2F6FE0', atk: 'allo', cd: [2.4, 3.4], voice: 1.1,
      say: ["« Vous m'entendez ? Allô ? »", '« On ne vous voit pas ! »', '« Je suis en sourdine ? »', '« Ça fait écho chez moi. »', '« Je vois que votre pouce. »'],
      kill: ['Reconnecté ✔', 'Vous êtes de retour ✔'] },
    orateur: { name: "L'Orateur « Je serai bref »", em: '📜', hp: 17, size: 52, score: 900, col: '#FBC303', atk: 'discours', cd: [1.9, 2.5], tough: true, voice: 0.6, noChair: true,
      say: ['« Je serai bref. »', '« Juste un dernier point… »', '« Pour conclure… (partie 4/9) »', '« J\'ai préparé 87 diapos. »', '« Et pour finir, un peu d\'histoire. »'],
      kill: ['Conclusion enfin ✔', 'Applaudissements (soulagés) ✔'] },
    xlr: { name: 'Le Câble XLR emmêlé', em: '➰', hp: 2, size: 36, score: 120, col: '#973A73', atk: 'noeud', cd: [2, 3], spin: 2, noChair: true, voice: 1.2,
      say: ['« Bzzzt… »', '« Je suis un nœud marin. »', '« Mauvais contact ! »'],
      kill: ['Câble démêlé ✔', 'Gaffer posé ✔'] },
  },
  attacks: {
    onde(e, api) {
      for (const k of [-1, 1]) api.eShot(e.x, e.y + 14, Math.PI / 2, 140, '〰️', 22, { wave: { amp: 46, f: 4, ph: k > 0 ? 0 : Math.PI } });
      api.SFX.ring();
    },
    flash(e, api) {
      api.fan(e.x, e.y + 14, api.aim(e.x, e.y), 3, 0.5, 175, '📸', 20);
      api.SFX.ticket();
    },
    allo(e, api) {
      api.eShot(e.x, e.y + 14, api.aim(e.x, e.y), 120, '🔇', 24, { homing: 1.3 });
      api.SFX.mail();
    },
    discours(e, api) {
      api.fan(e.x, e.y + 16, Math.PI / 2, 5, 1.1, 115, '📜', 22, { spin: 3 });
      api.fan(e.x, e.y + 16, api.aim(e.x, e.y), 2, 0.3, 190, '📜', 20, { spin: 3 });
      api.SFX.printer();
    },
    noeud(e, api) {
      api.eShot(e.x, e.y + 12, api.aim(e.x, e.y), 170, '➰', 20, { spin: 5 });
      api.SFX.usb();
    },
  },
  killLines: ['Son nickel ✔', 'Martin : « Merci ! »', 'Micro coupé ✔', 'Image stable ✔', 'Flux OK ✔'],
  onUpdate(dt, api) {
    // projectiles sinusoïdaux (ondes sonores)
    for (const b of api.bullets) {
      if (b.wave) b.x += Math.cos(b.t * b.wave.f + b.wave.ph) * b.wave.amp * b.wave.f * dt;
    }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('MERCREDI 17H', "Martin installe l'AG : tenez la salle !"));
    at(1.5, () => api.say(spawn('larsen', 120, -40, 'down', { vy: 110 }), '« Un, deux… » (Martin teste le son)', 3));
    at(3, () => { line('larsen', 4, 'down', { vy: 115 }); });
    at(6.5, () => stream('xlr', 5, 'L', 90, 0.35, 'swoop'));
    at(9.5, () => { spawn('camera', 130, -40, 'hover', { ty: 150, stay: 6 }); spawn('camera', 350, -80, 'hover', { ty: 190, stay: 6 }); });
    at(13, () => stream('larsen', 5, 'R', 120, 0.4, 'swoop'));
    at(15, () => spawn('visio', W / 2, -40, 'hover', { ty: 160, stay: 6, drop: 'weapon' }));
    at(18, () => stream('xlr', 6, 'T', 0, 0.4, 'sine'));
    at(21, () => banner('17H40', 'MARTIN : « Qui a débranché la caméra 2 ?! »'));
    at(23, () => vform('larsen', 7, 'down', { vy: 110 }));
    at(26.5, () => { spawn('visio', 110, -40, 'hover', { ty: 150, stay: 6 }); spawn('visio', 370, -40, 'hover', { ty: 190, stay: 6 }); });
    at(30, () => stream('xlr', 6, 'L', 80, 0.3, 'swoop'));
    at(32, () => spawn('camera', W / 2, -50, 'hover', { ty: 170, stay: 6, drop: 'battery' }));
    at(35, () => line('larsen', 5, 'sine', { vy: 90 }));
    at(38, () => spawn('orateur', W / 2, -60, 'hover', { ty: 150, stay: 11, drop: 'weapon' }));
    at(41, () => stream('xlr', 6, 'R', 110, 0.3, 'swoop'));
    at(45, () => banner('18H30', '« Je serai bref. » (il reste 83 diapos)'));
    at(47, () => { loopWave('larsen', 4, 'L'); });
    at(50, () => loopWave('visio', 4, 'R'));
    at(53, () => { spawn('camera', 100, -40, 'hover', { ty: 140, stay: 7 }); spawn('camera', 380, -40, 'hover', { ty: 140, stay: 7, drop: 'life' }); spawn('camera', W / 2, -90, 'hover', { ty: 200, stay: 7 }); });
    at(57, () => stream('larsen', 8, 'T', 0, 0.3, 'down', { vy: 150 }));
    at(61, () => { stream('xlr', 7, 'L', 90, 0.25, 'swoop'); stream('xlr', 7, 'R', 170, 0.25, 'swoop'); });
    at(65, () => banner('19H15', 'MARTIN : « Le direct démarre dans 2 min ! »'));
    at(67, () => { spawn('orateur', 120, -60, 'hover', { ty: 150, stay: 9, drop: 'bomb' }); spawn('orateur', 360, -60, 'hover', { ty: 180, stay: 9, drop: 'weapon' }); });
    at(72, () => vform('visio', 5, 'down', { vy: 90 }));
    at(76, () => stream('larsen', 6, 'R', 100, 0.3, 'swoop'));
    at(79, () => { for (let i = 0; i < 5; i++) spawn('camera', 60 + i * 90, -40 - (i % 2) * 50, 'dive', { ty: 150 + (i % 2) * 40 }); });
    at(83, () => { line('xlr', 6, 'down', { vy: 150 }); spawn('visio', W / 2, -60, 'hover', { ty: 190, stay: 5, drop: 'coffee' }); });
    at(86.5, () => vform('larsen', 7, 'down', { vy: 100 }));
  },
  warning: ['⚠ RETOUR DE SON ⚠', 'Le Grand Larsen sort de la table de mixage'],
  boss: {
    name: 'LE GRAND LARSEN',
    quote: 'LARSEEEEEN',
    intro: ['LE GRAND LARSEN', 'Une table de mixage. Tous les curseurs en haut.'],
    firstSay: 'Tchhh… Un, deux… SSSSIIIIFFFFFFF !',
    hp: 480,
    y: 182,
    hit: { w: 150, top: 70, bottom: 70 },
    turrets: [[-120, 30], [120, 30]],
    mouthY: 40,
    draw(ctx, b, api) {
      const ph = b.phase, t = b.t, C = api.C;
      const pulse = Math.sin(t * (ph === 3 ? 14 : 8)) * 0.5 + 0.5;
      // ondes concentriques derrière
      ctx.save();
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const k = ((t * 0.7 + i / 3) % 1);
        ctx.strokeStyle = api.hexA(ph === 3 ? '#2F6FE0' : C.rose, (1 - k) * 0.35);
        ctx.beginPath(); ctx.ellipse(0, 0, 150 + k * 70, 66 + k * 40, 0, 0, api.TAU); ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = 'rgba(51,51,51,.18)';
      ctx.beginPath(); ctx.ellipse(18, 66, 150, 22, 0, 0, api.TAU); ctx.fill();
      // table de mixage trapèze
      const body = ph === 1 ? '#4A2540' : ph === 2 ? '#6E2754' : '#2B2B3A';
      ctx.fillStyle = body; ctx.strokeStyle = C.jaune; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-100, -34); ctx.lineTo(100, -34); ctx.lineTo(150, 62); ctx.lineTo(-150, 62); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(-92, -30, 184, 6);
      // vu-mètres
      for (let i = 0; i < 14; i++) {
        const lvl = 0.35 + 0.65 * Math.abs(Math.sin(t * (2 + i * 0.37) + i));
        const hh = lvl * 22;
        ctx.fillStyle = i > 10 ? '#CC3366' : i > 7 ? '#FBC303' : '#7BD389';
        ctx.fillRect(-84 + i * 12.5, -24 + 22 - hh, 9, hh);
      }
      // curseurs mobiles
      for (let i = 0; i < 12; i++) {
        const sx = -112 + i * 20.5 + (i > 5 ? 0 : 0);
        const wid = 24 + (i * 4);
        const px = sx * 0.96 + (i - 5.5) * 0.0;
        ctx.fillStyle = '#FAF5F7'; ctx.fillRect(px - 2, 2, 4, 44);
        const pos = ph === 3 ? Math.abs(Math.sin(t * (3 + i * 0.5))) : ph === 2 ? 0.5 + 0.5 * Math.sin(t * 1.6 + i) : 0.85 + 0.1 * Math.sin(t + i);
        const ky = 4 + (1 - pos) * 34;
        ctx.fillStyle = i % 3 === 0 ? C.jaune : C.rose; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
        api.rr(px - 7, ky, 14, 9, 2); ctx.fill(); ctx.stroke();
      }
      // haut-parleurs (tourelles)
      for (const sd of [-1, 1]) {
        const cx = sd * 120, cy = 30, r = 26 + pulse * (ph === 3 ? 6 : 3);
        ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(cx, cy, 30, 0, api.TAU); ctx.fill();
        ctx.strokeStyle = C.jaune; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = C.prune; ctx.beginPath(); ctx.arc(cx, cy, r * 0.75, 0, api.TAU); ctx.fill();
        ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(cx, cy, 8 + pulse * 3, 0, api.TAU); ctx.fill();
      }
      // nuage sonore / visage
      ctx.fillStyle = ph === 3 ? '#E8EEFF' : '#fff'; ctx.strokeStyle = C.prune; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-50, -48, 30, Math.PI * 0.9, Math.PI * 1.9); ctx.arc(0, -66, 38, Math.PI * 1.1, Math.PI * 1.95);
      ctx.arc(52, -48, 30, Math.PI * 1.2, Math.PI * 2.15); ctx.lineTo(60, -30); ctx.lineTo(-60, -30); ctx.closePath();
      ctx.fill(); ctx.stroke();
      const heads = ['🔊', '📢', '🔇'];
      api.emoji(heads[ph - 1], 0, -46 + Math.sin(t * 3) * 2, 40);
      // bouche / écran
      ctx.fillStyle = '#111'; api.rr(-62, 4, 124, 22, 6); ctx.fill();
      const txt = ph === 1 ? 'GAIN : 11/10' : ph === 2 ? 'LARSEN !!!' : 'EN SOURDINE';
      api.txt(txt, 0, 16, 13, ph === 3 ? '#8FB3FF' : '#FBC303', { align: 'center' });
      if (b.dying > 0) api.emoji('😵', 0, -46, 40);
    },
    says: ['Tchhhh… Un, deux, un, deux !', 'SSSSSSIIIIIFFFF !', 'Je suis le retour de façade !', 'Quelqu\'un a approché le micro de l\'enceinte ?',
      'Mon gain ? Au maximum, évidemment.', 'Je vais couvrir tous vos discours.', 'Le public applaudit ? Je suis le public !', 'Réglez-moi ça avec un curseur… si vous osez.'],
    phaseLines: [null, ['PHASE 2', '« Tous les curseurs à fond ! »', 'LARSEEEEN ! Tous les curseurs à fond !'],
      ['PHASE 3', '« Vous êtes en sourdine »', 'Vous… êtes… en sourdine. Je me suis coupé.']],
    phases: [
      [{ type: 'ring', em: '🔊', n: 14, speed: 115, size: 22, cd: 2.2, sfx: 'ring' },
       { type: 'custom', fn(b, api) { for (let i = 0; i < 6; i++) api.eShot(b.x - 75 + i * 30, b.y + 50, Math.PI / 2, 125, '〰️', 22, { wave: { amp: 40, f: 4, ph: i * 1.05 } }); api.SFX.ring(); return 2; } },
       { type: 'aimed', em: '🎤', speed: 210, cd: 1.5, sfx: 'mail' }],
      [{ type: 'ring', em: '🔊', n: 18, speed: 130, cd: 1.8, sfx: 'ring' },
       { type: 'custom', fn(b, api) {
           for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) api.eShot(b.x + sd * 120, b.y + 40, Math.PI / 2 + sd * 0.15, 130 + i * 8, '🎶', 22, { wave: { amp: 55, f: 5, ph: i * 0.8 + (sd > 0 ? 0 : Math.PI) } });
           api.SFX.ring(); return 1.8; } },
       { type: 'fan', em: '🔊', n: 9, spread: 1.4, speed: 160, cd: 1.5, sfx: 'ticket' },
       { type: 'spiral', em: '🎵', dur: 1.6, rate: 0.07, arms: 2, cd: 2.2 }],
      [{ type: 'beam', label: 'LARSEEEEEN', em: '🔊', say: 'LARSEEEEEEEN !!!', cd: 1 },
       { type: 'rain', em: '🔇', n: 11, speed: 140, size: 22, cd: 1.3 },
       { type: 'ring', em: '🔇', n: 20, speed: 140, cd: 1.5 },
       { type: 'custom', fn(b, api) {
           for (let i = 0; i < 7; i++) api.eShot(b.x - 90 + i * 30, b.y + 50, Math.PI / 2, 150, '〰️', 22, { wave: { amp: 55, f: 5.5, ph: i * 1.3 } });
           api.SFX.ring(); return 1.4; } }],
    ],
    summon: { type: 'larsen', from: 2, every: [8, 5.5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: '…Chhhht. Enfin le silence. Merci Martin.',
    clear: ['AG EN DIRECT ✔', 'Martin : « Et ça enregistre. Vous pouvez applaudir. »'],
    bonus: 20000,
  },
  report: {
    headline: "20h pile : l'AG est dans la boîte 🎬",
    rows: [['Héros de la soirée', 'Martin (régie, 3 caméras, 0 coupure)'], ['Cause racine', 'Micro trop près de l\'enceinte'], ['Participants en visio', '41 (dont 40 entendus)']],
    stars: 5,
    quote: '« Et ça enregistre. Vous pouvez applaudir. » — Martin',
  },
});
