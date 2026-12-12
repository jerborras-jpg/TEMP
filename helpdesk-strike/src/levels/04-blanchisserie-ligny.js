/* Niveau 4 — Mercredi : la blanchisserie de Ligny doit être prête « pour le 4 » (le 4… du mois prochain) */
HDS.registerLevel({
  id: 4,
  name: 'Mercredi : Ligny prête « pour le 4 » !',
  clock: { day: 'MER', from: 8 * 60, to: 12 * 60 },
  bossAt: 90,
  // panic before the boss: phones and shouting users (voices)
  panic: {
    lines: ["C'est pour le 4 !", "Le 4 ! Pas le 5 ! Le 4 !", "On est le combien aujourd'hui ? Ah, le 2.", "Ligny rappelle, encore !", "C'est toujours pour le 4 ?", "Finalement on avait tout le temps…"],
    rings: ["bell", "desk", "busy", "dtmf", "fax"],
  },
  scrollSpeed: 52,
  bg: {
    floorType: 'entrepot',   // sol réel (voir FLOORS dans engine.html)
    floor: '#FAF5F7', floorAlt: '#EFE6F2',
    corridor: '#E8F3FA', line: '#FBC303',
    plan: [['rangee', 'calendrier'], ['rails', 'rangee'], ['rack', 'chariots'], ['rangee', 'rails'], ['chariots', 'rangee'], ['rails', 'rack']],
    props: {
      // Salle des machines : deux rangées de lave-linge industriels (vus de dessus : couvercle-hublot)
      rangee(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'tile', name: 'SALLE DES MACHINES', col: h.C.prune, top: 12, h: 206 });
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 3; c++) {
            const mx = x + 12 + c * 52, my = y + 30 + r * 96;
            g.fillStyle = 'rgba(0,0,0,.2)'; h.rr(mx + 3, my + 4, 48, 80, 6); g.fill();
            g.fillStyle = '#F4F5F7'; g.strokeStyle = '#8A8F99'; g.lineWidth = 2; h.rr(mx, my, 48, 80, 6); g.fill(); g.stroke();
            g.fillStyle = '#D9DCE1'; g.fillRect(mx + 2, my + 2, 44, 14);                                   // bandeau de commandes
            g.fillStyle = '#FBC303'; g.fillRect(mx + 6, my + 6, 14, 5);
            g.fillStyle = '#CC3366'; g.beginPath(); g.arc(mx + 36, my + 9, 3.5, 0, h.TAU); g.fill();
            g.fillStyle = '#CFE8F7'; g.strokeStyle = '#7C828C'; g.lineWidth = 3;
            g.beginPath(); g.arc(mx + 24, my + 48, 18, 0, h.TAU); g.fill(); g.stroke();                     // hublot
            g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.beginPath(); g.arc(mx + 24, my + 48, 12, 3.6, 4.7); g.stroke();
            if ((r + c) % 2 === 0) h.em('🧦', mx + 24, my + 50, 13);
          }
        }
      },
      // Rails de linge : portants avec cintres, vus d'en haut
      rails(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.roomFloor(x + 2, y + 10, 172, 204, 'vinyl');
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        plate('RAILS DE LINGE', x + 88, y + 24, h.C.prune, 10);
        for (let r = 0; r < 3; r++) {
          const ry = y + 62 + r * 58;
          g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 12, ry + 3, 156, 4);
          for (let i = 0; i < 7; i++) {                                                                       // vêtements sur cintres
            const hx = x + 20 + i * 23, col = ['#FBC303', '#CC3366', '#973A73', '#CFE8F7', '#fff', '#F7C6D9'][(i + r * 2) % 6];
            g.fillStyle = 'rgba(0,0,0,.18)'; h.rr(hx - 7, ry - 15, 18, 34, 4); g.fill();
            g.fillStyle = col; g.strokeStyle = 'rgba(80,40,70,.5)'; g.lineWidth = 1.5; h.rr(hx - 9, ry - 17, 18, 34, 4); g.fill(); g.stroke();
          }
          g.fillStyle = '#8A8F99'; g.fillRect(x + 8, ry - 2, 164, 4);                                       // la barre du portant
          g.fillStyle = '#5A5F6A'; g.fillRect(x + 6, ry - 6, 6, 12); g.fillRect(x + 168, ry - 6, 6, 12);
        }
      },
      // Le local de la baie réseau
      rack(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'tech', name: 'BAIE RÉSEAU', col: '#3B3F48', windows: false, w: 128, dx: 24 });
        h.rack(x + 40, y + 30, 40, 150); h.rack(x + 88, y + 30, 40, 150);
        g.strokeStyle = '#CC3366'; g.lineWidth = 3;                                                          // câbles qui pendent
        g.beginPath(); g.moveTo(x + 120, y + 150); g.bezierCurveTo(x + 150, y + 170, x + 120, y + 195, x + 140, y + 200); g.stroke();
        g.strokeStyle = '#FBC303';
        g.beginPath(); g.moveTo(x + 76, y + 170); g.bezierCurveTo(x + 60, y + 196, x + 110, y + 186, x + 96, y + 202); g.stroke();
        h.em('📶', x + 14, y + 40, 18);
      },
      // Chariots à linge (bacs à roulettes vus de dessus)
      chariots(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        plate('CHARIOTS', x + 88, y + 18, h.C.prune, 10);
        for (let i = 0; i < 2; i++) {
          const cx = x + 6 + i * 88, cy = y + 40 + i * 24;
          g.fillStyle = 'rgba(0,0,0,.22)'; h.rr(cx + 4, cy + 6, 76, 100, 8); g.fill();
          g.fillStyle = '#333'; for (const [wx, wy] of [[6, 6], [70, 6], [6, 94], [70, 94]]) { g.beginPath(); g.arc(cx + wx, cy + wy, 5, 0, h.TAU); g.fill(); }   // roulettes
          g.fillStyle = '#7BA7C9'; g.strokeStyle = '#4F7A9C'; g.lineWidth = 3; h.rr(cx, cy, 76, 100, 8); g.fill(); g.stroke();   // bac
          g.fillStyle = '#EDE8E2'; h.rr(cx + 6, cy + 6, 64, 88, 6); g.fill();                                // le linge dedans
          g.fillStyle = '#F7C6D9'; g.beginPath(); g.ellipse(cx + 26, cy + 30, 16, 10, 0.4, 0, h.TAU); g.fill();
          g.fillStyle = '#CFE8F7'; g.beginPath(); g.ellipse(cx + 48, cy + 62, 18, 11, -0.5, 0, h.TAU); g.fill();
          h.em('🧺', cx + 38, cy + 50, 28); h.em('🧦', cx + 18, cy + 80, 14);
          g.fillStyle = '#5A5F6A'; g.fillRect(cx + 20, cy - 6, 36, 5);                                       // poignée
        }
      },
      // Le bureau de l'atelier, avec le grand planning : « LE 4 !!! » entouré en rouge
      calendrier(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'warm', name: 'BUREAU D’ATELIER', col: h.C.prune });
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 18, y + 22, 146, 132);
        g.fillStyle = '#fff'; g.strokeStyle = '#973A73'; g.lineWidth = 2.5; h.rr(x + 14, y + 18, 146, 132, 6); g.fill(); g.stroke();   // planning au mur
        g.fillStyle = '#973A73'; g.fillRect(x + 14, y + 18, 146, 20);
        h.label('PLANNING', x + 87, y + 28, '#fff', 12);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
          const n = r * 7 + c + 1, cx = x + 26 + c * 20, cy = y + 50 + r * 18;
          g.strokeStyle = '#eadde6'; g.lineWidth = 1; g.strokeRect(cx - 9, cy - 8, 18, 16);
          h.label(String(n), cx, cy, n === 4 ? '#E03030' : '#888', 9);
        }
        g.strokeStyle = '#E03030'; g.lineWidth = 3.5;                                                        // cercle rouge autour du 4
        g.beginPath(); g.ellipse(x + 26 + 3 * 20, y + 50, 14, 12, -0.2, 0, h.TAU); g.stroke();
        g.beginPath(); g.ellipse(x + 26 + 3 * 20, y + 50, 16, 10, 0.3, 0.5, 5.2); g.stroke();
        h.label('LE 4 !!!', x + 87, y + 136, '#E03030', 18);
        h.desk(x + 50, y + 162, false);
        h.label('(c’est URGENT)', x + 87, y + 230, '#CC3366', 10);
      },
    },
    signs: [['BLANCHISSERIE LIGNY', 110], ['LIVRAISON →', 480, '#CC3366'], ['PRÊT POUR LE 4 !', 800], ['↑ TRIAGE DU LINGE', 1130, '#CC3366']],
  },
  music: {
    bpm: 132, swing: 0,
    lead: HDS.api.N(`A4 . C5 . E5 . C5 . A4 . C5 . E5 . G5 .
                     F4 . A4 . C5 . A4 . F4 . A4 . C5 . E5 .
                     G4 . B4 . D5 . B4 . G4 . B4 . D5 . F5 .
                     E5 . D5 . C5 . B4 . A4 . . . A4 . . .`),
    bass: HDS.api.N(`A2 . A3 . A2 . A3 . A2 . A3 . A2 . A3 .
                     F2 . F3 . F2 . F3 . F2 . F3 . F2 . F3 .
                     G2 . G3 . G2 . G3 . G2 . G3 . G2 . G3 .
                     E2 . E3 . E2 . E3 . E2 . E3 . E2 . E3 .`),
    arp: HDS.api.riff(['A4', 'C5', 'E5', 'C5'], [0, 3, 7, 3]).map((n, i) => i % 4 === 2 ? n : null),
    drums: HDS.api.Dr(`k . h . s . h k k . h . s . h h`),
    leadType: 'square', leadVol: 0.07, bassType: 'triangle', bassVol: 0.3, arpType: 'square', arpVol: 0.03,
  },
  bossMusic: 'boss',
  enemies: {
    lavelinge: {
      name: 'Le Lave-linge', em: '🌀', hp: 7, size: 50, score: 400, col: '#6FA8D6', atk: 'goutte', cd: [1.8, 2.6],
      noChair: true, spin: 5, voice: 0.7,
      say: ['« Cycle coton : 3 h 40. Pour le 4, ça passe ? »', '« Je tourne, moi, je tourne ! »', '« Pas de panique… glou glou »',
        '« Programme : STRESS INTENSIF »', '« Tambour battant ! »'],
      kill: ['Essoré ✔', 'Cycle interrompu', 'Glou… plouf'],
    },
    chaussette: {
      name: 'La Chaussette Solitaire', em: '🧦', hp: 1, size: 34, score: 80, col: '#F7C6D9', atk: null, noChair: true, spin: 6, voice: 1.4,
      say: ['« Je cherche ma jumelle ! »', '« Elle était là, je le jure ! »', '« Orpheline, mais pressée ! »', '« Je fonce ! »'],
      kill: ['Dépareillée', 'Plus qu’une…', 'Perdue de vue'],
    },
    chariot: {
      name: 'Le Chariot Fou', em: '🛒', hp: 16, size: 54, score: 800, col: '#973A73', atk: 'linge', cd: [2.0, 2.8], tough: true,
      noChair: true, voice: 0.6,
      say: ['« Une roue qui grince, c’est un ticket ? »', '« Je roule pour le 4 ! »', '« 300 kilos de draps, au calme »',
        '« Attention, ça freine pas ! »', '« Je suis chargé comme un jeudi ! »'],
      kill: ['Livraison reportée', 'Chargement terminé', 'Roue libre'],
    },
    etiqueteuse: {
      name: "L'Étiqueteuse RFID", em: '🏷️', hp: 3, size: 40, score: 200, col: '#FBC303', atk: 'etiquette', cd: [1.4, 2.0],
      noChair: true, voice: 1.2, spin: 1.2,
      say: ['« Je scanne… tout. Même ta veste. »', '« Étiquette n° 4 000 000 ! »', '« Code-barres illisible. Comme d’hab. »',
        '« Je colle, donc je suis »', '« Bip. Bip. Bip. Bip. »'],
      kill: ['Étiquette décollée', 'Plus de rouleau', 'Bip final'],
    },
    pointeuse: {
      name: 'La Pointeuse Badge', em: '💳', hp: 4, size: 42, score: 250, col: '#CC3366', atk: 'pointage', cd: [1.9, 2.7],
      noChair: true, voice: 0.9,
      say: ['« Badge non reconnu. Réessayez. »', '« Il est 8h12. Je note tout. »', '« Bip ! Accès… quasi accordé »',
        '« Passez votre badge, pas votre carte vitale ! »'],
      kill: ['Badge expiré', 'Pointage clos', 'Accès refusé (à moi)'],
    },
  },
  attacks: {
    goutte(e, api) {
      api.fan(e.x, e.y + 14, Math.PI / 2, 3, 0.55, 150, '💧', 20);
      api.SFX.whoosh();
    },
    linge(e, api) {
      api.fan(e.x, e.y + 16, api.aim(e.x, e.y), 5, 0.9, 160, '🧺', 22);
      api.SFX.printer();
    },
    etiquette(e, api) {
      api.eShot(e.x, e.y + 12, api.aim(e.x, e.y), 215, '🔖', 20);
      api.eShot(e.x, e.y + 12, api.aim(e.x, e.y) + 0.3, 215, '🔖', 20);
      api.eShot(e.x, e.y + 12, api.aim(e.x, e.y) - 0.3, 215, '🔖', 20);
      api.SFX.ticket();
    },
    pointage(e, api) {
      api.eShot(e.x, e.y + 12, api.aim(e.x, e.y), 125, '⏱️', 22, { homing: true });
      api.SFX.ring();
    },
  },
  killLines: ['Rincé !', 'Essoré ✔', 'Séchage express', 'Repassé !', 'Plié en quatre', 'Au linge sale !', 'Prêt pour le 4 !'],
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('MERCREDI 8H00', 'Blanchisserie de Ligny : prête « POUR LE 4 » !'));
    at(3,  () => line('chaussette', 5, 'down', { vy: 125 }));
    at(6,  () => stream('chaussette', 6, 'L', 90, 0.3, 'swoop'));
    at(9,  () => { spawn('lavelinge', 130, -40, 'hover', { ty: 160, stay: 6 }); spawn('lavelinge', 350, -70, 'hover', { ty: 200, stay: 6 }); });
    at(13, () => stream('etiqueteuse', 5, 'R', 110, 0.5, 'swoop'));
    at(17, () => banner('J-?? — 8H50', 'Il faut être prêt POUR LE 4 !'));
    at(19, () => stream('chaussette', 6, 'T', 0, 0.4, 'kamikaze'));
    at(22, () => { spawn('pointeuse', 110, -40, 'hover', { ty: 150, stay: 7 }); spawn('pointeuse', 370, -40, 'hover', { ty: 190, stay: 7, drop: 'weapon' }); });
    at(26, () => vform('chaussette', 7, 'down', { vy: 115 }));
    at(30, () => stream('etiqueteuse', 5, 'L', 70, 0.5, 'swoop'));
    at(33, () => spawn('chariot', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'battery' }));
    at(37, () => stream('chaussette', 5, 'R', 140, 0.35, 'swoop'));
    at(40, () => { for (let i = 0; i < 4; i++) spawn('lavelinge', 70 + i * 113, -40 - (i % 2) * 50, 'dive', { ty: 150 + (i % 2) * 40 }); });
    at(44, () => banner('J-?? — 10H15', '« On n’aura JAMAIS le temps ! »'));
    at(46, () => loopWave('pointeuse', 4, 'L'));
    at(49, () => loopWave('etiqueteuse', 4, 'R'));
    at(52, () => stream('chaussette', 8, 'T', 0, 0.3, 'kamikaze'));
    at(55, () => { spawn('chariot', 120, -60, 'hover', { ty: 140, stay: 8, drop: 'weapon' }); spawn('lavelinge', 370, -60, 'hover', { ty: 180, stay: 8, drop: 'bomb' }); });
    at(59, () => line('etiqueteuse', 5, 'sine', { vy: 85 }));
    at(62, () => stream('pointeuse', 5, 'R', 100, 0.45, 'swoop'));
    at(65, () => banner('J-?? — 11H20', 'Réseau, badgeuse, étiqueteuse, Wi-Fi…'));
    at(67, () => vform('lavelinge', 5, 'down', { vy: 75 }));
    at(70, () => stream('chaussette', 10, 'T', 0, 0.25, 'kamikaze'));
    at(73, () => { spawn('chariot', 140, -60, 'hover', { ty: 150, stay: 7 }); spawn('chariot', 340, -60, 'hover', { ty: 190, stay: 7, drop: 'life' }); });
    at(77, () => { stream('etiqueteuse', 6, 'L', 70, 0.3, 'swoop'); stream('pointeuse', 6, 'R', 150, 0.3, 'swoop'); });
    at(81, () => { for (let i = 0; i < 5; i++) spawn('lavelinge', 60 + i * 90, -40 - (i % 2) * 50, 'dive', { ty: 150 + (i % 2) * 40 }); });
    at(85, () => { line('chaussette', 8, 'down', { vy: 150 }); spawn('pointeuse', W / 2, -50, 'hover', { ty: 200, stay: 4, drop: 'coffee' }); });
  },
  warning: ['⚠ ESSORAGE IMMINENT ⚠', 'La Super-Essoreuse 3000 démarre : 1400 tours !'],
  boss: {
    name: 'LA SUPER-ESSOREUSE 3000',
    quote: 'POUR LE 4 !!!',
    intro: ['LA SUPER-ESSOREUSE 3000', '« Le 4 ! Le 4 ! Tout doit tourner POUR LE 4 ! »'],
    firstSay: 'Cycle intensif lancé : prêt pour le 4 !',
    hp: 480,
    y: 150,
    hit: { w: 140, top: 75, bottom: 85 },
    turrets: [[-105, 50], [105, 50]],
    draw(ctx, b, api) {
      const C = api.C, TAU = api.TAU, ph = b.phase - 1;
      const spin = [3, 7.5, 15][ph];
      const rot = b.t * spin;
      const dying = b.dying > 0;
      const jit = ph === 2 && !dying ? Math.sin(b.t * 40) * 2.2 : 0;
      ctx.save();
      ctx.translate(jit, 0);
      // ombre
      ctx.fillStyle = 'rgba(51,51,51,.18)';
      ctx.beginPath(); ctx.ellipse(18, 88, 150, 24, 0, 0, TAU); ctx.fill();
      // caisson
      ctx.fillStyle = '#fff'; ctx.strokeStyle = C.prune; ctx.lineWidth = 5;
      api.rr(-150, -82, 300, 170, 24); ctx.fill(); ctx.stroke();
      // bandeau de commandes
      ctx.fillStyle = C.prune; api.rr(-150, -82, 300, 34, 22); ctx.fill();
      ctx.fillRect(-150, -62, 300, 14);
      // tiroirs à lessive (tourelles)
      for (const sd of [-1, 1]) {
        ctx.fillStyle = ph === 2 ? C.rose : C.jaune; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sd * 105, 50, 24, 0, TAU); ctx.fill(); ctx.stroke();
        api.emoji('💧', sd * 105, 50, 26);
      }
      // cadran
      ctx.save(); ctx.translate(-118, -65); ctx.rotate(rot * 0.4);
      ctx.fillStyle = C.jaune; ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -10); ctx.stroke();
      ctx.restore();
      // afficheur
      ctx.fillStyle = '#222'; api.rr(-90, -77, 112, 24, 5); ctx.fill();
      const lab = dying ? 'TERMINÉ' : ['1400 TOURS', '1400 TOURS !', '1400 TOURS !!!'][ph];
      const blink = ph >= 1 && Math.floor(b.t * (ph === 2 ? 10 : 5)) % 2 === 0;
      api.txt(lab, -34, -65, 13, blink ? '#FF6B8F' : '#FBC303', { align: 'center' });
      api.txt('POUR LE 4', 82, -65, 12, '#FBC303', { align: 'center' });
      // hublot
      ctx.fillStyle = '#E4E4EC'; ctx.strokeStyle = C.prune2; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 18, 66, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 18, 58, 0, TAU); ctx.clip();
      ctx.fillStyle = ph === 2 ? '#8FC3E8' : '#B9DDF2'; ctx.fillRect(-60, -42, 120, 120);
      // tambour tournant : chaussettes et vagues
      ctx.save(); ctx.translate(0, 18); ctx.rotate(rot);
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 5;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * TAU / 4) * 60, Math.sin(i * TAU / 4) * 60); ctx.stroke(); }
      const socks = ['🧦', '🧦', '🧦', '👕'];
      for (let i = 0; i < 4; i++) {
        const a = i * TAU / 4 + 0.7;
        api.emoji(socks[i], Math.cos(a) * 34, Math.sin(a) * 34, 28, -rot * 0.5 + i);
      }
      api.emoji('🧦', 0, 0, 24, rot * 1.7);
      ctx.restore();
      ctx.restore();
      // reflet vitre
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 18, 49, 3.7, 4.6); ctx.stroke();
      if (dying) {
        ctx.strokeStyle = '#555'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-20, -20); ctx.lineTo(0, 15); ctx.lineTo(25, 0); ctx.moveTo(0, 15); ctx.lineTo(-8, 55); ctx.stroke();
      }
      // petits pieds
      ctx.fillStyle = C.prune2; api.rr(-130, 84, 40, 10, 4); ctx.fill(); api.rr(90, 84, 40, 10, 4); ctx.fill();
      ctx.restore();
    },
    says: ['Le 4 ! Il faut tout installer POUR LE 4 !', 'Réseau, badgeuse, Wi-Fi : tout en même temps !',
      'On n’a JAMAIS le temps ! Tournez plus vite !', 'Qui a mis un jean avec les rivets ? Aïe !',
      'Je tourne, je tourne, je ne sais plus pourquoi !', 'Où est l’autre chaussette ? JE LA CHERCHE DEPUIS 1998 !',
      'Le planning est rouge ! Même le calendrier panique !', 'Pas le temps de dormir : J-?? !'],
    phaseLines: [null,
      ['PHASE 2', '« Tambour à 800 tours : on accélère ! »', 'Plus vite ! Le 4 approche !'],
      ['PHASE 3', '« ESSORAGE 1400 TOURS !!! »', 'JE DÉCOLLE ! POUR LE 4 !!!']],
    phases: [
      [{ type: 'fan', em: '🧦', n: 5, spread: 0.9, speed: 160, cd: 1.6, sfx: 'whoosh' },
       { type: 'rain', em: '💧', n: 9, speed: 150, cd: 1.7, sfx: 'whoosh' },
       { type: 'burst', em: '🧦', n: 4, speed: 240, cd: 1.7 }],
      [{ type: 'spiral', em: '🧦', dur: 1.8, rate: 0.07, arms: 3, step: 0.3, speed: 140, cd: 2.2 },
       { type: 'rain', em: '💧', n: 13, speed: 170, cd: 1.5, sfx: 'whoosh' },
       { type: 'custom', fn(b, api) {
         api.bossSay('ESSORAGE EN COURS !');
         for (let i = 0; i < 24; i++) {
           api.after(i * 0.06, () => {
             if (!api.boss || api.boss.dying > 0) return;
             const a = i * 0.55;
             api.eShot(api.boss.x, api.boss.y + 18, a, 150, '🧦', 20);
             api.eShot(api.boss.x, api.boss.y + 18, a + Math.PI, 150, '🧦', 20);
           });
         }
         api.SFX.alarm();
         return 3;
       } },
       { type: 'ring', from: 'turrets', em: '💧', n: 10, speed: 125, cd: 1.7 }],
      [{ type: 'beam', label: 'ESSORAGE 1400 TOURS', em: '🌀', say: 'ESSORAGE 1400 TOURS !!!', cd: 1 },
       { type: 'spiral', em: '🧦', dur: 2.2, rate: 0.05, arms: 3, step: 0.4, speed: 150, cd: 2.2 },
       { type: 'rain', em: '💧', n: 15, speed: 185, cd: 1.3 },
       { type: 'custom', fn(b, api) {
         for (let k = 0; k < 3; k++) {
           api.after(k * 0.5, () => {
             if (!api.boss || api.boss.dying > 0) return;
             for (let i = 0; i < 16; i++) api.eShot(api.boss.x, api.boss.y + 18, i / 16 * api.TAU + k * 0.2, 130 + k * 25, '🧦', 20);
           });
         }
         api.SFX.boom();
         return 2.2;
       } },
       { type: 'fan', em: '💧', n: 11, spread: 1.6, speed: 200, size: 20, cd: 1.3 }],
    ],
    summon: { type: 'chaussette', from: 2, every: [7, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Le 4… du mois PROCHAIN ? Ah. On avait le temps alors.',
    clear: ['PRÊT AVEC 27 JOURS D’AVANCE ✔', 'Le 4, c’était le mois prochain. Ça se fête.'],
    bonus: 20000,
  },
  report: {
    headline: 'Prêt avec 27 jours d’avance 😅',
    rows: [['Cause racine', '« Pour le 4 » (du mois prochain)'], ['Solution appliquée', 'Regarder le calendrier'], ['Temps de résolution', '4 h de panique, 27 j de marge']],
    stars: 5,
    quote: '« Bon. On prend un café, alors ? »',
  },
});
