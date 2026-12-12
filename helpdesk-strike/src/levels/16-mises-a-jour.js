/* Niveau 16 — L'atelier de déploiement : les mises à jour forcées */
/* Attaque originale « BARRE DE PROGRESSION » : une rangée de blocs descend, avec un trou qui se déplace (la barre « avance ») */
function barreProgres(b, api) {
  const n = 12, gap = 3 + Math.floor(api.rand(0, 6));
  for (let i = 0; i < n; i++) {
    if (i === gap || i === gap + 1 || i === gap + 2) continue;
    api.eShot(20 + i * (440 / (n - 1)), b.y + 70, Math.PI / 2, 135, '🟦', 22);
  }
  api.SFX.whoosh(); api.bossSay('Progression : ' + Math.floor(api.rand(80, 99)) + ' %…');
  return 2.3;
}
/* Attaque originale « REDÉMARRAGE AU PIRE MOMENT » : tout se fige, puis anneau + pluie de disquettes */
function redemarrage(b, api) {
  api.bossSay('Redémarrage requis. MAINTENANT.');
  api.after(0.5, () => {
    if (!api.boss) return;
    for (let i = 0; i < 18; i++) api.eShot(b.x, b.y + 40, i / 18 * api.TAU + 0.1, 125, '🔁', 20, { spin: 4 });
    api.shake(0.5); api.SFX.boom();
  });
  api.after(1.2, () => {
    if (!api.boss) return;
    for (let i = 0; i < 10; i++) api.eShot(30 + i * 46 + api.rand(-8, 8), -10, Math.PI / 2, 150, '💾', 20);
    api.SFX.alarm();
  });
  return 3.0;
}
/* caption painted flat on the room floor (stays sharp under the relief of the furniture), with a light outline */
function floorLabel(h, s, x, y, col, size = 9) {
  const g = h.floorG; g.save(); g.font = '800 ' + size + 'px ' + h.F_UI; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
HDS.registerLevel({
  id: 16,
  name: "L'atelier de déploiement : mises à jour forcées",
  clock: { day: 'JEU', from: 8 * 60 + 30, to: 16 * 60 + 58 },
  bossAt: 96,
  panic: {
    lines: ['Mon PC redémarre tout seul !', "Il dit « ne pas éteindre » !", 'Ça fait 3 heures à 99 pour cent !', "Pas maintenant, j'ai une réunion !", 'Il installe la mise à jour 12 sur 248 !', 'Mon ordinateur est en train de réfléchir !'],
    rings: ['bell', 'desk', 'mobile', 'notif', 'vibrate', 'dtmf', 'busy'],
  },
  scrollSpeed: 58,
  bg: {
    floor: '#F8F7FB', floorAlt: '#EEEDF6',
    corridor: '#E8F1FF', line: '#2F6FE0',
    plan: [['portables', 'imagerie'], ['usbs', 'portables'], ['chariot', 'pasEteindre'], ['portables', 'boucle'], ['imagerie', 'usbs'], ['pasEteindre', 'chariot']],
    props: {
      portables(g, x, y, h) {
        h.room(x, y, { floor: 'vinyl', name: 'POSTES EN COURS', col: h.C.prune });
        for (let r = 0; r < 3; r++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 11, y + 41 + r * 54, 158, 46); g.fillStyle = '#C9A27A'; g.fillRect(x + 8, y + 38 + r * 54, 158, 46); }   // workbenches
        for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
          const px = x + 14 + c * 82, py = y + 42 + r * 54;
          g.fillStyle = '#2B2F3A'; h.rr(px, py, 66, 34, 4); g.fill();
          g.fillStyle = '#DCE8FF'; g.fillRect(px + 4, py + 4, 58, 26);
          g.fillStyle = '#C9D3E8'; g.fillRect(px + 8, py + 20, 50, 5);
          g.fillStyle = '#2F6FE0'; g.fillRect(px + 8, py + 20, 48, 5);
          h.label('99 %', px + 33, py + 13, h.C.texte, 8);
          g.fillStyle = '#9AA3B5'; g.fillRect(px - 4, py + 35, 74, 5);
        }
      },
      imagerie(g, x, y, h) {
        h.room(x, y, { floor: 'vinyl', name: 'STATION DE CLONAGE', col: h.C.rose });
        h.chair(x + 88, y + 146, 0); h.cabinet(x + 14, y + 178, 46, 22); h.plant(x + 154, y + 190, 0.9);
        g.fillStyle = 'rgba(0,0,0,.18)'; h.rr(x + 21, y + 47, 140, 90, 6); g.fill();
        g.fillStyle = '#C9A27A'; h.rr(x + 18, y + 44, 140, 90, 6); g.fill();   // workbench
        g.strokeStyle = '#9C7652'; g.lineWidth = 2; g.stroke();
        h.em('🖥️', x + 56, y + 90, 40); h.em('➡️', x + 88, y + 90, 22); h.em('💻', x + 122, y + 90, 36);
        g.fillStyle = '#C9D3E8'; h.rr(x + 28, y + 118, 120, 8, 4); g.fill();
        g.fillStyle = h.C.rose; h.rr(x + 28, y + 118, 78, 8, 4); g.fill();
        floorLabel(h, 'image du jeudi : v248', x + 88, y + 166, h.C.texte, 9);
        floorLabel(h, '(la v247 est périmée)', x + 98, y + 180, h.C.prune, 8);
      },
      usbs(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'CLÉS DE DÉPLOIEMENT', col: h.C.prune });
        h.chair(x + 88, y + 106, Math.PI);
        g.fillStyle = 'rgba(0,0,0,.18)'; h.rr(x + 17, y + 43, 148, 50, 4); g.fill();
        g.fillStyle = '#C9A27A'; h.rr(x + 14, y + 40, 148, 50, 4); g.fill();   // the desk, covered in keys
        g.strokeStyle = '#9C7652'; g.lineWidth = 1.5; g.stroke();
        for (let i = 0; i < 5; i++) h.em('🔌', x + 30 + i * 30, y + 66, 20);
        g.fillStyle = 'rgba(0,0,0,.18)'; h.rr(x + 21, y + 117, 140, 40, 4); g.fill(); g.fillStyle = '#E2DED6'; h.rr(x + 18, y + 114, 140, 40, 4); g.fill();   // a second table
        h.em('💾', x + 40, y + 134, 24); h.em('💿', x + 88, y + 134, 24); h.em('💾', x + 136, y + 134, 24);
        floorLabel(h, '« la bleue, pas la bleue »', x + 88, y + 178, h.C.rose, 8);
      },
      chariot(g, x, y, h) {
        h.room(x, y, { floor: 'vinyl', name: 'CHARIOT : 24 PORTABLES', col: h.C.prune });
        g.fillStyle = 'rgba(0,0,0,.2)'; h.rr(x + 22, y + 36, 136, 110, 6); g.fill();   // the cart (seen from above)
        g.fillStyle = '#C9D3E8'; h.rr(x + 22, y + 56, 132, 12, 3); g.fill(); h.rr(x + 22, y + 92, 132, 12, 3); g.fill(); h.rr(x + 22, y + 128, 132, 12, 3); g.fill();
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { g.fillStyle = '#2B2F3A'; h.rr(x + 28 + c * 31, y + 40 + r * 36, 26, 17, 2); g.fill(); }
        g.fillStyle = '#7A7F90'; g.fillRect(x + 28, y + 140, 5, 40); g.fillRect(x + 143, y + 140, 5, 40);
        h.em('⚙️', x + 30, y + 190, 16); h.em('⚙️', x + 146, y + 190, 16);
        floorLabel(h, 'à déployer avant lundi', x + 88, y + 200, h.C.rose, 8);
      },
      pasEteindre(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'SALLE DE DÉPLOIEMENT', col: '#2F6FE0' });
        h.table(x + 88, y + 190, 120, 22, 'rect'); h.chair(x + 60, y + 168, Math.PI); h.chair(x + 116, y + 168, Math.PI);
        g.fillStyle = '#12306B'; h.rr(x + 10, y + 24, 156, 132, 6); g.fill();   // the big wall screen, stuck on « ne pas éteindre »
        g.strokeStyle = '#2F6FE0'; g.lineWidth = 3; g.stroke();
        h.label('Mise à jour 87 sur 248', x + 88, y + 44, '#fff', 11);
        h.label('Ne pas éteindre', x + 88, y + 74, '#fff', 14);
        h.label('votre ordinateur', x + 88, y + 92, '#fff', 14);
        g.fillStyle = '#2C4F96'; h.rr(x + 22, y + 110, 132, 10, 5); g.fill();
        g.fillStyle = '#fff'; h.rr(x + 22, y + 110, 126, 10, 5); g.fill();
        h.label('99 % (depuis 11 h)', x + 88, y + 138, '#9FC1FF', 9);
      },
      boucle(g, x, y, h) {
        h.room(x, y, { floor: 'vinyl', name: 'BOUCLE DE REDÉMARRAGE', col: h.C.rose });
        h.table(x + 88, y + 106, 104, 104, 'oval', '#D7D2C8'); h.chair(x + 88, y + 158, 0); h.plant(x + 24, y + 36, 0.9);
        g.strokeStyle = h.C.rose; g.lineWidth = 8; g.lineCap = 'round';
        g.beginPath(); g.arc(x + 88, y + 106, 40, 0.3, 4.6); g.stroke(); g.lineCap = 'butt';
        h.em('💻', x + 88, y + 106, 30);
        floorLabel(h, 'démarrage… redémarrage…', x + 88, y + 180, h.C.texte, 9);
        floorLabel(h, 'démarrage… redémarrage…', x + 88, y + 194, h.C.prune, 9);
      },
    },
    signs: [['DÉPLOIEMENT →', 120, '#2F6FE0'], ['NE PAS ÉTEINDRE', 560, '#CC3366'], ['99 %', 1000], ['REDÉMARRAGE REQUIS', 1280, '#CC3366']],
  },
  music: {   // chiptune 8-bit très rapide (composition originale)
    bpm: 176, swing: 0,
    lead: HDS.api.N(`E5 . E5 F#5 G#5 . E5 . B4 . . . C#5 . D#5 .
                     E5 . G#5 . F#5 . E5 . D#5 . C#5 . B4 . . .
                     A4 . C#5 . E5 . A5 . G#5 . F#5 . E5 . C#5 .
                     B4 . D#5 . F#5 . B5 . A5 G#5 F#5 E5 D#5 . . .`),
    bass: HDS.api.N(`E2 . E3 . E2 . E3 . E2 . E3 . E2 . E3 .
                     E2 . E3 . E2 . E3 . E2 . E3 . E2 . E3 .
                     A2 . A3 . A2 . A3 . A2 . A3 . A2 . A3 .
                     B2 . B3 . B2 . B3 . B2 . B3 . B2 . B3 .`),
    arp: HDS.api.riff(['E4', 'E4', 'A4', 'B4'], [0,4,7,12]),
    drums: HDS.api.Dr(`k . h h s . h . k . h h s . s h`),
    leadType: 'square', leadVol: 0.06, bassType: 'square', bassVol: 0.06, arpType: 'square', arpVol: 0.028,
  },
  bossMusic: {
    bpm: 168, swing: 0,
    lead: HDS.api.N(`A5 . A5 . E5 . A5 . C6 . B5 . A5 . G5 .   F5 . F5 . C5 . F5 . A5 . G5 . F5 . E5 .
             D5 . D5 . A5 . D5 . F5 . E5 . D5 . C5 .   E5 . G#5 . B5 . E6 . D6 . C6 . B5 . . .`),
    bass: HDS.api.riff(['A1', 'F1', 'D2', 'E2'], [0, 0, 12, 0, 0, 12, 0, 12]),
    arp: null,
    drums: HDS.api.Dr(`kh . h . sh . h k kh . hk . sh . hk h`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.14, arpType: 'square', arpVol: 0.03,
  },
  enemies: {
    barre: { name: 'La barre sans fin', em: '📶', hp: 4, size: 46, score: 250, col: '#2F6FE0', atk: 'pourcent', cd: [1.7, 2.5], noChair: true, voice: 0.9,
      say: ['99 %…', 'Plus que quelques secondes.', 'Temps restant : inconnu.', 'Calcul en cours…', 'Encore un petit moment.'],
      kill: ['100 % ✔ (enfin)', 'Terminé… ou pas', 'Barre débloquée'],
      draw(ctx, e, api) {
        const s = e.d.size, w = s * 1.25, stuck = e.hp < e.maxHp * 0.5, pr = stuck ? 0.99 : Math.min(0.99, (e.t * 0.25) % 1.2);
        ctx.fillStyle = 'rgba(51,51,51,.15)'; ctx.beginPath(); ctx.ellipse(e.x + 10, e.y + 20, w * 0.5, 9, 0, 0, api.TAU); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.strokeStyle = e.d.col; ctx.lineWidth = 3; api.rr(e.x - w / 2, e.y - 15, w, 30, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#DCE8FF'; api.rr(e.x - w / 2 + 5, e.y - 3, w - 10, 12, 5); ctx.fill();
        ctx.fillStyle = e.d.col; api.rr(e.x - w / 2 + 5, e.y - 3, Math.max(6, (w - 10) * pr), 12, 5); ctx.fill();
        api.txt(Math.floor(pr * 100) + ' %', e.x, e.y - 9, 9, '#12306B', { align: 'center' });
        if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.6)'; api.rr(e.x - w / 2, e.y - 15, w, 30, 8); ctx.fill(); }
      } },
    spinner: { name: 'Le rond qui tourne', em: '🔄', hp: 2, size: 38, score: 150, col: '#973A73', atk: 'tour', cd: [2.4, 3.2], spin: 6, noChair: true, voice: 1.2,
      say: ['Veuillez patienter…', 'Je tourne. Je tourne.', 'Chargement…', 'On redémarre ?'],
      kill: ['Boucle interrompue', 'Chargement terminé ?', 'Enfin stoppé'] },
    popup: { name: 'Redémarrage requis', em: '🪟', hp: 5, size: 48, score: 300, col: '#CC3366', atk: 'plustard', cd: [2, 2.8], noChair: true, tough: true, voice: 1.0,
      say: ['Redémarrer maintenant ?', 'Plus tard ? (non)', 'Redémarrage dans 10 min…', 'Cliquez sur OK pour continuer.'],
      kill: ['Fenêtre fermée ✔', 'Rappel dans 4 h', 'Annuler ? Impossible.'],
      draw(ctx, e, api) {
        const w = e.d.size * 1.2, hh = e.d.size * 0.9, x = e.x - w / 2, y = e.y - hh / 2;
        ctx.fillStyle = 'rgba(51,51,51,.15)'; api.rr(x + 6, y + 8, w, hh, 6); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.strokeStyle = e.d.col; ctx.lineWidth = 2.5; api.rr(x, y, w, hh, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = e.d.col; api.rr(x, y, w, 12, 6); ctx.fill(); ctx.fillRect(x, y + 6, w, 6);
        api.txt('Redémarrage', e.x, y + 6, 7, '#fff', { align: 'center' });
        api.emoji('⚠️', x + 14, y + 27, 16);
        api.txt('Requis !', e.x + 8, y + 27, 9, '#333', { align: 'center' });
        ctx.fillStyle = '#E8E4EE'; api.rr(x + 6, y + hh - 16, w / 2 - 8, 12, 3); ctx.fill(); api.rr(x + w / 2 + 2, y + hh - 16, w / 2 - 8, 12, 3); ctx.fill();
        api.txt('Plus tard', x + w / 4 + 1, y + hh - 10, 6, '#555', { align: 'center' }); api.txt('OK', x + w * 0.75 - 1, y + hh - 10, 6, '#555', { align: 'center' });
        if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.6)'; api.rr(x, y, w, hh, 6); ctx.fill(); }
      } },
    pilote: { name: 'Le pilote récalcitrant', em: '🧩', hp: 9, size: 48, score: 500, col: '#2F8F83', atk: 'pilote', cd: [2.2, 3.0], tough: true, voice: 0.7,
      say: ['Pilote incompatible.', 'Version 3.1.4.1.5.9', 'Périphérique non reconnu.', 'Installez-moi… ou pas.'],
      kill: ['Pilote mis à jour', 'Retour à la version précédente', 'Périphérique reconnu !'] },
    cle: { name: 'La clé USB', em: '🔌', hp: 2, size: 36, score: 120, col: '#FBC303', atk: 'cle', cd: [2.2, 3.2], voice: 1.3, spin: 2,
      say: ['Éjecter en toute sécurité ?', 'Je suis la bonne clé !', 'Retirée sans éjecter ✔'],
      kill: ['Clé éjectée', 'Lecteur E: introuvable'] },
  },
  attacks: {
    pourcent(e, api) { api.fan(e.x, e.y + 14, Math.PI / 2, 3, 0.6, 150, '🟦', 20); api.SFX.mail(); },
    tour(e, api) { for (let i = 0; i < 6; i++) api.eShot(e.x, e.y, i / 6 * api.TAU + e.t, 100, '🔄', 18, { spin: 5 }); api.SFX.whoosh(); },
    plustard(e, api) { api.fan(e.x, e.y + 14, api.aim(e.x, e.y), 5, 0.9, 150, '⏰', 20, { spin: 3 }); api.SFX.ring(); },
    pilote(e, api) { api.fan(e.x, e.y + 14, api.aim(e.x, e.y), 3, 0.35, 170, '🧩', 22); api.fan(e.x, e.y + 14, Math.PI / 2, 5, 1.6, 120, '⚙️', 20, { spin: 4 }); api.SFX.printer(); },
    cle(e, api) { api.eShot(e.x, e.y + 12, api.aim(e.x, e.y), 150, '🦠', 20, { homing: 1.3 }); api.SFX.usb(); },
  },
  killLines: ['Installation terminée ✔', 'Redémarrez pour appliquer', '100 % (enfin)', 'Mise à jour ignorée', 'Point de restauration ✔', 'Pilote OK'],
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('JEUDI 8H30', 'Niveau 16 — Les mises à jour forcées'));
    at(3,   () => stream('spinner', 6, 'L', 90, 0.3, 'swoop'));
    at(5.5, () => line('stagiaire', 4, 'down', { vy: 130 }));
    at(7,   () => { spawn('barre', 120, -40, 'hover', { ty: 150, stay: 6 }); spawn('barre', 360, -40, 'hover', { ty: 190, stay: 6 }); });
    at(10,  () => stream('cle', 5, 'R', 120, 0.35, 'swoop'));
    at(13,  () => line('spinner', 5, 'sine', { vy: 95 }));
    at(16,  () => { spawn('popup', 140, -50, 'hover', { ty: 170, stay: 6 }); spawn('popup', 340, -50, 'hover', { ty: 150, stay: 6, drop: 'weapon' }); });
    at(19,  () => stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'));
    at(21,  () => banner('9H45', '« Ne pas éteindre » (depuis hier)'));
    at(23,  () => vform('cle', 7, 'down', { vy: 115 }));
    at(26,  () => spawn('pilote', 240, -60, 'hover', { ty: 160, stay: 8 }));
    at(29,  () => { stream('spinner', 6, 'L', 80, 0.28, 'swoop'); stream('barre', 3, 'R', 200, 0.7, 'swoop'); });
    at(33,  () => { for (let i = 0; i < 4; i++) spawn('popup', 70 + i * 110, -40 - (i % 2) * 40, 'hover', { ty: 140 + (i % 2) * 50, stay: 6 }); });
    at(36,  () => stream('urgent', 6, 'T', 0, 0.35, 'kamikaze'));
    at(39,  () => { spawn('pilote', 120, -60, 'hover', { ty: 150, stay: 8, drop: 'coffee' }); spawn('barre', 360, -60, 'hover', { ty: 190, stay: 7 }); });
    at(42,  () => line('cle', 5, 'sine', { vy: 100 }));
    at(45,  () => loopWave('spinner', 5, 'L'));
    at(48,  () => loopWave('spinner', 5, 'R'));
    at(49,  () => banner('11H00', 'Mise à jour 12 sur 248… 99 %'));
    at(52,  () => { spawn('barre', 100, -40, 'hover', { ty: 160, stay: 7 }); spawn('barre', 240, -80, 'hover', { ty: 210, stay: 7, drop: 'life' }); spawn('barre', 380, -40, 'hover', { ty: 160, stay: 7 }); });
    at(55,  () => stream('cle', 6, 'L', 90, 0.3, 'swoop'));
    at(58,  () => { spawn('pilote', 240, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }); line('stagiaire', 5, 'down', { vy: 125 }); });
    at(62,  () => { stream('popup', 3, 'L', 100, 0.8, 'swoop'); stream('spinner', 6, 'R', 180, 0.3, 'swoop'); });
    at(66,  () => vform('spinner', 7, 'down', { vy: 120 }));
    at(69,  () => stream('urgent', 8, 'T', 0, 0.3, 'kamikaze'));
    at(72,  () => banner('14H00', 'Redémarrage requis. Encore.'));
    at(74,  () => { spawn('pilote', 110, -60, 'hover', { ty: 150, stay: 8 }); spawn('pilote', 370, -60, 'hover', { ty: 190, stay: 8, drop: 'bomb' }); });
    at(78,  () => { stream('cle', 6, 'R', 80, 0.25, 'swoop'); stream('barre', 3, 'L', 190, 0.6, 'swoop'); });
    at(82,  () => { for (let i = 0; i < 5; i++) spawn('popup', 60 + i * 90, -40 - (i % 2) * 50, 'hover', { ty: 140 + (i % 2) * 45, stay: 6 }); });
    at(86,  () => { loopWave('spinner', 5, 'L'); stream('stagiaire', 6, 'R', 100, 0.25, 'swoop'); });
    at(89,  () => banner('16H55', 'Plus que 247 mises à jour'));
    at(90,  () => { spawn('pilote', 240, -60, 'hover', { ty: 160, stay: 6 }); stream('urgent', 6, 'T', 0, 0.3, 'kamikaze'); });
    at(93,  () => { stream('spinner', 6, 'L', 100, 0.25, 'swoop'); stream('cle', 5, 'R', 160, 0.3, 'swoop'); });
    // renforts de densité
    at(4.5, () => stream('urgent', 3, 'T', 0, 0.5, 'kamikaze'));
    at(8.5, () => stream('stagiaire', 5, 'R', 60, 0.3, 'swoop'));
    at(11.5, () => line('spinner', 4, 'down', { vy: 125 }));
    at(14.5, () => stream('cle', 4, 'L', 150, 0.4, 'swoop'));
    at(17.5, () => line('stagiaire', 5, 'down', { vy: 135 }));
    at(24.5, () => stream('spinner', 4, 'R', 70, 0.3, 'swoop'));
    at(31.5, () => line('cle', 4, 'sine', { vy: 90 }));
    at(37.5, () => stream('stagiaire', 6, 'L', 70, 0.25, 'swoop'));
    at(43.5, () => stream('spinner', 4, 'R', 130, 0.35, 'swoop'));
    at(50.5, () => stream('stagiaire', 6, 'L', 80, 0.25, 'swoop'));
    at(56.5, () => line('spinner', 5, 'sine', { vy: 100 }));
    at(60.5, () => stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'));
    at(64.5, () => stream('cle', 4, 'R', 120, 0.35, 'swoop'));
    at(70.5, () => line('stagiaire', 5, 'down', { vy: 140 }));
    at(76.5, () => stream('spinner', 5, 'L', 90, 0.28, 'swoop'));
    at(80.5, () => stream('urgent', 5, 'T', 0, 0.35, 'kamikaze'));
    at(84.5, () => line('cle', 5, 'sine', { vy: 95 }));
    at(88.5, () => stream('stagiaire', 6, 'R', 70, 0.25, 'swoop'));
    at(94.5, () => line('stagiaire', 4, 'down', { vy: 140 }));
  },
  warning: ['⚠ MISE À JOUR CRITIQUE ⚠', 'Une fenêtre bleue grossit au fond de l’atelier'],
  boss: {
    name: 'MISE À JOUR 1 SUR 248',
    quote: '« Ne pas éteindre votre ordinateur »',
    intro: ['MISE À JOUR 1 SUR 248', 'Temps restant estimé : plusieurs jours'],
    firstSay: 'Préparation de la mise à jour… 0 %',
    hp: 660,
    y: 170,
    hit: { w: 94, top: 68, bottom: 76 },   // compact : il circule dans tout l'écran
    turrets: [[-88, 50], [88, 50]],
    mouthY: 30,
    sway: 0.7,
    draw(ctx, b, api) {   // la mise à jour 1 sur 248 : un portable ouvert, écran bleu de mise à jour, barre qui recule
      const C = api.C, T = api.TAU, ph = b.phase, dying = b.dying > 0, t = b.t, rr = api.rr;
      ctx.fillStyle = 'rgba(40,40,40,.22)'; ctx.beginPath(); ctx.ellipse(10, 82, 90, 12, 0, 0, T); ctx.fill();
      ctx.fillStyle = '#B8BEC7'; ctx.strokeStyle = '#7C828C'; ctx.lineWidth = 3;   // le clavier du portable (en bas)
      ctx.beginPath(); ctx.moveTo(-82, 46); ctx.lineTo(82, 46); ctx.lineTo(94, 74); ctx.lineTo(-94, 74); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9AA0A8'; for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) ctx.fillRect(-74 + i * 12.5 - r * 2, 50 + r * 7, 10, 5);
      ctx.fillStyle = '#8A9099'; rr(-18, 66, 36, 6, 2); ctx.fill();
      for (const sd of [-1, 1]) {   // clés USB plantées sur les côtés (tourelles)
        ctx.fillStyle = sd < 0 ? C.rose : C.jaune; rr(sd * 88 - 9, 44, 18, 26, 3); ctx.fill();
        ctx.fillStyle = '#C9CCD2'; ctx.fillRect(sd * 88 - 5, 38, 10, 8);
      }
      ctx.fillStyle = '#2B2F36'; rr(-80, -66, 160, 114, 8); ctx.fill();   // l'écran
      const blue = dying ? '#2E7D4F' : ph === 3 ? '#8B1E2E' : '#1F5FBF';
      ctx.fillStyle = blue; rr(-72, -58, 144, 98, 4); ctx.fill();
      ctx.save(); ctx.translate(0, -30);   // les points qui tournent
      for (let i = 0; i < 6; i++) { const a = t * (3 + ph) - i * 0.45; ctx.globalAlpha = 1 - i * 0.14; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(Math.cos(a) * 12, Math.sin(a) * 12, 2.6, 0, T); ctx.fill(); }
      ctx.restore(); ctx.globalAlpha = 1;
      const pct = dying ? 100 : ph === 1 ? 99 : ph === 2 ? Math.round(60 + Math.sin(t * 0.8) * 30) : Math.max(1, Math.round(40 - (t * 9) % 39));
      api.txt(dying ? 'Terminé ! Redémarrage…' : `Mise à jour 1 sur 248 — ${pct} %`, 0, -2, 9, '#fff', { stroke: false });
      ctx.fillStyle = 'rgba(255,255,255,.25)'; rr(-56, 10, 112, 8, 4); ctx.fill();
      ctx.fillStyle = dying ? '#3DDC84' : '#fff'; rr(-56, 10, Math.max(4, 112 * pct / 100), 8, 4); ctx.fill();
      api.txt(dying ? '' : 'Ne pas éteindre votre ordinateur', 0, 30, 8, 'rgba(255,255,255,.85)', { stroke: false });
      if (ph === 3 && !dying) api.emoji('🔥', 66, -60, 18);
      if (dying) api.emoji('✅', 0, -30, 26);
    },
    says: ['Téléchargement : 99 %…', 'Ne pas éteindre votre ordinateur.', 'Je vais redémarrer. Pendant votre réunion.', 'Temps restant : environ 3 jours.',
      'Je suis la mise à jour 1. Il en reste 247.', 'Redémarrage dans 15 minutes. Ou maintenant.', 'Configuration du système en cours…', 'Vous avez 3 documents non enregistrés ? Parfait.'],
    phaseLines: [null, ['PHASE 2', 'Installation de la mise à jour 2 sur 248', 'Redémarrage requis !'],
      ['PHASE 3', 'Redémarrage dans 10… 9…', "C'est le pire moment, je le sais !"]],
    phases: [
      [{ type: 'custom', fn: barreProgres, cd: 1.8 },
       { type: 'fan', em: '🟦', n: 5, spread: 0.9, speed: 175, size: 22, aimed: true, cd: 1.4 },
       { type: 'ring', em: '🔄', n: 14, speed: 115, cd: 1.6, sfx: 'whoosh' }],
      [{ type: 'custom', fn: barreProgres, cd: 1.6 },
       { type: 'fan', em: '⏰', n: 7, spread: 1.2, speed: 175, aimed: true, cd: 1.3 },
       { type: 'spiral', em: '🔄', dur: 1.5, rate: 0.08, arms: 2, speed: 150, cd: 1.8 },
       { type: 'summon', enemy: 'spinner', pattern: 'kamikaze', offsets: [-100, 100], cd: 1.5 },
       { type: 'ring', em: '🧩', n: 16, speed: 130, from: 'turrets', cd: 1.4 }],
      [{ type: 'beam', label: 'REDÉMARRAGE DANS 3… 2…', em: '🔁', say: 'REDÉMARRAGE. MAINTENANT.', cd: 1.1 },
       { type: 'custom', fn: redemarrage, cd: 1.6 },
       { type: 'custom', fn: barreProgres, cd: 1.5 },
       { type: 'spiral', em: '🟦', dur: 2, rate: 0.065, arms: 3, speed: 160, cd: 1.8 },
       { type: 'fan', em: '💾', n: 9, spread: 1.5, speed: 185, size: 20, aimed: true, cd: 1.2 }],
    ],
    summon: { type: 'cle', from: 2, every: [8, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: '100 %… Vous pouvez maintenant éteindre. Merci !',
    clear: ['MISE À JOUR TERMINÉE ✔', 'Redémarrage requis. Mais pas aujourd’hui.'],
    bonus: 30000,
  },
  report: {
    headline: 'Jeudi 17h : 24 portables prêts ! 💻',
    rows: [['Postes déployés', '24 sur 24 (et 1 sur 248)'], ['Redémarrages évités', 'Presque tous'], ['Barres à 99 %', 'Enfin à 100 %']],
    stars: 4,
    quote: '« Veuillez patienter… c’est fini, patientez moins. »',
  },
});
