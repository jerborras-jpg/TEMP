/* Niveau 7 — Jeudi 13h30 : Internet est tombé. Partout. */

/* Musique d'attente (ascenseur bossa) pour le niveau, version accélérée et inquiétante pour le boss */
const WAIT_MUSIC = {
  bpm: 104, swing: 0.25,
  lead: HDS.api.N(`E5 . . G5 . . B5 . A5 . . G5 . . E5 .   C5 . . E5 . . G5 . E5 . . D5 . . C5 .
                   D5 . . F5 . . A5 . G5 . . F5 . . D5 .   B4 . . D5 . . F5 . E5 . D5 . B4 . . .`),
  bass: HDS.api.N(`C3 . . . . . G3 . . . E3 . . . G3 .   A2 . . . . . E3 . . . C3 . . . E3 .
                   D3 . . . . . A3 . . . F3 . . . A3 .   G2 . . . . . D3 . . . B2 . . . D3 .`),
  arp: HDS.api.riff(['C4', 'A3', 'D4', 'G3'], [0, 7, 12, 7]).map((n, i) => i % 4 === 2 ? n : null),
  drums: HDS.api.Dr(`k . . h . . s h . . k . s . h .   k . . h . . s h . . k . s . h .   k . . h . . s h . . k . s . h .   k . . h . . s h . k k . s . s s`),
  leadType: 'triangle', leadVol: 0.16, bassType: 'triangle', bassVol: 0.26, arpType: 'square', arpVol: 0.02,
};
const WAIT_BOSS = {
  bpm: 150, swing: 0,
  lead: HDS.api.N(`E5 . G5 . B5 . A5 . G5 . E5 . C5 . E5 .   C5 . E5 . A5 . G5 . F5 . E5 . C5 . A4 .
                   D5 . F5 . A5 . G5 . F5 . D5 . F5 . A5 .   B4 . D5 . G#5 . B5 . . . G#5 . E5 . . .`),
  bass: HDS.api.riff(['A2', 'F2', 'D2', 'E2'], [0, 0, 12, 0, 0, 12, 0, 12]),
  arp: null,
  drums: HDS.api.Dr(`k . h k s . h k k . h k s . s s`),
  leadType: 'sawtooth', leadVol: 0.05, bassType: 'square', bassVol: 0.09, arpType: 'square', arpVol: 0,
};

/* Notes de musique d'attente : descendent en ondulant (onUpdate fait onduler les tirs marqués wa) */
function note(api, x, y, speed, amp, ph, size) {
  const b = api.eShot(x, y, Math.PI / 2, speed, api.pick(['🎵', '🎶']), size || 24);
  b.wa = amp; b.wp = ph;
  return b;
}

HDS.registerLevel({
  id: 7,
  name: "Jeudi 13h30 : Internet est tombé. Partout.",
  clock: { day: 'JEU', from: 13 * 60 + 30, to: 15 * 60 },
  bossAt: 90,
  // panic before the boss: phones and shouting users (voices)
  panic: {
    lines: ["Internet est cassé !", "Même Google ne marche pas !", "Vous pouvez redémarrer Internet ?", "Le Wi-Fi a disparu !", "J'ai débranché la box pour charger mon téléphone, c'est grave ?", "Je peux plus envoyer de mail pour dire que ça marche pas !"],
    rings: ["bell", "busy", "dtmf", "vibrate", "desk"],
  },
  scrollSpeed: 52,
  bg: {
    floorType: 'plancher',   // sol réel (voir FLOORS dans engine.html)
    floor: '#FAF5F7', floorAlt: '#F1E8F2',
    plan: [['baie', 'poste'], ['i', 'ecran'], ['chantier', 'm'], ['poste', 'baie'], ['ecran', 'c'], ['i', 'chantier']],
    signs: [['HORS LIGNE', 110, '#CC3366'], ['CÂBLE COUPÉ ?', 590], ['AUCUN RÉSEAU', 1070, '#CC3366']],
    props: {
      /* local de la baie de brassage : panneaux de brassage, câbles, LED qui clignotent en rouge */
      baie(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'tech', name: 'BAIE RÉSEAU', col: h.C.prune, windows: false });
        for (let r = 0; r < 5; r++) {
          const yy = y + 26 + r * 34;
          g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 19, yy + 3, 140, 26);
          g.fillStyle = '#2E333B'; h.rr(x + 16, yy, 140, 26, 3); g.fill();                                    // panneau de brassage
          for (let k = 0; k < 8; k++) {
            g.fillStyle = h.R() < 0.55 ? '#FF4A5A' : '#FBC303';
            g.beginPath(); g.arc(x + 26 + k * 17, yy + 8, 2.6, 0, h.TAU); g.fill();
            g.fillStyle = '#9AA0A8'; g.fillRect(x + 23 + k * 17, yy + 14, 6, 6);
          }
          g.strokeStyle = ['#2F6FE0', '#FBC303', '#CC3366', '#3DDC84', '#fff'][r]; g.lineWidth = 2;   // cordons de brassage
          g.beginPath(); g.moveTo(x + 26 + r * 17, yy + 20); g.bezierCurveTo(x + 40 + r * 20, yy + 40, x + 120 - r * 10, yy + 10, x + 140 - r * 8, yy + 20); g.stroke();
        }
        h.em('🔌', x + 150, y + 196, 18);
      },
      /* l'accueil : comptoir en arc, rangée de téléphones qui sonnent */
      poste(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.roomFloor(x + 2, y + 10, 172, 204, 'warm');
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        plate('ACCUEIL — 14 LIGNES', x + 88, y + 24, h.C.prune, 10);
        g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x + 91, y + 154, 84, 112, 0, Math.PI * 1.1, Math.PI * 1.9); g.lineTo(x + 91, y + 154); g.fill();
        g.strokeStyle = '#C9A27A'; g.lineWidth = 34; g.beginPath(); g.ellipse(x + 88, y + 150, 66, 96, 0, Math.PI * 1.12, Math.PI * 1.88); g.stroke();   // comptoir en arc
        g.strokeStyle = '#9C7652'; g.lineWidth = 2; g.beginPath(); g.ellipse(x + 88, y + 150, 83, 113, 0, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
        for (let k = 0; k < 6; k++) { const a = Math.PI * (1.18 + k * 0.128); h.em('☎️', x + 88 + Math.cos(a) * 66, y + 150 + Math.sin(a) * 96, 18); }
        h.chair(x + 60, y + 128, Math.PI); h.chair(x + 116, y + 128, Math.PI);
        h.em('🔔', x + 152, y + 70, 16); h.em('🔔', x + 22, y + 120, 14);
        h.plant(x + 24, y + 196, 1);
        h.label('« ÇA SONNE PARTOUT »', x + 100, y + 196, h.C.rose, 9);
      },
      /* l'open space : l'écran géant affiche « Pas de connexion Internet » */
      ecran(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'carpet', name: 'OPEN SPACE', col: h.C.prune });
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 22, y + 24, 140, 104);
        g.fillStyle = '#2B2F36'; h.rr(x + 16, y + 18, 144, 104, 6); g.fill();
        g.fillStyle = '#fff'; g.fillRect(x + 22, y + 24, 132, 86);
        h.em('📡', x + 88, y + 52, 28);
        g.strokeStyle = '#CC3366'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 66, y + 32); g.lineTo(x + 110, y + 72); g.stroke();
        h.label('Pas de connexion Internet', x + 88, y + 88, h.C.rose, 9);
        h.label('ERR_INTERNET_DISCONNECTED', x + 88, y + 102, '#888', 7);
        h.desk(x + 49, y + 140, false);
        h.label('F5  F5  F5  F5', x + 88, y + 226, h.C.prune, 10);
      },
      /* chantier dans la cour : le fameux tractopelle et la tranchée */
      chantier(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.roomFloor(x + 2, y + 10, 172, 204, '#B89E7C');
        const F = h.floorG;
        F.fillStyle = 'rgba(90,60,30,.18)'; for (let k = 0; k < 40; k++) { F.beginPath(); F.arc(x + 8 + h.R() * 160, y + 16 + h.R() * 190, 2 + h.R() * 4, 0, h.TAU); F.fill(); }   // terre
        F.fillStyle = '#6E5236'; h.rr(x + 20, y + 122, 136, 34, 6); F.fill();                                     // la tranchée (à plat)
        F.strokeStyle = '#CC3366'; F.lineWidth = 5; F.beginPath(); F.moveTo(x + 24, y + 140); F.lineTo(x + 70, y + 148); F.lineTo(x + 88, y + 134); F.stroke();
        F.strokeStyle = '#FFF'; F.lineWidth = 2; F.setLineDash([4, 4]); F.beginPath(); F.moveTo(x + 24, y + 140); F.lineTo(x + 70, y + 148); F.lineTo(x + 88, y + 134); F.stroke(); F.setLineDash([]);
        h.em('🚜', x + 70, y + 76, 44);
        for (const [bx, by] of [[x + 12, y + 110], [x + 12, y + 170]]) {                                           // barrières de chantier
          g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(bx + 3, by + 3, 152, 8);
          for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#fff' : '#E0402E'; g.fillRect(bx + k * 19, by, 19, 8); }
        }
        h.em('🚧', x + 148, y + 40, 20);
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        plate('TRAVAUX', x + 110, y + 22, '#C0601A', 10);
        h.label('« ON A TOUCHÉ UN TRUC »', x + 88, y + 202, '#5A2E10', 9);
      },
    },
  },
  music: WAIT_MUSIC,
  bossMusic: WAIT_BOSS,
  killLines: ['Connexion rétablie (de sa part)', 'Ping : 12 ms ✔', 'Déconnecté !', 'Reconnexion en cours…', '« Ça remarche ! »',
    'Redémarré pour de bon', 'Ligne libre', 'DHCP renouvelé', 'Paquet perdu 📦'],
  enemies: {
    sonnerie: { name: 'Le Téléphone qui sonne', em: '☎️', hp: 2, size: 42, score: 110, col: '#CC3366', atk: 'dring', cd: [1.8, 2.8], voice: 1.4, spin: 0,
      say: ['« Dring ! Internet ne marche pas ! »', '« Allô ? Le réseau est cassé ! »', '« Vous êtes au courant ? »', '« C\'est le 5e appel ! »', '« Je vous passe mon voisin ! »'],
      kill: ['Raccroché ☎️', 'Ligne occupée', 'Messagerie pleine'] },
    box: { name: 'La Box qui clignote', em: '🚦', hp: 15, size: 54, score: 650, col: '#FBC303', atk: 'clignote', cd: [1.7, 2.4], tough: true, voice: 0.7, noChair: true,
      say: ['« Voyant rouge fixe. »', '« Redémarrée 14 fois. »', '« Je clignote, donc je suis. »', '« Orange, ça veut dire quoi ? »'],
      prop: '🔌',
      kill: ['Box débranchée', 'Voyant éteint', 'Reset usine ✔'] },
    collegue: { name: 'Le Collègue « sur mon téléphone »', em: '📱', hp: 3, size: 40, score: 180, col: '#973A73', atk: 'quatreg', cd: [1.6, 2.4], voice: 1.1,
      say: ['« Chez moi non plus ! »', '« Sur mon portable ça marche. »', '« Ah non, en 4G, ça va. »', '« Tu captes, toi ? »', '« Vous avez essayé Teams ? »'],
      prop: '📶',
      kill: ['Plus de batterie 🔋', 'Mode avion activé', '4G épuisée'] },
    wifi: { name: 'Le Signal Wi-Fi perdu', em: '📡', hp: 2, size: 38, score: 120, col: '#2F6FE0', atk: 'barres', cd: [1.8, 2.6], noChair: true, spin: 0, voice: 1.3,
      say: ['« Une barre… zéro barre… »', '« Je cherche un réseau… »', '« Réseau enregistré : aucun. »'],
      kill: ['Signal perdu', 'Plus aucune barre', 'Hors de portée'] },
    seau: { name: 'Le Seau à redémarrer le cloud', em: '☁️', hp: 1, size: 40, score: 90, col: '#6E8FD8', atk: null, noChair: true, voice: 0.9,
      say: ['« On redémarre le cloud ! »', '« Le cloud est tombé ? »', '« Il pleut sur le serveur ! »'],
      kill: ['Cloud redémarré ☁️', 'Orage terminé', 'Nuage dispersé'] },
  },
  attacks: {
    dring(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.6, 160, '📞', 22, { spin: 7 }); api.SFX.ring(); },
    clignote(e, api) {
      /* la box alterne : anneau « rouge » puis « orange » */
      e.n = (e.n || 0) + 1;
      const em = e.n % 2 ? '🔴' : '🟠', n = 8, off = e.n * 0.4;
      for (let i = 0; i < n; i++) api.eShot(e.x, e.y + 8, i / n * api.TAU + off, 125, em, 20);
      api.SFX.ticket();
    },
    quatreg(e, api) {
      const a = api.aim(e.x, e.y);
      api.eShot(e.x, e.y + 12, a - 0.15, 180, '📱', 22); api.eShot(e.x, e.y + 12, a + 0.15, 180, '📱', 22);
      api.SFX.mail();
    },
    barres(e, api) { api.fan(e.x, e.y + 12, Math.PI / 2, 3, 0.7, 150, '📶', 20); api.SFX.usb(); },
  },
  patterns: {
    /* le signal Wi-Fi ondule d'un bord à l'autre */
    onde(e, dt) {
      e.y += e.vy * dt;
      e.x = 240 + Math.sin(e.t * 2.4 + e.phase) * 170 * (e.x0 > 240 ? 1 : -1) * 0.9 + (e.x0 - 240) * 0.1;
    },
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('JEUDI 13H30', 'Internet est tombé. Partout.'));
    at(3,  () => line('sonnerie', 5, 'down', { vy: 115 }));
    at(6,  () => stream('wifi', 6, 'T', 0, 0.45, 'onde', { vy: 100 }));
    at(10, () => { spawn('collegue', 120, -40, 'dive', { ty: 170 }); spawn('collegue', 360, -40, 'dive', { ty: 200 }); });
    at(14, () => stream('seau', 5, 'T', 0, 0.45, 'kamikaze'));
    at(17, () => spawn('box', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon', say: '« Voyant rouge. Redémarrée 14 fois. »' }));
    at(21, () => banner('13H52', '« C\'est le cloud qui est tombé ? »'));
    at(23, () => stream('sonnerie', 6, 'L', 90, 0.3, 'swoop'));
    at(26, () => stream('sonnerie', 6, 'R', 160, 0.3, 'swoop'));
    at(30, () => { vform('wifi', 5, 'onde', { vy: 95 }); });
    at(33, () => { spawn('collegue', 100, -40, 'hover', { ty: 140, stay: 6, drop: 'coffee' }); spawn('collegue', 380, -40, 'hover', { ty: 190, stay: 6 }); });
    at(37, () => stream('seau', 6, 'T', 0, 0.4, 'kamikaze'));
    at(40, () => line('collegue', 4, 'sine', { vy: 85 }));
    at(44, () => { spawn('box', 120, -60, 'hover', { ty: 150, stay: 8 }); spawn('box', 360, -60, 'hover', { ty: 200, stay: 8, drop: 'weapon' }); });
    at(48, () => banner('14H20', '« J\'ai redémarré la box. 14 fois. »'));
    at(50, () => loopWave('sonnerie', 4, 'L'));
    at(53, () => loopWave('sonnerie', 4, 'R'));
    at(56, () => { stream('wifi', 6, 'T', 0, 0.35, 'onde', { vy: 110 }); });
    at(59, () => vform('collegue', 5, 'down', { vy: 75 }));
    at(63, () => { spawn('box', W / 2, -60, 'hover', { ty: 140, stay: 8, drop: 'battery' }); line('sonnerie', 4, 'down', { vy: 135 }); });
    at(67, () => banner('14H41', '« Chez moi ça marche ! » (en 4G)'));
    at(69, () => stream('seau', 8, 'T', 0, 0.3, 'kamikaze'));
    at(71, () => { stream('wifi', 7, 'T', 0, 0.3, 'onde', { vy: 115 }); });
    at(74, () => { spawn('box', 100, -60, 'hover', { ty: 150, stay: 7, drop: 'bomb' }); spawn('box', 380, -60, 'hover', { ty: 190, stay: 7 }); });
    at(78, () => { for (let i = 0; i < 5; i++) spawn('collegue', 60 + i * 90, -40 - (i % 2) * 50, 'dive', { ty: 150 + (i % 2) * 40 }); });
    at(82, () => { spawn('collegue', W / 2, -50, 'hover', { ty: 180, stay: 6, drop: 'life' }); line('sonnerie', 6, 'down', { vy: 150 }); });
    at(86, () => { stream('sonnerie', 6, 'L', 80, 0.25, 'swoop'); stream('sonnerie', 6, 'R', 150, 0.25, 'swoop'); });
  },
  onUpdate(dt, api) {
    /* ondulation des notes de musique d'attente */
    for (const b of api.bullets) if (b.wa) b.vx = Math.cos(b.t * 4.2 + b.wp) * b.wa;
  },
  warning: ['⚠ APPEL ENTRANT ⚠', "L'opérateur vous met en attente…"],
  boss: {
    name: "L'OPÉRATEUR EN ATTENTE",
    quote: 'VOTRE APPEL EST IMPORTANT',
    intro: ["L'OPÉRATEUR EN ATTENTE", '« Votre appel est important pour nous. »'],
    firstSay: 'Votre appel est important pour nous.',
    hp: 440,
    y: 150,
    sway: 0.55,
    hit: { w: 140, top: 80, bottom: 85 },
    turrets: [[-120, 30], [120, 30]],
    mouthY: 60,
    draw(ctx, b, api) {
      const ph = b.phase - 1, t = b.t, dying = b.dying > 0;
      const C = api.C;
      // ombre
      ctx.fillStyle = 'rgba(51,51,51,.18)'; ctx.beginPath(); ctx.ellipse(16, 100, 170, 26, 0, 0, api.TAU); ctx.fill();
      // cordon spiralé
      ctx.strokeStyle = '#333'; ctx.lineWidth = 4; ctx.beginPath();
      for (let i = 0; i <= 40; i++) { const px = -150 + i * 4 + Math.sin(i * 1.4) * 0; const py = 78 + Math.sin(i * 1.4) * 9 + 4; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.stroke();
      // standard : caisse
      ctx.fillStyle = C.prune2; ctx.strokeStyle = C.jaune; ctx.lineWidth = 4;
      api.rr(-155, -20, 310, 110, 26); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.12)'; api.rr(-143, -12, 286, 10, 5); ctx.fill();
      // combiné qui vibre au-dessus
      const sh = ph === 2 ? Math.sin(t * 40) * 3 : ph === 1 ? Math.sin(t * 24) * 1.5 : 0;
      ctx.save(); ctx.translate(sh, 0);
      ctx.strokeStyle = ph === 2 ? '#CC3366' : '#fff'; ctx.lineWidth = 30; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-120, -20); ctx.quadraticCurveTo(0, -105, 120, -20); ctx.stroke();
      ctx.strokeStyle = C.rose; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(-120, -20); ctx.quadraticCurveTo(0, -105, 120, -20); ctx.stroke();
      ctx.fillStyle = C.jaune; ctx.strokeStyle = C.prune; ctx.lineWidth = 3;
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 126, -14, 22, 0, api.TAU); ctx.fill(); ctx.stroke(); }
      ctx.lineCap = 'butt';
      ctx.restore();
      // visage au centre : tête de standardiste
      ctx.fillStyle = C.pale; ctx.strokeStyle = C.prune; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, -4, 44, 0, api.TAU); ctx.fill(); ctx.stroke();
      api.emoji(dying ? '😵' : ['🎧', '🎧', '🤯'][ph], 0, -8, 56);
      // clavier de touches 1-2-3 / 4-5-6 sur les côtés
      for (const sd of [-1, 1]) for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) {
        const bx = sd * (88 + k * 26), by = 22 + r * 26;
        ctx.fillStyle = '#fff'; ctx.strokeStyle = C.prune; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bx, by, 11, 0, api.TAU); ctx.fill(); ctx.stroke();
        const n = r * 4 + (sd < 0 ? 1 - k : 2 + k) + 1;
        api.txt(String(n), bx, by + 0.5, 11, C.prune, { stroke: false });
      }
      // voyants de lignes : saturés en phase 3
      for (let i = 0; i < 6; i++) {
        const on = ph === 2 ? Math.floor(t * 8 + i) % 2 === 0 : (Math.floor(t * 3 + i * 1.7) % 3 !== 0);
        ctx.fillStyle = ph === 2 ? '#FF2255' : on ? C.jaune : '#6E2754';
        ctx.beginPath(); ctx.arc(-50 + i * 20, 70, 5, 0, api.TAU); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
      }
      // afficheur
      ctx.fillStyle = '#333'; api.rr(-62, 36, 124, 24, 5); ctx.fill();
      const mins = Math.max(1, Math.round(47 + (b.maxHp - b.hp) * 0.4));
      const scr = dying ? 'LIGNE LIBRE' : ph === 0 ? 'ATTENTE 47 MIN' : ph === 1 ? 'ATTENTE ' + (47 + Math.floor(t * 3) % 60) + ' MIN' : 'LIGNES SATURÉES';
      ctx.fillStyle = ph === 2 ? '#2F6FE0' : '#B8F2C0'; ctx.fillRect(-58, 39, 116, 18);
      ctx.fillStyle = ph === 2 ? '#fff' : '#1F5A2A'; ctx.font = `800 8.5px ${api.F_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(scr, 0, 48.5);
      // notes de musique qui s'échappent
      const nt = ['🎵', '🎶'];
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.6 + i * 0.25) % 1;
        api.emoji(nt[i % 2], (i % 2 ? 1 : -1) * (140 + Math.sin(k * 9 + i) * 10), 20 - k * 90, 20);
      }
      if (b.dying > 0) api.emoji('📵', 0, -40, 40);
    },
    says: ['Votre appel est important pour nous.', 'Temps d\'attente estimé : 47 minutes.', 'Avez-vous essayé de débrancher la box ?',
      'Tapez 1 pour… rester en attente.', 'Tapez 2 pour réécouter le menu.', 'Un conseiller va vous répondre. Bientôt.',
      'Pour un service plus rapide, rappelez plus tard.', 'Votre numéro de dossier : 4 7 0 0 0 0 1…'],
    phaseLines: [null, ['PHASE 2', '« Tapez 1, 2 ou 3 ! »', 'Tapez 1 pour être en colère. Tapez 2…'],
      ['PHASE 3', '« Toutes nos lignes sont saturées »', 'Toutes nos lignes sont saturées. Veuillez patienter.']],
    phases: [
      [{ type: 'custom', fn(b, api) {
          for (let i = 0; i < 5; i++) api.after(i * 0.22, () => { if (api.boss) note(api, api.boss.x - 70, api.boss.y + 45, 125, 70, i * 0.9); });
          api.SFX.ring(); return 1.9;
        } },
       { type: 'custom', fn(b, api) {
          const ks = ['1️⃣', '2️⃣', '3️⃣'];
          for (let i = 0; i < 5; i++) api.eShot(b.x, b.y + 55, api.aim(b.x, b.y + 55) + (i - 2) * 0.25, 170, ks[i % 3], 24);
          api.SFX.ticket(); return 1.7;
        } },
       { type: 'fan', em: '📞', n: 5, spread: 0.9, speed: 165, spin: 7, cd: 1.6, sfx: 'ring' }],
      [{ type: 'custom', fn(b, api) {
          for (let i = 0; i < 6; i++) api.after(i * 0.18, () => { const bb = api.boss; if (bb) { note(api, bb.x - 75, bb.y + 45, 135, 80, i * 0.8); note(api, bb.x + 75, bb.y + 45, 135, 80, i * 0.8 + 3); } });
          api.SFX.ring(); return 2.2;
        } },
       { type: 'spiral', em: '🎶', dur: 1.8, rate: 0.08, step: 0.3, arms: 2, speed: 140, cd: 2.2 },
       { type: 'custom', fn(b, api) {
          const ks = ['1️⃣', '2️⃣', '3️⃣'];
          for (let i = 0; i < 7; i++) api.eShot(b.x, b.y + 55, api.aim(b.x, b.y + 55) + (i - 3) * 0.22, 180, ks[i % 3], 24);
          api.SFX.ticket(); return 1.5;
        } },
       { type: 'ring', from: 'turrets', em: '🔔', n: 9, speed: 120, spin: 3, cd: 1.7, sfx: 'ring' }],
      [{ type: 'beam', label: 'VEUILLEZ PATIENTER', em: '🎵', say: 'VEUILLEZ PATIENTER !!!', cd: 0.9 },
       { type: 'custom', fn(b, api) {
          for (let i = 0; i < 7; i++) api.after(i * 0.15, () => { const bb = api.boss; if (bb) note(api, 40 + i * 66, bb.y + 50, 140, 60, i * 0.7); });
          return 1.3;
        } },
       { type: 'spiral', em: '🎵', dur: 2, rate: 0.05, step: 0.36, arms: 3, speed: 150, cd: 2 },
       { type: 'custom', fn(b, api) {
          const ks = ['1️⃣', '2️⃣', '3️⃣'];
          for (let i = 0; i < 9; i++) api.eShot(b.x, b.y + 55, api.aim(b.x, b.y + 55) + (i - 4) * 0.2, 195, ks[i % 3], 22);
          api.SFX.ticket(); return 1.2;
        } },
       { type: 'ring', em: '☎️', n: 18, speed: 140, cd: 1.3, sfx: 'ring' }],
    ],
    summon: { type: 'sonnerie', from: 2, every: [8, 5.5], pattern: ['down', 'kamikaze'], offsets: [-120, 120] },
    deathSay: 'Un conseiller est disponible… ah, il vient de raccrocher.',
    clear: ['INTERNET RÉTABLI ✔', 'Cause : un tractopelle. Comme d\'habitude.'],
    bonus: 22000,
  },
  report: {
    headline: 'Internet est revenu à 14h59 🌐',
    rows: [['Cause racine', 'Un tractopelle, rue du Câble'], ['Box redémarrée', '14 fois (dont 9 sans raison)'], ['Appels sur la hotline', '47 min d\'attente, 0 réponse']],
    stars: 4,
    quote: '« Ah bah ça remarche, j\'ai rien fait ! »',
  },
});
