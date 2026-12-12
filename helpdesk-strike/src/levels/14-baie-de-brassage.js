/* Niveau 14 — La baie de brassage : le sac de nœuds */
/* Attaque originale « TEMPÊTE DE BROADCAST » : trois anneaux de paquets qui se croisent, avec des trous */
function tempete(b, api) {
  const n = 14;
  for (let k = 0; k < 3; k++) {
    api.after(k * 0.45, () => {
      if (!api.boss) return;
      const off = api.rand(0, api.TAU);
      for (let i = 0; i < n; i++) api.eShot(b.x, b.y + 30, off + i / n * api.TAU, 105 + k * 32, '📡', 20, { spin: 3 });
      api.SFX.alarm();
    });
  }
  api.bossSay('BROADCAST ! BROADCAST ! BROADCAST !');
  return 3.2;
}
/* Attaque originale « NŒUD » : des câbles qui partent droit puis s'enroulent */
function noeud(b, api) {
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 2 + (i - 3.5) * 0.28;
    const s = api.eShot(b.x + (i - 3.5) * 14, b.y + 40, a, 150, '➰', 22, { spin: 4 });
    s.curve = (i % 2 ? 1 : -1) * 1.5; s.curveEnd = 1.3;
  }
  api.SFX.whoosh(); api.bossSay('Je vous fais un petit nœud !');
  return 2.4;
}
/* caption painted flat on the room floor (stays sharp under the relief of the furniture), with a light outline */
function floorLabel(h, s, x, y, col, size = 9) {
  const g = h.floorG; g.save(); g.font = '800 ' + size + 'px ' + h.F_UI; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
HDS.registerLevel({
  id: 14,
  name: 'La baie de brassage : le sac de nœuds',
  clock: { day: 'MER', from: 9 * 60 + 15, to: 11 * 60 + 40 },
  bossAt: 94,
  panic: {
    lines: ["Plus de réseau chez nous !", "La prise ne marche plus !", "C'est quel câble, le bleu ?", "Le Wi-Fi a disparu !", "Ça clignote orange !", "Qui a débranché ça ?"],
    rings: ['bell', 'desk', 'mobile', 'notif', 'dtmf', 'busy', 'fax', 'hold'],
  },
  scrollSpeed: 58,
  bg: {
    floorType: 'plancher',   // sol réel (voir FLOORS dans engine.html)
    floor: '#F4F7FB', floorAlt: '#E9EFF7',
    corridor: '#E3F0FF', line: '#2F6FE0',
    plan: [['baie', 'panneau'], ['spaghetti', 'switchs'], ['etiquette', 'baie'], ['wifi', 'spaghetti'], ['panneau', 'etiquette'], ['switchs', 'wifi']],
    props: {
      baie(g, x, y, h) {
        h.room(x, y, { floor: 'tech', name: 'BAIE 01', col: h.C.prune, windows: false });
        g.fillStyle = 'rgba(0,0,0,.25)'; h.rr(x + 27, y + 29, 128, 176, 4); g.fill();
        g.fillStyle = '#3B3F4A'; h.rr(x + 24, y + 26, 128, 176, 4); g.fill();   // the rack, doors open
        g.strokeStyle = '#1F2229'; g.lineWidth = 3; g.stroke();
        const cols = ['#3DDC84', '#FBC303', '#3DDC84', '#2F6FE0', '#FF5A5A'];
        for (let r = 0; r < 7; r++) {
          g.fillStyle = '#555B68'; h.rr(x + 30, y + 31 + r * 24, 116, 19, 3); g.fill();
          for (let i = 0; i < 10; i++) { g.fillStyle = h.R() > 0.3 ? cols[(i + r) % 5] : '#2A2D35'; g.fillRect(x + 37 + i * 10, y + 37 + r * 24, 5, 6); }
        }
      },
      panneau(g, x, y, h) {
        h.room(x, y, { floor: 'tech', name: 'PANNEAU DE BRASSAGE', col: h.C.prune, windows: false });
        const cc = ['#2F6FE0', '#FBC303', '#CC3366', '#3DDC84', '#FF8A3D', '#973A73'];
        for (let r = 0; r < 3; r++) {
          g.fillStyle = '#C9D1DE'; h.rr(x + 10, y + 28 + r * 56, 156, 24, 3); g.fill();
          for (let i = 0; i < 12; i++) { g.fillStyle = '#2A2D35'; g.fillRect(x + 15 + i * 12.5, y + 31 + r * 56, 9, 9); }
          for (let i = 0; i < 12; i++) {
            g.strokeStyle = cc[(i + r * 2) % 6]; g.lineWidth = 2.5;
            g.beginPath(); g.moveTo(x + 19 + i * 12.5, y + 41 + r * 56); g.quadraticCurveTo(x + 19 + i * 12.5 + (h.R() - 0.5) * 30, y + 66 + r * 56, x + 19 + i * 12.5, y + 74 + r * 56); g.stroke();
          }
        }
      },
      spaghetti(g, x, y, h) {
        h.roomFloor(x + 2, y + 10, 172, 200, 'tech');
        h.rack(x + 22, y + 14, 132, 18); h.rack(x + 22, y + 192, 132, 16);   // two patch panels, and between them…
        const cc = ['#2F6FE0', '#FBC303', '#CC3366', '#3DDC84', '#FF8A3D', '#973A73', '#333'];
        g.lineWidth = 4; g.lineCap = 'round';
        for (let i = 0; i < 14; i++) {
          g.strokeStyle = cc[i % 7]; g.beginPath();
          g.moveTo(x + 20 + h.R() * 136, y + 30);
          g.bezierCurveTo(x + h.R() * 176, y + 70 + h.R() * 40, x + h.R() * 176, y + 110 + h.R() * 40, x + 20 + h.R() * 136, y + 196);
          g.stroke();
        }
        g.lineCap = 'butt';
        h.em('🔌', x + 88, y + 110, 28);
        floorLabel(h, 'LE SAC DE NŒUDS', x + 88, y + 26, h.C.rose, 10);
      },
      switchs(g, x, y, h) {
        h.room(x, y, { floor: 'tech', name: 'SWITCHS', col: h.C.prune, windows: false });
        for (let r = 0; r < 4; r++) {
          g.fillStyle = '#2F6FE0'; h.rr(x + 12, y + 34 + r * 42, 152, 32, 5); g.fill();
          g.strokeStyle = '#1B3F8F'; g.lineWidth = 2; g.stroke();
          for (let i = 0; i < 16; i++) { g.fillStyle = '#EEF3FF'; g.fillRect(x + 18 + i * 9, y + 42 + r * 42, 6, 6); g.fillStyle = h.R() > 0.5 ? '#3DDC84' : '#FBC303'; g.fillRect(x + 19 + i * 9, y + 52 + r * 42, 4, 3); }
        }
        floorLabel(h, '(tout clignote, c\'est normal)', x + 88, y + 200, h.C.rose, 8);
      },
      etiquette(g, x, y, h) {
        h.room(x, y, { floor: 'tech', name: 'ÉTIQUETAGE', col: h.C.prune, windows: false });
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 8, y + 22, 8, 180); g.fillRect(x + 160, y + 22, 8, 180);   // cable ladders on the walls
        const tags = ['câble ?', 'ne pas débrancher', 'C.4 (ou 5)', 'inconnu', 'très important', '???'];
        tags.forEach((t, i) => {
          g.strokeStyle = ['#2F6FE0', '#CC3366', '#FBC303'][i % 3]; g.lineWidth = 4;
          g.beginPath(); g.moveTo(x + 10, y + 36 + i * 28); g.bezierCurveTo(x + 60, y + 20 + i * 28, x + 110, y + 50 + i * 28, x + 166, y + 36 + i * 28); g.stroke();
          g.fillStyle = '#FFF4CF'; h.rr(x + 40 + (i % 2) * 40, y + 28 + i * 28, 62, 16, 3); g.fill(); g.strokeStyle = '#D9B84A'; g.lineWidth = 1; g.stroke();
          h.label(t, x + 71 + (i % 2) * 40, y + 36 + i * 28, h.C.texte, 7);
        });
      },
      wifi(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'BORNE WI-FI', col: h.C.prune });
        h.chair(x + 30, y + 160, 0.4); h.chair(x + 148, y + 150, -0.6); h.plant(x + 22, y + 34, 1); h.plant(x + 154, y + 196, 0.9);
        g.fillStyle = '#F4F4F6'; g.beginPath(); g.arc(x + 88, y + 118, 12, 0, h.TAU); g.fill();   // the access point on the ceiling
        g.strokeStyle = '#2F6FE0'; g.lineWidth = 3; g.lineCap = 'round';
        for (let r = 1; r <= 3; r++) { g.beginPath(); g.arc(x + 88, y + 118, 22 * r, -2.4, -0.74); g.stroke(); }
        g.lineCap = 'butt';
        h.em('📡', x + 88, y + 130, 30);
        floorLabel(h, '(seule, au plafond, 1 barre)', x + 88, y + 190, h.C.rose, 8);
      },
    },
    signs: [['PAS DE RÉSEAU', 140, '#CC3366'], ['DÉBRANCHER ? NON.', 560], ['QUEL CÂBLE ?', 980, '#CC3366']],
  },
  music: {   // jig celtique (mesures de 12 pas) (composition originale)
    bpm: 100, swing: 0,
    lead: HDS.api.N(`G4 A4 B4 D5 B4 G4 A4 B4 A4 F#4 E4 D4
                     G4 A4 B4 D5 E5 F#5 G5 F#5 E5 D5 . .
                     E5 G5 E5 D5 B4 G4 A4 B4 C5 B4 A4 G4
                     F#4 A4 D5 F#4 A4 D5 E4 F#4 G4 A4 . .
                     B4 D5 G5 B4 D5 G5 A4 C5 F#5 A4 C5 F#5
                     G5 F#5 E5 D5 C5 B4 A4 G4 F#4 E4 D4 .
                     D4 G4 B4 D5 B4 G4 C5 E5 C5 A4 F#4 D4
                     G4 . B4 D5 . B4 G4 . . G4 . .`),
    bass: HDS.api.N(`G2 . . D3 . . G2 . . D3 . .
                     G2 . . D3 . . G2 . . D3 . .
                     C3 . . G3 . . C3 . . G3 . .
                     D3 . . A3 . . D3 . . A3 . .
                     G2 . . D3 . . G2 . . D3 . .
                     C3 . . G3 . . C3 . . G3 . .
                     D3 . . A3 . . D3 . . A3 . .
                     G2 . . D3 . . G2 . . D3 . .`),
    drums: HDS.api.Dr(`t . h t . . t . h t . s`),
    leadType: 'triangle', leadVol: 0.13, leadGate: 0.85, bassType: 'triangle', bassVol: 0.2,
  },
  bossMusic: {
    bpm: 168, swing: 0,
    lead: HDS.api.N(`A4 A4 . E5 . A4 . E5 A5 . G5 . E5 . D5 .   F4 F4 . C5 . F4 . C5 F5 . E5 . C5 . B4 .
             G4 G4 . D5 . G4 . D5 G5 . F5 . D5 . C5 .   E5 . G#5 . B5 . . E6 . B5 . G#5 . E5 . .`),
    bass: HDS.api.riff(['A1', 'F1', 'G1', 'E1'], [0, 0, 12, 0, 0, 7, 0, 12]),
    arp: null,
    drums: HDS.api.Dr(`kh . h . sh . hk k kh . h k sh . h kh`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.14, arpType: 'square', arpVol: 0.03,
  },
  enemies: {
    cable: { name: 'Câble libre', em: '🔌', hp: 3, size: 40, score: 200, col: '#2F6FE0', atk: 'etincelle', cd: [2, 3],
      say: ['Je pendouille.', 'Je ne suis branché nulle part.', 'Qui m\'a laissé là ?', 'Je fais 5 mètres. Pour 1 mètre de besoin.'],
      kill: ['Câble rangé ✔', 'Brassé !', 'Rangé dans le bac'], voice: 0.9, spin: 1.2 },
    boucle: { name: 'Boucle réseau', em: '🔁', hp: 5, size: 42, score: 300, col: '#CC3366', atk: 'tour', cd: [2, 2.8], spin: 3,
      say: ['Je tourne en rond…', 'Je reviens d\'où je viens.', 'Un câble dans son propre switch.', 'Tout le monde me reçoit. Deux fois.'],
      kill: ['Boucle brisée ✔', 'Spanning tree : 1', 'Ouf, plus de boucle'], voice: 1.1, noChair: true },
    paquet: { name: 'Paquet perdu', em: '📦', hp: 1, size: 34, score: 80, col: '#FBC303', atk: null, noChair: true, spin: 2,
      say: ['Je cherche ma destination.', 'Time out…', 'Ping ? Pong ?', 'Je suis perdu !'],
      kill: ['Paquet livré ✔', 'Retransmis', 'Accusé de réception'], voice: 1.4 },
    hotspot: { name: 'Borne pirate', em: '📶', hp: 6, size: 44, score: 350, col: '#973A73', atk: 'ondes', cd: [2, 2.9],
      say: ['Wi-Fi_Gratuit_Reunion', 'Connectez-vous à moi !', 'Mot de passe : 12345678', 'Je suis le meilleur signal !'],
      kill: ['Borne éteinte ✔', 'Signal perdu', 'Déconnecté'], voice: 1.2 },
    commut: { name: 'Switch qui clignote', em: '🗄️', hp: 15, size: 50, score: 800, col: '#1B3F8F', atk: 'leds', cd: [2.2, 3], tough: true, noChair: true,
      say: ['Tous mes voyants sont verts… sauf un.', 'Je clignote, donc je vis.', 'Ne me redémarrez pas !', '48 ports. 47 inconnus.'],
      kill: ['Redémarrage ✔', 'LEDs éteintes', 'Switch épuisé'],
      draw(ctx, e, api) {
        const s = e.d.size;
        ctx.fillStyle = 'rgba(51,51,51,.15)'; ctx.beginPath(); ctx.ellipse(e.x + 10, e.y + 20, s * 0.55, s * 0.25, 0, 0, api.TAU); ctx.fill();
        ctx.fillStyle = e.d.col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
        api.rr(e.x - s * 0.62, e.y - s * 0.28, s * 1.24, s * 0.62, 6); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 8; i++) {
          ctx.fillStyle = '#EEF3FF'; ctx.fillRect(e.x - s * 0.52 + i * 7.6, e.y - 4, 5, 6);
          const on = Math.floor(e.t * 6 + i * 1.3) % 3 !== 0;
          ctx.fillStyle = on ? (i === 5 ? '#FF5A5A' : '#3DDC84') : '#223';
          ctx.fillRect(e.x - s * 0.52 + i * 7.6, e.y + 6, 5, 4);
        }
        ctx.fillStyle = '#fff'; ctx.font = '800 8px ' + api.F_UI; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('SW-48', e.x, e.y - 15);
        if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.6)'; api.rr(e.x - s * 0.62, e.y - s * 0.28, s * 1.24, s * 0.62, 6); ctx.fill(); }
      } },
  },
  attacks: {
    etincelle(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.45, 160, '⚡', 20); api.SFX.ticket(); },
    tour(e, api) {
      const a = api.aim(e.x, e.y);
      for (let i = 0; i < 2; i++) { const s = api.eShot(e.x, e.y + 10, a + (i ? 0.5 : -0.5), 150, '🔁', 20, { spin: 5 }); s.curve = i ? -1.6 : 1.6; s.curveEnd = 1.0; }
      api.SFX.mail();
    },
    ondes(e, api) { api.fan(e.x, e.y + 12, Math.PI / 2, 5, 1.2, 150, '📶', 20); api.SFX.ring(); },
    leds(e, api) {
      for (let i = 0; i < 8; i++) api.eShot(e.x, e.y, i / 8 * api.TAU + e.t, 120, i === 5 ? '🔴' : '🟢', 18);
      api.fan(e.x, e.y + 14, api.aim(e.x, e.y), 3, 0.35, 190, '🟠', 18);
      api.SFX.printer();
    },
  },
  patterns: {
    /* le câble serpente d'un bord à l'autre */
    serpent(e, dt) {
      e.y += e.vy * dt;
      e.x = e.x0 + Math.sin(e.t * 3.2 + e.phase) * 95;
      e.x = Math.max(24, Math.min(456, e.x));
    },
    /* le paquet perdu zigzague en changeant de direction */
    zigzag(e, dt) {
      e.y += e.vy * dt;
      e.x += Math.sign(Math.sin(e.t * 2.6 + e.phase * 3)) * 150 * dt;
      e.x = Math.max(24, Math.min(456, e.x));
    },
    /* la boucle décrit un cercle autour de son point d'entrée */
    anneau(e, dt) {
      e.y += e.vy * 0.45 * dt;
      e.x = e.x0 + Math.cos(e.t * 2.4 + e.phase) * 80;
      e.y += Math.sin(e.t * 2.4 + e.phase) * 50 * dt;
    },
  },
  killLines: ['Câble rangé ✔', 'Port libre', 'Ping OK ✔', 'Brassage terminé', 'Le voyant est vert !', 'Étiqueté (enfin)'],
  onUpdate(dt, api) {
    const bs = api.bullets;
    for (let i = 0; i < bs.length; i++) {
      const s = bs[i];
      if (s.curve && s.t < s.curveEnd) {                       // les câbles s'enroulent
        const sp = Math.hypot(s.vx, s.vy), a = Math.atan2(s.vy, s.vx) + s.curve * dt;
        s.vx = Math.cos(a) * sp; s.vy = Math.sin(a) * sp;
      }
    }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('MERCREDI 9H15', 'Niveau 14 — La baie de brassage'));
    at(3,  () => stream('cable', 5, 'T', 0, 0.45, 'serpent', { vy: 95 }));
    at(6,  () => line('paquet', 5, 'zigzag', { vy: 120 }));
    at(9,  () => { spawn('hotspot', 120, -40, 'hover', { ty: 160, stay: 6 }); spawn('hotspot', 360, -40, 'hover', { ty: 200, stay: 6 }); });
    at(12, () => stream('paquet', 6, 'L', 100, 0.3, 'swoop'));
    at(15, () => line('cable', 4, 'serpent', { vy: 90 }));
    at(18, () => { spawn('boucle', 140, -40, 'anneau', { vy: 80 }); spawn('boucle', 340, -70, 'anneau', { vy: 80 }); });
    at(20.5, () => banner('9H45', '« Le réseau est lent. » Il est débranché.'));
    at(22, () => spawn('commut', 240, -50, 'hover', { ty: 150, stay: 8, drop: 'weapon' }));
    at(25, () => stream('stagiaire', 6, 'R', 90, 0.3, 'swoop'));
    at(28, () => { stream('cable', 4, 'L', 80, 0.4, 'swoop'); line('paquet', 4, 'zigzag', { vy: 115 }); });
    at(31, () => vform('paquet', 7, 'down', { vy: 125 }));
    at(34, () => { spawn('hotspot', 90, -40, 'hover', { ty: 170, stay: 6 }); spawn('hotspot', 240, -80, 'hover', { ty: 210, stay: 6 }); spawn('hotspot', 390, -40, 'hover', { ty: 170, stay: 6, drop: 'battery' }); });
    at(37, () => stream('cable', 6, 'T', 0, 0.35, 'serpent', { vy: 100 }));
    at(40, () => loopWave('boucle', 4, 'L'));
    at(43, () => { spawn('commut', 120, -50, 'hover', { ty: 160, stay: 7 }); spawn('commut', 360, -60, 'hover', { ty: 200, stay: 7 }); });
    at(44.5, () => banner('10H30', 'Le stagiaire a « juste rebranché »'));
    at(47, () => stream('urgent', 6, 'T', 0, 0.4, 'kamikaze'));
    at(50, () => { line('boucle', 3, 'anneau', { vy: 80 }); line('paquet', 5, 'zigzag', { vy: 125 }); });
    at(53, () => { spawn('hotspot', 130, -40, 'hover', { ty: 170, stay: 6, drop: 'life' }); stream('cable', 5, 'R', 90, 0.35, 'swoop'); });
    at(56, () => vform('cable', 7, 'serpent', { vy: 95 }));
    at(59, () => { spawn('commut', 240, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }); stream('paquet', 6, 'L', 70, 0.25, 'swoop'); });
    at(63, () => { stream('boucle', 4, 'T', 0, 0.5, 'anneau', { vy: 85 }); });
    at(66, () => { stream('paquet', 7, 'R', 120, 0.25, 'swoop'); stream('cable', 4, 'L', 160, 0.4, 'swoop'); });
    at(68.5, () => banner('11H', 'Câble bleu ou câble bleu ?'));
    at(70, () => { spawn('hotspot', 90, -40, 'hover', { ty: 160, stay: 6 }); spawn('hotspot', 390, -40, 'hover', { ty: 160, stay: 6 }); spawn('commut', 240, -70, 'hover', { ty: 210, stay: 7 }); });
    at(74, () => stream('urgent', 8, 'T', 0, 0.3, 'kamikaze'));
    at(77, () => { line('cable', 5, 'serpent', { vy: 100 }); spawn('commut', 240, -60, 'hover', { ty: 150, stay: 7, drop: 'bomb' }); });
    at(81, () => { loopWave('boucle', 4, 'R'); line('paquet', 5, 'zigzag', { vy: 130 }); });
    at(84, () => { for (let i = 0; i < 5; i++) spawn('hotspot', 60 + i * 90, -40 - (i % 2) * 50, 'hover', { ty: 150 + (i % 2) * 40, stay: 5 }); });
    at(86.5, () => banner('11H30', 'Tout clignote. Tout. En même temps.'));
    at(88, () => { stream('cable', 6, 'L', 90, 0.25, 'swoop'); stream('paquet', 6, 'R', 150, 0.25, 'swoop'); });
    at(91, () => { spawn('commut', 110, -50, 'hover', { ty: 170, stay: 4 }); spawn('commut', 370, -50, 'hover', { ty: 170, stay: 4 }); });
    // renforts de densité
    at(4.5, () => stream('stagiaire', 4, 'L', 120, 0.35, 'swoop'));
    at(10.5, () => line('stagiaire', 4, 'sine', { vy: 100 }));
    at(13.5, () => stream('urgent', 3, 'T', 0, 0.5, 'kamikaze'));
    at(16.5, () => stream('paquet', 5, 'R', 130, 0.3, 'swoop'));
    at(23.5, () => line('stagiaire', 5, 'down', { vy: 125 }));
    at(26.5, () => stream('commercial', 3, 'R', 130, 0.5, 'swoop'));
    at(35.5, () => line('paquet', 5, 'zigzag', { vy: 125 }));
    at(41.5, () => stream('stagiaire', 6, 'L', 80, 0.25, 'swoop'));
    at(48.5, () => line('cable', 4, 'serpent', { vy: 95 }));
    at(54.5, () => stream('commercial', 4, 'L', 110, 0.4, 'swoop'));
    at(61.5, () => stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'));
    at(72, () => stream('stagiaire', 6, 'R', 100, 0.25, 'swoop'));
    at(79, () => stream('paquet', 6, 'L', 90, 0.25, 'swoop'));
    at(82.5, () => stream('commercial', 4, 'R', 100, 0.4, 'swoop'));
    at(92.5, () => line('paquet', 5, 'zigzag', { vy: 130 }));
  },
  warning: ['⚠ ALERTE TEMPÊTE DE BROADCAST ⚠', 'Tous les voyants passent à l\'orange'],
  boss: {
    name: 'LA BOUCLE RÉSEAU',
    quote: 'Tout le monde reçoit tout.',
    intro: ['LA BOUCLE RÉSEAU', 'Un câble branché dans son propre switch'],
    firstSay: 'Bonjour à tous ! À tous ! À tous ! À tous !',
    hp: 590,
    y: 165,
    hit: { w: 94, top: 54, bottom: 66 },   // compact : il circule dans tout l'écran
    turrets: [[-78, 30], [78, 30]],
    mouthY: 40,
    sway: 0.9,
    draw(ctx, b, api) {   // la boucle réseau : un switch dont un câble repart dans son propre port, des paquets qui tournent sans fin
      const C = api.C, T = api.TAU, ph = b.phase, dying = b.dying > 0, t = b.t, rr = api.rr;
      ctx.fillStyle = 'rgba(40,40,40,.22)'; ctx.beginPath(); ctx.ellipse(10, 74, 90, 12, 0, 0, T); ctx.fill();
      const loopCol = dying ? '#7C828C' : ph === 3 ? '#FF4A4A' : ph === 2 ? C.jaune : '#2F6FE0';
      const P = s => { const a = s * T; return [Math.sin(a) * 78, -18 + Math.sin(a * 2) * 34]; };   // la boucle en 8, au-dessus du switch
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 9; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = P(i / 60); i ? ctx.lineTo(x + 2, y + 3) : ctx.moveTo(x + 2, y + 3); } ctx.stroke();
      ctx.strokeStyle = loopCol; ctx.lineWidth = 7; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = P(i / 60); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      if (!dying) for (let i = 0; i < 4 + ph * 2; i++) {   // paquets qui tournent en boucle
        const [x, y] = P((t * (0.25 + ph * 0.15) + i / (4 + ph * 2)) % 1);
        ctx.fillStyle = '#fff'; rr(x - 6, y - 4, 12, 8, 2); ctx.fill(); ctx.strokeStyle = loopCol; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.fillStyle = '#2E333B'; ctx.strokeStyle = '#5B636E'; ctx.lineWidth = 3;   // le switch
      rr(-92, 18, 184, 46, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4A515C'; ctx.fillRect(-92, 18, 184, 4);
      for (let i = 0; i < 12; i++) {   // ports + voyants
        const x = -78 + i * 13.5;
        ctx.fillStyle = '#14171C'; ctx.fillRect(x - 5, 34, 10, 9);
        const on = dying ? false : Math.floor(t * (4 + ph * 5) + i * 1.3) % 2 === 0;
        ctx.fillStyle = on ? (ph === 3 ? '#FF4A4A' : '#3DDC84') : '#3B4048'; ctx.fillRect(x - 4, 47, 3, 3); ctx.fillRect(x + 1, 47, 3, 3);
      }
      ctx.strokeStyle = loopCol; ctx.lineWidth = 5;   // le câble qui ressort et rentre dans le même switch
      ctx.beginPath(); ctx.moveTo(-78, 34); ctx.lineTo(-78, 10); ctx.moveTo(78, 34); ctx.lineTo(78, 10); ctx.stroke();
      for (const sd of [-1, 1]) { ctx.fillStyle = '#E0E3E8'; rr(sd * 78 - 6, 28, 12, 9, 2); ctx.fill(); }   // fiches RJ45 (tourelles)
      api.txt(dying ? 'LIEN COUPÉ ✔' : 'PORT 1 ↔ PORT 1', 0, 56, 8, dying ? '#3DDC84' : C.jaune, { stroke: false });
      if (ph === 3 && !dying) api.emoji('📢', 0, -18, 22 + Math.sin(t * 10) * 3);
      else if (!dying) api.emoji('🔁', 0, -18, 20);
    },
    says: ['Bonjour à tous ! À tous ! À tous !', 'Je suis branchée sur moi-même.', 'Tout le monde reçoit tout, c\'est la convivialité.',
      'Vous cherchez un câble ? Moi aussi.', 'Le brassage, c\'est un art. Le mien, abstrait.', 'Chaque voyant orange est une petite fête.',
      'Qui a étiqueté ça « ??? » ?', 'Débrancher ? Lequel ? Tous les mêmes !'],
    phaseLines: [null, ['PHASE 2', 'Les câbles se croisent', 'Ça fait un joli motif, non ?'],
      ['PHASE 3', 'TEMPÊTE DE BROADCAST', 'ÇA SATURE ! ÇA SATURE !']],
    phases: [
      [{ type: 'fan', em: '⚡', n: 5, spread: 0.9, speed: 175, size: 22, cd: 1.4 },
       { type: 'ring', em: '📡', n: 14, speed: 115, cd: 1.6, sfx: 'ring' },
       { type: 'custom', fn: noeud, cd: 2.4 },
       { type: 'burst', em: '📦', n: 3, gap: 0.15, speed: 230, cd: 1.5 }],
      [{ type: 'custom', fn: noeud, cd: 2.0 },
       { type: 'custom', fn: tempete, cd: 2.4 },
       { type: 'fan', em: '⚡', n: 9, spread: 1.4, speed: 175, cd: 1.3 },
       { type: 'summon', enemy: 'paquet', pattern: 'zigzag', offsets: [-100, 100], cd: 1.5 },
       { type: 'spiral', em: '📡', dur: 1.4, rate: 0.08, arms: 2, speed: 145, cd: 2 }],
      [{ type: 'beam', label: 'TEMPÊTE DE BROADCAST', em: '📶', say: 'TOUT LE MONDE REÇOIT TOUT !', cd: 1.2 },
       { type: 'custom', fn: tempete, cd: 2.0 },
       { type: 'custom', fn: noeud, cd: 1.6 },
       { type: 'ring', em: '📡', n: 18, speed: 135, cd: 1.2, from: 'turrets' },
       { type: 'spiral', em: '🔁', dur: 2, rate: 0.06, arms: 3, speed: 155, cd: 2 },
       { type: 'fan', em: '🟠', n: 11, spread: 1.7, speed: 185, size: 20, cd: 1.2 }],
    ],
    summon: { type: 'cable', from: 2, every: [8, 5], pattern: ['serpent', 'down'], offsets: [-110, 110] },
    deathSay: 'Boucle… brisée. Ah, quel calme, enfin.',
    clear: ['RÉSEAU RÉTABLI ✔', 'Tous les voyants sont verts. Presque.'],
    bonus: 22000,
  },
  report: {
    headline: 'Mercredi 11h40 : le réseau est revenu ! 🟢',
    rows: [['Câbles rangés', 'Environ 400'], ['Câbles étiquetés', 'Un. Fier de lui.'], ['Voyants orange restants', 'Un seul (on verra demain)']],
    stars: 4,
    quote: '« Il suffisait de rebrancher… le bon. »',
  },
});
