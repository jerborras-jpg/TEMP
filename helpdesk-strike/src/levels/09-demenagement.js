/* Niveau 9 — Vendredi 8h : le déménagement du service */
HDS.registerLevel({
  id: 9,
  name: "Vendredi 8h : le déménagement du service",
  clock: { day: 'VEN', from: 8 * 60, to: 11 * 60 },
  bossAt: 92,
  // panic before the boss: phones and shouting users (voices)
  panic: {
    lines: ["Où est mon PC ?", "Il manque une prise !", "Mon téléphone n'a plus de tonalité !", "Qui a le carton des câbles ?", "Ma plante doit être près de la fenêtre !", "Il est où le bureau 12 bis ?"],
    rings: ["bell", "desk", "busy", "vibrate", "dtmf"],
  },
  scrollSpeed: 58,
  bg: {
    floorType: 'entrepot',   // sol réel (voir FLOORS dans engine.html)
    floor: '#FAF5F7', floorAlt: '#F1E6DA',
    corridor: '#FFF4CF', line: '#FBC303',
    plan: [['cartons', 'monte'], ['_', 'plan'], ['cables', 'cartons'], ['monte', '_'], ['plan', 'cables'], ['cartons', 'plan']],
    props: {
      // Couloir encombré de cartons empilés, avec le diable et une corbeille (souris dedans)
      cartons(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        const box = (bx, by, w, hh, col) => {
          g.fillStyle = 'rgba(0,0,0,.2)'; h.rr(bx + 3, by + 4, w, hh, 3); g.fill();
          g.fillStyle = col; g.strokeStyle = '#A9824F'; g.lineWidth = 2.5; h.rr(bx, by, w, hh, 3); g.fill(); g.stroke();
          g.strokeStyle = 'rgba(140,100,50,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by + hh / 2); g.lineTo(bx + w, by + hh / 2); g.stroke();   // rabats
          g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(bx + w / 2 - 6, by, 12, hh);
        };
        box(x + 8, y + 140, 70, 56, '#E3BC87');
        box(x + 82, y + 150, 80, 46, '#D9AE75');
        box(x + 18, y + 90, 60, 50, '#DDB57C');
        box(x + 96, y + 108, 56, 42, '#E8C794');
        box(x + 40, y + 46, 54, 44, '#D9AE75');
        h.label('DIVERS', x + 43, y + 160, '#7A5A2E', 11);
        h.label('???', x + 122, y + 166, '#7A5A2E', 12);
        h.label('FRAGILE', x + 123, y + 122, '#CC3366', 9);
        h.label('SERVICE COMPTA', x + 48, y + 110, '#7A5A2E', 8);
        g.fillStyle = '#E0402E'; g.fillRect(x + 118, y + 30, 6, 52); g.fillRect(x + 150, y + 30, 6, 52); g.fillRect(x + 118, y + 76, 38, 8);   // diable
        g.fillStyle = '#2B2F36'; g.beginPath(); g.arc(x + 116, y + 86, 6, 0, h.TAU); g.arc(x + 158, y + 86, 6, 0, h.TAU); g.fill();
        g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(x + 24, y + 54, 15, 0, h.TAU); g.fill();
        g.fillStyle = '#7C828C'; g.beginPath(); g.arc(x + 21, y + 51, 15, 0, h.TAU); g.fill(); g.fillStyle = '#4A505A'; g.beginPath(); g.arc(x + 21, y + 51, 11, 0, h.TAU); g.fill();   // corbeille
        h.em('🖱️', x + 21, y + 51, 12);
        h.label('(souris dedans)', x + 40, y + 78, '#973A73', 9);
      },
      // Le monte-charge : plancher en tôle, portes coulissantes côté allée, boutons
      monte(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: '#8E949C', name: 'MONTE-CHARGE', col: '#973A73', windows: false, w: 150, dx: 13 });
        const F = h.floorG; F.strokeStyle = 'rgba(255,255,255,.18)'; F.lineWidth = 2;                       // tôle larmée
        for (let k = 0; k < 60; k++) { const px = x + 22 + (k % 7) * 20 + (Math.floor(k / 7) % 2) * 10, py = y + 24 + Math.floor(k / 7) * 22; F.beginPath(); F.moveTo(px, py); F.lineTo(px + 6, py + 6); F.stroke(); }
        g.fillStyle = '#C9C6CE'; g.strokeStyle = '#8D8A92'; g.lineWidth = 2;
        const dx = x < 200 ? x + 151 : x + 13;
        h.rr(dx - 4, y + 60, 8, 54, 2); g.fill(); g.stroke(); h.rr(dx - 4, y + 118, 8, 54, 2); g.fill(); g.stroke();   // portes coulissantes
        g.fillStyle = '#333'; h.rr(x + 54, y + 24, 68, 20, 5); g.fill();
        h.label('◀ 1  ▲ 2 ▶', x + 88, y + 34, '#FBC303', 10);
        g.fillStyle = '#FBC303'; g.beginPath(); g.arc(x + 40, y + 34, 5, 0, h.TAU); g.fill();
        h.em('🛒', x + 76, y + 120, 30);
        h.label('MAX 300 KG', x + 88, y + 180, '#FBC303', 11);
      },
      // Le palier du 2e étage : le plan d'évacuation au mur (et l'extincteur)
      plan(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'vinyl', name: 'PALIER 2e ÉTAGE', col: '#973A73' });
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 22, y + 26, 140, 142);
        g.fillStyle = '#fff'; g.strokeStyle = '#2E7D4F'; g.lineWidth = 3; h.rr(x + 18, y + 22, 140, 142, 4); g.fill(); g.stroke();   // plan au mur
        h.label('PLAN : 2e ÉTAGE', x + 88, y + 36, '#2E7D4F', 10);
        g.strokeStyle = '#CC3366'; g.lineWidth = 2;
        g.strokeRect(x + 28, y + 48, 56, 48); g.strokeRect(x + 92, y + 48, 56, 48); g.strokeRect(x + 28, y + 102, 120, 32);
        g.fillStyle = 'rgba(251,195,3,.35)'; g.fillRect(x + 94, y + 50, 52, 44);
        h.em('🪟', x + 120, y + 72, 22);
        h.label('SERVICE', x + 56, y + 72, '#333', 9);
        h.label('COUPE-FEU ?', x + 88, y + 118, '#333', 9);
        g.strokeStyle = '#FBC303'; g.lineWidth = 4; g.setLineDash([8, 6]);
        g.beginPath(); g.moveTo(x + 30, y + 152); g.lineTo(x + 120, y + 152); g.lineTo(x + 120, y + 140); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#FBC303'; g.beginPath(); g.moveTo(x + 120, y + 134); g.lineTo(x + 112, y + 146); g.lineTo(x + 128, y + 146); g.fill();
        g.fillStyle = '#E0402E'; h.rr(x + 22, y + 176, 14, 26, 6); g.fill(); g.fillStyle = '#2B2F36'; g.fillRect(x + 26, y + 172, 6, 6);   // extincteur
        h.label('VOUS ÊTES ICI (non)', x + 100, y + 190, '#973A73', 9);
      },
      // Bureaux démontés empilés et câbles « coupés pour gagner du temps »
      cables(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.roomFloor(x + 2, y + 10, 172, 204, 'carpet');
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        plate('« ILS ÉTAIENT COUPÉS »', x + 88, y + 24, '#CC3366', 10);
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 13, y + 141, 78, 46); g.fillStyle = '#C9A27A'; g.fillRect(x + 10, y + 138, 78, 46); g.fillStyle = '#B48A5A'; g.fillRect(x + 16, y + 132, 78, 46);   // bureaux empilés
        g.strokeStyle = '#9C7652'; g.lineWidth = 1.5; g.strokeRect(x + 16, y + 132, 78, 46);
        const cols = ['#CC3366', '#973A73', '#333333', '#FBC303', '#2F6FE0'];
        g.lineWidth = 4; g.lineCap = 'round';
        for (let i = 0; i < 9; i++) {
          g.strokeStyle = cols[i % cols.length]; g.beginPath();
          const sx = x + 20 + h.R() * 30, sy = y + 44 + i * 10;
          g.moveTo(sx, sy); g.bezierCurveTo(x + 60 + h.R() * 40, sy + 50 - h.R() * 100, x + 110 + h.R() * 30, sy - 30 + h.R() * 60, x + 150, y + 50 + h.R() * 110); g.stroke();
        }
        g.lineCap = 'butt';
        h.em('➰', x + 110, y + 100, 34);
        h.label('(pour gagner du temps)', x + 112, y + 200, '#973A73', 9);
        h.em('✂️', x + 152, y + 172, 18);
      },
    },
    signs: [['MONTE-CHARGE →', 100], ['↑ 2e ÉTAGE', 380, '#CC3366'], ['CARTONS : À GAUCHE', 700], ['PASSAGE LIBRE (non)', 960, '#CC3366'], ['SALLE 204 ?', 1230]],
  },
  music: {   // polka de guinguette en do : accordéon (deux voix « carrées » à la tierce), basse oom-pah
    lead: HDS.api.N(`G4 . C5 . E5 . G5 . E5 . C5 . E5 . . . D5 . F5 . D5 . B4 . G4 . . . . . . .
                     G4 . B4 . D5 . F5 . E5 . D5 . C5 . . . E5 . G5 . E5 . C5 . C5 . . . . . . .
                     A4 . C5 . F5 . A5 . G5 . F5 . E5 . . . D5 . E5 . F5 . D5 . B4 . . . G4 . . .
                     C5 . E5 . G5 . C6 . B5 . G5 . F5 . D5 . C5 . . . G4 . . . C5 . . . . . . .`),
    lead2: HDS.api.N(`E4 . A4 . C5 . E5 . C5 . A4 . C5 . . . B4 . D5 . B4 . G4 . E4 . . . . . . .
                     E4 . G4 . B4 . D5 . C5 . B4 . A4 . . . C5 . E5 . C5 . A4 . A4 . . . . . . .
                     F4 . A4 . D5 . F5 . E5 . D5 . C5 . . . B4 . C5 . D5 . B4 . G4 . . . E4 . . .
                     A4 . C5 . E5 . A5 . G5 . E5 . D5 . B4 . A4 . . . E4 . . . A4 . . . . . . .`),
    bass: HDS.api.N(`C2 . . . . . . . G2 . . . . . . . G1 . . . . . . . D2 . . . . . . .
                     G1 . . . . . . . D2 . . . . . . . C2 . . . . . . . G2 . . . . . . .
                     F2 . . . . . . . C3 . . . . . . . G1 . . . . . . . D2 . . . . . . .
                     C2 . . . . . . . G2 . . . . . . . C2 . . . . . . . G2 . . . . . . .`),
    arp: HDS.api.N(`. . . . E4 . . . . . . . E4 . . . . . . . F4 . . . . . . . F4 . . .
                     . . . . F4 . . . . . . . F4 . . . . . . . E4 . . . . . . . E4 . . .
                     . . . . A4 . . . . . . . A4 . . . . . . . F4 . . . . . . . F4 . . .
                     . . . . E4 . . . . . . . E4 . . . . . . . E4 . . . . . . . E4 . . .`),
    drums: HDS.api.Dr(`k . . . s . . . k . . . s . s .`),
    bpm: 132, swing: 0, leadType: 'square', leadVol: 0.054, lead2Type: 'square', lead2Vol: 0.036, bassType: 'triangle', bassVol: 0.32, bassGate: 0.6, arpType: 'square', arpVol: 0.036,
  },
  bossMusic: {   // polka endiablée du boss, en la mineur
    lead: HDS.api.N(`E5 F5 E5 . A5 . E5 . C5 . E5 . A4 . . . D5 E5 D5 . G5 . D5 . B4 . D5 . G4 . . .
                     C5 . E5 . A5 . C6 . B5 . A5 . G#5 . B5 . A5 . . . E5 . . . A4 . . . . . . .`),
    lead2: HDS.api.N(`C5 D5 C5 . F5 . C5 . A4 . C5 . F4 . . . B4 C5 B4 . E5 . B4 . G#4 . B4 . E4 . . .
                     A4 . C5 . F5 . A5 . G#5 . F5 . E5 . G#5 . F5 . . . C5 . . . F4 . . . . . . .`),
    bass: HDS.api.N(`A1 . . . E2 . . . A1 . . . E2 . . . G1 . . . D2 . . . G1 . . . D2 . . .
                     A1 . . . E2 . . . A1 . . . E2 . . . E1 . . . B1 . . . E1 . . . B1 . . .`),
    arp: HDS.api.N(`. . C4 . . . C4 . . . C4 . . . C4 . . . B3 . . . B3 . . . B3 . . . B3 .
                     . . C4 . . . C4 . . . C4 . . . C4 . . . B3 . . . B3 . . . B3 . . . B3 .`),
    drums: HDS.api.Dr(`k . s . k . s . k . s . k s s s`),
    bpm: 176, swing: 0, leadType: 'square', leadVol: 0.0495, lead2Type: 'square', lead2Vol: 0.0308, bassType: 'triangle', bassVol: 0.308, bassGate: 0.5, arpType: 'square', arpVol: 0.0308,
  },
  enemies: {
    carton: { name: 'Le Carton sans étiquette', em: '📦', hp: 14, size: 54, score: 700, col: '#D9AE75', tough: true, noChair: true,
      atk: 'ruban', cd: [2, 2.8], voice: 0.7, prop: '❓',
      say: ['Ce carton n\'a pas d\'étiquette.', 'Contenu : mystère.', 'Je suis lourd. Ne demandez pas pourquoi.', '« Divers », c\'est une catégorie !'],
      kill: ['Carton aplati ✔', 'Étiquette retrouvée (trop tard)', 'Contenu : 3 agrafeuses'] },
    chariot: { name: 'Le Chariot fou', em: '🛒', hp: 3, size: 42, score: 200, col: '#9FD3E8', noChair: true,
      atk: 'roue', cd: [2.4, 3.4], voice: 1.3, spin: 0,
      say: ['Poussez-vous, ça roule !', 'Une roue folle, désolé !', 'Direction : 2e étage !'],
      kill: ['Roue libre ✔', 'Chariot garé (de force)'] },
    noeud: { name: 'Le Nœud de câbles', em: '🧶', hp: 2, size: 40, score: 150, col: '#CC3366', noChair: true, spin: 1.5,
      atk: 'cable', cd: [1.8, 2.6], voice: 1.1,
      say: ['Moi je faisais 2 mètres, avant.', 'Un câble, c\'est un câble. Ou 14.', 'Qui a coupé « pour gagner du temps » ?'],
      kill: ['Démêlé ✔', 'Nœud défait (enfin)', 'Étiquette « Réseau ? »'] },
    ecran: { name: "L'Écran orphelin", em: '🖥️', hp: 5, size: 46, score: 300, col: '#97B9E8', noChair: true,
      atk: 'orphelin', cd: [2, 2.8], voice: 0.9, prop: '🔌',
      say: ['Où est mon pied ?!', 'Qui a pris l\'écran 2 ?', 'Je n\'ai plus de PC. Ni de pied.', 'Inventaire : 1 écran (moi).'],
      kill: ['Écran retrouvé ✔', 'Inventaire à jour (presque)', 'Pied non retrouvé'] },
    fenetre: { name: 'Le Collègue du bureau fenêtre', em: '🪟', hp: 8, size: 46, score: 400, col: '#FBC303', noChair: true,
      atk: 'fenetre', cd: [1.8, 2.5], voice: 0.8, prop: '🏷️',
      say: ['Moi je prends le bureau côté fenêtre.', 'J\'étais là avant, c\'est écrit !', 'Moi, j\'ai trop de soleil. Et je veux.', 'Le bureau 12, il est à moi ?'],
      kill: ['Bureau attribué ✔', 'Il a pris celui du fond', 'Fenêtre partagée (de force)'] },
  },
  attacks: {
    ruban(e, api) {
      api.fan(e.x, e.y + 14, api.aim(e.x, e.y), 3, 0.5, 150, '🟫', 22);
      api.SFX.printer();
    },
    roue(e, api) {
      api.eShot(e.x, e.y + 10, api.aim(e.x, e.y), 215, '⚙️', 20, { spin: 8 });
      api.SFX.usb();
    },
    cable(e, api) {
      api.fan(e.x, e.y + 10, api.aim(e.x, e.y), 3, 0.6, 165, '➰', 22, { spin: 4 });
      api.SFX.ticket();
    },
    orphelin(e, api) {
      for (let i = 0; i < 6; i++) api.eShot(e.x, e.y, i / 6 * api.TAU + e.t, 120, '🔌', 20, { spin: 3 });
      api.SFX.printer();
    },
    fenetre(e, api) {
      api.eShot(e.x, e.y + 12, api.aim(e.x, e.y), 150, '🏷️', 22, { homing: 1.6 });
      api.fan(e.x, e.y + 12, Math.PI / 2, 3, 0.7, 140, '☀️', 20);
      api.SFX.mail();
    },
  },
  patterns: {
    // Chariot : fonce en zigzaguant, rapide
    fonce(e, dt) { e.y += 260 * dt; e.x = e.x0 + Math.sin(e.t * 3.2 + e.phase) * 55; },
  },
  killLines: ['Rangé ✔', 'Carton suivant !', 'Étiquette collée', 'Livré au 2e étage', 'Sauvegardé… dans un carton'],
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('VENDREDI 8H', "Niveau 9 — Le déménagement du service"));
    at(3,  () => line('noeud', 5, 'down', { vy: 120 }));
    at(6,  () => stream('chariot', 5, 'L', 90, 0.35, 'swoop'));
    at(9,  () => stream('noeud', 6, 'R', 150, 0.3, 'swoop'));
    at(12, () => { spawn('ecran', 120, -40, 'dive', { ty: 170 }); spawn('ecran', 240, -90, 'dive', { ty: 210 }); spawn('ecran', 360, -40, 'dive', { ty: 170 }); });
    at(16, () => line('chariot', 5, 'fonce', { stagger: true }));
    at(20, () => banner('8H45', '« Qui a pris l\'écran 2 ? » (personne)'));
    at(22, () => vform('noeud', 7, 'down', { vy: 110 }));
    at(25, () => { spawn('fenetre', 140, -50, 'hover', { ty: 150 }); spawn('fenetre', 340, -50, 'hover', { ty: 180, drop: 'coffee' }); });
    at(29, () => stream('ecran', 5, 'L', 60, 0.5, 'swoop'));
    at(32, () => line('noeud', 4, 'sine', { vy: 90 }));
    at(34, () => stream('chariot', 6, 'R', 110, 0.4, 'swoop'));
    at(37, () => spawn('carton', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }));
    at(40, () => line('chariot', 4, 'fonce', { stagger: true }));
    at(45, () => banner('9H30', '« Ce carton n\'a pas d\'étiquette. »'));
    at(47, () => loopWave('noeud', 4, 'L'));
    at(50, () => loopWave('ecran', 4, 'R'));
    at(53, () => vform('fenetre', 5, 'down', { vy: 70 }));
    at(57, () => { stream('noeud', 8, 'L', 80, 0.25, 'swoop'); stream('chariot', 6, 'R', 170, 0.3, 'swoop'); });
    at(61, () => { spawn('carton', 120, -60, 'hover', { ty: 140, stay: 7, drop: 'battery' }); spawn('carton', 360, -60, 'hover', { ty: 170, stay: 7, drop: 'bomb' }); });
    at(66, () => banner('10H15', 'Le monte-charge est en panne. Évidemment.'));
    at(68, () => stream('chariot', 8, 'T', 0, 0.35, 'fonce'));
    at(70, () => line('ecran', 5, 'sine', { vy: 80 }));
    at(74, () => { for (let i = 0; i < 5; i++) spawn('ecran', 60 + i * 90, -40 - (i % 2) * 50, 'dive', { ty: 150 + (i % 2) * 40 }); });
    at(78, () => { spawn('fenetre', W / 2, -50, 'hover', { ty: 190, stay: 6, drop: 'life' }); line('noeud', 6, 'down', { vy: 150 }); });
    at(80, () => spawn('carton', W / 2 - 100, -60, 'hover', { ty: 130, stay: 6, drop: 'weapon' }));
    at(82, () => vform('chariot', 7, 'fonce', {}));
  },
  // Gravité pour les objets éjectés par le carton
  onUpdate(dt, api) {
    for (const b of api.bullets) if (b.grav) b.vy += b.grav * dt;
  },
  warning: ['⚠ CARTON NON IDENTIFIÉ ⚠', 'Une étiquette dit « DIVERS ». Il contient TOUT.'],
  boss: {
    name: 'LE CARTON « DIVERS »',
    quote: 'CONTENU : TOUT',
    intro: ['LE CARTON « DIVERS »', 'Le mythique. Personne ne sait ce qu\'il y a dedans.'],
    firstSay: 'Bip. Je contiens… des choses. Beaucoup de choses.',
    hp: 460,
    y: 150,
    hit: { w: 120, top: 70, bottom: 62 },
    turrets: [[-85, 30], [85, 30]],
    mouthY: 40,
    sway: 0.9,
    draw(ctx, b, api) {
      const ph = b.phase - 1, t = b.t;
      const dead = b.dying > 0;
      // ouverture du rabat : pic juste après chaque vidage
      const since = t - (b.mem.ejectT == null ? -9 : b.mem.ejectT);
      let open = Math.max(0, 1 - since * 1.6);
      open = Math.max(open, [0.12, 0.3, 0.55][ph]) + (dead ? 0.5 : 0);
      const wob = Math.sin(t * 9) * 0.02 * open;
      // ombre
      ctx.fillStyle = 'rgba(51,51,51,.18)';
      ctx.beginPath(); ctx.ellipse(18, 66, 125, 22, 0, 0, api.TAU); ctx.fill();
      // intérieur sombre + yeux dans l'ouverture
      ctx.fillStyle = '#4A3320';
      api.rr(-104, -62, 208, 30, 6); ctx.fill();
      if (!dead) {
        api.emoji('👀', 0, -48 + Math.sin(t * 2) * 2, 26 + open * 8);
      }
      // rabats gauche et droit (articulés en haut)
      for (const sd of [-1, 1]) {
        ctx.save();
        ctx.translate(sd * 104, -50);
        ctx.rotate(sd * (0.1 + open * 1.35) + wob);
        ctx.fillStyle = '#E8C794'; ctx.strokeStyle = '#A9824F'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(-sd * 104, 0); ctx.lineTo(-sd * 94, -34); ctx.lineTo(sd * 8, -34); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      // corps du carton
      ctx.fillStyle = ['#D9AE75', '#CF9E62', '#C28F55'][ph];
      ctx.strokeStyle = '#8D6A38'; ctx.lineWidth = 5;
      api.rr(-110, -40, 220, 104, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.12)';
      ctx.fillRect(-104, -34, 208, 8);
      // scotch marron central (qui se décolle en phase 3)
      ctx.fillStyle = '#B07A3A';
      ctx.fillRect(-14, -40, 28, 104);
      if (ph >= 2) {
        ctx.fillStyle = '#8A5A22';
        ctx.beginPath(); ctx.moveTo(-14, 50); ctx.lineTo(14, 50); ctx.lineTo(24 + Math.sin(t * 6) * 4, 82); ctx.lineTo(-4, 70); ctx.closePath(); ctx.fill();
      }
      // étiquette DIVERS
      ctx.save();
      ctx.translate(-56, 12); ctx.rotate(-0.06);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#8D6A38'; ctx.lineWidth = 2;
      api.rr(-42, -24, 84, 48, 4); ctx.fill(); ctx.stroke();
      api.txt('DIVERS', 0, -4, 17, '#CC3366', { align: 'center' });
      api.txt(ph === 2 ? '(TOUT)' : '(feutre)', 0, 14, 9, '#973A73', { align: 'center' });
      ctx.restore();
      // autres inscriptions
      api.txt('FRAGILE', 66, -14, 12, '#CC3366', { align: 'center' });
      api.emoji('🥂', 66, 12, 20);
      api.emoji('⬆️', 90, 42, 16);
      // bouche / bandeau d'état
      ctx.fillStyle = '#333'; api.rr(-48, 70, 96, 22, 5); ctx.fill();
      ctx.fillStyle = ['#fff', '#fff', '#FBC303'][ph];
      ctx.font = `800 9px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(dead ? 'VIDE ✔' : ['CONTENU : ???', 'CONTENU : TOUT', 'TROP PLEIN !'][ph], 0, 81);
      // petites choses qui dépassent
      if (!dead) {
        api.emoji('🔌', -80, -64 - open * 14, 20, -0.4 + Math.sin(t * 3) * 0.1);
        if (ph >= 1) api.emoji('🖱️', 78, -66 - open * 12, 20, 0.4);
        if (ph >= 2) api.emoji('🧦', 8, -72 - open * 16, 22, Math.sin(t * 5) * 0.4);
      }
    },
    says: ['Je suis « Divers ». Je contiens tout.', 'Là-dedans : une souris, 3 câbles et un mystère.',
      'Ne me posez pas à l\'envers !', 'Qui a mis un grille-pain dans le carton ?',
      'Mon étiquette est écrite au feutre. Ça tient.', 'On m\'a rempli en dernier. Sans réfléchir.',
      'J\'ai un chargeur. Pour quoi ? Aucune idée.', 'Ouvrez-moi lundi. Peut-être.'],
    phaseLines: [null, ['PHASE 2', '« Je déborde de partout ! »', 'Ça commence à déborder !'],
      ['PHASE 3', '« Le scotch lâche ! »', 'LE SCOTCH LÂCHE ! TOUT SORT !']],
    phases: [
      [{ type: 'custom', fn(b, api) { vidage(b, api, 6, 1); return 1.9; } },
       { type: 'fan', em: '📎', n: 5, spread: 0.8, speed: 170, cd: 1.5, sfx: 'mail' },
       { type: 'custom', fn(b, api) { vidage(b, api, 6, 1); return 1.7; } }],
      [{ type: 'custom', fn(b, api) { vidage(b, api, 9, 1.2); return 1.6; } },
       { type: 'beam', label: 'SCOTCH MARRON', em: '🟫', say: 'Une bande de scotch ?!', warn: 1.2, fire: 1.2, cd: 1 },
       { type: 'summon', enemy: 'carton', pattern: 'hover', offsets: [-110, 110], cd: 2.2, say: 'Des petits cartons !' },
       { type: 'fan', em: '🧦', n: 7, spread: 1.2, speed: 160, spin: 6, cd: 1.5, sfx: 'mail' }],
      [{ type: 'custom', fn(b, api) { vidage(b, api, 12, 1.5); return 1.5; } },
       { type: 'beam', label: 'SCOTCH MARRON', em: '🟫', say: 'SCOTCH MARRON !!!', warn: 1, fire: 1.2, cd: 0.9 },
       { type: 'ring', em: '☕', n: 16, speed: 140, cd: 1.3, spin: 3 },
       { type: 'custom', fn(b, api) { vidage(b, api, 10, 1.7); return 1.4; } },
       { type: 'spiral', em: '📎', dur: 1.8, rate: 0.06, cd: 2.2 }],
    ],
    summon: { type: 'chariot', from: 2, every: [8, 5], pattern: ['fonce', 'fonce'], offsets: [-120, 120] },
    deathSay: 'Il reste… une souris. Et 3 câbles. Pardon.',
    clear: ['DÉMÉNAGEMENT TERMINÉ ✔', 'Il reste 1 souris et 3 câbles. Personne ne sait d\'où.'],
    bonus: 20000,
  },
  report: {
    headline: 'Vendredi 11h : tout est au 2e étage (presque) 📦',
    rows: [['Cause racine', 'Câbles coupés « pour gagner du temps »'], ['Solution appliquée', 'Étiqueter. Tout. Cette fois.'], ['Objets non identifiés', '1 souris, 3 câbles, 1 mystère']],
    stars: 5,
    quote: '« Ah, mon PC était dans le carton « Divers » ! »',
  },
});

/* VIDAGE DU CARTON : éjecte n objets en cloche (gravité appliquée dans onUpdate) */
function vidage(b, api, n, power) {
  const objs = ['🔌', '🖱️', '⌨️', '📎', '🧦', '☕'];
  b.mem.ejectT = b.t;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + api.rand(-0.85, 0.85);
    const s = api.rand(230, 330) * power;
    const o = api.eShot(b.x + api.rand(-50, 50), b.y - 40, a, s, api.pick(objs), 22, { spin: api.rand(-6, 6) });
    o.vx *= 0.8;
    o.grav = 360;
  }
  api.SFX.whoosh();
  api.shake(0.2);
}
