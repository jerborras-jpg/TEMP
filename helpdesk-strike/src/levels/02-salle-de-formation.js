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
      tables(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.08)'; h.rr(x + 4, y + 16, 176, 206, 10); g.fill();
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill();
        g.strokeStyle = h.C.prune; g.lineWidth = 2; g.stroke();
        h.label('SALLE DE FORMATION', x + 88, y + 26, h.C.prune, 10);
        for (let r = 0; r < 3; r++) {
          g.fillStyle = '#EFE3EA'; h.rr(x + 14, y + 42 + r * 56, 148, 22, 4); g.fill();
          g.strokeStyle = '#973A73'; g.lineWidth = 1.5; g.stroke();
          for (let i = 0; i < 3; i++) {
            const lx = x + 22 + i * 46;
            g.fillStyle = (r + i) % 4 === 0 ? '#FBC303' : '#CBD2DA'; h.rr(lx, y + 46 + r * 56, 30, 16, 3); g.fill();
            h.em('💻', lx + 15, y + 55 + r * 56, 15);
          }
          g.fillStyle = '#CC3366'; g.fillRect(x + 20, y + 70 + r * 56, 6, 6); g.fillRect(x + 150, y + 70 + r * 56, 6, 6);
        }
      },
      ecran(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.08)'; h.rr(x + 4, y + 16, 176, 206, 10); g.fill();
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill();
        g.strokeStyle = h.C.prune; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#2F6FE0'; h.rr(x + 18, y + 26, 140, 82, 6); g.fill();
        g.strokeStyle = '#333'; g.lineWidth = 3; g.stroke();
        h.label('AUCUN SIGNAL', x + 88, y + 70, '#fff', 14);
        g.fillStyle = '#9AA3AD'; g.fillRect(x + 84, y + 108, 8, 16);
        h.em('📽️', x + 88, y + 150, 34);
        g.strokeStyle = '#CC3366'; g.lineWidth = 3; g.setLineDash([6, 5]);
        g.beginPath(); g.moveTo(x + 40, y + 190); g.lineTo(x + 100, y + 190); g.stroke(); g.setLineDash([]);
        h.label('HDMI -20 cm', x + 140, y + 194, h.C.rose, 9);
      },
      rallonge(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.08)'; h.rr(x + 4, y + 16, 176, 206, 10); g.fill();
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill();
        g.strokeStyle = h.C.prune; g.lineWidth = 2; g.stroke();
        h.label('PRISES : 1 POUR 12', x + 88, y + 28, h.C.prune, 10);
        g.fillStyle = '#FFF4CF'; h.rr(x + 20, y + 50, 136, 26, 5); g.fill();
        g.strokeStyle = '#FBC303'; g.lineWidth = 2; g.stroke();
        for (let i = 0; i < 5; i++) { g.fillStyle = '#333'; g.fillRect(x + 32 + i * 24, y + 58, 10, 10); }
        g.strokeStyle = '#333'; g.lineWidth = 3; g.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          g.beginPath(); g.moveTo(x + 37 + i * 24, y + 76);
          g.bezierCurveTo(x + 20 + i * 40, y + 120, x + 100 - i * 20, y + 140, x + 30 + i * 40, y + 190); g.stroke();
        }
        h.em('🔌', x + 88, y + 130, 28);
      },
      paper(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.08)'; h.rr(x + 4, y + 16, 176, 206, 10); g.fill();
        g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill();
        g.strokeStyle = h.C.prune; g.lineWidth = 2; g.stroke();
        g.strokeStyle = '#9AA3AD'; g.lineWidth = 4;
        g.beginPath(); g.moveTo(x + 60, y + 150); g.lineTo(x + 48, y + 206); g.moveTo(x + 116, y + 150); g.lineTo(x + 128, y + 206); g.stroke();
        g.fillStyle = '#fff'; h.rr(x + 34, y + 28, 108, 124, 4); g.fill();
        g.strokeStyle = '#333'; g.lineWidth = 2.5; g.stroke();
        h.label('OBJECTIFS', x + 88, y + 50, h.C.prune, 11);
        g.strokeStyle = '#CC3366'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 50, y + 70); g.lineTo(x + 70, y + 66); g.lineTo(x + 88, y + 72); g.stroke();
        g.strokeStyle = 'rgba(51,51,51,.18)'; g.beginPath(); g.moveTo(x + 50, y + 92); g.lineTo(x + 124, y + 92); g.stroke();
        h.label('(feutre sec)', x + 88, y + 124, h.C.texte, 10);
        h.em('🖍️', x + 130, y + 170, 18);
      },
    },
    signs: [['SALLE B ↓', 130], ['WI-FI : ???', 600, '#CC3366'], ['DÉBUT À 9H00 PILE', 1090]],
  },
  music: {
    bpm: 132, swing: 0,
    lead: HDS.api.N(`E5 . G5 . A5 . G5 E5 . D5 . E5 . . .  C5 . E5 . G5 . E5 C5 . B4 . C5 . . .  D5 . F5 . A5 . F5 D5 . C5 . D5 . . .  E5 . D5 . C5 . B4 . A4 . . . . . . .`),
    bass: HDS.api.N(`A2 . A3 . A2 . A3 . A2 . A3 . A2 . A3 .  C3 . C4 . C3 . C4 . C3 . C4 . C3 . C4 .  D3 . D4 . D3 . D4 . D3 . D4 . D3 . D4 .  E3 . E4 . E3 . E4 . E3 . E4 . E3 . E4 .`),
    arp: null,
    drums: HDS.api.Dr(`k . h . s . h k k . h . s . h h`),
    leadType: 'square', leadVol: 0.06, bassType: 'triangle', bassVol: 0.3,
  },
  bossMusic: 'boss',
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
      name: 'Le Participant en avance', em: '🧑‍💼', hp: 3, size: 38, score: 150, col: '#FBC303', atk: 'question', cd: [1.8, 2.8], voice: 1.1,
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
    y: 150,
    look: {
      body: '#2B2B3A', trim: '#FBC303', seat: '#973A73', seatLine: '#CC3366',
      turret: '💻', turretBg: '#CC3366', props: ['📊', '🖍️'], tie: '#CC3366',
      heads: ['🧑‍🏫', '😅', '🤯'], dead: '😵',
      screen: ['SLIDE 1 / 240', 'SLIDE 119 / 240', 'MIRRORING…'],
      screenBg: ['#fff', '#fff', '#2F6FE0'], screenFg: ['#CC3366', '#CC3366', '#fff'],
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
