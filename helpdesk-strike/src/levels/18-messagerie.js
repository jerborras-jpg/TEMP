/* Niveau 18 — Le serveur de messagerie : boîte pleine */
/* Attaque originale « RÉPONDRE À TOUS » : une enveloppe qui se divise en deux, puis en deux encore */
function mailShot(api, x, y, a, sp, size, split) {
  const s = api.eShot(x, y, a, sp, '✉️', size);
  s.split = split; s.bs = sp; return s;
}
function repondreATous(b, api) {
  for (let i = 0; i < 3; i++) mailShot(api, b.x + (i - 1) * 40, b.y + 60, Math.PI / 2 + (i - 1) * 0.55, 125, 26, 0.9 + i * 0.1);
  api.SFX.mail(); api.bossSay('RÉPONDRE À TOUS !');
  return 2.4;
}
/* Attaque originale « PIÈCE JOINTE » : un gros fichier lent qui éclate en 6 petits */
function pieceJointe(b, api) {
  const s = api.eShot(b.x, b.y + 60, api.aim(b.x, b.y + 60), 85, '📎', 34, { spin: 2 });
  s.boom = 1.5;
  api.SFX.printer();
  return 2.2;
}
/* caption painted flat on the room floor (stays sharp under the relief of the furniture), with a light outline */
function floorLabel(h, s, x, y, col, size = 9) {
  const g = h.floorG; g.save(); g.font = '800 ' + size + 'px ' + h.F_UI; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
HDS.registerLevel({
  id: 18,
  name: 'Le serveur de messagerie : boîte pleine',
  clock: { day: 'VEN', from: 9 * 60 + 5, to: 11 * 60 + 40 },
  bossAt: 96,
  panic: {
    lines: ['Ma boîte est pleine !', 'Je ne reçois plus rien !', "J'ai répondu à tous, pardon !", 'Mon mail est parti à 800 personnes !', 'Où est passée ma pièce jointe ?', 'Pouvez-vous rappeler le message ?'],
    rings: ['notif', 'bell', 'desk', 'mobile', 'vibrate', 'dtmf', 'hold'],
    people: ['👩‍💼', '🧑‍💼', '👨‍💻', '👩‍💻'],
  },
  scrollSpeed: 58,
  bg: {
    floor: '#F8F6FB', floorAlt: '#EEE8F5',
    corridor: '#FFF1D0', line: '#FBC303',
    plan: [['casiers', 'file'], ['quota', 'casiers'], ['file', 'spam'], ['relais', 'quota'], ['casiers', 'file'], ['spam', 'relais']],
    props: {
      casiers(g, x, y, h) {
        h.room(x, y, { floor: 'vinyl', name: 'BOÎTES AUX LETTRES', col: h.C.prune });
        h.table(x + 88, y + 196, 120, 18, 'rect', '#D7D2C8');   // sorting counter
        g.fillStyle = 'rgba(0,0,0,.2)'; h.rr(x + 9, y + 31, 162, 172, 4); g.fill();
        g.fillStyle = '#9AA3B2'; h.rr(x + 6, y + 28, 164, 172, 4); g.fill();   // the metal pigeon-hole unit
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
          const bx = x + 10 + c * 40, by = y + 32 + r * 40, full = h.R() < 0.4;
          g.fillStyle = full ? '#FBE6EF' : '#fff'; h.rr(bx, by, 36, 36, 4); g.fill();
          g.strokeStyle = full ? h.C.rose : '#B7BED0'; g.lineWidth = 2; g.stroke();
          g.fillStyle = full ? h.C.rose : '#8B93AA'; g.fillRect(bx + 8, by + 6, 20, 3);
          if (full) h.em('✉️', bx + 18, by + 25, 14);
        }
      },
      file(g, x, y, h) {
        h.room(x, y, { floor: 'vinyl', name: 'FILE D’ATTENTE', col: h.C.prune });
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 10, y + 94, 160, 36); g.fillStyle = '#5C6370'; g.fillRect(x + 8, y + 92, 160, 34);   // the conveyor
        h.cabinet(x + 14, y + 30, 40, 22); h.plant(x + 152, y + 40, 0.9);
        g.fillStyle = '#E9E3F2'; g.fillRect(x + 8, y + 110, 160, 16);
        g.fillStyle = '#C9BEDD'; for (let i = 0; i < 8; i++) g.fillRect(x + 10 + i * 20, y + 126, 8, 4);
        for (let i = 0; i < 6; i++) h.em('✉️', x + 24 + i * 25, y + 104 + (i % 2) * 2, 20);
        h.em('📬', x + 88, y + 62, 30);
        floorLabel(h, '1 842 messages en attente', x + 88, y + 160, h.C.rose, 9);
        floorLabel(h, '(ils arrivent. lentement.)', x + 88, y + 176, h.C.texte, 8);
      },
      quota(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'QUOTA DE BOÎTE', col: h.C.prune });
        g.fillStyle = '#F4F4F6'; h.rr(x + 12, y + 32, 152, 146, 4); g.fill();   // the whiteboard
        const rows = [['Compta', 0.98], ['Direction', 0.995], ['Accueil', 0.6], ['Atelier', 0.35]];
        rows.forEach((r, i) => {
          const by = y + 50 + i * 36;
          h.label(r[0], x + 40, by + 6, h.C.texte, 9);
          g.fillStyle = '#EEE8F5'; h.rr(x + 76, by - 2, 88, 16, 5); g.fill();
          g.fillStyle = r[1] > 0.9 ? h.C.rose : '#3DDC84'; h.rr(x + 76, by - 2, 88 * r[1], 16, 5); g.fill();
          h.label(Math.round(r[1] * 100) + ' %', x + 120, by + 6, '#fff', 8);
        });
        h.em('🚫', x + 140, y + 194, 18);
        floorLabel(h, 'BOÎTE PLEINE', x + 70, y + 194, h.C.rose, 10);
      },
      spam(g, x, y, h) {
        h.room(x, y, { floor: 'tile', name: 'COURRIERS INDÉSIRABLES', col: h.C.prune, windows: false });
        h.cabinet(x + 12, y + 26, 30, 50, '#C9A24A'); h.cabinet(x + 134, y + 26, 30, 50, '#C9A24A');   // full mail bins
        
        h.em('🗑️', x + 88, y + 90, 46);
        h.em('📰', x + 36, y + 56, 22); h.em('📰', x + 140, y + 62, 22); h.em('📢', x + 52, y + 150, 20); h.em('📰', x + 128, y + 150, 20);
        floorLabel(h, '« Vous avez gagné un lot ! »', x + 88, y + 184, h.C.rose, 8);
        floorLabel(h, '(non)', x + 88, y + 198, h.C.texte, 8);
      },
      relais(g, x, y, h) {
        h.room(x, y, { floor: 'tech', name: 'SERVEUR RELAIS', col: h.C.prune, windows: false });
        g.fillStyle = 'rgba(0,0,0,.22)'; h.rr(x + 25, y + 43, 132, 120, 6); g.fill();
        g.fillStyle = '#2B2B3A'; h.rr(x + 22, y + 40, 132, 120, 6); g.fill();
        for (let i = 0; i < 5; i++) {
          g.fillStyle = '#44445A'; g.fillRect(x + 30, y + 48 + i * 22, 116, 16);
          g.fillStyle = h.R() < 0.5 ? '#3DDC84' : '#FBC303'; g.fillRect(x + 36, y + 53 + i * 22, 6, 6);
          g.fillStyle = h.R() < 0.2 ? '#FF5A5A' : '#3DDC84'; g.fillRect(x + 48, y + 53 + i * 22, 6, 6);
        }
        h.em('📡', x + 130, y + 180, 20);
        floorLabel(h, '(il fait de son mieux)', x + 70, y + 196, h.C.rose, 8);
      },
    },
    signs: [['REÇU ✔', 120], ['À : TOUS', 420, '#CC3366'], ['BOÎTE PLEINE', 760], ['CC : 400', 1060, '#CC3366'], ['SPAM →', 1300]],
  },
  music: {   // reggae (one drop) (composition originale)
    bpm: 76, swing: 0.1,
    lead: HDS.api.N(`. . . . D5 . F5 . A5 . . . G5 . F5 .
                     E5 . . . . . C5 . E5 . D5 . C5 . . .
                     . . . . Bb4 . D5 . F5 . . . E5 . D5 .
                     C5 . . . E5 . . . D5 . . . . . . .`),
    lead2: HDS.api.N(`. . . . A4 . . . . . . . A4 . . .
                     . . . . G4 . . . . . . . G4 . . .
                     . . . . F4 . . . . . . . F4 . . .
                     . . . . G4 . . . . . . . G4 . . .`),
    bass: HDS.api.N(`D2 . . . . . A2 . D3 . . A2 . . D2 .
                     C2 . . . . . G2 . C3 . . G2 . . C2 .
                     Bb1 . . . . . F2 . Bb2 . . F2 . . Bb1 .
                     C2 . . . . . G2 . C3 . . G2 . . C2 .`),
    arp: HDS.api.N(`. . . . F4 . . . . . . . F4 . . . . . . . E4 . . . . . . . E4 . . . . . . . D4 . . . . . . . D4 . . . . . . . E4 . . . . . . . E4 . . .`),
    drums: HDS.api.Dr(`h . h . h . h . kr . h . h . h .`),
    leadType: 'sine', leadVol: 0.11, leadGate: 0.5, lead2Type: 'square', lead2Vol: 0.025, bassType: 'sine', bassVol: 0.3, bassGate: 0.8, arpType: 'square', arpVol: 0.03,
  },
  bossMusic: {
    bpm: 172, swing: 0,
    lead: HDS.api.N(`A5 . A5 . E6 . A5 . C6 . B5 . A5 . G5 .   F5 . F5 . C6 . F5 . A5 . G5 . F5 . E5 .
             A5 . A5 . E6 . D6 . C6 . D6 . E6 . G6 .   F6 . E6 . D6 . C6 . B5 . . A5 . . . .`),
    bass: HDS.api.riff(['A1', 'F1', 'C2', 'G1'], [0, 0, 12, 0, 0, 12, 0, 7]),
    arp: null,
    drums: HDS.api.Dr(`kh . h . sh . h k kh . hk . sh . h h`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.14, arpType: 'square', arpVol: 0.03,
  },
  enemies: {
    chaine: { name: 'Chaîne Répondre-à-tous', em: '📨', hp: 5, size: 44, score: 300, col: '#CC3366', atk: 'rep', cd: [2, 3],
      say: ['Répondre à tous : « Merci ! »', 'Re: Re: Re: Re: Re:', 'Ajoutez-moi à la liste !', '« Retirez-moi de la liste ! » (à tous)'],
      kill: ['Désabonné ✔', 'Chaîne interrompue', 'Re: Re: Mort'], voice: 1.2, prop: '👥',
      onDeath(e, api) {
        for (const sd of [-1, 1]) { const c = api.spawn('petite', e.x + sd * 22, e.y, 'ricoche', { stay: 5 }); if (c) c.vx = sd * 90; }
      } },
    petite: { name: 'Copie (CC)', em: '✉️', hp: 2, size: 30, score: 90, col: '#E85D8E', atk: null, noChair: true, spin: 1, voice: 1.5,
      say: ['CC', 'Pour info.'], kill: ['CC supprimée'] },
    jointe: { name: 'La Pièce jointe géante', em: '📎', hp: 15, size: 52, score: 800, col: '#2F6FE0', atk: 'jointe', cd: [2.8, 3.8], tough: true, noChair: true, spin: 0.5,
      say: ['47 Mo : « petit fichier »', 'Je pèse un peu lourd…', 'photo_vacances_final_v7', 'Veuillez me compresser. Non.'],
      kill: ['Compressé ✔', 'Fichier trop volumineux', 'Envoyé… par clé USB'], voice: 0.7 },
    auto: { name: 'Réponse automatique', em: '📭', hp: 3, size: 38, score: 170, col: '#973A73', atk: 'absent', cd: [2, 3],
      say: ["Absent(e) jusqu'à lundi.", 'Ceci est une réponse automatique.', 'Je vous réponds à mon retour.'],
      kill: ['Retour de congés', 'Message retourné'], voice: 0.9 },
    lettre: { name: "La Lettre d'information", em: '📰', hp: 2, size: 34, score: 110, col: '#FBC303', atk: null, noChair: true, spin: 2,
      say: ['Se désabonner ? Plus bas.', 'Ce mois-ci : les actus !', 'Voir dans le navigateur'],
      kill: ['Désabonnement confirmé', 'Lien de désabonnement : mort'], voice: 1.3 },
  },
  attacks: {
    rep(e, api) { mailShot(api, e.x, e.y + 12, api.aim(e.x, e.y), 130, 24, 0.8); api.SFX.mail(); },
    jointe(e, api) {
      const s = api.eShot(e.x, e.y + 14, api.aim(e.x, e.y), 90, '📎', 30, { spin: 2 });
      s.boom = 1.4; api.SFX.printer();
    },
    absent(e, api) {
      const s = api.eShot(e.x, e.y + 12, Math.PI / 2 + api.rand(-0.5, 0.5), 170, '↩️', 22);
      s.back = 0.9; api.SFX.mail();
    },
  },
  patterns: {
    ricoche(e, dt, api) {   // rebondit comme une réponse automatique : ping-pong
      if (e.vx == null) e.vx = (Math.random() < 0.5 ? -1 : 1) * 95;
      if (e.vy2 == null) e.vy2 = 80;
      e.x += e.vx * dt; e.y += e.vy2 * dt;
      if (e.x < 24) { e.x = 24; e.vx = Math.abs(e.vx); }
      if (e.x > api.W - 24) { e.x = api.W - 24; e.vx = -Math.abs(e.vx); }
      if (e.t > (e.stay || 6)) e.vy2 = 170;
      else if (e.y > (e.ty || 260)) e.vy2 = -Math.abs(e.vy2);
      else if (e.y < 50 && e.t > 0.6) e.vy2 = Math.abs(e.vy2);
    },
    colonne(e, dt, api) {   // file d'attente : descend en ondulant
      e.y += (e.vy || 100) * dt * (1 + e.t * 0.05);
      e.x += Math.sin(e.t * 2 + (e.ph || 0)) * 50 * dt;
    },
  },
  killLines: ['Message envoyé ✔', 'Boîte vidée', 'Lu à 18h12 (par erreur)', 'Spam supprimé', 'Archivage terminé', 'Désabonné'],
  onUpdate(dt, api) {
    const bs = api.bullets, add = [];
    for (let i = 0; i < bs.length; i++) {
      const s = bs[i];
      if (s.back !== undefined && s.back !== null && s.t > s.back && !s.rev) { s.rev = true; s.vx = -s.vx * 0.4; s.vy = -s.vy * 0.8; s.back = null; }
      if (s.split && s.t > s.split && !s.dead) {      // réponse à tous : se divise en deux
        s.dead = true;
        const a = Math.atan2(s.vy, s.vx);
        for (const sd of [-1, 1]) add.push([s.x, s.y, a + sd * 0.42, s.bs * 0.95, 20, false]);
      }
      if (s.boom && s.t > s.boom && !s.dead) {       // pièce jointe : éclate en 6 fichiers
        s.dead = true;
        for (let k = 0; k < 6; k++) add.push([s.x, s.y, k / 6 * api.TAU + 0.3, 115, 20, true]);
      }
    }
    for (const a of add) api.eShot(a[0], a[1], a[2], a[3], a[5] ? '📄' : '✉️', a[4], a[5] ? { spin: 3 } : {});
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    const col = (type, n, y0, opts) => { for (let i = 0; i < n; i++) spawn(type, 60 + i * (W - 120) / Math.max(1, n - 1), y0 - (i % 2) * 40, 'colonne', Object.assign({ vy: 105, ph: i }, opts || {})); };
    at(0.3, () => banner('VENDREDI 9H05', 'Le serveur de messagerie : boîte pleine'));
    at(3, () => stream('lettre', 6, 'L', 90, 0.3, 'swoop'));
    at(5.5, () => { spawn('auto', 120, -40, 'ricoche', { ty: 220, stay: 7 }); spawn('auto', 360, -60, 'ricoche', { ty: 250, stay: 7 }); });
    at(8, () => line('stagiaire', 5, 'down', { vy: 125 }));
    at(10.5, () => spawn('chaine', 240, -40, 'hover', { ty: 150, stay: 7 }));
    at(13, () => stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'));
    at(15, () => col('lettre', 5, -40));
    at(18, () => { spawn('chaine', 110, -40, 'hover', { ty: 160, stay: 7 }); spawn('chaine', 370, -50, 'hover', { ty: 200, stay: 7, drop: 'weapon' }); });
    at(21, () => banner('9H40', 'Pièce jointe : 47 Mo. Pour une photo.'));
    at(23, () => spawn('jointe', 240, -60, 'hover', { ty: 150, stay: 9 }));
    at(25, () => stream('lettre', 7, 'R', 120, 0.28, 'swoop'));
    at(28, () => { spawn('auto', 90, -40, 'ricoche', { ty: 240, stay: 7 }); spawn('auto', 240, -40, 'ricoche', { ty: 200, stay: 7 }); spawn('auto', 390, -40, 'ricoche', { ty: 260, stay: 7 }); });
    at(31, () => vform('compta', 5, 'down', { vy: 115 }));
    at(34, () => { spawn('chaine', 240, -40, 'hover', { ty: 150, stay: 7, drop: 'battery' }); stream('urgent', 4, 'T', 0, 0.4, 'kamikaze'); });
    at(37, () => col('stagiaire', 6, -40));
    at(40, () => { spawn('jointe', 130, -60, 'hover', { ty: 150, stay: 8 }); spawn('jointe', 350, -60, 'hover', { ty: 190, stay: 8 }); });
    at(43, () => banner('10H', "« Je n'ai rien reçu. » (le spam, si)"));
    at(45, () => stream('lettre', 8, 'L', 100, 0.25, 'swoop'));
    at(48, () => { spawn('chaine', 100, -40, 'hover', { ty: 160, stay: 7 }); spawn('chaine', 380, -40, 'hover', { ty: 160, stay: 7 }); });
    at(51, () => loopWave('compta', 4, 'L'));
    at(54, () => { for (let i = 0; i < 4; i++) spawn('auto', 70 + i * 110, -40 - i * 25, 'ricoche', { ty: 200 + (i % 2) * 60, stay: 7 }); });
    at(57, () => spawn('manager', 240, -50, 'hover', { ty: 160, stay: 7, drop: 'weapon' }));
    at(59, () => stream('commercial', 4, 'R', 130, 0.45, 'swoop'));
    at(62, () => { spawn('jointe', 240, -60, 'hover', { ty: 150, stay: 9, drop: 'life' }); stream('lettre', 6, 'L', 200, 0.3, 'swoop'); });
    at(65, () => stream('urgent', 7, 'T', 0, 0.3, 'kamikaze'));
    at(68, () => banner('10H30', '« Merci. » « Merci à vous. » (à tous)'));
    at(70, () => { spawn('chaine', 90, -40, 'hover', { ty: 150, stay: 7 }); spawn('chaine', 240, -80, 'hover', { ty: 200, stay: 7 }); spawn('chaine', 390, -40, 'hover', { ty: 150, stay: 7 }); });
    at(73, () => col('lettre', 6, -40));
    at(76, () => { spawn('auto', 120, -40, 'ricoche', { ty: 240, stay: 7 }); spawn('auto', 360, -40, 'ricoche', { ty: 240, stay: 7 }); line('stagiaire', 5, 'sine', { vy: 100 }); });
    at(79, () => { spawn('jointe', 120, -60, 'hover', { ty: 150, stay: 8 }); spawn('jointe', 360, -60, 'hover', { ty: 190, stay: 8, drop: 'bomb' }); });
    at(82, () => stream('commercial', 5, 'L', 90, 0.4, 'swoop'));
    at(85, () => { loopWave('compta', 4, 'R'); stream('lettre', 6, 'R', 160, 0.25, 'swoop'); });
    at(88, () => { spawn('chaine', 240, -40, 'hover', { ty: 150, stay: 6 }); stream('urgent', 6, 'T', 0, 0.3, 'kamikaze'); });
    at(91, () => banner('11H30', 'Boîte à 99,9 %. Ça va passer.'));
    at(92, () => { spawn('chaine', 110, -40, 'hover', { ty: 170, stay: 5 }); spawn('chaine', 370, -40, 'hover', { ty: 170, stay: 5 }); col('stagiaire', 6, -40); });
    // renforts de densité
    at(4, () => stream('urgent', 3, 'T', 0, 0.5, 'kamikaze'));
    at(16.5, () => stream('stagiaire', 5, 'R', 70, 0.3, 'swoop'));
    at(26.5, () => line('compta', 3, 'sine', { vy: 100 }));
    at(35.5, () => stream('lettre', 5, 'L', 70, 0.3, 'swoop'));
    at(46.5, () => stream('stagiaire', 6, 'R', 80, 0.25, 'swoop'));
    at(55.5, () => stream('lettre', 5, 'R', 90, 0.3, 'swoop'));
    at(63.5, () => line('stagiaire', 5, 'down', { vy: 135 }));
    at(71.5, () => stream('stagiaire', 6, 'L', 70, 0.25, 'swoop'));
    at(80.5, () => line('compta', 4, 'sine', { vy: 95 }));
    at(86.5, () => stream('lettre', 5, 'L', 110, 0.3, 'swoop'));
    at(93.5, () => line('stagiaire', 4, 'down', { vy: 140 }));
  },
  warning: ['⚠ BOÎTE PLEINE À 100 % ⚠', 'La file de messages déborde'],
  boss: {
    name: 'LA CHAÎNE RÉPONDRE-À-TOUS',
    quote: '« Merci à tous ! »',
    intro: ['LA CHAÎNE RÉPONDRE-À-TOUS', 'File de messages : 1 842 000'],
    firstSay: 'Bonjour à tous, juste pour dire merci !',
    hp: 640,
    y: 170,
    hit: { w: 90, top: 58, bottom: 66 },   // compact : il circule dans tout l'écran
    turrets: [[-76, 46], [76, 46]],
    mouthY: 0,
    draw(ctx, b, api) {   // la chaîne « Répondre à tous » : une enveloppe-monstre qui claque du rabat, compteur qui explose, enveloppes en orbite
      const C = api.C, T = api.TAU, ph = b.phase, dying = b.dying > 0, t = b.t, rr = api.rr;
      ctx.fillStyle = 'rgba(40,40,40,.22)'; ctx.beginPath(); ctx.ellipse(10, 78, 86, 12, 0, 0, T); ctx.fill();
      if (!dying) for (let i = 0; i < 3 + ph; i++) {   // enveloppes en orbite
        const a = t * (0.8 + ph * 0.4) + i / (3 + ph) * T, x = Math.cos(a) * 86, y = Math.sin(a) * 30 + 6;
        if (y < 0) { ctx.fillStyle = '#fff'; rr(x - 9, y - 6, 18, 12, 2); ctx.fill(); ctx.strokeStyle = C.prune; ctx.lineWidth = 1.2; ctx.stroke(); }
      }
      for (const sd of [-1, 1]) {   // les « @ » tourelles
        ctx.fillStyle = C.prune; ctx.beginPath(); ctx.arc(sd * 76, 46, 14, 0, T); ctx.fill();
        api.txt('@', sd * 76, 46, 16, '#fff', { stroke: false });
      }
      const flap = dying ? 0 : Math.abs(Math.sin(t * (ph === 3 ? 8 : ph === 2 ? 5 : 2.5))) * (8 + ph * 5);
      ctx.fillStyle = '#FDFBF6'; ctx.strokeStyle = '#B8A88E'; ctx.lineWidth = 3; rr(-64, -34, 128, 96, 6); ctx.fill(); ctx.stroke();   // l'enveloppe
      ctx.fillStyle = '#EDE6D8'; ctx.beginPath(); ctx.moveTo(-64, 62); ctx.lineTo(0, 18); ctx.lineTo(64, 62); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7A1E2E'; ctx.beginPath(); ctx.moveTo(-56, -30); ctx.lineTo(0, 10 + flap * 0.4); ctx.lineTo(56, -30); ctx.closePath(); ctx.fill();   // gueule ouverte
      ctx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-40 + i * 18, -30); ctx.lineTo(-34 + i * 18, -22); ctx.lineTo(-28 + i * 18, -30); ctx.fill(); }   // petites dents
      ctx.fillStyle = '#F4EEE2'; ctx.strokeStyle = '#B8A88E';   // le rabat qui claque
      ctx.beginPath(); ctx.moveTo(-64, -34); ctx.lineTo(0, 6 - flap); ctx.lineTo(64, -34); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = dying ? '#555' : C.rose; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 18, -18 - flap * 0.6, 5, 0, T); ctx.fill(); }   // yeux
      const n = dying ? '0' : ['1 842 000', '3 600 000', '9 999 999+'][ph - 1];   // le compteur
      ctx.fillStyle = dying ? '#3DDC84' : '#E03030'; rr(16, -58, 68, 20, 10); ctx.fill();
      api.txt(n, 50, -48, 9, '#fff', { stroke: false });
      api.txt('RE: RE: RE: TR: Merci à tous', 0, 46, 7, '#7C6E5A', { stroke: false });
      if (dying) api.emoji('📭', -40, -48, 20);
    },
    says: ['Merci à tous ! Merci à vous !', 'Je mets tout le monde en copie.', 'Qui a retiré mon nom de la liste ?', 'Vous pouvez rappeler le message ?', 'Re: Re: Re: Re: Re: Re: Re:', 'Ma boîte est pleine, mais mon cœur aussi.', 'Je réponds à tous. À TOUS.', 'Merci de ne pas répondre à ce message.'],
    phaseLines: [null, ['PHASE 2', 'Copie cachée activée', 'Je rajoute la direction en copie !'], ['PHASE 3', 'Boîte pleine à 100 %', 'PLUS PERSONNE NE PEUT ÉCRIRE !']],
    phases: [
      [{ type: 'custom', fn: repondreATous, cd: 2.2 },
       { type: 'fan', em: '✉️', n: 5, spread: 0.9, speed: 160, size: 22, aimed: true, cd: 1.5 },
       { type: 'ring', em: '📧', n: 12, speed: 110, cd: 1.8 }],
      [{ type: 'custom', fn: repondreATous, cd: 1.8 },
       { type: 'custom', fn: pieceJointe, cd: 1.8 },
       { type: 'fan', em: '📨', n: 7, spread: 1.2, speed: 175, aimed: true, cd: 1.3 },
       { type: 'summon', enemy: 'petite', pattern: 'ricoche', offsets: [-100, 100], cd: 1.6 },
       { type: 'rain', em: '✉️', n: 9, speed: 150, cd: 1.8 }],
      [{ type: 'beam', label: 'BOÎTE PLEINE', em: '🚫', say: 'BOÎTE PLEINE : MESSAGE REFUSÉ !', cd: 1.2 },
       { type: 'custom', fn: repondreATous, cd: 1.5 },
       { type: 'custom', fn: pieceJointe, cd: 1.6 },
       { type: 'spiral', em: '📧', dur: 1.8, rate: 0.07, arms: 3, speed: 150, cd: 1.8 },
       { type: 'fan', em: '📨', n: 9, spread: 1.5, speed: 185, aimed: true, cd: 1.2 }],
    ],
    summon: { type: 'lettre', from: 2, every: [8, 5], pattern: ['down', 'sine'], offsets: [-110, 110] },
    deathSay: 'Message… non distribué. Ouf.',
    clear: ['BOÎTE VIDÉE ✔', 'Les 1 842 000 messages sont archivés. Silence.'],
    bonus: 36000,
  },
  report: {
    headline: 'Vendredi 11h40 : boîte vidée ! 📬',
    rows: [['Messages triés', '1 842 000'], ['« Répondre à tous »', "Interdit (jusqu'à lundi)"], ['Quota de la direction', 'Rehaussé de 50 Mo']],
    stars: 4,
    quote: '« Merci de ne pas répondre à ce message. »',
  },
});
