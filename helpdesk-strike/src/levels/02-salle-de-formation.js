/* Niveau 2 — Mardi 7h45 : la salle de formation à monter */
HDS.registerLevel({
  id: 2,
  name: 'Mardi 7h45 : la salle de formation',
  clock: { day: 'MAR', from: 7 * 60 + 45, to: 9 * 60 },
  bossAt: 92,
  // panic before the boss: phones and shouting users (voices)
  panic: {
    lines: ["La formation commence dans cinq minutes !", "Le vidéoprojecteur dit « Pas de signal » !", "Il manque un câble HDMI !", "Les stagiaires arrivent dans le couloir !", "La télécommande n'a plus de piles !", "Le formateur cherche la prise !"],
    rings: ["desk", "mobile", "notif", "dtmf", "vibrate"],
  },
  scrollSpeed: 52,
  bg: {
    floor: '#FAF5F7', floorAlt: '#F1E6EE',
    corridor: '#FFF4CF', line: '#FBC303',
    plan: [['tables', 'ecran'], ['rallonge', 'tables'], ['paper', 'c'], ['tables', 'rallonge'], ['ecran', 'paper'], ['rallonge', 'tables']],
    props: {
      // salle de formation : rangées de tables face à l'écran, un portable par place
      tables(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'carpet', name: 'SALLE DE FORMATION', col: h.C.prune });
        g.fillStyle = '#F4F4F6'; g.fillRect(x + 44, y + 18, 88, 5);                       // tableau blanc au mur
        for (let r = 0; r < 3; r++) {
          const ty = y + 52 + r * 50;
          h.table(x + 88, ty, 148, 20, 'rect', '#C9A27A'); g.fillStyle = '#000';
          for (let i = 0; i < 3; i++) {
            const lx = x + 30 + i * 46;
            g.fillStyle = (r + i) % 4 === 0 ? '#FBC303' : '#B9C0C9'; h.rr(lx - 13, ty - 8, 26, 14, 2); g.fill();   // portable ouvert
            g.fillStyle = '#2B2F36'; g.fillRect(lx - 11, ty - 8, 22, 4);
            h.chair(lx, ty + 22, 0, r === 1 && i === 2 ? h.C.prune : '#3A3F4A');
          }
          g.fillStyle = '#CC3366'; g.fillRect(x + 16, ty - 3, 6, 6); g.fillRect(x + 154, ty - 3, 6, 6);   // les prises (trop loin)
        }
      },
      // l'écran de projection qui n'affiche rien
      ecran(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'carpet', name: 'PROJECTION', col: '#2F6FE0' });
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 22, y + 26, 140, 70);
        g.fillStyle = '#2F6FE0'; h.rr(x + 18, y + 22, 140, 70, 4); g.fill();               // écran mural
        g.strokeStyle = '#2B2F36'; g.lineWidth = 3; g.stroke();
        h.label('AUCUN SIGNAL', x + 88, y + 57, '#fff', 14);
        h.table(x + 88, y + 140, 70, 44, 'rect', '#C9A27A'); g.fillStyle = '#000';                                // table du projecteur
        g.fillStyle = '#E2E4E8'; h.rr(x + 72, y + 126, 32, 22, 4); g.fill();                // vidéoprojecteur
        g.fillStyle = '#2B2F36'; g.beginPath(); g.arc(x + 88, y + 126, 6, 0, h.TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(x + 82, y + 120); g.lineTo(x + 30, y + 92); g.lineTo(x + 146, y + 92); g.lineTo(x + 94, y + 120); g.fill();   // faisceau
        g.strokeStyle = '#CC3366'; g.lineWidth = 3; g.setLineDash([6, 5]);
        g.beginPath(); g.moveTo(x + 40, y + 190); g.lineTo(x + 100, y + 190); g.stroke(); g.setLineDash([]);
        h.label('HDMI -20 cm', x + 136, y + 192, h.C.rose, 10);
        h.chair(x + 50, y + 168, 0); h.chair(x + 126, y + 168, 0);
      },
      // une seule multiprise pour toute la salle
      rallonge(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.roomFloor(x + 2, y + 10, 172, 204, 'carpet');
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        plate('PRISES : 1 POUR 12', x + 88, y + 26, h.C.prune, 11);
        h.table(x + 44, y + 70, 68, 34, 'rect', '#C9A27A'); g.fillStyle = '#000'; h.table(x + 132, y + 70, 68, 34, 'rect', '#C9A27A'); g.fillStyle = '#000';
        for (const [lx, ly] of [[x + 30, y + 64], [x + 58, y + 64], [x + 118, y + 64], [x + 146, y + 64]]) { g.fillStyle = '#B9C0C9'; h.rr(lx - 11, ly - 6, 22, 12, 2); g.fill(); g.fillStyle = '#2B2F36'; g.fillRect(lx - 9, ly - 6, 18, 3); }
        h.chair(x + 30, y + 102, 0); h.chair(x + 58, y + 102, 0); h.chair(x + 118, y + 102, 0); h.chair(x + 146, y + 102, 0);
        g.fillStyle = 'rgba(0,0,0,.2)'; h.rr(x + 23, y + 153, 136, 24, 5); g.fill();
        g.fillStyle = '#FFF4CF'; h.rr(x + 20, y + 150, 136, 24, 5); g.fill();                  // la multiprise, au sol
        g.strokeStyle = '#FBC303'; g.lineWidth = 2; g.stroke();
        for (let i = 0; i < 5; i++) { g.fillStyle = '#333'; g.fillRect(x + 32 + i * 24, y + 157, 10, 10); }
        g.strokeStyle = '#333'; g.lineWidth = 3; g.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const tx = [x + 30, x + 58, x + 118, x + 146][i];
          g.beginPath(); g.moveTo(x + 37 + i * 24, y + 152); g.bezierCurveTo(x + 37 + i * 24, y + 128, tx, y + 120, tx, y + 74); g.stroke();
        }
        g.lineCap = 'butt';
        h.em('🔌', x + 152, y + 196, 20); h.plant(x + 24, y + 196, 0.9);
      },
      // le paperboard et son feutre sec
      paper(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.roomFloor(x + 2, y + 10, 172, 204, 'carpet');
        g.strokeStyle = '#9AA3AD'; g.lineWidth = 4;                                           // pieds du chevalet
        g.beginPath(); g.moveTo(x + 50, y + 150); g.lineTo(x + 40, y + 178); g.moveTo(x + 126, y + 150); g.lineTo(x + 136, y + 178); g.moveTo(x + 88, y + 150); g.lineTo(x + 88, y + 182); g.stroke();
        g.fillStyle = 'rgba(0,0,0,.2)'; h.rr(x + 38, y + 32, 108, 124, 4); g.fill();
        g.fillStyle = '#fff'; h.rr(x + 34, y + 28, 108, 124, 4); g.fill();
        g.strokeStyle = '#333'; g.lineWidth = 2.5; g.stroke();
        g.fillStyle = '#9AA3AD'; g.fillRect(x + 30, y + 24, 116, 6);                         // barre du paperboard
        h.label('OBJECTIFS', x + 88, y + 50, h.C.prune, 12);
        g.strokeStyle = '#CC3366'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 50, y + 70); g.lineTo(x + 70, y + 66); g.lineTo(x + 88, y + 72); g.stroke();
        g.strokeStyle = 'rgba(51,51,51,.18)'; g.beginPath(); g.moveTo(x + 50, y + 92); g.lineTo(x + 124, y + 92); g.stroke();
        h.label('(feutre sec)', x + 88, y + 124, h.C.texte, 10);
        h.chair(x + 40, y + 206, 0); h.chair(x + 88, y + 210, 0); h.chair(x + 136, y + 206, 0);
        h.em('🖍️', x + 150, y + 170, 18);
      },
    },
    signs: [['SALLE B ↓', 130], ['WI-FI : ???', 600, '#CC3366'], ['DÉBUT À 9H00 PILE', 1090]],
  },
  music: {   // marche de fanfare scolaire en si bémol : cuivres, contre-chant à la tierce, roulements de caisse claire
    lead: HDS.api.N(`Bb4 . D5 . F5 . . . F5 . G5 . F5 . . . Eb5 . D5 . C5 . . . D5 . Eb5 . C5 . . .
                     D5 . F5 . Bb5 . . . A5 . G5 . F5 . . . G5 . F5 . Eb5 . C5 . Bb4 . . . . . . .
                     F5 . F5 . G5 . A5 . Bb5 . . . F5 . . . G5 . Eb5 . C5 . Eb5 . D5 . . . . . . .
                     Eb5 . G5 . F5 . D5 . C5 . A4 . F4 . . . Bb4 . F4 . D4 . F4 . Bb4 . . . . . . .`),
    lead2: HDS.api.N(`G4 . Bb4 . D5 . . . D5 . Eb5 . D5 . . . C5 . Bb4 . A4 . . . Bb4 . C5 . A4 . . .
                     Bb4 . D5 . G5 . . . F5 . Eb5 . D5 . . . Eb5 . D5 . C5 . A4 . G4 . . . . . . .
                     D5 . D5 . Eb5 . F5 . G5 . . . D5 . . . Eb5 . C5 . A4 . C5 . Bb4 . . . . . . .
                     C5 . Eb5 . D5 . Bb4 . A4 . F4 . D4 . . . G4 . D4 . Bb3 . D4 . G4 . . . . . . .`),
    bass: HDS.api.N(`Bb2 . . . F3 . . . Bb2 . . . F3 . Eb3 . F2 . . . C3 . . . F2 . . . C3 . Bb2 .
                     Bb2 . . . F3 . . . Bb2 . . . F3 . Eb3 . Eb2 . . . Bb2 . . . Eb2 . . . Bb2 . G#2 .
                     F2 . . . C3 . . . F2 . . . C3 . Bb2 . Eb2 . . . Bb2 . . . Eb2 . . . Bb2 . G#2 .
                     F2 . . . C3 . . . F2 . . . C3 . Bb2 . Bb2 . . . F3 . . . Bb2 . . . F3 . Eb3 .`),
    chords: HDS.api.Ch(`Bb3+D4+F4 . . . . . . . . . . . . . . .
                      F3+A3+Eb4 . . . . . . . . . . . . . . .
                      Bb3+D4+F4 . . . . . . . . . . . . . . .
                      Eb4+G4+Bb4 . . . . . . . . . . . . . . .
                      F3+A3+C4 . . . . . . . . . . . . . . .
                      Eb4+G4+Bb4 . . . . . . . . . . . . . . .
                      F3+A3+Eb4 . . . . . . . . . . . . . . .
                      Bb3+D4+F4 . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`k . h . s . h . k . h . s . h . k . h . s . h . k . h . s . s s
                      k . h . s . h . k . h . s . h . k . s s s s s s k . s s s s s s`),
    bpm: 116, swing: 0, leadType: 'square', leadVol: 0.06, leadGate: 0.7, lead2Type: 'triangle', lead2Vol: 0.07, bassType: 'triangle', bassVol: 0.32, bassGate: 0.6, padType: 'triangle', padVol: 0.0144,
  },
  bossMusic: {   // marche martiale du boss, en sol mineur
    lead: HDS.api.N(`G4 . G4 G4 Bb4 . D5 . G5 . . . F#5 . G5 . A5 . G5 . F5 . Eb5 . D5 . . . . . . .
                     Eb5 . Eb5 Eb5 G5 . Bb5 . A5 . . . G5 . F#5 . G5 . D5 . Bb4 . A4 . G4 . . . . . . .`),
    lead2: HDS.api.N(`G3 . G3 G3 Bb3 . D4 . G4 . . . F#4 . G4 . A4 . G4 . F4 . Eb4 . D4 . . . . . . .
                     Eb4 . Eb4 Eb4 G4 . Bb4 . A4 . . . G4 . F#4 . G4 . D4 . Bb3 . A3 . G3 . . . . . . .`),
    bass: HDS.api.N(`G2 . G2 . D3 . G2 . G2 . G2 . D3 . C3 . D2 . D2 . A2 . D2 . D2 . D2 . A2 . G2 .
                     C2 . C2 . G2 . C2 . C2 . C2 . G2 . F2 . G2 . G2 . D3 . G2 . G2 . G2 . D3 . C3 .`),
    drums: HDS.api.Dr(`k . s s k . s s k . s s s s s s k s s s k s s s k . s s s s s s`),
    bpm: 152, swing: 0, leadType: 'square', leadVol: 0.055, leadGate: 0.65, lead2Type: 'sawtooth', lead2Vol: 0.0275, bassType: 'square', bassVol: 0.099, bassGate: 0.55,
  },
  killLines: ['Branché ✔', 'Ça capte !', 'Rallonge trouvée', 'Mot de passe Wi-Fi : trouvé', 'Salle prête !', 'Câble assez long ✔'],
  enemies: {
    projecteur: {
      name: 'Le Projecteur', em: '📽️', hp: 5, size: 46, score: 300, col: '#2F6FE0', atk: 'signal', cd: [1.8, 2.6], voice: 0.7,
      say: ['« Aucun signal »', 'Source : ???', 'Je chauffe… et rien.', 'Essayez HDMI 2. Ou 3.', 'Je suis allumé ! (sans image)'],
      kill: ['Image enfin projetée !', 'Signal trouvé !'],
    },
    adaptateur: {
      name: "L'Adaptateur", em: '🔌', hp: 3, size: 36, score: 200, col: '#333', atk: 'nofit', cd: [1.5, 2.2], spin: 1.5, noChair: true, voice: 1.3,
      say: ['Ça ne rentre pas.', "Ah non, c'est du USB-C.", 'Dans l’autre sens ?', 'Toujours dans le mauvais sens.', 'Il en manque 20 cm.'],
      kill: ['Ça rentre !', 'Dongle trouvé'],
    },
    matinal: {
      name: 'Le Stagiaire en avance', em: '🧑‍💼', hp: 3, size: 38, score: 150, col: '#FBC303', atk: 'question', cd: [1.8, 2.8], voice: 1.1,
      say: ['« C’est ici, la formation Excel ? »', 'Je suis en avance !', 'Je peux m’asseoir ici ?', 'Il y a du café ?', 'Je me mets au premier rang !'],
      kill: ['Bienvenue ! Salle B.', 'Premier rang réservé'],
    },
    paperboard: {
      name: 'Le Paperboard', em: '📋', hp: 12, size: 52, score: 650, col: '#973A73', atk: 'feutre', cd: [1.7, 2.4], tough: true, noChair: true, voice: 0.6,
      say: ['Feutres : à sec.', 'Je tombe en pause.', 'Tout est « à retenir ».', 'Trois feutres, zéro encre.', 'Note : voir page précédente.'],
      kill: ['Feutre neuf trouvé !', 'Paperboard redressé'],
    },
    croissant: {
      name: 'La Pause café', em: '🥐', hp: 1, size: 30, score: 60, col: '#E0A030', atk: null, spin: 4, noChair: true,
      say: ['Pause à 8h15 !', 'On commence quand ?'],
      kill: ['Miettes !', 'Pause avancée'],
    },
  },
  attacks: {
    signal(e, api) {
      api.fan(e.x, e.y + 14, Math.PI / 2, 3, 0.55, 150, '🟦', 22);
      api.SFX.mail();
    },
    nofit(e, api) {
      api.eShot(e.x, e.y + 12, api.aim(e.x, e.y), 175, '🔌', 22, { spin: 5 });
      api.SFX.usb();
    },
    question(e, api) {
      api.eShot(e.x, e.y + 12, api.aim(e.x, e.y), 150, '❓', 22);
      api.SFX.mail();
    },
    feutre(e, api) {
      api.fan(e.x, e.y + 16, api.aim(e.x, e.y), 5, 0.9, 140, '🖍️', 20, { spin: 4 });
      api.SFX.printer();
    },
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('MARDI 7H45', 'Niveau 2 — La salle de formation à monter'));
    at(3, () => line('matinal', 4, 'down', { vy: 100 }));
    at(6, () => stream('adaptateur', 5, 'L', 90, 0.4, 'swoop'));
    at(9, () => stream('croissant', 5, 'T', 0, 0.4, 'kamikaze'));
    at(12, () => { spawn('projecteur', 140, -50, 'hover', { ty: 150, stay: 6 }); spawn('projecteur', 340, -80, 'hover', { ty: 190, stay: 6 }); });
    at(16, () => stream('matinal', 6, 'R', 130, 0.35, 'swoop'));
    at(20, () => banner('8H00', '12 PC à brancher, 1 prise murale'));
    at(22, () => vform('adaptateur', 5, 'down', { vy: 105 }));
    at(25, () => { spawn('paperboard', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }); });
    at(29, () => stream('croissant', 6, 'T', 0, 0.35, 'kamikaze'));
    at(32, () => line('matinal', 5, 'sine', { vy: 85 }));
    at(35, () => stream('adaptateur', 6, 'R', 80, 0.4, 'swoop'));
    at(38, () => { spawn('projecteur', 110, -50, 'dive', { ty: 170 }); spawn('projecteur', 370, -50, 'dive', { ty: 170, drop: 'coffee' }); });
    at(43, () => banner('8H15', 'Les viennoiseries arrivent. Pas le Wi-Fi.'));
    at(45, () => { stream('croissant', 8, 'L', 70, 0.25, 'swoop'); stream('croissant', 8, 'R', 150, 0.25, 'swoop'); });
    at(49, () => loopWave('adaptateur', 4, 'L'));
    at(52, () => loopWave('matinal', 4, 'R'));
    at(55, () => { spawn('paperboard', 130, -60, 'hover', { ty: 140, stay: 8, drop: 'battery' }); spawn('paperboard', 350, -60, 'hover', { ty: 175, stay: 8 }); });
    at(60, () => vform('matinal', 7, 'down', { vy: 100 }));
    at(64, () => banner('8H30', "Mot de passe Wi-Fi : « sur l'étiquette »"));
    at(66, () => { for (let i = 0; i < 4; i++) spawn('projecteur', 70 + i * 113, -40 - (i % 2) * 60, 'dive', { ty: 140 + (i % 2) * 45, drop: i === 1 ? 'bomb' : undefined }); });
    at(70, () => stream('adaptateur', 7, 'L', 100, 0.3, 'swoop'));
    at(73, () => stream('croissant', 9, 'T', 0, 0.3, 'kamikaze'));
    at(76, () => line('matinal', 6, 'down', { vy: 150 }));
    at(79, () => { spawn('paperboard', W / 2, -60, 'hover', { ty: 160, stay: 7, drop: 'life' }); spawn('adaptateur', 80, -50, 'dive', { ty: 150 }); spawn('adaptateur', 400, -50, 'dive', { ty: 150 }); });
    at(83, () => { stream('matinal', 6, 'L', 90, 0.25, 'swoop'); stream('adaptateur', 6, 'R', 150, 0.25, 'swoop'); });
    at(86, () => banner('8H58', 'Deux minutes. Tout le monde sourit.'));
    at(35.5, () => spawn('croissant', 240, -30, 'down', { vy: 90, drop: 'weapon' }));
    at(70.5, () => spawn('croissant', 240, -30, 'down', { vy: 90, drop: 'weapon' }));
  },
  warning: ['⚠ FORMATEUR EN APPROCHE ⚠', '« Vous voyez mon écran ? » (non)'],
  boss: {
    name: 'LE FORMATEUR EXTERNE',
    quote: 'VOUS VOYEZ MON ÉCRAN ?',
    intro: ['LE FORMATEUR EXTERNE', 'Son Mac : USB-C. Son PowerPoint : 240 slides.'],
    firstSay: 'Bonjour ! Vous voyez mon écran ? Moi pas.',
    hp: 460,
    y: 168,
    hit: { w: 86, top: 78, bottom: 74 },
    turrets: [[-74, 2], [64, 10]],
    draw(ctx, b, api) {   // le formateur externe, derrière son chariot de vidéoprojecteur, avec son paperboard
      const C = api.C, TAU = api.TAU, ph = b.phase - 1, t = b.t, dead = b.dying > 0;
      ctx.fillStyle = 'rgba(40,30,40,.22)'; ctx.beginPath(); ctx.ellipse(4, 78, 88, 12, 0, 0, TAU); ctx.fill();
      // paperboard (à gauche) : « SLIDE x / 240 »
      ctx.strokeStyle = '#6B5A48'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-74, 20); ctx.lineTo(-92, 74); ctx.moveTo(-74, 20); ctx.lineTo(-56, 74); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#9AA0A8'; ctx.lineWidth = 2; api.rr(-98, -40, 50, 62, 3); ctx.fill(); ctx.stroke();
      const slide = dead ? 240 : Math.min(240, 1 + Math.floor(t * (2 + ph * 6)) % 240);
      api.txt('SLIDE', -73, -30, 7, C.prune, { stroke: false }); api.txt(`${slide}/240`, -73, -18, 10, '#E03030', { stroke: false });
      ctx.strokeStyle = '#2F6FE0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-90, -4); ctx.lineTo(-80, 4); ctx.lineTo(-68, -8); ctx.lineTo(-56, 2); ctx.stroke();
      api.emoji('🖊️', -74, 2, 14);
      // le formateur
      ctx.fillStyle = '#5B7FC7'; api.rr(-26, -30, 52, 50, 14); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(-6, -30, 12, 14);
      api.emoji(dead ? '😴' : ['🧑‍🏫', '😅', '😱'][ph], 0, -50, 46);
      const arm = Math.sin(t * (3 + ph * 3)) * 0.5;   // il gesticule avec sa télécommande
      ctx.save(); ctx.translate(24, -18); ctx.rotate(-0.8 + arm); ctx.fillStyle = '#5B7FC7'; api.rr(0, -5, 30, 10, 5); ctx.fill(); ctx.fillStyle = '#222'; ctx.fillRect(28, -4, 10, 8); ctx.restore();
      // le chariot et le vidéoprojecteur
      ctx.fillStyle = '#8A8F99'; api.rr(-40, 18, 92, 10, 3); ctx.fill(); ctx.fillRect(-36, 28, 6, 40); ctx.fillRect(42, 28, 6, 40);
      ctx.fillStyle = '#6B707A'; api.rr(-40, 58, 92, 8, 3); ctx.fill();
      ctx.fillStyle = '#16171B'; for (const x of [-34, 46]) { ctx.beginPath(); ctx.arc(x, 72, 5, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#E4E6EA'; api.rr(10, -2, 66, 22, 6); ctx.fill();
      ctx.fillStyle = ph === 2 ? '#E03030' : '#FBC303'; ctx.beginPath(); ctx.arc(64, 10, 8, 0, TAU); ctx.fill();   // l'objectif
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(62, 8, 3, 0, TAU); ctx.fill();
      if (ph >= 1) { ctx.fillStyle = `rgba(255,240,170,${0.25 + 0.15 * Math.sin(t * 20)})`; ctx.beginPath(); ctx.moveTo(72, 4); ctx.lineTo(98, -16); ctx.lineTo(98, 34); ctx.lineTo(72, 16); ctx.closePath(); ctx.fill(); }
      // les adaptateurs qui pendent (aucun n'est le bon)
      ctx.strokeStyle = '#2B2D33'; ctx.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) { const sx = 18 + i * 14, sway = Math.sin(t * 2 + i) * 4; ctx.beginPath(); ctx.moveTo(sx, 20); ctx.quadraticCurveTo(sx + sway, 40, sx + sway * 1.5, 52); ctx.stroke(); ctx.fillStyle = ['#fff', '#C9CCD2', '#FBC303'][i]; ctx.fillRect(sx + sway * 1.5 - 4, 50, 8, 6); }
      ctx.fillStyle = '#222'; api.rr(-30, 6, 34, 14, 3); ctx.fill(); ctx.fillStyle = '#9AA0A8'; ctx.fillRect(-27, 8, 28, 9);   // son ordinateur
      if (dead) api.txt('PAUSE CAFÉ', 4, 40, 10, '#3DDC84', { stroke: false });
    },
    says: ['Vous voyez mon écran ?', "Mon Mac n'a que de l'USB-C.", "J'ai 240 slides, on va accélérer.", 'Je peux avoir un autre câble ?',
      'Quel est le mot de passe Wi-Fi ?', 'Mon micro, vous m’entendez ?', "Petit exercice : ouvrez Excel. Ah, il n'y a pas…", 'Attendez, je duplique l’écran.'],
    phaseLines: [null, ['PHASE 2', '« On passe à la partie pratique ! »', 'Ouvrez tous le fichier. Sur la clé. Quelle clé ?'],
      ['PHASE 3', '« JE PARTAGE MON ÉCRAN !!! »', 'Vous voyez mon écran ?! VOUS VOYEZ MON ÉCRAN ?!']],
    phases: [
      [{ type: 'fan', em: '📊', n: 7, spread: 1.0, speed: 165, cd: 1.6, sfx: 'mail' },
       { type: 'burst', em: '🔌', n: 4, speed: 250, cd: 1.6 },
       { type: 'fan', em: '📊', n: 5, spread: 0.8, speed: 175, aimed: true, cd: 1.5, sfx: 'mail' }],
      [{ type: 'custom', fn(b, api) {
          const gap = api.clamp(api.player.x + api.rand(-90, 90), 50, 430);
          for (let x = 24; x <= 456; x += 44) if (Math.abs(x - gap) > 52) api.eShot(x, -10, Math.PI / 2, 130, '📊', 24);
          api.SFX.printer(); api.bossSay('Slide suivante ! (il en reste 119)');
          return 2.2;
        } },
       { type: 'spiral', em: '🟦', dur: 1.6, cd: 2.2 },
       { type: 'fan', em: '🔌', n: 9, spread: 1.4, speed: 150, spin: 6, cd: 1.5, sfx: 'usb' }],
      [{ type: 'beam', label: 'VOUS VOYEZ MON ÉCRAN ?', em: '📊', say: 'VOUS VOYEZ MON ÉCRAN ?!', cd: 1 },
       { type: 'custom', fn(b, api) {
          for (let r = 0; r < 3; r++) api.after(r * 0.7, () => {
            const gap = api.clamp(api.player.x + api.rand(-70, 70), 50, 430);
            for (let x = 24; x <= 456; x += 44) if (Math.abs(x - gap) > 50) api.eShot(x, -10, Math.PI / 2, 150, '📊', 22);
          });
          api.SFX.alarm(); api.bossSay('Slides 120 à 240, en accéléré !');
          return 2.6;
        } },
       { type: 'ring', em: '🟦', n: 18, speed: 140, cd: 1.3 },
       { type: 'fan', em: '🔌', n: 11, spread: 1.6, speed: 195, size: 20, cd: 1.3, sfx: 'usb' }],
    ],
    summon: { type: 'matinal', from: 2, every: [7, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Bon… on fait la formation sur papier ?',
    clear: ['FORMATION LANCÉE ✔', 'Il a fini par trouver le bon dongle (celui de Martin).'],
    bonus: 20000,
  },
  report: {
    headline: 'Prêt à 8h59 min 58 s : on respire 😅',
    rows: [['Cause racine', 'Un câble HDMI trop court (20 cm)'], ['Solution appliquée', 'Rallonge + dongle USB-C de Martin'], ['Temps de résolution', '1h14 (sourires inclus)']],
    stars: 5,
    quote: '« Ah, ça marche ! Quelqu’un a déjà ouvert Excel ? »',
  },
});
