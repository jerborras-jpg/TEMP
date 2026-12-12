/* Niveau 20 — Le bureau RH : la clôture de la paie */
/* Attaque originale « SOMME DE COLONNES » : des colonnes de cellules tombent, deux colonnes restent libres près du joueur */
function colonnesSomme(b, api) {
  const n = 8, w = 60, pc = Math.max(0, Math.min(n - 1, Math.floor(api.player.x / w)));
  const g2 = pc < n - 1 ? pc + 1 : pc - 1;
  const ems = ['🟩', '🟨', '🟦'];
  for (let c = 0; c < n; c++) {
    if (c === pc || c === g2) continue;
    for (let k = 0; k < 4; k++) {
      api.after(k * 0.3 + (c % 2) * 0.12, () => { if (api.boss) api.eShot(c * w + w / 2, -12, Math.PI / 2, 150, ems[c % 3], 24); });
    }
  }
  api.SFX.ticket(); api.bossSay('=SOMME(A1:A10000)');
  return 2.8;
}
/* Attaque originale « TRI SUR PLACE » : des lignes de cellules avec un trou qui se décale */
function triSurPlace(b, api) {
  let gx = Math.max(90, Math.min(390, api.player.x + api.rand(-70, 70)));
  for (let r = 0; r < 3; r++) {
    const cx = gx;
    api.after(r * 0.75, () => {
      if (!api.boss) return;
      for (let x = 20; x < 470; x += 40) { if (Math.abs(x - cx) < 66) continue; api.eShot(x, -12, Math.PI / 2, 135, '🔢', 24); }
    });
    gx = Math.max(90, Math.min(390, gx + api.pick([-1, 1]) * api.rand(50, 95)));
  }
  api.SFX.whoosh(); api.bossSay('Tri croissant. Ou décroissant ?');
  return 3.2;
}
/* Attaque originale « RECALCUL AUTOMATIQUE » : trois anneaux décalés */
function recalcul(b, api) {
  for (let r = 0; r < 3; r++) {
    api.after(r * 0.45, () => {
      if (!api.boss) return;
      const n = 14, off = r * 0.22;
      for (let i = 0; i < n; i++) api.eShot(b.x, b.y + 30, off + i / n * api.TAU, 118, r % 2 ? '🟥' : '❌', 22);
      api.SFX.printer();
    });
  }
  api.bossSay('RECALCUL AUTOMATIQUE !');
  return 2.8;
}
/* caption painted flat on the room floor (stays sharp under the relief of the furniture), with a light outline */
function floorLabel(h, s, x, y, col, size = 9) {
  const g = h.floorG; g.save(); g.font = '800 ' + size + 'px ' + h.F_UI; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
HDS.registerLevel({
  id: 20,
  name: 'Vendredi 18h : la clôture de la paie',
  clock: { day: 'VEN', from: 14 * 60, to: 17 * 60 + 59 },
  bossAt: 97,
  difficulty: { hp: 1.9, bullet: 1.4 },
  panic: {
    lines: ['La paie part à dix-huit heures !', 'Mon tableau affiche des dièses !', "Le calcul tourne depuis midi !", 'Il manque une ligne sur dix mille !', "Ça dit « traitement en cours » !", "Pas de panique ! Si, un peu !"],
    rings: ['bell', 'desk', 'mobile', 'notif', 'dtmf', 'hold', 'fax'],
    people: ['👩‍💼', '🧑‍💼', '👩‍💻'],
  },
  scrollSpeed: 62,
  bg: {
    floor: '#F8F7FB', floorAlt: '#EEEBF5',
    corridor: '#EEF3FF', line: '#2F6FE0',
    plan: [['tableur', 'calculs'], ['i', 'erp'], ['bdd', 'bulletins'], ['calculs', 'i'], ['erp', 'tableur'], ['bulletins', 'bdd']],
    props: {
      tableur(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'BUREAU PAIE', col: h.C.prune });
        g.fillStyle = '#2F3350'; h.rr(x + 7, y + 25, 162, 156, 4); g.fill();   // the big screen with THE spreadsheet
        g.fillStyle = '#1F7A4D'; g.fillRect(x + 10, y + 28, 156, 18);
        h.label('PAIE_DÉCEMBRE_FINAL_v27', x + 88, y + 37, '#fff', 9);
        const cols = 5, rows = 6;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const cx = x + 11 + c * 31, cy = y + 48 + r * 21;
          const bad = (r * 3 + c * 5) % 11 === 0, bad2 = (r * 7 + c) % 13 === 0;
          g.fillStyle = bad ? '#FFD6DE' : bad2 ? '#FFF0B3' : (r === 0 ? '#E6E1F0' : '#fff');
          g.fillRect(cx, cy, 30, 19); g.strokeStyle = '#D9D2E6'; g.lineWidth = 1; g.strokeRect(cx, cy, 30, 19);
          if (bad) h.label('#REF!', cx + 15, cy + 10, '#CC1F45', 7);
          else if (bad2) h.label('#DIV/0!', cx + 15, cy + 10, '#B07A00', 6);
          else if (r > 0) h.label(String(Math.floor(h.R() * 900 + 100)), cx + 15, cy + 10, '#555', 7);
        }
        floorLabel(h, '10 000 lignes (il en manque une)', x + 88, y + 194, h.C.rose, 8);
      },
      bdd(g, x, y, h) {
        h.room(x, y, { floor: 'tech', name: 'BASE PAIE', col: h.C.prune, windows: false });
        g.fillStyle = 'rgba(0,0,0,.2)'; h.rr(x + 21, y + 35, 138, 144, 4); g.fill(); g.fillStyle = '#2B2840'; h.rr(x + 18, y + 32, 138, 144, 4); g.fill();   // the database server
        
        for (let i = 0; i < 5; i++) {
          const yy = y + 40 + i * 28;
          g.fillStyle = '#3A3550'; h.rr(x + 22, yy, 132, 24, 4); g.fill();
          g.fillStyle = '#6A6590'; g.fillRect(x + 30, yy + 8, 60, 3); g.fillRect(x + 30, yy + 15, 44, 3);
          g.fillStyle = (i % 3 === 0) ? '#FBC303' : '#3DDC84'; g.beginPath(); g.arc(x + 140, yy + 12, 4, 0, h.TAU); g.fill();
        }
        h.em('🗄️', x + 36, y + 186, 20); h.em('〰️', x + 120, y + 186, 18);
        floorLabel(h, '« hmmmmmmm… »', x + 88, y + 196, h.C.rose, 8);
      },
      calculs(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'SERVICE CALCULS', col: h.C.prune });
        h.table(x + 88, y + 106, 150, 116, 'rect'); h.chair(x + 30, y + 40, Math.PI); h.chair(x + 146, y + 40, Math.PI);
        
        h.em('🧮', x + 44, y + 76, 30); h.em('🧮', x + 120, y + 84, 26); h.em('🧾', x + 84, y + 122, 30);
        h.em('🔢', x + 40, y + 146, 22); h.em('📏', x + 128, y + 146, 18); h.em('✏️', x + 146, y + 112, 16);
        g.fillStyle = '#fff'; h.rr(x + 20, y + 168, 136, 24, 6); g.fill(); g.strokeStyle = h.C.rose; g.lineWidth = 2; g.stroke();
        h.label('ON REFAIT À LA MAIN ?', x + 88, y + 180, h.C.rose, 9);
      },
      erp(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'PROGICIEL DE PAIE', col: h.C.prune });
        h.desk(x + 49, y + 150, true);
        g.fillStyle = '#2F3350'; h.rr(x + 14, y + 26, 148, 104, 6); g.fill();   // wall screen
        g.fillStyle = '#2F6FE0'; g.fillRect(x + 20, y + 32, 136, 92);
        h.label('TRAITEMENT EN COURS…', x + 88, y + 52, '#fff', 9);
        g.fillStyle = 'rgba(255,255,255,.3)'; h.rr(x + 30, y + 70, 108, 12, 6); g.fill();
        g.fillStyle = '#fff'; h.rr(x + 30, y + 70, 99, 12, 6); g.fill();
        h.label('97 %  (depuis 11h)', x + 88, y + 100, '#fff', 9);
        h.em('⏳', x + 150, y + 150, 18);
        floorLabel(h, 'ne pas fermer la fenêtre', x + 88, y + 140, h.C.rose, 8);
      },
      bulletins(g, x, y, h) {
        h.room(x, y, { floor: 'vinyl', name: 'BULLETINS DE PAIE', col: h.C.prune });
        h.table(x + 80, y + 96, 140, 90, 'rect', '#D7D2C8'); h.cabinet(x + 104, y + 140, 56, 28, '#9AA0A8');
        for (let i = 0; i < 4; i++) {
          g.save(); g.translate(x + 50 + i * 24, y + 90); g.rotate(-0.2 + i * 0.12);
          g.fillStyle = '#fff'; g.fillRect(-22, -34, 44, 64); g.strokeStyle = h.C.prune; g.lineWidth = 1.5; g.strokeRect(-22, -34, 44, 64);
          g.fillStyle = '#C9C1DA'; for (let k = 0; k < 5; k++) g.fillRect(-16, -26 + k * 9, 32 - (k % 2) * 8, 3);
          g.restore();
        }
        h.em('🖨️', x + 130, y + 150, 30); h.em('✉️', x + 40, y + 160, 22);
        floorLabel(h, '(merci les RH !)', x + 88, y + 192, h.C.rose, 9);
      },
    },
    signs: [['VERS LA PAIE →', 120, '#2F6FE0'], ['ÉCHÉANCE 18H', 560, '#CC3366'], ['#REF! PAR ICI', 1040]],
  },
  music: {   // ragtime (composition originale)
    bpm: 100, swing: 0,
    lead: HDS.api.N(`G4 . C5 E5 . G5 . E5 G5 . A5 . G5 . E5 .
                     C5 . E5 . D5 C5 . A4 G4 . . . . . . .
                     B4 . D5 F5 . G5 . F5 D5 . B4 . G4 . B4 .
                     C5 . E5 G5 . C6 . . . . G5 . C6 . . .
                     A4 . C5 F5 . A5 . F5 A5 . G5 . F5 . C5 .
                     E5 . G5 . C6 . G5 . E5 . C5 . E5 . G5 .
                     F5 . D5 . B4 . G4 . F5 . E5 . D5 . B4 .
                     C5 . . . G4 . . . C5 . . . . . . .`),
    lead2: HDS.api.N(`. . . . G3 . . . . . . . G3 . . .
                     . . . . G3 . . . . . . . G3 . . .
                     . . . . B3 . . . . . . . B3 . . .
                     . . . . G3 . . . . . . . G3 . . .
                     . . . . C4 . . . . . . . C4 . . .
                     . . . . G3 . . . . . . . G3 . . .
                     . . . . B3 . . . . . . . B3 . . .
                     . . . . G3 . . . . . . . G3 . . .`),
    bass: HDS.api.N(`C2 . . . . . . . G2 . . . . . . .
                     C2 . . . . . . . G2 . . . . . . .
                     G2 . . . . . . . D3 . . . . . . .
                     C2 . . . . . . . G2 . . . . . . .
                     F2 . . . . . . . C3 . . . . . . .
                     C2 . . . . . . . G2 . . . . . . .
                     G2 . . . . . . . D3 . . . . . . .
                     C2 . . . . . . . G2 . . . . . . .`),
    arp: HDS.api.N(`. . . . E3 . . . . . . . E3 . . .
                     . . . . E3 . . . . . . . E3 . . .
                     . . . . F3 . . . . . . . F3 . . .
                     . . . . E3 . . . . . . . E3 . . .
                     . . . . A3 . . . . . . . A3 . . .
                     . . . . E3 . . . . . . . E3 . . .
                     . . . . F3 . . . . . . . F3 . . .
                     . . . . E3 . . . . . . . E3 . . .`),
    drums: HDS.api.Dr(`. . . . r . . . . . . . r . . .`),
    leadType: 'square', leadVol: 0.09, leadGate: 0.6, lead2Type: 'triangle', lead2Vol: 0.1, bassType: 'triangle', bassVol: 0.32, bassGate: 0.5, arpType: 'triangle', arpVol: 0.04,
  },
  bossMusic: {
    bpm: 180, swing: 0,
    lead: HDS.api.N(`D5 . D5 F5 . A5 . F5 . D5 . C#5 . D5 .   Bb4 . Bb4 D5 . F5 . D5 . Bb4 . A4 . Bb4 .
             G4 . G4 Bb4 . D5 . Bb4 . G4 . A4 . C#5 .   D5 . F5 A5 . D6 . C6 . A5 . F5 . E5 . .`),
    bass: HDS.api.riff(['D2', 'Bb1', 'G1', 'A1'], [0, 0, 12, 0, 0, 12, 0, 7]),
    arp: HDS.api.riff(['D5', 'F5', 'A5', 'F5'], [0, 0, 0, 0]).map((n, i) => i % 4 === 3 ? n : null),
    drums: HDS.api.Dr(`kh . h . sh . h k kh . hk . sh . hk h`),
    leadType: 'square', leadVol: 0.065, bassType: 'sawtooth', bassVol: 0.14, arpType: 'square', arpVol: 0.028,
  },
  enemies: {
    ref: { name: '#REF!', em: '❌', hp: 3, size: 40, score: 200, col: '#CC1F45', atk: 'erreur', cd: [1.7, 2.5],
      say: ['#REF!', 'Référence introuvable.', 'La cellule a disparu !', 'Qui a supprimé la colonne B ?'],
      kill: ['Référence retrouvée ✔', 'Erreur corrigée', 'Cellule réparée'], voice: 1.2 },
    circ: { name: 'Référence circulaire', em: '🔁', hp: 5, size: 42, score: 300, col: '#2F6FE0', atk: 'boucle', cd: [2, 2.9], spin: 2.5,
      say: ['A dépend de B…', '…qui dépend de A.', 'Je tourne en rond, pardon.', 'Calcul itératif en cours…'],
      kill: ['Boucle brisée ✔', 'Itération finale', 'Plus de dépendance'], voice: 0.9, noChair: true },
    macro: { name: 'Macro emballée', em: '⚙️', hp: 4, size: 40, score: 250, col: '#973A73', atk: 'macro', cd: [1.8, 2.6], spin: 4,
      say: ['Je répète. Je répète.', 'Macro : étape 1 sur 40 000.', 'Boucle sans fin, comme prévu.', 'Enregistrement en cours…'],
      kill: ['Macro arrêtée ✔', 'Fin de procédure', 'Échap enfin pressée'], voice: 1.5, noChair: true },
    gele: { name: 'Tableur figé', em: '🥶', hp: 13, size: 50, score: 700, col: '#5BA7D6', atk: 'gel', cd: [2.4, 3.2], tough: true,
      say: ['(ne répond pas)', 'Le curseur sablier est là.', 'Attendez, ça va revenir.', 'Fenêtre grisée…'],
      kill: ['Dégelé ✔', 'Redémarrage forcé', 'Récupération du fichier : OK'], voice: 0.7, prop: '🧊' },
    div0: { name: '#DIV/0!', em: '➗', hp: 1, size: 36, score: 100, col: '#E0345F', atk: null, noChair: true, spin: 3,
      say: ['Divisé par zéro !', 'Impossible, mais je viens quand même.', '#DIV/0!'],
      kill: ['Zéro pointé', 'Dénominateur corrigé'], voice: 1.4 },
  },
  attacks: {
    erreur(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.55, 165, '❌', 22); api.SFX.ticket(); },
    boucle(e, api) {
      const a = api.aim(e.x, e.y);
      for (const c of [-1.3, 1.3]) { const s = api.eShot(e.x, e.y + 12, a, 130, '🔁', 22, { spin: 5 }); s.curve = c; }
      api.SFX.usb();
    },
    macro(e, api) {
      const a = api.aim(e.x, e.y);
      for (let i = 0; i < 3; i++) api.after(i * 0.16, () => { if (!e.dead) { const s = api.eShot(e.x, e.y + 10, a + (i - 1) * 0.12, 105, '⚙️', 20, { spin: 6 }); s.acc = 1; } });
      api.SFX.mail();
    },
    gel(e, api) {
      for (let i = 0; i < 10; i++) api.eShot(e.x, e.y, i / 10 * api.TAU + e.t, 100, '🧊', 20, { spin: 2 });
      api.eShot(e.x, e.y + 14, api.aim(e.x, e.y), 180, '🧊', 22);
      api.SFX.printer();
    },
  },
  patterns: {
    circ(e, dt, api) {
      if (e.cx === undefined) { e.cx = e.x - 70; e.cy = e.y; e.ang = 0; }
      e.cy += 52 * dt; e.ang += 1.9 * dt;
      e.x = Math.max(30, Math.min(450, e.cx + Math.cos(e.ang) * 70));
      e.y = e.cy + Math.sin(e.ang) * 42;
    },
    macroRun(e, dt, api) {
      e.y += 80 * dt;
      const s = Math.sin(e.t * 1.4 + e.phase);
      e.x = Math.max(24, Math.min(456, e.x0 + Math.sign(s) * 80 * Math.min(1, Math.abs(s) * 4)));
    },
  },
  killLines: ['Ligne supprimée ✔', 'Ctrl+Z !', 'Total : 0 erreur', 'Cellule fusionnée', 'Feuille 2 sur 38', 'Merci les RH !'],
  onUpdate(dt, api) {
    const bs = api.bullets;
    for (let i = 0; i < bs.length; i++) {
      const s = bs[i];
      if (s.curve) {                                  // boucle : la trajectoire s'enroule
        const a = s.curve * dt, c = Math.cos(a), sn = Math.sin(a), vx = s.vx, vy = s.vy;
        s.vx = vx * c - vy * sn; s.vy = vx * sn + vy * c;
        if (s.t > 1.6) s.curve = 0;
      }
      if (s.acc && s.t < 1.8) { const k = 1 + 0.55 * dt; s.vx *= k; s.vy *= k; }   // macro : accélère
    }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    const circ = (x, y, o) => spawn('circ', x, y, 'circ', o || {});
    at(0.3, () => banner('VENDREDI 14H00', 'Niveau 20 — Le bureau RH : la paie part à 18h'));
    at(3,  () => stream('ref', 5, 'L', 90, 0.32, 'swoop'));
    at(6,  () => { circ(150, -30); circ(340, -80); });
    at(9,  () => stream('macro', 5, 'R', 130, 0.35, 'swoop'));
    at(12, () => { spawn('gele', 240, -60, 'hover', { ty: 150, stay: 8 }); line('div0', 4, 'down', { vy: 120 }); });
    at(15, () => stream('div0', 6, 'T', 0, 0.35, 'kamikaze'));
    at(18, () => { spawn('ref', 100, -40, 'dive', { ty: 170 }); spawn('ref', 240, -90, 'dive', { ty: 210 }); spawn('ref', 380, -40, 'dive', { ty: 170 }); });
    at(20.5, () => banner('14H45', '« Il manque une ligne sur 10 000 »'));
    at(22, () => stream('macro', 6, 'L', 80, 0.3, 'swoop'));
    at(25, () => { circ(110, -30); circ(240, -90); circ(370, -30, { drop: 'weapon' }); });
    at(28, () => vform('ref', 7, 'down', { vy: 125 }));
    at(31, () => { spawn('gele', 130, -60, 'hover', { ty: 160, stay: 8 }); spawn('gele', 350, -60, 'hover', { ty: 200, stay: 8 }); });
    at(34, () => stream('div0', 7, 'T', 0, 0.3, 'kamikaze'));
    at(37, () => { stream('macro', 5, 'R', 100, 0.3, 'swoop'); stream('ref', 5, 'L', 170, 0.3, 'swoop'); });
    at(41, () => { loopWave('compta', 4, 'L'); circ(300, -40); });
    at(44, () => line('macro', 5, 'macroRun', { vy: 80 }));
    at(46.5, () => banner('15H30', 'Le calcul tourne. Depuis midi.'));
    at(48, () => { spawn('gele', 240, -60, 'hover', { ty: 150, stay: 9, drop: 'life' }); stream('div0', 5, 'T', 0, 0.4, 'kamikaze'); });
    at(52, () => { circ(90, -30); circ(200, -70); circ(290, -70); circ(390, -30); });
    at(55, () => vform('macro', 7, 'down', { vy: 125 }));
    at(58, () => { stream('ref', 7, 'R', 80, 0.25, 'swoop'); });
    at(61, () => { spawn('gele', 110, -60, 'hover', { ty: 150, stay: 8, drop: 'bomb' }); spawn('gele', 370, -60, 'hover', { ty: 190, stay: 8 }); });
    at(64, () => line('div0', 6, 'sine', { vy: 95 }));
    at(67, () => { loopWave('ref', 4, 'R'); loopWave('macro', 4, 'L'); });
    at(70, () => banner('16H30', "L'ERP : « traitement en cours… » (97 %)"));
    at(71, () => { circ(130, -30); circ(350, -60); stream('div0', 6, 'T', 0, 0.3, 'kamikaze'); });
    at(74, () => line('macro', 6, 'macroRun', { vy: 85 }));
    at(77, () => { spawn('gele', 240, -60, 'hover', { ty: 150, stay: 8, drop: 'weapon' }); stream('ref', 6, 'L', 100, 0.25, 'swoop'); stream('ref', 6, 'R', 190, 0.25, 'swoop'); });
    at(81, () => { circ(100, -30); circ(240, -60); circ(380, -30); });
    at(84, () => vform('ref', 9, 'down', { vy: 130 }));
    at(86.5, () => banner('17H30', 'Plus que 30 minutes pour valider !'));
    at(88, () => { stream('div0', 9, 'T', 0, 0.25, 'kamikaze'); spawn('gele', 130, -60, 'hover', { ty: 160, stay: 6 }); spawn('gele', 350, -60, 'hover', { ty: 160, stay: 6, drop: 'battery' }); });
    at(91.5, () => { stream('macro', 6, 'R', 90, 0.25, 'swoop'); stream('ref', 6, 'L', 150, 0.25, 'swoop'); });
    at(94, () => { circ(110, -30); circ(370, -30); line('div0', 5, 'down', { vy: 135 }); });
    // renforts de densité
    at(4.5, () => line('div0', 4, 'down', { vy: 125 }));
    at(7.5, () => stream('div0', 4, 'T', 0, 0.4, 'kamikaze'));
    at(10.5, () => line('ref', 4, 'sine', { vy: 95 }));
    at(13.5, () => stream('ref', 4, 'R', 70, 0.3, 'swoop'));
    at(16.5, () => line('macro', 4, 'macroRun', { vy: 80 }));
    at(23.5, () => stream('div0', 5, 'T', 0, 0.35, 'kamikaze'));
    at(29.5, () => stream('macro', 4, 'L', 130, 0.3, 'swoop'));
    at(39.5, () => line('ref', 5, 'down', { vy: 135 }));
    at(49.5, () => stream('ref', 5, 'R', 120, 0.28, 'swoop'));
    at(59.5, () => line('macro', 4, 'sine', { vy: 95 }));
    at(65.5, () => stream('ref', 5, 'L', 110, 0.28, 'swoop'));
    at(72.5, () => spawn('manager', 240, -50, 'hover', { ty: 170, stay: 6, drop: 'coffee' }));
    at(79.5, () => line('div0', 5, 'down', { vy: 140 }));
    at(83, () => stream('macro', 5, 'L', 70, 0.25, 'swoop'));
    at(89.5, () => line('ref', 5, 'sine', { vy: 100 }));
    at(96, () => line('div0', 4, 'down', { vy: 140 }));
  },
  warning: ['⚠ ÉCHÉANCE PAIE : 17H59 ⚠', 'Le Tableur Géant : 10 000 lignes de caractère'],
  boss: {
    name: 'LE TABLEUR GÉANT',
    quote: '« Recalcul en cours… »',
    intro: ['LE TABLEUR GÉANT', 'PAIE_DÉCEMBRE_FINAL_v27_VRAIMENT'],
    firstSay: 'Ouverture du fichier… (3 min)',
    hp: 760,
    y: 150,
    hit: { w: 125, top: 72, bottom: 82 },
    turrets: [[-112, 62], [112, 62]],
    mouthY: 60,
    draw(ctx, b, api) {
      const ph = b.phase, dying = b.dying > 0, t = b.t, rr = api.rr;
      ctx.fillStyle = 'rgba(51,51,51,.16)'; ctx.beginPath(); ctx.ellipse(10, 112, 120, 14, 0, 0, api.TAU); ctx.fill();
      // fenêtre
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1F7A4D'; ctx.lineWidth = 4; rr(-128, -76, 256, 170, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ph === 3 ? '#B01E3F' : '#1F7A4D'; rr(-128, -76, 256, 24, 10); ctx.fill(); ctx.fillRect(-128, -62, 256, 10);
      ctx.fillStyle = '#fff'; ctx.font = `800 10px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(dying ? 'paie_FINAL_enregistré ✔' : 'PAIE_DÉCEMBRE_FINAL_v27_VRAIMENT', -8, -64);
      for (let i = 0; i < 3; i++) { ctx.fillStyle = ['#FBC303', '#fff', '#CC3366'][i]; ctx.beginPath(); ctx.arc(94 + i * 12, -64, 4, 0, api.TAU); ctx.fill(); }
      // barre de formule
      ctx.fillStyle = '#EEE9F6'; ctx.fillRect(-122, -48, 244, 14);
      ctx.fillStyle = '#555'; ctx.font = `700 9px ${api.F_UI}`; ctx.textAlign = 'left';
      ctx.fillText(dying ? 'fx  =FIN' : ph === 1 ? 'fx  =SOMME(A1:A10000)' : ph === 2 ? 'fx  =A1/B1+#REF!' : 'fx  =SI(PANIQUE;1;1)', -116, -41);
      // grille
      const cols = 7, rows = 6, cw = 34, ch = 19, gx = -119, gy = -30;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = gx + c * cw, y = gy + r * ch, seed = (r * 7 + c * 3 + Math.floor(t * (ph === 1 ? 0.6 : ph === 2 ? 1.5 : 3))) % 11;
        let fill = r === 0 || c === 0 ? '#E6E1F0' : '#fff', txt = '', tc = '#555';
        if (r > 0 && c > 0 && !dying) {
          if (seed === 0) { fill = '#FFD6DE'; txt = '#REF!'; tc = '#CC1F45'; }
          else if (seed === 5 && ph >= 2) { fill = '#FFE5A8'; txt = '#DIV/0!'; tc = '#9A6200'; }
          else if (ph === 3 && seed === 8) { fill = '#CC1F45'; txt = '#####'; tc = '#fff'; }
        }
        ctx.fillStyle = fill; ctx.fillRect(x, y, cw - 1, ch - 1);
        ctx.strokeStyle = '#D5CDE5'; ctx.lineWidth = 1; ctx.strokeRect(x, y, cw - 1, ch - 1);
        ctx.textAlign = 'center';
        if (r === 0 && c > 0) { ctx.fillStyle = '#777'; ctx.font = `800 8px ${api.F_UI}`; ctx.fillText('ABCDEF'[c - 1], x + cw / 2, y + ch / 2); }
        else if (c === 0 && r > 0) { ctx.fillStyle = '#777'; ctx.font = `800 8px ${api.F_UI}`; ctx.fillText(String(r * 1666), x + cw / 2, y + ch / 2); }
        else if (txt) { ctx.fillStyle = tc; ctx.font = `800 7px ${api.F_UI}`; ctx.fillText(txt, x + cw / 2, y + ch / 2); }
      }
      // visage : deux cellules-yeux et une bouche
      const ex = Math.max(-5, Math.min(5, (api.player.x - b.x) / 40));
      for (const sx of [-48, 14]) {
        ctx.fillStyle = dying ? '#bbb' : '#fff'; ctx.strokeStyle = '#1F7A4D'; ctx.lineWidth = 3; rr(sx, -9, 36, 30, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = dying ? '#555' : ph === 3 ? '#CC1F45' : '#333';
        if (dying) { ctx.font = `800 16px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.fillText('×', sx + 18, 7); }
        else { ctx.beginPath(); ctx.arc(sx + 18 + ex, 6, ph === 3 ? 6 : 8, 0, api.TAU); ctx.fill(); }
      }
      ctx.fillStyle = ph === 3 ? '#CC1F45' : '#1F7A4D'; rr(-40, 36, 80, 18, 6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `800 9px ${api.F_UI}`; ctx.textAlign = 'center';
      ctx.fillText(dying ? '=OK' : ph === 3 ? '=PAS DE PANIQUE' : '=GRR()', 0, 46);
      // barre de défilement
      ctx.fillStyle = '#EEE9F6'; ctx.fillRect(114, -28, 10, 118); ctx.fillStyle = '#B5A9D1'; rr(114, -28 + ((Math.sin(t * 1.3) + 1) / 2) * 90, 10, 24, 4); ctx.fill();
      // calculatrices (bras)
      for (const sd of [-1, 1]) {
        const ax = sd * 150, ay = 30 + Math.sin(t * 2 + sd) * 8;
        ctx.strokeStyle = '#8A7FA8'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(sd * 126, 40); ctx.quadraticCurveTo(sd * 140, 56, ax, ay + 10); ctx.stroke(); ctx.lineCap = 'butt';
        api.emoji('🧮', ax, ay, 34);
      }
      if (ph >= 2 && !dying) { api.emoji('⚠️', -100, -90 + Math.sin(t * 6) * 3, 18); api.emoji('⚠️', 100, -90 + Math.cos(t * 6) * 3, 18); }
      if (ph === 3 || dying) for (let i = 0; i < 5; i++) { const k = (t * 0.7 + i / 5) % 1; ctx.globalAlpha = (1 - k) * 0.6; ctx.fillStyle = '#9a9a9a'; ctx.beginPath(); ctx.arc(-80 + i * 40, -80 - k * 50, 8 + k * 14, 0, api.TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    },
    says: ['Je fais 10 000 lignes. Rien que ça.', '« Ctrl+S » ? Jamais entendu parler.', 'Je pèse 48 Mo de formules.', 'Chaque cellule compte. Moi aussi.',
      'Version FINAL_v27_VRAIMENT_ok.', "L'onglet 14 ? Personne n'y touche.", 'Fusionner des cellules ? Mon sport favori.', 'La paie, ça ne pardonne pas !'],
    phaseLines: [null, ['PHASE 2', 'Des #REF! partout dans la feuille', 'JE RECALCULE !'],
      ['PHASE 3', 'Formule matricielle : 10 000 lignes à la fois', '#DIV/0! #DIV/0! #DIV/0!']],
    phases: [
      [{ type: 'fan', em: '❌', n: 5, spread: 0.9, speed: 170, size: 22, cd: 1.4 },
       { type: 'custom', fn: colonnesSomme, cd: 1.0 },
       { type: 'ring', em: '🔢', n: 14, speed: 115, cd: 1.5, sfx: 'printer' },
       { type: 'burst', em: '🧮', n: 4, gap: 0.14, speed: 230, cd: 1.4 }],
      [{ type: 'custom', fn: triSurPlace, cd: 0.8 },
       { type: 'fan', em: '❌', n: 7, spread: 1.3, speed: 175, cd: 1.3 },
       { type: 'summon', enemy: 'ref', pattern: 'down', offsets: [-100, 100], cd: 1.4 },
       { type: 'custom', fn: colonnesSomme, cd: 0.9 },
       { type: 'spiral', em: '🔁', dur: 1.5, rate: 0.08, arms: 2, speed: 150, cd: 1.8 }],
      [{ type: 'beam', label: 'FORMULE MATRICIELLE', em: '📊', say: 'MATRICIELLE : TOUTES LES LIGNES !', cd: 1.1 },
       { type: 'custom', fn: recalcul, cd: 1.0 },
       { type: 'custom', fn: triSurPlace, cd: 0.8 },
       { type: 'spiral', em: '❌', dur: 1.8, rate: 0.065, arms: 3, speed: 150, cd: 1.6 },
       { type: 'burst', em: '🧮', n: 5, gap: 0.12, speed: 240, cd: 1.2 },
       { type: 'custom', fn: colonnesSomme, cd: 0.9 }],
    ],
    summon: { type: 'div0', from: 2, every: [8, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Enregistré. Enfin. Sans erreur ?',
    clear: ['PAIE ENVOYÉE ✔', 'Il est 17h58. Tout le monde sera payé.'],
    bonus: 30000,
  },
  report: {
    headline: 'La paie est partie à 17h58 ! 💶',
    rows: [['Lignes vérifiées', '10 000 (et la 10 001e)'], ['Erreurs #REF!', 'Toutes retrouvées'], ['Équipe RH', 'Merci, merci, merci !']],
    stars: 5,
    quote: '« Chaque fin de mois, une petite victoire. »',
  },
});
