/* Niveau 11 — Vendredi 17h55 : la dernière ligne droite */
/* Attaque originale « VENTILATEUR » : les projectiles sont aspirés vers le serveur, puis soufflés en spirale */
function ventilateur(b, api) {
  const n = 10, r0 = 150;
  for (let i = 0; i < n; i++) {
    const a = 0.12 * Math.PI + i / (n - 1) * 0.76 * Math.PI, r = r0 + (i % 3) * 38;
    const x = Math.max(14, Math.min(466, b.x + Math.cos(a) * r * 1.4)), y = b.y + 20 + Math.sin(a) * r;
    const s = api.eShot(x, y, 0, 1, '🌀', 22, { spin: -8 });
    s.vent = 1; s.swirl = (i % 2 ? 0.95 : -0.95);
  }
  api.SFX.whoosh(); api.shake(0.25); api.bossSay('AAAAASPIRATION !');
  return 2.6;
}
HDS.registerLevel({
  id: 11,
  name: 'Vendredi 17h55 : la dernière ligne droite',
  clock: { day: 'VEN', from: 14 * 60, to: 17 * 60 + 59 },
  bossAt: 98,
  // panic before the boss: phones and shouting users (voices)
  panic: {
    lines: ["C'est vendredi, vite !", "Juste un petit truc avant de partir !", "Ça prendra deux minutes !", "Il est dix-sept heures cinquante-neuf !", "Le week-end n'attend pas !", "Vous partez déjà ? Non, attendez !"],
    rings: ["bell", "desk", "mobile", "notif", "vibrate", "dtmf", "busy", "fax", "hold"],
  },
  scrollSpeed: 60,
  bg: {
    floor: '#FBF6F1', floorAlt: '#F5E9E6',
    corridor: '#FFF0C2', line: '#FBC303',
    plan: [['horloge', 'i'], ['i', 'pot'], ['sortie', 'c'], ['i', 'agenda'], ['placard', 'i'], ['pot', 'horloge']],
    props: {
      // le bureau de l'horloge murale : 17h55, « encore 5 petites minutes »
      horloge(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'carpet', name: '17H55', col: h.C.rose });
        g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.arc(x + 92, y + 94, 58, 0, h.TAU); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 88, y + 90, 58, 0, h.TAU); g.fill();                    // horloge murale
        g.lineWidth = 5; g.strokeStyle = h.C.rose; g.stroke();
        g.strokeStyle = h.C.texte; g.lineWidth = 2;
        for (let i = 0; i < 12; i++) { const a = i / 12 * h.TAU; g.beginPath(); g.moveTo(x + 88 + Math.cos(a) * 48, y + 90 + Math.sin(a) * 48); g.lineTo(x + 88 + Math.cos(a) * 54, y + 90 + Math.sin(a) * 54); g.stroke(); }
        g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = h.C.texte;
        g.beginPath(); g.moveTo(x + 88, y + 90); g.lineTo(x + 84, y + 116); g.stroke();
        g.lineWidth = 3; g.strokeStyle = h.C.rose;
        g.beginPath(); g.moveTo(x + 88, y + 90); g.lineTo(x + 68, y + 54); g.stroke();
        g.lineCap = 'butt';
        h.chair(x + 40, y + 170, 0); h.chair(x + 136, y + 170, 0);
        h.label('« encore 5 petites minutes »', x + 88, y + 186, h.C.prune, 9);
        h.label('(elles durent 40 min)', x + 88, y + 200, h.C.prune, 9);
      },
      // la salle du pot de départ : buffet, ballons, chaises
      pot(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'warm', name: 'POT DE DÉPART', col: h.C.prune });
        g.strokeStyle = h.C.rose; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k <= 8; k++) g.lineTo(x + 12 + k * 19, y + 24 + (k % 2) * 8); g.stroke();   // guirlande
        h.table(x + 88, y + 110, 132, 52, 'rect', '#F6E3A0'); g.fillStyle = '#000';                                                  // buffet
        h.em('🍾', x + 50, y + 104, 22); h.em('🥂', x + 88, y + 104, 20); h.em('🥨', x + 124, y + 106, 18);
        h.em('🍰', x + 70, y + 122, 18); h.em('🧁', x + 108, y + 124, 16);
        h.em('🎈', x + 24, y + 56, 24); h.em('🎈', x + 152, y + 52, 24); h.em('🎉', x + 88, y + 56, 22);
        h.chair(x + 40, y + 158, 0); h.chair(x + 88, y + 160, 0); h.chair(x + 136, y + 158, 0);
        h.label('(le 4e de la semaine)', x + 88, y + 196, h.C.rose, 10);
      },
      // le hall de sortie : la porte, la badgeuse, et quelqu'un qui file
      sortie(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'tile', name: 'HALL', col: '#2E7D4F' });
        g.fillStyle = '#3DDC84'; g.fillRect(x + 62, y + 16, 52, 6);                                            // porte de sortie (vitrée)
        g.fillStyle = '#A8D4EE'; g.fillRect(x + 64, y + 17, 48, 4);
        g.fillStyle = '#3DDC84'; h.rr(x + 66, y + 30, 44, 16, 3); g.fill();
        h.label('SORTIE', x + 88, y + 38, '#fff', 9);
        h.em('🏃', x + 88, y + 96, 30);
        g.fillStyle = 'rgba(0,0,0,.2)'; h.rr(x + 23, y + 103, 28, 36, 4); g.fill();
        g.fillStyle = h.C.jaune; h.rr(x + 20, y + 100, 28, 36, 4); g.fill();                                   // badgeuse
        h.em('💳', x + 34, y + 118, 14);
        h.label('BADGEUSE', x + 34, y + 150, h.C.prune, 9);
        h.plant(x + 150, y + 70, 1.1);
        h.label('→ WEEK-END →', x + 88, y + 192, h.C.rose, 11);
      },
      // la petite salle de réunion et son écran de réservation (tout le vendredi soir)
      agenda(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'carpet', name: 'SALLE B', col: h.C.prune });
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 22, y + 26, 140, 124);
        g.fillStyle = '#2B2F36'; h.rr(x + 16, y + 20, 144, 126, 6); g.fill();                                 // écran de réservation
        g.fillStyle = h.C.rose; g.fillRect(x + 22, y + 26, 132, 22);
        h.label('VENDREDI', x + 88, y + 37, '#fff', 12);
        const rows = [['17h00', 'Point rapide'], ['17h15', 'Petite question'], ['17h30', 'Mise à jour'], ['17h55', 'Tu as 2 min ?']];
        rows.forEach((r, i) => {
          g.fillStyle = i % 2 ? '#FFF4CF' : '#FBE6EF'; g.fillRect(x + 22, y + 52 + i * 23, 132, 21);
          h.label(r[0], x + 44, y + 63 + i * 23, h.C.prune, 9);
          h.label(r[1], x + 108, y + 63 + i * 23, h.C.texte, 9);
        });
        h.table(x + 88, y + 180, 90, 28, 'rect', '#C9A27A'); g.fillStyle = '#000';
        h.chair(x + 60, y + 158, Math.PI); h.chair(x + 116, y + 158, Math.PI);
        h.em('📅', x + 152, y + 196, 16);
      },
      // le placard : le vieux serveur oublié, post-it « NE PAS ÉTEINDRE », balai et toiles d'araignée
      placard(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'vinyl', name: 'PLACARD (ne pas ouvrir)', col: '#8B7A57', windows: false });
        g.fillStyle = 'rgba(0,0,0,.22)'; h.rr(x + 57, y + 61, 68, 112, 4); g.fill();
        g.fillStyle = '#D8C7A6'; h.rr(x + 54, y + 58, 68, 112, 4); g.fill();                                  // le serveur oublié
        g.strokeStyle = '#8B7A57'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#3DDC84'; g.fillRect(x + 62, y + 72, 5, 5); g.fillStyle = h.C.rose; g.fillRect(x + 72, y + 72, 5, 5); g.fillStyle = '#3DDC84'; g.fillRect(x + 82, y + 72, 5, 5);
        g.fillStyle = h.C.texte; g.fillRect(x + 62, y + 92, 52, 4); g.fillRect(x + 62, y + 102, 52, 4);
        g.fillStyle = h.C.jaune; g.save(); g.translate(x + 120, y + 60); g.rotate(0.15); g.fillRect(-28, -12, 56, 26); g.restore();   // post-it
        h.label('NE PAS', x + 122, y + 56, h.C.rose, 8); h.label('ÉTEINDRE', x + 122, y + 67, h.C.rose, 8);
        h.cabinet(x + 16, y + 150, 30, 50, '#B79F78');
        h.em('🕸️', x + 28, y + 40, 16); h.em('🧹', x + 150, y + 176, 18);
      },
    },
    signs: [['WEEK-END →', 140, '#CC3366'], ['ENCORE 5 MIN', 560], ['NE PARTEZ PAS !', 980, '#CC3366']],
  },
  music: {   // boogie rock'n'roll en la : blues de 12 mesures, basse boogie, claps sur 2 et 4
    lead: HDS.api.N(`E5 . E5 . A5 . . . G5 . E5 . C5 . A4 . C5 . C#5 . E5 . . . . . . . A4 . . .
                     E5 . G5 . A5 . G5 . E5 . C5 . C#5 . E5 . A5 . . . . . . . G5 . . . E5 . . .
                     F#5 . F#5 . A5 . . . C6 . A5 . F#5 . D5 . F5 . F#5 . A5 . . . . . . . D5 . . .
                     E5 . E5 . A5 . . . G5 . E5 . C#5 . . . A4 . . . C5 . C#5 . E5 . . . . . . .
                     B5 . B5 . G#5 . . . E5 . D5 . B4 . . . A5 . A5 . F#5 . . . D5 . C5 . A4 . . .
                     E5 . G5 . A5 . E5 . C5 . C#5 . A4 . . . B4 . D5 . E5 . G#5 . B5 . . . . . . .`),
    bass: HDS.api.N(`A2 . C#3 . E3 . F#3 . G3 . F#3 . E3 . C#3 . A2 . C#3 . E3 . F#3 . G3 . F#3 . E3 . C#3 .
                     A2 . C#3 . E3 . F#3 . G3 . F#3 . E3 . C#3 . A2 . C#3 . E3 . F#3 . G3 . F#3 . E3 . C#3 .
                     D3 . F#3 . A3 . B3 . C4 . B3 . A3 . F#3 . D3 . F#3 . A3 . B3 . C4 . B3 . A3 . F#3 .
                     A2 . C#3 . E3 . F#3 . G3 . F#3 . E3 . C#3 . A2 . C#3 . E3 . F#3 . G3 . F#3 . E3 . C#3 .
                     E3 . G#3 . B3 . C#4 . D4 . C#4 . B3 . G#3 . D3 . F#3 . A3 . B3 . C4 . B3 . A3 . F#3 .
                     A2 . C#3 . E3 . F#3 . G3 . F#3 . E3 . C#3 . E3 . G#3 . B3 . C#4 . D4 . C#4 . B3 . G#3 .`),
    drums: HDS.api.Dr(`k . h . sc . h . k . h k sc . h .`),
    bpm: 150, swing: 0.25, leadType: 'square', leadVol: 0.06, leadGate: 0.75, bassType: 'triangle', bassVol: 0.32, bassGate: 0.75,
  },
  bossMusic: {
    bpm: 176, swing: 0,
    lead: HDS.api.N(`E5 . E5 . B5 . E5 . G5 . F#5 . E5 . D5 .   C5 . C5 . G5 . C5 . E5 . D5 . C5 . B4 .
             E5 . E5 . B5 . E5 . G5 . A5 . B5 . A5 .   G5 . F#5 . E5 . D5 . B4 . D5 . E5 . . .`),
    bass: HDS.api.riff(['E2', 'C2', 'A1', 'B1'], [0, 0, 12, 0, 0, 12, 0, 12]),
    arp: null,
    drums: HDS.api.Dr(`kh . h . sh . h k kh . h k sh . hk h`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.14, arpType: 'square', arpVol: 0.03,
  },
  enemies: {
    deuxmin: { name: 'Tu as 2 minutes ?', em: '🙋', hp: 4, size: 44, score: 250, col: '#CC3366', atk: 'sablier', cd: [1.8, 2.6],
      say: ['Tu as 2 minutes ?', "C'est juste une petite question.", 'Ça va aller très vite. (40 min)', 'Je passais dans le coin…', "Deux minutes. Trois, max."],
      kill: ['2 minutes écoulées ✔', 'Je suis en réunion !', 'Prenez un ticket.'], voice: 1.1, prop: '⏳' },
    absent: { name: 'Réponse automatique', em: '📭', hp: 3, size: 40, score: 180, col: '#973A73', atk: 'retour', cd: [2, 3],
      say: ['Je suis absent(e) jusqu\'au 12 mars.', 'Pour toute urgence : voir ci-dessus.', '(réponse automatique, ne pas répondre)', 'Je reviens… à mon retour.'],
      kill: ['Absence terminée', 'Message retourné', 'Boîte pleine'], voice: 0.9 },
    maj: { name: 'La mise à jour « rapide »', em: '🔄', hp: 9, size: 48, score: 500, col: '#2F6FE0', atk: 'barre', cd: [2.3, 3.1], tough: true, noChair: true,
      say: ['Mise à jour : 99 %…', 'Ne pas éteindre votre ordinateur.', "C'est juste une petite mise à jour.", 'Redémarrage requis. (et re-requis)'],
      kill: ['100 % ✔ (enfin)', 'Redémarrage terminé', 'Version 2.0.1.0.1'],
      draw(ctx, e, api) {
        const s = e.d.size, pr = (e.t * 0.12) % 0.99;
        ctx.fillStyle = 'rgba(51,51,51,.15)'; ctx.beginPath(); ctx.ellipse(e.x + 12, e.y + 18, s * 0.5, s * 0.28, 0, 0, api.TAU); ctx.fill();
        ctx.fillStyle = e.d.col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
        api.rr(e.x - s * 0.5, e.y - s * 0.4, s, s * 0.8, 10); ctx.fill(); ctx.stroke();
        api.emoji('🔄', e.x, e.y - 6, s * 0.62, e.t * 3);
        ctx.fillStyle = 'rgba(255,255,255,.4)'; api.rr(e.x - s * 0.4, e.y + s * 0.2, s * 0.8, 6, 3); ctx.fill();
        ctx.fillStyle = '#fff'; api.rr(e.x - s * 0.4, e.y + s * 0.2, Math.max(4, s * 0.8 * (e.hp < e.maxHp * 0.5 ? 0.99 : pr)), 6, 3); ctx.fill();
        if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.6)'; api.rr(e.x - s * 0.5, e.y - s * 0.4, s, s * 0.8, 10); ctx.fill(); }
      } },
    valise: { name: 'Le Départ anticipé', em: '🧳', hp: 2, size: 38, score: 110, col: '#FBC303', atk: null, noChair: true, spin: 2,
      say: ['Bon week-end !', 'Je file, ça tient jusqu\'à lundi ?', 'Je ne suis plus là lundi !', 'Le TGV part dans 10 min !'],
      kill: ['Bon week-end ✔', 'Retour lundi…'], voice: 1.3 },
  },
  attacks: {
    sablier(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.5, 150, '⏱️', 22, { spin: 4 }); api.SFX.ring(); },
    retour(e, api) {
      const b = api.eShot(e.x, e.y + 12, Math.PI / 2 + api.rand(-0.5, 0.5), 170, '↩️', 22);
      b.back = 1.0; api.SFX.mail();
    },
    barre(e, api) {
      for (let i = 0; i < 8; i++) api.eShot(e.x, e.y, i / 8 * api.TAU + e.t, 105, '🔄', 20, { spin: 5 });
      api.SFX.printer();
    },
  },
  patterns: {
    accoste(e, dt, api) {
      if (e.y < e.ty) { e.y += 160 * dt; return; }
      if (e.aw == null) e.aw = e.stay;
      e.aw -= dt;
      const dx = api.player.x - e.x;
      e.x += Math.sign(dx) * Math.min(80, Math.abs(dx)) * dt;
      e.y += Math.sin(e.t * 2) * 12 * dt;
      if (e.aw <= 0) e.y += 150 * dt;
    },
  },
  killLines: ['Bon week-end ✔', 'Ça peut attendre lundi', 'Ticket clos (vendredi 17h)', 'Je rentre !', 'Lundi. Peut-être.', 'Café consommé : +1'],
  onUpdate(dt, api) {
    const bs = api.bullets, b = api.boss;
    for (let i = 0; i < bs.length; i++) {
      const s = bs[i];
      if (s.back !== undefined && s.back !== null) {          // « retour à l'expéditeur »
        if (s.t > s.back && !s.rev) { s.rev = true; s.vx = -s.vx * 0.4; s.vy = -s.vy * 0.8; s.back = null; s.rot = 0; }
      }
      if (s.vent && b) {                                      // VENTILATEUR : aspiré puis soufflé en spirale
        if (s.vent === 1) {
          const dx = b.x - s.x, dy = b.y + 20 - s.y, d = Math.hypot(dx, dy) || 1, sp = 90 + s.t * 120;
          s.vx = dx / d * sp; s.vy = dy / d * sp;
          if (d < 34) {
            s.vent = 2;
            const a = Math.atan2(s.y - b.y, s.x - b.x) + s.swirl;
            s.vx = Math.cos(a) * 185; s.vy = Math.sin(a) * 185 + 20; s.em = '💨'; s.spin = 6;
          }
        }
      }
    }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('VENDREDI 14H00', "Niveau 11 — La dernière ligne droite"));
    at(3,  () => stream('stagiaire', 6, 'L', 90, 0.3, 'swoop'));
    at(6,  () => { spawn('compta', 120, -40, 'dive', { ty: 170 }); spawn('compta', 240, -90, 'dive', { ty: 210 }); spawn('compta', 360, -40, 'dive', { ty: 170 }); });
    at(9,  () => stream('valise', 5, 'R', 130, 0.4, 'swoop'));
    at(12, () => spawn('absent', 130, -40, 'hover', { ty: 150, stay: 6 }) && spawn('absent', 350, -40, 'hover', { ty: 190, stay: 6 }));
    at(15, () => stream('urgent', 5, 'T', 0, 0.45, 'kamikaze'));
    at(18, () => line('stagiaire', 5, 'sine', { vy: 100 }));
    at(21, () => spawn('manager', 240, -50, 'hover', { ty: 160, stay: 7, drop: 'weapon' }));
    at(22, () => banner('15H00', '« Vendredi, c\'est calme. » Personne. Jamais.'));
    at(25, () => { stream('commercial', 4, 'L', 80, 0.5, 'swoop'); });
    at(28, () => spawn('deuxmin', 140, -40, 'accoste', { ty: 190, stay: 7 }));
    at(30, () => stream('valise', 6, 'L', 110, 0.3, 'swoop'));
    at(33, () => vform('stagiaire', 7, 'down', { vy: 125 }));
    at(36, () => { spawn('absent', 90, -40, 'hover', { ty: 170, stay: 6 }); spawn('absent', 390, -40, 'hover', { ty: 170, stay: 6, drop: 'battery' }); });
    at(39, () => { spawn('maj', 240, -60, 'hover', { ty: 150, stay: 9 }); });
    at(42, () => stream('urgent', 7, 'T', 0, 0.35, 'kamikaze'));
    at(45, () => loopWave('compta', 4, 'L'));
    at(48, () => loopWave('compta', 4, 'R'));
    at(49, () => banner('16H', 'Plus que 2 heures ! (de tickets)'));
    at(52, () => { spawn('deuxmin', 110, -40, 'accoste', { ty: 170, stay: 7 }); spawn('deuxmin', 370, -60, 'accoste', { ty: 210, stay: 7, drop: 'bomb' }); });
    at(55, () => vform('commercial', 5, 'down', { vy: 100 }));
    at(58, () => spawn('accueil', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }));
    at(61, () => { stream('valise', 6, 'R', 100, 0.3, 'swoop'); stream('stagiaire', 6, 'L', 170, 0.3, 'swoop'); });
    at(64, () => { spawn('maj', 130, -60, 'hover', { ty: 150, stay: 8 }); spawn('manager', 350, -50, 'hover', { ty: 190, stay: 7 }); });
    at(68, () => line('absent', 4, 'sine', { vy: 85 }));
    at(72, () => banner('17H', 'Le calme avant la tempête du week-end'));
    at(74, () => stream('urgent', 8, 'T', 0, 0.3, 'kamikaze'));
    at(76, () => { for (let i = 0; i < 5; i++) spawn('compta', 60 + i * 90, -40 - (i % 2) * 50, 'dive', { ty: 150 + (i % 2) * 40 }); });
    at(85.5, () => banner('17H30', 'Personne ne part.'));
    at(80, () => { spawn('deuxmin', 100, -40, 'accoste', { ty: 170, stay: 6 }); spawn('deuxmin', 240, -80, 'accoste', { ty: 220, stay: 6 }); spawn('deuxmin', 380, -40, 'accoste', { ty: 170, stay: 6 }); });
    at(83, () => { spawn('maj', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'life' }); stream('stagiaire', 8, 'L', 90, 0.25, 'swoop'); });
    at(86, () => { stream('valise', 6, 'R', 90, 0.25, 'swoop'); stream('absent', 3, 'L', 190, 0.5, 'swoop'); });
    at(90.5, () => banner('17H55', '« Tu as 2 minutes ? »'));
    at(90, () => { spawn('deuxmin', 90, -40, 'accoste', { ty: 160, stay: 6 }); spawn('deuxmin', 390, -40, 'accoste', { ty: 160, stay: 6, say: "Tu as 2 minutes ?" }); line('urgent', 4, 'kamikaze', { stagger: true }); });
    at(93, () => { spawn('manager', 120, -50, 'hover', { ty: 180, stay: 4 }); spawn('manager', 360, -50, 'hover', { ty: 180, stay: 4 }); });
    // renforts de densité (le vendredi, tout arrive en même temps)
    at(4.5, () => stream('urgent', 3, 'T', 0, 0.5, 'kamikaze'));
    at(7.5, () => line('stagiaire', 4, 'down', { vy: 130 }));
    at(10.5, () => stream('stagiaire', 5, 'R', 70, 0.3, 'swoop'));
    at(13.5, () => line('valise', 4, 'sine', { vy: 95 }));
    at(16.5, () => stream('commercial', 3, 'L', 140, 0.5, 'swoop'));
    at(19.5, () => vform('stagiaire', 5, 'down', { vy: 120 }));
    at(23.5, () => stream('absent', 3, 'R', 80, 0.5, 'swoop'));
    at(26.5, () => stream('urgent', 4, 'T', 0, 0.4, 'kamikaze'));
    at(31.5, () => line('commercial', 4, 'sine', { vy: 85 }));
    at(34.5, () => stream('stagiaire', 6, 'R', 100, 0.25, 'swoop'));
    at(37.5, () => stream('valise', 4, 'L', 150, 0.4, 'swoop'));
    at(40.5, () => line('stagiaire', 5, 'down', { vy: 135 }));
    at(43.5, () => stream('commercial', 4, 'R', 120, 0.4, 'swoop'));
    at(46.5, () => spawn('manager', 300, -50, 'hover', { ty: 170, stay: 6, drop: 'coffee' }));
    at(50.5, () => stream('stagiaire', 6, 'L', 80, 0.25, 'swoop'));
    at(53.5, () => stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'));
    at(56.5, () => stream('absent', 4, 'L', 130, 0.45, 'swoop'));
    at(59.5, () => line('valise', 5, 'sine', { vy: 100 }));
    at(62.5, () => stream('commercial', 4, 'L', 70, 0.4, 'swoop'));
    at(66, () => vform('stagiaire', 7, 'down', { vy: 130 }));
    at(70, () => stream('valise', 5, 'R', 120, 0.3, 'swoop'));
    at(73, () => line('commercial', 4, 'sine', { vy: 90 }));
    at(77.5, () => stream('stagiaire', 7, 'R', 90, 0.22, 'swoop'));
    at(81.5, () => stream('urgent', 5, 'T', 0, 0.35, 'kamikaze'));
    at(85, () => line('stagiaire', 5, 'down', { vy: 140 }));
    at(88, () => stream('commercial', 4, 'R', 100, 0.4, 'swoop'));
    at(91.5, () => stream('valise', 5, 'L', 130, 0.3, 'swoop'));
    at(94.5, () => line('stagiaire', 4, 'down', { vy: 140 }));
  },
  warning: ['⚠ ALERTE VENDREDI 17H59 ⚠', 'Le serveur du placard fait un drôle de bruit'],
  boss: {
    name: 'LE SERVEUR DE 2009',
    quote: 'NE PAS ÉTEINDRE',
    intro: ['LE SERVEUR DE 2009', 'SRV-2009 · uptime : 5 800 jours'],
    firstSay: 'ZZZZZZZZZZZZ… (ventilateur)',
    hp: 600,
    y: 152,
    hit: { w: 103, top: 85, bottom: 135 },
    turrets: [[-85, 62], [85, 62]],
    mouthY: 88,
    sway: 0.8,
    // final boss: drawing enlarged by 25 %
    draw(ctx, b, api) { ctx.save(); ctx.scale(1.25, 1.25); this.drawTower(ctx, b, api); ctx.restore(); },
    drawTower(ctx, b, api) {
      const ph = b.phase, dying = b.dying > 0, t = b.t;
      const rr = api.rr;
      const spin = t * (ph === 1 ? 7 : ph === 2 ? 15 : 28) * (dying ? 0.3 : 1);
      // ombre
      ctx.fillStyle = 'rgba(51,51,51,.18)'; ctx.beginPath(); ctx.ellipse(18, 125, 100, 18, 0, 0, api.TAU); ctx.fill();
      // câbles
      ctx.strokeStyle = '#333'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(sd * 70, 70); ctx.bezierCurveTo(sd * 130, 60 + Math.sin(t * 2) * 6, sd * 150, 110, sd * 200, 100); ctx.stroke();
        ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(sd * 200, 100, 8, 0, api.TAU); ctx.fill();
      }
      ctx.strokeStyle = api.C.jaune; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-60, 110); ctx.bezierCurveTo(-120, 130, -160, 120, -190, 135); ctx.stroke();
      ctx.lineCap = 'butt';
      // tour beige
      ctx.fillStyle = ph === 3 ? '#D9C9A8' : '#E6D8B8'; ctx.strokeStyle = '#8B7A57'; ctx.lineWidth = 4;
      rr(-78, -68, 156, 192, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; rr(-72, -62, 18, 180, 6); ctx.fill();
      ctx.fillStyle = 'rgba(139,122,87,.25)'; ctx.fillRect(60, -60, 12, 180);
      // lecteur de disquettes + CD
      ctx.fillStyle = '#C9B98F'; rr(-56, -54, 112, 20, 3); ctx.fill(); ctx.strokeStyle = '#8B7A57'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#333'; ctx.fillRect(-46, -46, 60, 5);
      ctx.fillStyle = '#B5A57C'; rr(-56, -28, 112, 20, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#333'; ctx.fillRect(-46, -20, 44, 4);
      ctx.fillStyle = '#E6D8B8'; ctx.fillRect(14, -22, 30, 8); ctx.strokeRect(14, -22, 30, 8);
      // afficheur d'uptime
      ctx.fillStyle = '#1B1B1B'; rr(-50, -2, 100, 22, 3); ctx.fill();
      ctx.fillStyle = dying ? '#FBC303' : ph === 3 ? '#FF5A5A' : '#3DDC84';
      ctx.font = `800 11px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(dying ? 'BIOS… OK ✔' : ph === 3 ? 'ERR 0x2009' : 'UP 5800 j', 0, 10);
      // ventilo principal
      const fx = 0, fy = 62, fr = 36;
      ctx.fillStyle = '#2B2B2B'; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, api.TAU); ctx.fill();
      ctx.strokeStyle = '#8B7A57'; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(spin);
      ctx.fillStyle = ph === 3 ? '#CC3366' : '#bbb';
      for (let i = 0; i < 5; i++) {
        ctx.save(); ctx.rotate(i / 5 * api.TAU);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -10, 30, -4); ctx.quadraticCurveTo(20, 8, 0, 4); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, api.TAU); ctx.fill();
      ctx.restore();
      // grille du ventilo
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5;
      for (let r = 12; r <= 34; r += 11) { ctx.beginPath(); ctx.arc(fx, fy, r, 0, api.TAU); ctx.stroke(); }
      // petits ventilos latéraux (accélèrent aussi)
      for (const sd of [-1, 1]) {
        const cx = sd * 60, cy = 50;
        ctx.fillStyle = '#2B2B2B'; ctx.beginPath(); ctx.arc(cx, cy, 11, 0, api.TAU); ctx.fill();
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(spin * 1.3 * sd);
        ctx.fillStyle = '#ddd';
        for (let i = 0; i < 3; i++) { ctx.rotate(api.TAU / 3); ctx.fillRect(0, -2, 10, 4); }
        ctx.restore();
      }
      // LED qui clignotent
      const cols = ['#3DDC84', '#FBC303', '#CC3366', '#3DDC84', '#2F6FE0'];
      for (let i = 0; i < 5; i++) {
        const on = dying ? Math.floor(t * 10) % 2 === 0 : (Math.floor(t * (ph === 1 ? 3 : ph === 2 ? 6 : 12) + i * 1.7) % 2 === 0);
        ctx.fillStyle = on ? (ph === 3 && !dying ? '#FF3B3B' : cols[i]) : '#6b6b55';
        ctx.beginPath(); ctx.arc(-50 + i * 14, 108, 4, 0, api.TAU); ctx.fill();
      }
      // bouton power
      ctx.fillStyle = '#8B7A57'; ctx.beginPath(); ctx.arc(46, 108, 7, 0, api.TAU); ctx.fill();
      ctx.strokeStyle = '#E6D8B8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(46, 108, 4, -2.4, 0.9 + 3.14 - 0.3 + 0.0, false); ctx.stroke();
      // étiquette "Windows 2000 / Pentium"
      ctx.fillStyle = '#fff'; rr(-70, -66, 0.1, 0.1, 1); 
      // Post-it NE PAS ÉTEINDRE
      ctx.save(); ctx.translate(50, -20 + (dying ? 20 : 0)); ctx.rotate(0.14);
      ctx.fillStyle = 'rgba(51,51,51,.15)'; ctx.fillRect(-28, -22, 62, 52);
      ctx.fillStyle = api.C.jaune; ctx.fillRect(-30, -24, 62, 52);
      ctx.fillStyle = api.C.rose; ctx.font = `800 9px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('NE PAS', 1, -10); ctx.fillText('ÉTEINDRE', 1, 2);
      ctx.fillStyle = api.C.texte; ctx.font = `700 7px ${api.F_UI}`; ctx.fillText('(sérieux) – 2009', 1, 16);
      ctx.restore();
      // aspiration visuelle en phase 2/3 : petits traits vers le ventilo
      if (ph >= 2 && !dying) {
        ctx.strokeStyle = 'rgba(151,58,115,.28)'; ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * api.TAU + t * 3, r1 = 50 + ((t * 60 + i * 20) % 50);
          ctx.beginPath(); ctx.arc(fx, fy, r1, a, a + 0.5); ctx.stroke();
        }
      }
      // fumée (phase 3)
      if (ph === 3 || dying) {
        for (let i = 0; i < 7; i++) {
          const k = (t * 0.6 + i / 7) % 1, sx = Math.sin(i * 2.3 + t) * 18 + (i - 3) * 8;
          ctx.globalAlpha = (1 - k) * 0.55; ctx.fillStyle = i % 2 ? '#8a8a8a' : '#b8b0a8';
          ctx.beginPath(); ctx.arc(sx, -70 - k * 60, 10 + k * 16, 0, api.TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      // tremblements d'étincelles
      if (ph >= 2 && !dying && Math.floor(t * 8) % 3 === 0) api.emoji('⚡', -84 + (Math.floor(t * 8) % 5) * 6, -30, 18);
    },
    says: ['ZZZZZZZZZZZZZZZZZZZZZZ', 'Personne ne sait ce que je fais.', "Si on m'éteint, TOUT s'arrête.",
      "Uptime : 5 800 jours. Respectez ça.", "J'ai survécu à 4 DSI et 2 déménagements.", 'Je tourne sous un Windows dont on tait le nom.',
      "Le Post-it dit « NE PAS ÉTEINDRE ». Il a raison.", "Il y a un fichier .xls sur moi. Il est vital.", "Ne me touchez pas, je fonctionne !"],
    phaseLines: [null, ['PHASE 2', 'Le ventilateur passe en mode avion', 'VROOOOUUUUUMMM !!!'],
      ['PHASE 3', 'Redémarrage programmé… à 18h00', "ALERTE : TEMPÉRATURE CRITIQUE !"]],
    phases: [
      [{ type: 'ring', em: '🌫️', n: 14, speed: 115, cd: 1.6, sfx: 'printer' },
       { type: 'fan', em: '⚡', n: 5, spread: 0.9, speed: 185, size: 22, cd: 1.4 },
       { type: 'custom', fn: ventilateur, cd: 2.4 },
       { type: 'fan', em: '⚡', n: 7, spread: 1.2, speed: 170, cd: 1.5 }],
      [{ type: 'custom', fn: ventilateur, cd: 2.4 },
       { type: 'ring', em: '🌫️', n: 16, speed: 130, cd: 1.3, from: 'turrets', spin: 2 },
       { type: 'fan', em: '⚡', n: 9, spread: 1.4, speed: 175, cd: 1.3 },
       { type: 'summon', enemy: 'urgent', pattern: 'kamikaze', offsets: [-90, 90], cd: 1.6 },
       { type: 'spiral', em: '⚡', dur: 1.5, rate: 0.08, arms: 2, speed: 150, cd: 2 }],
      [{ type: 'beam', label: 'REDÉMARRAGE PROGRAMMÉ', em: '🔌', say: 'REDÉMARRAGE DANS 3… 2…', cd: 1.2 },
       { type: 'custom', fn: ventilateur, cd: 2.0 },
       { type: 'ring', em: '🌫️', n: 20, speed: 140, cd: 1.1 },
       { type: 'spiral', em: '⚡', dur: 2, rate: 0.06, arms: 3, speed: 160, cd: 2.0 },
       { type: 'fan', em: '🔥', n: 11, spread: 1.7, speed: 190, size: 20, cd: 1.2 }],
    ],
    summon: { type: 'stagiaire', from: 2, every: [8, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Uptime : 0 jour. Ah… ça va mieux en fait.',
    clear: ['BON WEEK-END ✔', 'Il est 18h01. Le téléphone sonne. Ne décrochez pas.'],
    bonus: 30000,
  },
  report: {
    headline: 'Vendredi 18h01 : bon week-end ! 🥂',
    rows: [['Tickets traités', 'Tous. Vraiment tous.'], ['Café consommé', 'Déraisonnable'], ['Serveur du placard', 'Redémarré (et il va mieux)']],
    stars: 5,
    quote: '« Lundi, on regardera ça. Ou pas. »',
  },
});
