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
      // Tableau de standard à fiches : des câbles dans tous les sens
      standard(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.1)'; h.rr(x + 4, y + 16, 176, 200, 12); g.fill();
        g.fillStyle = '#fff'; g.strokeStyle = h.C.prune; g.lineWidth = 3; h.rr(x, y + 10, 176, 200, 12); g.fill(); g.stroke();
        g.fillStyle = h.C.prune; h.rr(x + 10, y + 36, 156, 120, 8); g.fill();
        for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) {
          g.fillStyle = (r + c) % 7 === 0 ? h.C.jaune : '#2a1530';
          g.beginPath(); g.arc(x + 24 + c * 18.5, y + 52 + r * 22, 5, 0, h.TAU); g.fill();
        }
        g.lineWidth = 3; g.lineCap = 'round';
        const cols = [h.C.rose, h.C.jaune, '#fff'];
        for (let i = 0; i < 6; i++) {
          g.strokeStyle = cols[i % 3];
          g.beginPath(); g.moveTo(x + 24 + h.R() * 130, y + 52 + (i % 5) * 22);
          g.bezierCurveTo(x + 20 + h.R() * 140, y + 175, x + 20 + h.R() * 140, y + 190, x + 24 + h.R() * 130, y + 150);
          g.stroke();
        }
        h.label('STANDARD', x + 88, y + 24, h.C.prune, 11);
        h.label('(ça, c\'était avant)', x + 88, y + 195, h.C.rose, 9);
      },
      // La cuisine, où atterrissent tous les appels de l'accueil
      cuisine(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.1)'; h.rr(x + 4, y + 16, 176, 200, 12); g.fill();
        g.fillStyle = '#FFF9E3'; g.strokeStyle = h.C.jaune; g.lineWidth = 3; h.rr(x, y + 10, 176, 200, 12); g.fill(); g.stroke();
        h.em('🧊', x + 34, y + 70, 44); h.em('🍲', x + 120, y + 74, 30);
        h.em('☎️', x + 130, y + 128, 26); h.em('☕', x + 60, y + 132, 24);
        g.fillStyle = '#fff'; g.strokeStyle = h.C.rose; g.lineWidth = 2; h.rr(x + 14, y + 150, 148, 28, 8); g.fill(); g.stroke();
        h.label('« ALLÔ, ACCUEIL ? »', x + 88, y + 164, h.C.rose, 10);
        h.label('CUISINE', x + 88, y + 30, h.C.prune, 11);
        h.label('(c\'est ici l\'accueil)', x + 88, y + 194, h.C.texte, 9);
      },
      // Répondeur à cassette débordant de messages
      repondeur(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.1)'; h.rr(x + 4, y + 26, 176, 180, 14); g.fill();
        g.fillStyle = '#fff'; g.strokeStyle = h.C.prune; g.lineWidth = 3; h.rr(x, y + 20, 176, 180, 14); g.fill(); g.stroke();
        g.fillStyle = h.C.prune; h.rr(x + 14, y + 36, 148, 70, 8); g.fill();
        for (const cx of [x + 56, x + 120]) {
          g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, y + 72, 18, 0, h.TAU); g.fill();
          g.strokeStyle = h.C.jaune; g.lineWidth = 3; g.beginPath(); g.arc(cx, y + 72, 9, 0, h.TAU); g.stroke();
        }
        g.fillStyle = '#E0345F'; g.beginPath(); g.arc(x + 150, y + 120, 6, 0, h.TAU); g.fill();
        h.label('MESSAGERIE PLEINE', x + 80, y + 128, h.C.rose, 11);
        h.label('99+ MESSAGES', x + 88, y + 150, h.C.prune, 14);
        h.em('📼', x + 40, y + 178, 20); h.em('✉️', x + 88, y + 178, 20); h.em('📼', x + 136, y + 178, 20);
      },
      // Baie de brassage téléphonique, voyants clignotants
      baie(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.1)'; h.rr(x + 28, y + 16, 124, 204, 8); g.fill();
        g.fillStyle = '#4a2a47'; h.rr(x + 24, y + 10, 124, 200, 8); g.fill();
        g.strokeStyle = h.C.jaune; g.lineWidth = 2; g.stroke();
        for (let i = 0; i < 6; i++) {
          g.fillStyle = '#F3E8F0'; h.rr(x + 32, y + 22 + i * 30, 108, 22, 4); g.fill();
          for (let k = 0; k < 8; k++) {
            g.fillStyle = h.R() > 0.7 ? h.C.rose : (h.R() > 0.5 ? h.C.jaune : '#bbb');
            g.beginPath(); g.arc(x + 42 + k * 12, y + 33 + i * 30, 3, 0, h.TAU); g.fill();
          }
        }
        h.label('BAIE TÉLÉPHONIE', x + 86, y + 2, h.C.prune, 10);
        h.label('NE PAS DÉBRANCHER', x + 86, y + 218, h.C.rose, 9);
      },
      // Comptoir d'accueil avec un téléphone à 42 boutons
      accueil(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.1)'; h.rr(x + 4, y + 66, 176, 120, 14); g.fill();
        g.fillStyle = '#fff'; g.strokeStyle = h.C.rose; g.lineWidth = 3; h.rr(x, y + 60, 176, 120, 14); g.fill(); g.stroke();
        g.fillStyle = h.C.jaune; h.rr(x + 8, y + 68, 160, 14, 6); g.fill();
        for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) {
          g.fillStyle = (r * 10 + c) % 5 === 0 ? h.C.rose : h.C.prune;
          h.rr(x + 28 + c * 12, y + 96 + r * 12, 9, 8, 2); g.fill();
        }
        h.em('☎️', x + 18, y + 120, 24);
        h.em('🤷', x + 88, y + 28, 36);
        h.label('ACCUEIL', x + 88, y + 164, h.C.prune, 11);
      },
    },
    signs: [['STANDARD →', 130], ['APPUYEZ SUR 1 ↑', 560, '#CC3366'], ['« DIÈSE ! »', 1010], ['LIGNES OCCUPÉES', 1300, '#CC3366']],
  },
  music: {
    bpm: 132, swing: 0,
    lead: HDS.api.N(`E5 G5 E5 G5 . . . . E5 G5 E5 G5 . . A5 .
                     D5 F5 D5 F5 . . . . D5 F5 D5 F5 . . G5 .
                     C5 E5 C5 E5 . . . . C5 E5 C5 E5 . . F5 .
                     B4 D5 B4 D5 . . E5 . G5 . E5 . D5 . B4 .`),
    bass: HDS.api.riff(['A2', 'F2', 'C3', 'G2'], [0, 0, 12, 0, 0, 12, 0, 12]),
    arp: HDS.api.riff(['A4', 'F4', 'C5', 'G4'], [0, 7, 12, 7]).map((n, i) => i % 4 === 2 ? n : null),
    drums: HDS.api.Dr(`k . h . s . h k k . h . s . h h`),
    leadType: 'square', leadVol: 0.07, bassType: 'triangle', bassVol: 0.3, arpType: 'square', arpVol: 0.035,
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
