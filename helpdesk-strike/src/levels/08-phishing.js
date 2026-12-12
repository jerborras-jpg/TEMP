/* Niveau 8 — Jeudi 15h : la vague de phishing */
HDS.registerLevel({
  id: 8,
  name: 'Jeudi 15h : la vague de phishing',
  clock: { day: 'JEU', from: 15 * 60, to: 17 * 60 + 30 },
  bossAt: 90,
  // panic before the boss: phones and shouting users (voices)
  panic: {
    lines: ["J'ai gagné un téléphone !", "Ma banque me demande mon mot de passe !", "J'ai cliqué. C'est grave ?", "Le directeur me demande des cartes cadeaux !", "La pièce jointe s'appelle facture point exe !", "On m'a dit que mon colis était bloqué !"],
    rings: ["notif", "notif", "mobile", "vibrate", "desk"],
  },
  scrollSpeed: 55,
  bg: {
    floor: '#FAF5F7', floorAlt: '#F1E8F4',
    corridor: '#E9F3FA', line: '#FBC303',
    plan: [['webmail', 'etang'], ['i', 'poste'], ['spam', 'i'], ['cadenas', 'webmail'], ['etang', 'c'], ['poste', 'spam']],
    props: {
      // le bureau de la messagerie : grand écran avec la boîte de réception qui déborde
      webmail(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'carpet', name: 'MESSAGERIE', col: h.C.prune });
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 16, y + 24, 150, 132);
        g.fillStyle = '#2B2F36'; h.rr(x + 10, y + 18, 156, 136, 6); g.fill();                               // écran mural
        g.fillStyle = '#fff'; g.fillRect(x + 15, y + 23, 146, 126);
        g.fillStyle = h.C.prune; g.fillRect(x + 15, y + 23, 146, 20);
        h.label('BOÎTE DE RÉCEPTION', x + 82, y + 33, '#fff', 10);
        g.fillStyle = h.C.rose; g.beginPath(); g.arc(x + 150, y + 33, 9, 0, h.TAU); g.fill(); h.label('99+', x + 150, y + 34, '#fff', 7);
        for (let i = 0; i < 5; i++) {
          const yy = y + 48 + i * 20;
          g.fillStyle = i % 2 ? '#FFF4CF' : '#FFE9F1'; h.rr(x + 19, yy, 138, 17, 4); g.fill();
          h.em(i % 3 === 0 ? '✉️' : '📧', x + 30, yy + 9, 12);
          g.fillStyle = '#C9B7C4'; g.fillRect(x + 42, yy + 5, 60 + h.R() * 40, 3); g.fillRect(x + 42, yy + 11, 30 + h.R() * 30, 2);
        }
        h.desk(x + 49, y + 162, false);
        h.label('(dont 3 vrais)', x + 88, y + 230, h.C.rose, 10);
      },
      // le jardin de l'entreprise : l'étang à mots de passe (et quelqu'un qui pêche)
      etang(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.roomFloor(x + 2, y + 10, 172, 210, '#7FA86A');
        const F = h.floorG;
        F.fillStyle = 'rgba(40,90,40,.25)'; for (let k = 0; k < 60; k++) F.fillRect(x + 6 + h.R() * 164, y + 14 + h.R() * 200, 2, 4);   // herbe
        F.fillStyle = '#B9AE98'; F.beginPath(); F.ellipse(x + 88, y + 120, 82, 76, 0, 0, h.TAU); F.fill();       // margelle
        F.fillStyle = '#7FB9DA'; F.beginPath(); F.ellipse(x + 88, y + 120, 74, 68, 0, 0, h.TAU); F.fill();       // l'eau (à plat)
        F.strokeStyle = 'rgba(255,255,255,.7)'; F.lineWidth = 2;
        for (let i = 0; i < 3; i++) { F.beginPath(); F.ellipse(x + 88, y + 120, 24 + i * 18, 20 + i * 16, 0, 0.3, 2.3); F.stroke(); }
        h.em('🐟', x + 58, y + 122, 20); h.em('🐠', x + 116, y + 150, 18); h.em('🐟', x + 100, y + 90, 16);
        g.fillStyle = '#8A5A3C'; g.fillRect(x + 140, y + 16, 30, 12);                                         // banc
        g.strokeStyle = h.C.texte; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 150, y + 26); g.lineTo(x + 124, y + 98); g.stroke();
        h.em('🪝', x + 124, y + 106, 16);
        h.plant(x + 20, y + 30, 1.1); h.plant(x + 160, y + 200, 1);
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        plate('ÉTANG À MOTS DE PASSE', x + 80, y + 22, '#2F6F45', 10);
        h.label('« ça mord ! »', x + 88, y + 210, '#1E4A2A', 10);
      },
      // le local courrier, devenu « point relais » (pas du tout officiel)
      poste(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'vinyl', name: 'POINT RELAIS', col: '#C0601A' });
        h.label('(pas du tout officiel)', x + 88, y + 30, h.C.rose, 10);
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 15, y + 47, 150, 34);
        g.fillStyle = '#9AA0A8'; g.fillRect(x + 12, y + 44, 150, 34); g.fillStyle = '#7C828C'; g.fillRect(x + 12, y + 44, 150, 3);   // étagère
        h.em('📦', x + 34, y + 62, 24); h.em('📦', x + 70, y + 62, 20); h.em('📦', x + 106, y + 62, 26); h.em('📦', x + 142, y + 62, 18);
        h.table(x + 88, y + 130, 140, 30, 'rect', '#C9A27A'); g.fillStyle = '#000';                                                 // comptoir
        h.em('📦', x + 50, y + 128, 22); h.em('📦', x + 120, y + 128, 20);
        h.chair(x + 88, y + 106, Math.PI);
        h.em('🚚', x + 88, y + 178, 26);
        h.label('1,99 € de frais', x + 88, y + 204, h.C.prune, 10);
      },
      // le coin poubelles : le dossier « indésirables » en vrai
      spam(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.roomFloor(x + 2, y + 10, 172, 204, 'vinyl');
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        plate('DOSSIER INDÉSIRABLES', x + 88, y + 24, h.C.prune, 10);
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(x + 92, y + 110, 52, 0, h.TAU); g.fill();
        g.fillStyle = '#5E7A5A'; g.beginPath(); g.arc(x + 88, y + 106, 52, 0, h.TAU); g.fill();               // grande poubelle (vue de dessus)
        g.fillStyle = '#3F5A3C'; g.beginPath(); g.arc(x + 88, y + 106, 44, 0, h.TAU); g.fill();
        h.em('📧', x + 70, y + 92, 18); h.em('📎', x + 106, y + 98, 16); h.em('🎁', x + 80, y + 124, 16); h.em('💳', x + 108, y + 124, 16); h.em('📧', x + 92, y + 82, 14);
        h.em('📧', x + 34, y + 170, 16); h.em('🗑️', x + 150, y + 168, 24);
        h.label('Tout est là. Normal.', x + 88, y + 196, h.C.rose, 10);
      },
      // la salle de pause : l'affiche sécurité au mur, la table, les chaises
      cadenas(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'carpet', name: 'SALLE DE PAUSE', col: h.C.prune });
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 18, y + 24, 144, 130);
        g.fillStyle = '#fff'; g.strokeStyle = h.C.rose; g.lineWidth = 3; h.rr(x + 14, y + 20, 144, 130, 4); g.fill(); g.stroke();   // affiche
        g.fillStyle = h.C.rose; g.fillRect(x + 14, y + 20, 144, 22);
        h.label('AFFICHE SÉCURITÉ', x + 86, y + 31, '#fff', 10);
        h.em('🔒', x + 86, y + 60, 26);
        const l = ['Je survole le lien', "Je regarde l'expéditeur", "Je respire (c'est URGENT ?)", 'Je demande à Martin'];
        for (let i = 0; i < l.length; i++) { h.em('✅', x + 26, y + 86 + i * 16, 10); h.label(l[i], x + 92, y + 86 + i * 16, h.C.texte, 8.5); }
        h.table(x + 88, y + 182, 70, 30, 'rect', '#E6E2DA'); g.fillStyle = '#000';
        h.chair(x + 40, y + 182, -Math.PI / 2); h.chair(x + 136, y + 182, Math.PI / 2);
        h.em('☕', x + 80, y + 180, 12);
      },
    },
    signs: [['VÉRIFIE AVANT DE CLIQUER', 100], ['↑ HELPDESK : ON EST LÀ', 560, '#CC3366'], ['NE CLIQUE PAS', 1020]],
  },
  music: {   // thème d'espion en la mineur : basse chromatique en dents de scie, rimshots, accord mineur à septième majeure
    lead: HDS.api.N(`. . . . E5 . F5 . E5 . . . . . . . . . C5 . B4 . C5 . Eb5 . . . . . . .
                     . . . . A5 . G#5 . A5 . . . E5 . . . F5 . E5 . D#5 . E5 . C5 . . . . . . .
                     . . . . B5 . A5 . G#5 . . . F5 . . . E5 . D5 . C5 . B4 . D5 . . . F5 . . .
                     E5 . . . A4 . C5 . E5 . G#5 . A5 . . . Eb5 . . . . . . . E5 . . . . . . .`),
    bass: HDS.api.N(`A1 . . A1 C2 . A1 . Bb1 . A1 . G1 . G#1 . A1 . . A1 C2 . A1 . Bb1 . A1 . G1 . G#1 .
                     D2 . . D2 F2 . D2 . Eb2 . D2 . C2 . C#2 . A1 . . A1 C2 . A1 . Bb1 . A1 . G1 . G#1 .
                     E2 . . E2 G2 . E2 . F2 . E2 . D2 . D#2 . D2 . . D2 F2 . D2 . Eb2 . D2 . C2 . C#2 .
                     A1 . . A1 C2 . A1 . Bb1 . A1 . G1 . G#1 . A1 . . A1 C2 . A1 . Bb1 . A1 . G1 . G#1 .`),
    chords: HDS.api.Ch(`A3+C4+E4+G#4 . . . . . . . . . . . . . . .
                      A3+C4+E4+G#4 . . . . . . . . . . . . . . .
                      D4+F4+A4 . . . . . . . . . . . . . . .
                      A3+C4+E4+G#4 . . . . . . . . . . . . . . .
                      E3+G#3+B3+D4 . . . . . . . . . . . . . . .
                      D4+F4+A4 . . . . . . . . . . . . . . .
                      A3+C4+E4+G#4 . . . . . . . . . . . . . . .
                      A3+C4+E4+G#4 . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`k . r . h r . h k . r h . r r h`),
    bpm: 120, swing: 0.08, leadType: 'triangle', leadVol: 0.144, leadGate: 0.6, bassType: 'sawtooth', bassVol: 0.09, bassGate: 0.55, padType: 'sine', padVol: 0.0108,
  },
  bossMusic: {   // poursuite d'espion du boss, chromatique et rapide
    lead: HDS.api.N(`A5 . G#5 . A5 . E5 . F5 . E5 . D#5 . E5 . C6 . B5 . C6 . G5 . Ab5 . . . E5 . . .
                     A5 . G#5 . A5 . E5 . F5 . E5 . D#5 . E5 . B5 . A5 . G#5 . F5 . E5 . . . . . . .`),
    bass: HDS.api.N(`A1 A1 A2 A1 Bb1 A1 A2 Bb1 A1 A1 A2 A1 Bb1 A1 A2 Bb1 A1 A1 A2 A1 Bb1 A1 A2 Bb1 A1 A1 A2 A1 Bb1 A1 A2 Bb1
                     F1 F1 F2 F1 F#1 F1 F2 F#1 F1 F1 F2 F1 F#1 F1 F2 F#1 E1 E1 E2 E1 F1 E1 E2 F1 E1 E1 E2 E1 F1 E1 E2 F1`),
    drums: HDS.api.Dr(`kr h r kh s r h r kr h r kh s r s s`),
    bpm: 158, swing: 0, leadType: 'sawtooth', leadVol: 0.0495, leadGate: 0.6, bassType: 'sawtooth', bassVol: 0.0825, bassGate: 0.5,
  },

  enemies: {
    colis: { name: 'Le Faux Colis', em: '📦', hp: 3, size: 42, score: 250, col: '#C9A66B', atk: 'camion', cd: [2.0, 3.2], voice: 1.0, prop: '🚚',
      say: ['« Votre colis est bloqué »', '« Frais de port : 1,99 € »', '« Je suis en dépôt depuis hier »', '« Cliquez pour reprogrammer »', '« Je n\'ai commandé rien, moi »'],
      kill: ['Colis refusé ✘', 'Retour à l\'expéditeur', 'Livré dans la corbeille'] },
    banque: { name: 'La Fausse Banque', em: '🏦', hp: 6, size: 48, score: 400, col: '#CC3366', atk: 'cartes', cd: [1.8, 2.8], voice: 0.7,
      say: ['« Votre compte sera supprimé dans 24h »', '« Activité suspecte détectée »', '« Confirmez votre code (tout) »', '« Cher client (sans nom) »', '« Appelez ce numéro étranger »'],
      kill: ['Compte clôturé ✔', 'Fraude évitée', 'Faute d\'orthographe repérée'] },
    pj: { name: 'Facture_impayée.pdf.exe', em: '📎', hp: 2, size: 38, score: 150, col: '#973A73', atk: 'virus', cd: [2.2, 3.4], spin: 1.2, voice: 1.4,
      say: ['« Facture_impayée.pdf.exe »', '« Ouvrez-moi, je suis un PDF »', '« Double extension, double plaisir »', '« Je suis très légitime »'],
      kill: ['Pièce jointe isolée', 'Quarantaine ✔', 'Extension .exe repérée'] },
    concours: { name: 'Le Faux Concours', em: '🎁', hp: 1, size: 36, score: 100, col: '#FBC303', atk: null, cd: null, spin: 2, voice: 1.5,
      say: ['« Vous avez gagné ! »', '« 10e visiteur ! »', '« Un prince vous a légué sa fortune »', '« Cliquez, c\'est gratuit »'],
      kill: ['Cadeau refusé', 'Prince déçu', 'Gain annulé'] },
    qr: { name: 'Le QR Code de la mort', em: '🔳', hp: 14, size: 54, score: 700, col: '#333333', atk: 'pixels', cd: [1.6, 2.4], tough: true, noChair: true, voice: 0.6,
      say: ['« Scannez-moi, vite »', '« Je mène à un site… très sûr »', '« Flashez, ne réfléchissez pas »'],
      kill: ['Code illisible ✔', 'Scan refusé', 'Lien raccourci… et coupé'] },
  },

  attacks: {
    camion(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 2, 0.35, 150, '🚚', 24); api.SFX.whoosh && api.SFX.whoosh(); },
    cartes(e, api) { api.fan(e.x, e.y + 14, api.aim(e.x, e.y), 5, 0.9, 165, '💳', 20); api.SFX.coin && api.SFX.coin(); },
    virus(e, api) { api.eShot(e.x, e.y + 12, api.aim(e.x, e.y), 130, '🦠', 22, { homing: 1.8 }); api.SFX.usb(); },
    pixels(e, api) {
      for (let i = 0; i < 8; i++) api.eShot(e.x, e.y, i / 8 * api.TAU + e.t, 120, '⬛', 18, { spin: 2 });
      api.SFX.printer();
    },
  },
  patterns: {
    // descend, marque une pause, puis remonte comme un colis « ramené » par la canne à pêche
    ramene(e, dt) {
      if (e.st === 0) { e.y += 150 * dt; if (e.y >= e.ty) { e.st = 1; e.w = 1.6; } }
      else if (e.st === 1) { e.w -= dt; e.x = e.x0 + Math.sin(e.t * 3) * 14; if (e.w <= 0) e.st = 2; }
      else { e.y -= 240 * dt; }
    },
  },
  killLines: ['Spam intercepté', 'Lien non cliqué ✔', 'Signalé au support', 'Phishing neutralisé', 'Expéditeur louche'],

  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('JEUDI 15H', 'Niveau 8 — La vague de phishing'));
    at(3, () => line('concours', 5, 'down', { vy: 120 }));
    at(6, () => { spawn('colis', 110, -40, 'ramene', { ty: 170 }); spawn('colis', 370, -70, 'ramene', { ty: 210 }); });
    at(9, () => stream('pj', 5, 'L', 90, 0.35, 'swoop'));
    at(12, () => { spawn('colis', 80, -40, 'hover', { ty: 150, stay: 6 }); spawn('colis', 240, -80, 'hover', { ty: 190, stay: 6 }); spawn('colis', 400, -40, 'hover', { ty: 150, stay: 6 }); });
    at(16, () => stream('concours', 6, 'T', 0, 0.4, 'kamikaze'));
    at(20, () => banner('15H20', 'Indice : un prince n\'écrit pas en Comic Sans'));
    at(22, () => vform('pj', 7, 'down', { vy: 110 }));
    at(25, () => { spawn('banque', 140, -50, 'hover', { ty: 150, stay: 7 }); spawn('banque', 340, -50, 'hover', { ty: 185, stay: 7, drop: 'coffee' }); });
    at(29, () => stream('colis', 5, 'R', 100, 0.5, 'swoop'));
    at(32, () => line('pj', 4, 'sine', { vy: 90 }));
    at(35, () => stream('pj', 5, 'L', 60, 0.45, 'swoop'));
    at(38, () => spawn('qr', W / 2, -60, 'hover', { ty: 150, stay: 10, drop: 'weapon' }));
    at(40, () => stream('concours', 5, 'T', 0, 0.55, 'kamikaze'));
    at(45, () => banner('15H50', '« Le Président » veut des cartes cadeaux'));
    at(47, () => loopWave('pj', 4, 'L'));
    at(50, () => loopWave('pj', 4, 'R'));
    at(53, () => vform('colis', 5, 'ramene', { ty: 190 }));
    at(57, () => { spawn('banque', 90, -50, 'hover', { ty: 140, stay: 7 }); spawn('banque', 240, -90, 'hover', { ty: 190, stay: 7, drop: 'weapon' }); spawn('banque', 390, -50, 'hover', { ty: 140, stay: 7 }); });
    at(62, () => stream('concours', 8, 'T', 0, 0.35, 'kamikaze'));
    at(66, () => banner('16H30', 'Un lien « très légitime » circule'));
    at(68, () => { spawn('qr', 120, -60, 'hover', { ty: 150, stay: 8, drop: 'battery' }); spawn('qr', 360, -60, 'hover', { ty: 180, stay: 8, drop: 'bomb' }); });
    at(73, () => { stream('pj', 6, 'L', 80, 0.28, 'swoop'); stream('pj', 6, 'R', 160, 0.28, 'swoop'); });
    at(77, () => { for (let i = 0; i < 5; i++) spawn('colis', 60 + i * 90, -40 - (i % 2) * 50, 'ramene', { ty: 150 + (i % 2) * 40 }); });
    at(80, () => { spawn('banque', W / 2, -50, 'hover', { ty: 180, stay: 6, drop: 'life' }); line('concours', 6, 'down', { vy: 150 }); });
    at(84, () => vform('pj', 7, 'down', { vy: 95 }));
  },

  warning: ['⚠ LE GRAND PHISHEUR ⚠', 'Il a mis une canne à pêche dans votre messagerie'],
  boss: {
    name: 'LE GRAND PHISHEUR',
    quote: 'ÇA MORD ?',
    intro: ['LE GRAND PHISHEUR', '« Aujourd\'hui, la pêche est ouverte. »'],
    firstSay: 'Bonjour cher ami, j\'ai une offre… confidentielle.',
    hp: 460,
    y: 150,
    hit: { w: 125, top: 70, bottom: 70 },
    turrets: [[-85, 20], [85, 20]],
    mouthY: 30,
    move(b, dt) {
      b.mt += dt;
      b.tx = 240 + Math.sin(b.mt * 0.5) * (b.phase === 3 ? 92 : 80);
      b.x += (b.tx - b.x) * Math.min(1, dt * 2);
      b.y = b.ty + Math.sin(b.t * 1.5) * 12;
    },
    draw(ctx, b, api) {
      const t = b.t, ph = b.phase - 1, C = api.C, TAU = Math.PI * 2;
      const dead = b.dying > 0;
      const rock = Math.sin(t * 1.5) * 0.04;
      // ombre / eau
      ctx.fillStyle = 'rgba(140,195,227,.45)'; ctx.beginPath(); ctx.ellipse(0, 62, 140, 22, 0, 0, TAU); ctx.fill();
      ctx.save(); ctx.rotate(rock);
      // canne à pêche (derrière)
      const rx = 112, ry = -66;
      ctx.strokeStyle = '#6E4B2A'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(60, 12); ctx.quadraticCurveTo(95, -34, rx, ry); ctx.stroke();
      ctx.strokeStyle = '#FBC303'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(78, 2); ctx.lineTo(88, -6); ctx.stroke();
      // fil + hameçon qui balance
      const len = 70 + ph * 12 + Math.sin(t * 2) * 10;
      const hx = rx + Math.sin(t * 2.2) * 22, hy = ry + len;
      ctx.strokeStyle = 'rgba(51,51,51,.7)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.quadraticCurveTo(rx + Math.sin(t * 2.2) * 30, ry + len * 0.55, hx, hy); ctx.stroke();
      ctx.strokeStyle = '#999'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx, hy + 10); ctx.arc(hx - 6, hy + 10, 6, 0, Math.PI * 0.95); ctx.stroke();
      api.emoji(dead ? '🐟' : '💰', hx - 6, hy + 24, 18);
      // coque
      ctx.fillStyle = '#973A73'; ctx.strokeStyle = C.jaune; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-135, 4); ctx.lineTo(135, 4); ctx.lineTo(112, 50); ctx.quadraticCurveTo(0, 70, -112, 50); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.rose; ctx.fillRect(-124, 14, 248, 7);
      ctx.fillStyle = 'rgba(255,255,255,.18)'; api.rr(-118, 24, 236, 8, 4); ctx.fill();
      // hublots 🐟 / pourcentages
      for (let i = -2; i <= 2; i++) { ctx.fillStyle = '#E9F3FA'; ctx.strokeStyle = C.jaune; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(i * 40, 38, 9, 0, TAU); ctx.fill(); ctx.stroke(); }
      api.txt('PHISH & CO', 0, 20, 10, '#fff', { stroke: false });
      // cabine + pilote
      ctx.fillStyle = '#fff'; ctx.strokeStyle = C.prune; ctx.lineWidth = 3;
      api.rr(-70, -40, 76, 46, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E9F3FA'; ctx.fillRect(-60, -32, 56, 20);
      api.emoji(dead ? '😵' : ['😎', '🤑', '🥸'][ph], -32, -22, 36);
      // pavillon
      ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-34, -40); ctx.lineTo(-34, -68); ctx.stroke();
      ctx.fillStyle = '#333'; ctx.beginPath(); ctx.moveTo(-34, -68); ctx.lineTo(-8, -62); ctx.lineTo(-34, -55); ctx.fill();
      api.emoji('☠️', -22, -62, 11);
      // tourelles latérales : boîtes mails
      for (const sd of [-1, 1]) {
        ctx.fillStyle = C.rose; ctx.beginPath(); ctx.arc(sd * 100, 28, 18, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); api.emoji('📧', sd * 100, 28, 22);
      }
      // écran / pancarte
      ctx.fillStyle = '#333'; api.rr(-52, 54, 104, 24, 6); ctx.fill();
      ctx.fillStyle = ph === 2 ? '#CC3366' : '#FFF4CF'; ctx.fillRect(-48, 57, 96, 18);
      api.txt(dead ? 'BON… RETOUR' : ['PÊCHE MIRACLE', 'URGENT !!!', 'DERNIER AVIS'][ph], 0, 66.5, 9, ph === 2 ? '#fff' : C.prune, { stroke: false });
      ctx.restore();
    },
    says: ['Cher ami, j\'ai une opportunité unique.', 'C\'est URGENT et CONFIDENTIEL. Ne le dites à personne.',
      'Un prince vous a légué 4 millions. Je suis son notaire.', 'Cliquez ici pour réinitialiser votre mot de passe.',
      'Votre colis vous attend. Frais : 1,99 €. Rien que ça.', 'Je suis le Président. Je suis en réunion. Achetez des cartes.',
      'Ce lien est très légitime. Regardez le cadenas !', 'Mon orthographe est parfaite, merci.'],
    phaseLines: [null, ['PHASE 2', '« Ça commence à mordre ! »', 'Les hameçons vous suivent… puis remontent !'],
      ['PHASE 3', '« DERNIER AVIS AVANT SUPPRESSION ! »', 'VIREMENT. URGENT. CONFIDENTIEL.']],
    phases: [
      [{ type: 'custom', fn(b, api) { return phish(b, api, 2); } },
       { type: 'fan', em: '💳', n: 5, spread: 0.9, speed: 165, cd: 1.6, sfx: 'coin' },
       { type: 'rain', em: '💰', n: 8, speed: 150, cd: 1.7 }],
      [{ type: 'custom', fn(b, api) { return phish(b, api, 3); } },
       { type: 'spiral', em: '💳', dur: 1.6, rate: 0.08, arms: 2, speed: 140, cd: 2.2 },
       { type: 'rain', em: '💰', n: 11, speed: 165, cd: 1.5 },
       { type: 'fan', em: '📎', n: 3, spread: 0.6, speed: 150, homing: 1.2, size: 22, cd: 1.6, sfx: 'usb' }],
      [{ type: 'beam', label: 'VIREMENT URGENT !', em: '💰', say: 'VIREMENT URGENT ET CONFIDENTIEL !', warn: 1.1, fire: 1.3, cd: 1 },
       { type: 'custom', fn(b, api) { return phish(b, api, 5); } },
       { type: 'ring', em: '🔳', n: 16, speed: 135, cd: 1.3 },
       { type: 'rain', em: '💰', n: 14, speed: 180, cd: 1.3 },
       { type: 'spiral', em: '⚠️', dur: 2, rate: 0.055, speed: 150, cd: 2.2 }],
    ],
    summon: { type: 'concours', from: 2, every: [8, 5], pattern: ['kamikaze', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Bon… je retourne vendre des cryptos.',
    clear: ['VAGUE DE PHISHING BLOQUÉE ✔', '0 clic. Enfin… 1. Mais on l\'a vu à temps.'],
    bonus: 22000,
  },
  report: {
    headline: 'Jeudi 17h30 : boîte mail désinfectée 🎣',
    rows: [['Cause racine', 'Un lien « très légitime »'], ['Solution appliquée', 'Survoler avant de cliquer'], ['Clics malheureux', '1 (vu à temps)']],
    stars: 5,
    quote: '« Finalement, je n\'ai pas hérité d\'un prince. »',
  },
});

/* HAMEÇONNAGE : des hameçons partent de la canne, traquent le joueur, puis sont ramenés d'un coup vers le haut */
function phish(b, api, n) {
  const ox = b.x + 112, oy = b.y - 66;
  for (let i = 0; i < n; i++) {
    api.after(i * 0.28, () => {
      if (!api.boss || api.boss !== b || b.dying > 0) return;
      const h = api.eShot(ox, oy, Math.PI / 2 + (i - (n - 1) / 2) * 0.5, 175, '🪝', 24, { homing: 1.3 });
      api.after(1.5, () => { if (h && !h.dead) { h.homing = 0; h.vx *= 0.15; h.vy = -230; } });
    });
  }
  api.SFX.whoosh();
  api.bossSay('Ça mord ? Ça mord !');
  return 2.4;
}
