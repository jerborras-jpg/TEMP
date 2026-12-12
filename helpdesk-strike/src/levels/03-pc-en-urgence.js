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
      cartons(g, x, y, h) {
        const boxes = [[8, 120, 70, 60], [84, 130, 62, 50], [30, 62, 66, 58], [110, 74, 56, 56], [60, 4, 72, 56]];
        boxes.forEach(([bx, by, bw, bh]) => {
          g.fillStyle = 'rgba(51,51,51,.1)'; h.rr(x + bx + 4, y + by + 6, bw, bh, 4); g.fill();
          g.fillStyle = '#E3C79B'; g.strokeStyle = '#B8864B'; g.lineWidth = 2; h.rr(x + bx, y + by, bw, bh, 4); g.fill(); g.stroke();
          g.fillStyle = 'rgba(251,195,3,.75)'; g.fillRect(x + bx + bw / 2 - 6, y + by, 12, bh);
          h.label('FRAGILE', x + bx + bw / 2, y + by + bh - 10, '#973A73', 7);
        });
        for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(255,255,255,.95)'; g.strokeStyle = 'rgba(51,51,51,.12)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x + 6 + h.R() * 160, y + 150 + h.R() * 66, 5, 3, h.R() * 3, 0, h.TAU); g.fill(); g.stroke(); }
        h.em('📦', x + 150, y + 200, 22);
        h.label('LIVRAISON : 8 COLIS', x + 88, y + 214, '#973A73', 9);
      },
      master(g, x, y, h) {
        g.fillStyle = '#fff'; g.strokeStyle = '#973A73'; g.lineWidth = 2; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.stroke();
        h.label('BANC DE CLONAGE', x + 88, y + 28, h.C.prune, 10);
        for (let i = 0; i < 4; i++) {
          const mx = x + 10 + (i % 2) * 82, my = y + 44 + Math.floor(i / 2) * 70, pc = [100, 99, 37, 12][i];
          g.fillStyle = '#333'; h.rr(mx, my, 74, 46, 5); g.fill();
          g.fillStyle = '#2F6FE0'; g.fillRect(mx + 4, my + 4, 66, 38);
          g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(mx + 9, my + 28, 56, 6);
          g.fillStyle = '#FBC303'; g.fillRect(mx + 9, my + 28, 56 * pc / 100, 6);
          h.em(i === 0 ? '✔' : '⏳', mx + 37, my + 16, 13);
          g.fillStyle = '#555'; g.fillRect(mx + 30, my + 46, 14, 8); g.fillRect(mx + 22, my + 54, 30, 4);
        }
        h.em('💾', x + 20, y + 192, 16); h.em('🖱️', x + 156, y + 190, 15);
        h.label('MASTER v14_FINAL_vrai', x + 88, y + 196, '#CC3366', 8);
      },
      stock(g, x, y, h) {
        g.fillStyle = '#F3E5EE'; g.strokeStyle = '#973A73'; g.lineWidth = 2; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.stroke();
        h.label('STOCK PC & ÉCRANS', x + 88, y + 28, h.C.prune, 10);
        for (let r = 0; r < 3; r++) {
          g.fillStyle = '#C9A57A'; g.fillRect(x + 8, y + 74 + r * 58, 160, 5);
          for (let i = 0; i < 4; i++) {
            g.fillStyle = '#fff'; g.strokeStyle = '#973A73'; g.lineWidth = 1.5; h.rr(x + 12 + i * 39, y + 40 + r * 58, 34, 34, 3); g.fill(); g.stroke();
            h.em(r === 2 && i === 3 ? '❓' : '🖥️', x + 29 + i * 39, y + 57 + r * 58, 18);
          }
        }
        h.label('CÂBLES : 0 (cherchez)', x + 88, y + 204, '#CC3366', 8);
      },
      bureaux(g, x, y, h) {
        g.fillStyle = '#FFF9E3'; g.strokeStyle = '#FBC303'; g.lineWidth = 2; h.rr(x, y + 10, 176, 200, 10); g.fill(); g.stroke();
        h.label('8 BUREAUX VIDES', x + 88, y + 28, h.C.prune, 10);
        for (let i = 0; i < 4; i++) {
          h.desk(x + 4 + (i % 2) * 86, y + 44 + Math.floor(i / 2) * 76, i % 2 === 1);
          g.fillStyle = '#FBC303'; g.fillRect(x + 28 + (i % 2) * 86, y + 36 + Math.floor(i / 2) * 76, 24, 12);
          h.label('?', x + 40 + (i % 2) * 86, y + 43 + Math.floor(i / 2) * 76, '#973A73', 9);
        }
        h.label('« BIENVENUE ! » (à imprimer)', x + 88, y + 200, '#CC3366', 8);
      },
    },
  },
  music: {
    bpm: 152, swing: 0,
    lead: HDS.api.N(`E5 . . G5 . B5 . G5 . E5 . . D5 . E5 .
                     C5 . . E5 . G5 . E5 . C5 . . B4 . C5 .
                     D5 . . F#5 . A5 . F#5 . D5 . . C5 . D5 .
                     B4 . . D5 . F#5 . D5 . B4 . . A4 . B4 .`),
    bass: HDS.api.riff(['E2', 'C2', 'D2', 'B1'], [0, 0, 12, 0, 0, 12, 0, 0, 0, 0, 12, 0, 0, 12, 7, 0]),
    arp: HDS.api.riff(['E4', 'G4', 'A4', 'F#4'], [0, 7, 12, 7]).map((n, i) => i % 4 === 1 ? n : null),
    drums: HDS.api.Dr(`k . h . s . h k k . h . s . h h`),
    leadType: 'square', leadVol: 0.07, bassType: 'triangle', bassVol: 0.3, arpType: 'square', arpVol: 0.03,
  },
  bossMusic: 'boss',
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
    y: 150,
    hit: { w: 148, top: 76, bottom: 92 },
    turrets: [[-128, 60], [128, 60]],
    mouthY: 70,
    draw(ctx, b, api) {
      const ph = b.phase, dying = b.dying > 0, t = b.t, rr = api.rr;
      ctx.fillStyle = 'rgba(51,51,51,.18)';
      ctx.beginPath(); ctx.ellipse(18, 100, 150, 24, 0, 0, Math.PI * 2); ctx.fill();
      // pied
      ctx.fillStyle = '#7A2F5C'; ctx.beginPath(); ctx.moveTo(-26, 76); ctx.lineTo(26, 76); ctx.lineTo(40, 98); ctx.lineTo(-40, 98); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#973A73'; rr(-62, 94, 124, 10, 5); ctx.fill();
      // cadre
      ctx.fillStyle = ph === 3 ? '#B02A5C' : '#973A73'; ctx.strokeStyle = '#FBC303'; ctx.lineWidth = 4;
      rr(-150, -76, 300, 154, 16); ctx.fill(); ctx.stroke();
      // écran
      ctx.fillStyle = dying ? '#FFF4CF' : (ph === 3 ? '#1E2A55' : '#2F6FE0');
      rr(-138, -64, 276, 124, 8); ctx.fill();
      // valeur de la barre
      let v;
      if (dying) v = 100;
      else if (ph === 1) v = 99;
      else if (ph === 2) v = 12 + ((t * 1.1) % 5);
      else v = 62 - ((t * 9) % 62);
      const pct = dying ? 100 : (ph === 1 ? (Math.floor(t * 2) % 7 === 6 ? 98 : 99) : Math.round(v));
      // spinner
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2 + (ph === 3 ? -t * 5 : t * 5);
        ctx.fillStyle = `rgba(255,255,255,${0.15 + 0.85 * (i / 8)})`;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 13, -38 + Math.sin(a) * 13, 3, 0, Math.PI * 2); ctx.fill();
      }
      const fg = dying ? '#973A73' : '#fff';
      const titles = ['Préparation de Windows', 'Préparation de Windows (reprise)', 'Annulation des modifications'];
      const subs = ['Ne pas éteindre votre ordinateur', 'Retour à 12 % : c’est normal', 'Ne touchez à rien. SURTOUT pas.'];
      api.txt(dying ? 'Bienvenue !' : titles[ph - 1], 0, -14, 13, fg, { stroke: false });
      api.txt(dying ? 'Tout est à jour. Presque.' : subs[ph - 1], 0, 2, 9, fg, { stroke: false });
      // barre de progression
      ctx.fillStyle = 'rgba(255,255,255,.28)'; rr(-108, 16, 216, 16, 8); ctx.fill();
      ctx.fillStyle = ph === 3 ? '#FF5A8A' : '#FBC303'; rr(-108, 16, Math.max(10, 216 * v / 100), 16, 8); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; rr(-108, 16, 216, 16, 8); ctx.stroke();
      api.txt(pct + ' %', 0, 46, 15, fg, { stroke: false });
      // sablier / tourelles
      for (const sd of [-1, 1]) {
        ctx.fillStyle = '#FBC303'; ctx.beginPath(); ctx.arc(sd * 128, 60, 17, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
        api.emoji(ph === 3 ? '🔄' : '⏳', sd * 128, 60, 22, ph === 3 ? -t * 3 : 0);
      }
      // post-it sur le cadre
      ctx.save(); ctx.translate(112, -76); ctx.rotate(0.15);
      ctx.fillStyle = '#FBC303'; ctx.fillRect(-26, -4, 52, 30);
      api.txt('NE PAS', 0, 6, 8, '#333', { stroke: false }); api.txt('ÉTEINDRE', 0, 17, 8, '#333', { stroke: false });
      ctx.restore();
      // visage de secours dans le coin : l'emoji de l'humeur
      api.emoji(dying ? '🥳' : (ph === 1 ? '😐' : ph === 2 ? '😬' : '😱'), -118, -48, 24);
    },
    move(b, dt) { b.mt += dt; b.tx = 240 + Math.sin(b.mt * (b.phase === 1 ? 0.5 : 0.7)) * (b.phase === 1 ? 70 : b.phase === 2 ? 80 : 88); b.x += (b.tx - b.x) * Math.min(1, dt * 2); },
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
