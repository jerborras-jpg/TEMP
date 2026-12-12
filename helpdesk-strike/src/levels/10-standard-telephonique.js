/* Niveau 10 — Vendredi 11h : le nouveau standard téléphonique */
HDS.registerLevel({
  id: 10,
  name: 'Vendredi 11h : le nouveau standard',
  clock: { day: 'VEN', from: 11 * 60, to: 14 * 60 },
  bossAt: 90,
  // panic before the boss: phones and shouting users (voices)
  panic: {
    lines: ["Le standard ne répond plus !", "Ça sonne partout !", "Je suis en attente depuis vingt minutes !", "Tapez 1. Tapez 2. Tapez dièse !", "Qui a mis la musique d'attente à fond ?", "Je vous transfère. Ah non, raccroché."],
    rings: ["bell", "desk", "mobile", "dtmf", "busy", "hold", "fax"],
  },
  scrollSpeed: 55,
  bg: {
    floor: '#FAF5F7', floorAlt: '#F3E8F0',
    corridor: '#FFF4CF', line: '#FBC303',
    plan: [['standard', 'cuisine'], ['i', 'repondeur'], ['baie', 'accueil'], ['cuisine', 'i'], ['repondeur', 'standard'], ['accueil', 'baie']],
    props: {
      // Le local du standard à fiches : le tableau au mur, des câbles dans tous les sens, la chaise de l'opératrice
      standard(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'warm', name: 'STANDARD', col: h.C.prune });
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 16, y + 24, 152, 112);
        g.fillStyle = h.C.prune; h.rr(x + 12, y + 20, 152, 112, 6); g.fill();                               // le tableau à fiches
        for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) {
          g.fillStyle = (r + c) % 7 === 0 ? h.C.jaune : '#2a1530';
          g.beginPath(); g.arc(x + 26 + c * 18.5, y + 34 + r * 20, 5, 0, h.TAU); g.fill();
        }
        g.lineWidth = 3; g.lineCap = 'round';
        const cols = [h.C.rose, h.C.jaune, '#fff'];
        for (let i = 0; i < 6; i++) {
          g.strokeStyle = cols[i % 3]; g.beginPath(); g.moveTo(x + 26 + h.R() * 130, y + 34 + (i % 5) * 20);
          g.bezierCurveTo(x + 20 + h.R() * 140, y + 150, x + 20 + h.R() * 140, y + 160, x + 26 + h.R() * 130, y + 128); g.stroke();
        }
        g.lineCap = 'butt';
        h.table(x + 88, y + 150, 120, 22, 'rect', '#C9A27A'); g.fillStyle = '#000'; h.chair(x + 88, y + 174, 0, h.C.prune);
        h.label('(ça, c\'était avant)', x + 88, y + 202, h.C.rose, 10);
      },
      // La cuisine, où atterrissent tous les appels de l'accueil
      cuisine(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'tile', name: 'CUISINE', col: '#C0601A' });
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 9, y + 19, 160, 30);
        g.fillStyle = '#D7D2C8'; g.fillRect(x + 6, y + 16, 160, 30); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 6, y + 16, 160, 3);   // plan de travail
        g.fillStyle = '#BFC6CE'; h.rr(x + 60, y + 20, 34, 22, 4); g.fill(); g.fillStyle = '#8E98A3'; h.rr(x + 64, y + 24, 26, 14, 3); g.fill();   // évier
        g.fillStyle = '#2B2F36'; h.rr(x + 104, y + 20, 40, 22, 3); g.fill(); g.strokeStyle = '#666'; g.lineWidth = 2; for (const [hx, hy] of [[114, 26], [134, 26], [114, 37], [134, 37]]) { g.beginPath(); g.arc(x + hx, y + hy, 4, 0, h.TAU); g.stroke(); }   // plaques
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 11, y + 21, 40, 44); g.fillStyle = '#F4F5F7'; g.strokeStyle = '#A9AEB5'; g.lineWidth = 2; h.rr(x + 8, y + 18, 40, 44, 3); g.fill(); g.stroke();   // frigo
        h.em('🧊', x + 28, y + 40, 18);
        h.table(x + 88, y + 108, 80, 46, 'rect', '#E6E2DA'); g.fillStyle = '#000';
        h.chair(x + 40, y + 108, -Math.PI / 2); h.chair(x + 136, y + 108, Math.PI / 2);
        h.em('☎️', x + 104, y + 104, 22); h.em('☕', x + 72, y + 110, 18); h.em('🍲', x + 124, y + 30, 16);
        g.fillStyle = '#fff'; g.strokeStyle = h.C.rose; g.lineWidth = 2; h.rr(x + 14, y + 150, 148, 26, 8); g.fill(); g.stroke();
        h.label('« ALLÔ, ACCUEIL ? »', x + 88, y + 163, h.C.rose, 10);
        h.label('(c\'est ici l\'accueil)', x + 88, y + 194, h.C.texte, 10);
      },
      // Le bureau du répondeur à cassette, qui déborde de messages
      repondeur(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.roomFloor(x + 2, y + 10, 172, 204, 'carpet');
        h.table(x + 88, y + 82, 164, 104, 'rect', '#C9A27A'); g.fillStyle = '#000';
        g.fillStyle = 'rgba(0,0,0,.25)'; h.rr(x + 20, y + 42, 140, 66, 8); g.fill();
        g.fillStyle = h.C.prune; h.rr(x + 16, y + 38, 140, 66, 8); g.fill();                                // le répondeur
        for (const cx of [x + 56, x + 116]) {
          g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, y + 70, 17, 0, h.TAU); g.fill();
          g.strokeStyle = h.C.jaune; g.lineWidth = 3; g.beginPath(); g.arc(cx, y + 70, 8, 0, h.TAU); g.stroke();
        }
        g.fillStyle = '#E0345F'; g.beginPath(); g.arc(x + 148, y + 120, 6, 0, h.TAU); g.fill();
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        plate('MESSAGERIE PLEINE', x + 80, y + 122, h.C.rose, 10);
        plate('99+ MESSAGES', x + 88, y + 148, h.C.prune, 13);
        h.chair(x + 88, y + 172, Math.PI);
        h.em('📼', x + 30, y + 196, 18); h.em('✉️', x + 140, y + 196, 18); h.em('📼', x + 156, y + 176, 16);
      },
      // Le local de la baie téléphonique, voyants clignotants
      baie(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'tech', name: 'BAIE TÉLÉPHONIE', col: h.C.prune, windows: false, w: 140, dx: 18 });
        g.fillStyle = 'rgba(0,0,0,.25)'; h.rr(x + 37, y + 29, 108, 160, 4); g.fill();
        g.fillStyle = '#4a2a47'; h.rr(x + 34, y + 26, 108, 160, 4); g.fill();
        for (let i = 0; i < 6; i++) {
          g.fillStyle = '#3A2238'; h.rr(x + 40, y + 34 + i * 25, 96, 19, 3); g.fill();
          for (let k = 0; k < 8; k++) {
            g.fillStyle = h.R() > 0.7 ? h.C.rose : (h.R() > 0.5 ? h.C.jaune : '#bbb');
            g.beginPath(); g.arc(x + 48 + k * 11.5, y + 43 + i * 25, 2.6, 0, h.TAU); g.fill();
          }
        }
        h.label('NE PAS DÉBRANCHER', x + 88, y + 200, h.C.rose, 10);
      },
      // L'accueil : comptoir et téléphone à 42 boutons (et personne ne sait lequel)
      accueil(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.roomFloor(x + 2, y + 10, 172, 204, 'warm');
        h.em('🤷', x + 88, y + 40, 32);
        h.chair(x + 88, y + 70, Math.PI, h.C.rose);
        g.fillStyle = 'rgba(0,0,0,.22)'; h.rr(x + 7, y + 92, 166, 70, 8); g.fill();
        g.fillStyle = '#C9A27A'; h.rr(x + 4, y + 88, 166, 70, 8); g.fill(); g.strokeStyle = '#9C7652'; g.lineWidth = 2; g.stroke();   // comptoir
        g.fillStyle = '#F4F5F7'; h.rr(x + 18, y + 96, 140, 54, 6); g.fill();                                // le téléphone géant
        g.fillStyle = h.C.jaune; h.rr(x + 22, y + 100, 132, 10, 4); g.fill();
        for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) {
          g.fillStyle = (r * 10 + c) % 5 === 0 ? h.C.rose : h.C.prune;
          h.rr(x + 30 + c * 12, y + 116 + r * 10, 9, 7, 2); g.fill();
        }
        h.em('☎️', x + 26, y + 134, 18);
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        plate('ACCUEIL', x + 88, y + 184, h.C.prune, 11);
        h.plant(x + 20, y + 200, 0.9); h.plant(x + 156, y + 200, 0.9);
      },
    },
    signs: [['STANDARD →', 130], ['APPUYEZ SUR 1 ↑', 560, '#CC3366'], ['« DIÈSE ! »', 1010], ['LIGNES OCCUPÉES', 1300, '#CC3366']],
  },
  music: {   // bossa nova d'attente en ré majeur : accords à septième, basse chaloupée, clave aux rimshots
    lead: HDS.api.N(`F#5 . . . . . E5 . F#5 . . . A5 . . . G5 . . . . . F#5 . E5 . . . . . . .
                     E5 . . . G5 . . . C#5 . . . E5 . . . D5 . . . . . . . . . . . . . . .
                     B5 . . . . . A5 . F#5 . . . D5 . . . Bb5 . . . . . G5 . E5 . . . . . . .
                     F#5 . . . E5 . . . D5 . . . C#5 . . . D5 . . . . . . . A4 . . . . . . .`),
    bass: HDS.api.N(`D2 . . . . . A2 . D2 . . . . . A2 . E2 . . . . . B2 . E2 . . . . . B2 .
                     A1 . . . . . E2 . A1 . . . . . E2 . D2 . . . . . A2 . D2 . . . . . A2 .
                     G1 . . . . . D2 . G1 . . . . . D2 . G1 . . . . . D2 . G1 . . . . . D2 .
                     E2 . . . . . B2 . E2 . . . . . B2 . D2 . . . . . A2 . D2 . . . . . A2 .`),
    chords: HDS.api.Ch(`D4+F#4+A4+C#5 . . . . . . . . . . . . . . .
                      E4+G4+B4+D5 . . . . . . . . . . . . . . .
                      A3+C#4+E4+G4 . . . . . . . . . . . . . . .
                      D4+F#4+A4+C#5 . . . . . . . . . . . . . . .
                      G3+B3+D4+F#4 . . . . . . . . . . . . . . .
                      G3+Bb3+D4+E4 . . . . . . . . . . . . . . .
                      E4+G4+B4+D5 . . . . . . . . . . . . . . .
                      D4+F#4+A4+C#5 . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`kr . h r h . rh . kh . rh . rh . h .`),
    bpm: 128, swing: 0.12, leadType: 'sine', leadVol: 0.156, bassType: 'triangle', bassVol: 0.288, bassGate: 0.8, padType: 'sine', padVol: 0.0132,
  },
  bossMusic: {
    bpm: 164, swing: 0,
    lead: HDS.api.N(`A5 . . A5 . . A5 . E5 . . . A5 . . .
                     G5 . . G5 . . G5 . D5 . . . G5 . . .
                     F5 . . F5 . . F5 . C5 . . . F5 . E5 .
                     E5 . Eb5 . D5 . Db5 . C5 . B4 . A4 . . .`),
    bass: HDS.api.riff(['A2', 'G2', 'F2', 'E2'], [0, 0, 12, 0, 0, 12, 0, 12]),
    arp: null,
    drums: HDS.api.Dr(`k . h k s . h k k . h k s . s s`),
    leadType: 'sawtooth', leadVol: 0.05, bassType: 'square', bassVol: 0.09, arpType: 'square', arpVol: 0,
  },
  enemies: {
    transfert: { name: 'Le Transfert perdu', em: '📞', hp: 2, size: 38, score: 100, col: '#CC3366',
      atk: 'rappel', cd: [2.4, 3.4], spin: 3, voice: 1.3,
      say: ['« Je vous transfère… »', '« Ne quittez pas ! »', '« Vous êtes en ligne avec… personne »', '« Transfert vers : le vide »', '« Je vous repasse… quelqu\'un »'],
      kill: ['Appel perdu', 'Transfert réussi (ailleurs)', 'Tut… tut… tut…'] },
    messagerie: { name: 'La Messagerie pleine', em: '📼', hp: 5, size: 44, score: 300, col: '#973A73',
      atk: 'messages', cd: [2.2, 3.0], voice: 0.7, prop: '✉️',
      say: ['« Boîte vocale saturée »', '« Laissez votre message… après le bip »', '« 99 messages non écoutés »', '« Mémoire pleine, réessayez plus tard »', '« Bip. »'],
      kill: ['Messagerie vidée ✔', '99 messages supprimés', 'Bip. Fin du message.'] },
    combine: { name: 'Le Combiné à 42 boutons', em: '☎️', hp: 14, size: 54, score: 800, col: '#FBC303', tough: true,
      atk: 'boutons', cd: [2.0, 2.8], voice: 0.6, noChair: true,
      say: ['« Lequel c\'est, décrocher ? »', '« Ce bouton rouge, il fait quoi ? »', '« J\'ai tout essayé, même le P7 »', '« Touche R… comme Rien »', '« Il y a une notice ? Elle a 80 pages »'],
      kill: ['Combiné réinitialisé', 'Bouton « Raccrocher » trouvé !', 'Notice : page 80, enfin'] },
    conference: { name: 'La Conférence sans fin', em: '👥', hp: 7, size: 46, score: 400, col: '#2F6FE0',
      atk: 'blabla', cd: [2.0, 2.8], spin: 0, voice: 0.9,
      say: ['« On se fait un dernier point ? »', '« Quelqu\'un a un micro ? »', '« Je ne suis pas sûr que vous m\'entendiez »', '« Bon… on raccroche ? Non, vous d\'abord »', '« Je vous laisse raccrocher »'],
      kill: ['Conférence terminée !', 'Tout le monde a raccroché (enfin)', 'Plus que 3 participants… 0'] },
    manque: { name: 'Appel manqué', em: '📵', hp: 1, size: 34, score: 60, col: '#E0345F',
      atk: null, spin: 4, voice: 1.4, noChair: true,
      say: ['« 1 appel manqué »', '« 7 appels manqués »', '« Rappelez-moi ! »'],
      kill: ['Rappelé ✔', 'Appel traité'] },
  },
  attacks: {
    // Le transfert perdu : renvoie l'appel dans une direction au hasard
    rappel(e, api) {
      api.eShot(e.x, e.y + 10, api.aim(e.x, e.y) + api.rand(-0.5, 0.5), 175, '↪️', 22);
      api.SFX.ring();
    },
    // La messagerie pleine : pluie de messages
    messages(e, api) {
      for (let i = -1; i <= 1; i++) api.eShot(e.x + i * 16, e.y + 14, Math.PI / 2 + i * 0.22, 135, i === 0 ? '📨' : '✉️', 22);
      api.SFX.mail();
    },
    // Le combiné : touches de clavier en éventail
    boutons(e, api) {
      api.fan(e.x, e.y + 16, api.aim(e.x, e.y), 7, 1.3, 150, '🔘', 20);
      api.SFX.ring();
    },
    // La conférence : onde de parole
    blabla(e, api) {
      for (let k = 0; k < 6; k++) api.eShot(e.x, e.y, k / 6 * api.TAU + e.t, 120, '💬', 20);
      api.SFX.mail();
    },
  },
  patterns: {
    // Le transfert perdu rebondit dans tous les sens, puis tombe dans la boîte vocale
    rebond(e, dt, api) {
      if (e.st === 0) {
        e.y += 190 * dt;
        if (e.y >= e.ty) { e.st = 1; e.w = e.stay; const a = api.rand(0.3, 1.2) + (Math.random() < 0.5 ? 0 : 1.6); e.vx = Math.cos(a) * 210 * (Math.random() < 0.5 ? -1 : 1); e.vy = Math.abs(Math.sin(a)) * 150 + 60; }
      } else if (e.st === 1) {
        e.w -= dt;
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (e.x < 28) { e.x = 28; e.vx = Math.abs(e.vx); }
        if (e.x > api.W - 28) { e.x = api.W - 28; e.vx = -Math.abs(e.vx); }
        if (e.y < 70) { e.y = 70; e.vy = Math.abs(e.vy); }
        if (e.y > 330) { e.y = 330; e.vy = -Math.abs(e.vy); }
        if (e.w <= 0) e.st = 2;
      } else e.y += 220 * dt;
    },
  },
  killLines: ['Ne quittez pas… ah si', 'Appel terminé', 'Tapez 9 pour recommencer', 'Merci de patienter (non)', 'Raccroché !', 'Votre correspondant est ravi', 'Bip.'],
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('VENDREDI 11H00', 'Le nouveau standard téléphonique est en ligne'));
    at(3,  () => line('manque', 5, 'kamikaze', { stagger: true }));
    at(6,  () => { spawn('transfert', 120, -40, 'rebond', { ty: 120, stay: 7 }); spawn('transfert', 360, -80, 'rebond', { ty: 100, stay: 7 }); });
    at(10, () => stream('manque', 6, 'T', 0, 0.45, 'kamikaze'));
    at(13, () => spawn('messagerie', W / 2, -50, 'hover', { ty: 150, stay: 7 }));
    at(16, () => stream('transfert', 5, 'L', 90, 0.35, 'swoop'));
    at(19, () => banner('11H20', '« J\'ai appuyé sur le bouton rouge : il est parti où ? »'));
    at(21, () => { spawn('messagerie', 110, -50, 'hover', { ty: 140, stay: 7, drop: 'weapon' }); spawn('messagerie', 370, -50, 'hover', { ty: 170, stay: 7 }); });
    at(25, () => vform('manque', 7, 'down', { vy: 110 }));
    at(28, () => spawn('combine', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'coffee' }));
    at(31, () => { spawn('transfert', 100, -40, 'rebond', { ty: 110, stay: 8 }); spawn('transfert', 240, -70, 'rebond', { ty: 140, stay: 8 }); spawn('transfert', 380, -40, 'rebond', { ty: 110, stay: 8 }); });
    at(36, () => stream('manque', 6, 'T', 0, 0.4, 'kamikaze'));
    at(39, () => banner('12H05', 'Tous les appels pour l\'accueil… tombent à la cuisine'));
    at(41, () => { spawn('conference', 140, -50, 'sine', { vy: 60 }); spawn('conference', 340, -90, 'sine', { vy: 60 }); });
    at(46, () => loopWave('transfert', 4, 'L'));
    at(49, () => { spawn('combine', 130, -60, 'hover', { ty: 140, stay: 8, drop: 'weapon' }); spawn('messagerie', 350, -50, 'hover', { ty: 190, stay: 7 }); });
    at(54, () => line('manque', 6, 'down', { vy: 150 }));
    at(57, () => banner('13H00', 'Le hold, c\'est un SVI qui vous répond : « Tapez 1 »'));
    at(59, () => { stream('transfert', 6, 'R', 80, 0.3, 'swoop'); stream('manque', 6, 'L', 170, 0.3, 'swoop'); });
    at(63, () => spawn('conference', W / 2, -50, 'hover', { ty: 170, stay: 8, drop: 'life' }));
    at(66, () => vform('messagerie', 5, 'down', { vy: 80 }));
    at(70, () => { spawn('combine', 120, -60, 'hover', { ty: 150, stay: 8, drop: 'battery' }); spawn('combine', 360, -60, 'hover', { ty: 190, stay: 8, drop: 'bomb' }); });
    at(75, () => banner('13H40', '« Tapez dièse. » « Où ça ? » « Dièse. »'));
    at(77, () => { for (let i = 0; i < 4; i++) spawn('transfert', 70 + i * 110, -40 - (i % 2) * 40, 'rebond', { ty: 110 + (i % 2) * 40, stay: 6 }); });
    at(81, () => { spawn('conference', 120, -60, 'sine', { vy: 70 }); spawn('conference', 360, -60, 'sine', { vy: 70 }); stream('manque', 7, 'T', 0, 0.4, 'kamikaze'); });
    at(85, () => line('manque', 7, 'down', { vy: 140 }));
  },
  warning: ['⚠ APPEL ENTRANT ⚠', 'Le serveur vocal interactif prend la ligne'],
  boss: {
    name: 'LE SVI',
    quote: 'TAPEZ DIÈSE',
    intro: ['LE SVI', '« Bienvenue. Votre appel est important pour nous. »'],
    firstSay: 'Bienvenue ! Pour parler à un humain, tapez 0.',
    hp: 480,
    y: 140,
    hit: { w: 150, top: 80, bottom: 80 },
    turrets: [[-125, 30], [125, 30]],
    mouthY: 40,
    draw(ctx, b, api) {
      const ph = b.phase - 1, t = api.time, TAU = api.TAU, C = api.C;
      const dead = b.dying > 0;
      ctx.fillStyle = 'rgba(51,51,51,.18)';
      ctx.beginPath(); ctx.ellipse(18, 84, 150, 28, 0, 0, TAU); ctx.fill();
      // antenne
      ctx.strokeStyle = C.prune; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-90, -70); ctx.lineTo(-110, -112); ctx.stroke();
      ctx.fillStyle = (Math.floor(t * 3) % 2 && !dead) ? C.rose : C.jaune;
      ctx.beginPath(); ctx.arc(-110, -114, 8, 0, TAU); ctx.fill();
      // châssis
      ctx.fillStyle = ph === 2 ? '#4A1F43' : C.prune2; ctx.strokeStyle = C.jaune; ctx.lineWidth = 4;
      api.rr(-150, -72, 300, 150, 24); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.12)'; api.rr(-138, -64, 276, 12, 6); ctx.fill();
      // haut-parleurs / tourelles
      for (const sd of [-1, 1]) {
        ctx.fillStyle = C.rose; ctx.beginPath(); ctx.arc(sd * 125, 30, 24, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#fff';
        for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(sd * 125, 22 + k * 8, 2.5, 0, TAU); ctx.fill(); }
      }
      // fenêtre cassette (deux bobines)
      ctx.fillStyle = '#2a1530'; api.rr(-98, -52, 120, 60, 10); ctx.fill();
      for (const cx of [-66, -10]) {
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, -22, 17, 0, TAU); ctx.fill();
        ctx.save(); ctx.translate(cx, -22); ctx.rotate(t * (ph + 1) * 2.2 * (dead ? 0 : 1));
        ctx.strokeStyle = C.prune; ctx.lineWidth = 3;
        for (let k = 0; k < 3; k++) { ctx.rotate(TAU / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 12); ctx.stroke(); }
        ctx.restore();
      }
      // tête : casque de standardiste
      ctx.fillStyle = C.rose; ctx.strokeStyle = C.prune; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(75, -22, 40, 0, TAU); ctx.fill(); ctx.stroke();
      api.emoji(dead ? '😵' : ['🤖', '🤖', '👾'][ph], 75, -24, 52);
      api.emoji('🎧', 75, -52, 34);
      // écran LCD
      const scr = dead ? '✔ RACCROCHÉ' : ['TAPEZ 1…', 'TAPEZ 2… 3… 4…', 'LIGNES OCCUPÉES'][ph];
      ctx.fillStyle = '#333'; api.rr(-98, 14, 130, 28, 6); ctx.fill();
      ctx.fillStyle = ph === 2 ? '#E0345F' : '#CFF5D8';
      ctx.fillRect(-94, 18, 122, 20);
      ctx.fillStyle = ph === 2 ? '#fff' : '#1b4d2b'; ctx.font = '800 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(scr, -33, 29);
      // clavier 3x4
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
      for (let i = 0; i < 12; i++) {
        const kx = 56 + (i % 3) * 22, ky = 14 + Math.floor(i / 3) * 14;
        const lit = !dead && Math.floor(t * 5) % 12 === i;
        ctx.fillStyle = lit ? C.jaune : '#fff'; api.rr(kx - 9, ky, 18, 11, 3); ctx.fill();
        ctx.fillStyle = C.prune; ctx.font = '800 8px sans-serif'; ctx.fillText(keys[i], kx, ky + 6);
      }
      // grille de voyants
      for (let k = 0; k < 6; k++) {
        ctx.fillStyle = (Math.floor(t * 4 + k) % 3 === 0 && !dead) ? C.jaune : '#bbb';
        ctx.beginPath(); ctx.arc(-92 + k * 12, 56, 3.5, 0, TAU); ctx.fill();
      }
    },
    says: ['Pour parler à un humain, tapez 0… Cette option n\'existe pas.', 'Votre demande n\'a pas été comprise.', 'Tapez dièse.',
      'Vous allez être mis en relation. Ou pas.', 'Pour recommencer, tapez étoile. Puis dièse.', 'Votre appel est important pour nous.',
      'Pour réécouter ce menu, tapez 9. Pour le réécouter, tapez 9.', 'Merci de patienter. Merci de patienter.'],
    phaseLines: [null,
      ['PHASE 2', '« Menu principal : 9 sous-menus »', 'Pour l\'ARBORESCENCE, tapez 1. Puis 1. Puis 1.'],
      ['PHASE 3', '« Toutes nos lignes sont occupées »', 'Toutes nos lignes sont occupées. Veuillez rappeler.']],
    phases: [
      [{ type: 'custom', fn(b, api) { digits(b, api, 7, 1.2, 150); api.SFX.ring(); return 1.5; } },
       { type: 'burst', em: '#️⃣', n: 4, speed: 250, cd: 1.6, say: 'Tapez dièse.' },
       { type: 'custom', fn(b, api) { digits(b, api, 5, 0.8, 190); api.SFX.ring(); return 1.4; } }],
      [{ type: 'custom', fn(b, api) { arbo(b, api, 1); return 2.2; } },
       { type: 'custom', fn(b, api) { digits(b, api, 9, 1.6, 160); api.SFX.ring(); return 1.4; } },
       { type: 'ring', from: 'turrets', em: '☎️', n: 10, speed: 120, spin: 3, cd: 1.6, sfx: 'ring' },
       { type: 'summon', enemy: 'manque', pattern: 'kamikaze', offsets: [-110, 110], cd: 1.8 }],
      [{ type: 'beam', label: 'TAPEZ ÉTOILE', em: '✳️', say: 'TAPEZ ÉTOILE !!!', cd: 1 },
       { type: 'custom', fn(b, api) { arbo(b, api, 3); return 2.0; } },
       { type: 'ring', em: '📵', n: 18, speed: 145, cd: 1.2 },
       { type: 'custom', fn(b, api) { digits(b, api, 11, 1.9, 200); api.SFX.ring(); return 1.2; } },
       { type: 'spiral', em: '🔢', dur: 2, rate: 0.05, cd: 2.2 }],
    ],
    summon: { type: 'manque', from: 2, every: [7, 5], pattern: ['kamikaze', 'down'] },
    deathSay: 'Votre appel va être… transféré. Au revoir.',
    clear: ['STANDARD OPÉRATIONNEL ✔', 'Pour parler à un humain, appelez Martin.'],
    bonus: 20000,
  },
  report: {
    headline: 'Vendredi 14h : on décroche enfin 📞',
    rows: [['Cause racine', 'Menu à 9 niveaux, 0 humain'], ['Solution appliquée', 'Un bouton « Parler à Martin »'], ['Appels perdus retrouvés', '412 (dont 38 en cuisine)']],
    stars: 5,
    quote: '« Ah, ça sonne… à l\'accueil cette fois ! »',
  },
});

/* Touches du clavier en éventail (hors définition : deux fonctions utilitaires du niveau) */
function digits(b, api, n, spread, speed) {
  const em = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '#️⃣', '*️⃣'];
  const y = b.y + 40, a0 = api.aim(b.x, y);
  for (let i = 0; i < n; i++) api.eShot(b.x, y, a0 + (n === 1 ? 0 : (i / (n - 1) - 0.5) * spread), speed, em[(i + Math.floor(b.t * 3)) % em.length], 22);
}
/* ARBORESCENCE : un projectile qui se divise en 3, puis en 3 encore (9 au final) */
function arbo(b, api, roots) {
  const y = b.y + 40;
  const split = (p, n, em, spd, spread, next) => {
    if (p.dead) return;
    const ang = Math.atan2(p.vy, p.vx);
    p.dead = true;
    for (let i = 0; i < n; i++) {
      const c = api.eShot(p.x, p.y, ang + (i / (n - 1) - 0.5) * spread, spd, em, next ? 24 : 20);
      if (next) api.after(0.8, () => split(c, 3, '🍃', 150, 0.9, null));
    }
    api.SFX.whoosh();
  };
  for (let r = 0; r < roots; r++) {
    const a = api.aim(b.x, y) + (roots === 1 ? 0 : (r / (roots - 1) - 0.5) * 1.1);
    const root = api.eShot(b.x, y, a, 125, '🌳', 30);
    api.after(0.8, () => split(root, 3, '🌿', 135, 1.0, true));
  }
  api.bossSay('Pour l\'ARBORESCENCE, tapez 1.');
}
