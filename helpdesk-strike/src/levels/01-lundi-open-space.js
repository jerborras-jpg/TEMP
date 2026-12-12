/* Niveau 1 — Lundi matin : l'open space se réveille (niveau de référence) */
HDS.registerLevel({
  id: 1,
  name: "Lundi 8h59 : l'open space se réveille",
  clock: { day: 'LUN', from: 8 * 60 + 59, to: 12 * 60 },
  bossAt: 92,
  // panic before the boss: phones and shouting users (voices)
  panic: {
    lines: ["Mon PC fait un bruit de tracteur !", "J'ai plus mes mails depuis vendredi !", "L'imprimante a mangé mon contrat !", "Ma souris est morte. Enfin, elle bouge plus.", "Lundi matin, ça compte pas, si ?", "Qui a changé mon fond d'écran ?!"],
    rings: ["bell", "desk", "mobile", "notif", "vibrate"],
  },
  // Ennemis : ce niveau utilise ceux de base (stagiaire, compta, manager, accueil, urgent, commercial)
  bg: {
    plan: [['i', 'i'], ['m', 'i'], ['i', 'c'], ['s', 'i'], ['i', 'p'], ['i', 'm']],
    signs: [['SORTIE →', 120], ['HELPDESK ↑', 600, '#CC3366'], ['ICI ON REDÉMARRE', 1080]],
  },
  music: {   // « funk du lundi matin » (original) : basse slappée en doubles croches, claps, charleston ouvert, accords de 9e
    bpm: 108, swing: 0.12,
    lead: HDS.api.N(`E5 . . G5 . A5 . . B5 . A5 G5 . E5 . .   D5 . E5 . . . G5 . E5 . D5 . B4 . . .
                     E5 . . G5 . A5 . . B5 . D6 . B5 . A5 .   G5 . E5 . D5 . E5 . . . . . . . . .
                     B5 . . B5 A5 . G5 . A5 . . G5 E5 . . .   D5 . . E5 . G5 . A5 . . G5 . E5 . . .
                     E5 . G5 . A5 . B5 . D6 . B5 . A5 . G5 .   E5 . . . . . . . E4 . G4 . A4 . B4 .`),
    bass: HDS.api.N(`E2 . E3 . . E2 G2 . A2 . . A2 B2 . D3 B2   E2 . E3 . . E2 G2 . A2 . A2 . G2 . E2 D2
                     A2 . A3 . . A2 C3 . D3 . . D3 E3 . G3 E3   B1 . B2 . . B1 D2 . E2 . F#2 . G2 . A2 B2`),
    chords: HDS.api.Ch(`E4+G4+B4+D5 . . . . . . . . . . . . . . .   E4+G4+B4+D5 . . . . . . . A4+C#5+E5+G5 . . . . . . .
                        A4+C5+E5+G5 . . . . . . . . . . . . . . .   B3+D#4+F#4+A4 . . . . . . . . . . . . . . .`),
    arp: HDS.api.N(`. . . B4 . . . . . . D5 . . . . .`),
    drums: HDS.api.Dr(`k . h . c . h k . k h . c . o .   k . h . c . h k . k h k c . o h`),
    leadType: 'square', leadVol: 0.055, leadGate: 0.55, bassType: 'sawtooth', bassVol: 0.1, bassGate: 0.5,
    padType: 'sine', padVol: 0.012, arpType: 'square', arpVol: 0.02,
  },
  bossMusic: {   // le même funk, en version « réunion de crise » : plus vite, plus dense, lead en dents de scie
    bpm: 132, swing: 0.06,
    lead: HDS.api.N(`E5 E5 . G5 . E5 A5 . B5 . A5 . G5 E5 . D5   E5 . . G5 . E5 B5 . D6 . B5 . A5 . G5 .
                     A5 A5 . C6 . A5 D6 . C6 . A5 . G5 E5 . D5   B4 . D5 . E5 . G5 . A5 . B5 . D6 . E6 .`),
    bass: HDS.api.N(`E2 E2 E3 E2 . E2 G2 E2 A2 A2 A3 A2 . A2 B2 D3   E2 E2 E3 E2 . E2 G2 E2 B1 B1 B2 B1 D2 E2 F#2 G2`),
    chords: HDS.api.Ch(`E4+G4+B4 . . . . . . . . . . . . . . .   A4+C5+E5 . . . . . . . B3+D#4+F#4 . . . . . . .`),
    drums: HDS.api.Dr(`k . h k c . h k k . h k c k o h`),
    leadType: 'sawtooth', leadVol: 0.045, leadGate: 0.6, bassType: 'square', bassVol: 0.075, bassGate: 0.55,
    padType: 'triangle', padVol: 0.014,
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W, H } = api;
    at(0.3, () => banner('LUNDI 8H59', "Niveau 1 — L'open space se réveille…"));
    at(3,  () => line('stagiaire', 5, 'down', { vy: 120 }));
    at(6,  () => stream('stagiaire', 6, 'L', 90, 0.3, 'swoop'));
    at(9,  () => stream('stagiaire', 6, 'R', 150, 0.3, 'swoop'));
    at(12, () => { spawn('compta', 120, -40, 'dive', { ty: 170 }); spawn('compta', 240, -90, 'dive', { ty: 210 }); spawn('compta', 360, -40, 'dive', { ty: 170 }); });
    at(16, () => stream('urgent', 5, 'T', 0, 0.45, 'kamikaze'));
    at(20, () => banner('9H30', '« Le Wi-Fi ne marche plus ! » (il est en mode avion)'));
    at(22, () => vform('stagiaire', 7, 'down', { vy: 110 }));
    at(25, () => { spawn('manager', 140, -50, 'hover', { ty: 150 }); spawn('manager', 340, -50, 'hover', { ty: 180, drop: 'coffee' }); });
    at(29, () => stream('commercial', 5, 'L', 60, 0.5, 'swoop'));
    at(32, () => line('stagiaire', 4, 'sine', { vy: 90 }));
    at(34, () => stream('commercial', 5, 'R', 110, 0.5, 'swoop'));
    at(37, () => spawn('accueil', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }));
    at(39, () => stream('urgent', 4, 'T', 0, 0.6, 'kamikaze'));
    at(45, () => banner('10H45', "« Teams n'a plus de son ! » (micro coupé)"));
    at(47, () => loopWave('compta', 4, 'L'));
    at(50, () => loopWave('compta', 4, 'R'));
    at(53, () => vform('manager', 5, 'down', { vy: 70 }));
    at(57, () => { stream('stagiaire', 8, 'L', 80, 0.25, 'swoop'); stream('stagiaire', 8, 'R', 170, 0.25, 'swoop'); });
    at(61, () => { spawn('accueil', 120, -60, 'hover', { ty: 140, stay: 7, drop: 'battery' }); spawn('accueil', 360, -60, 'hover', { ty: 170, stay: 7, drop: 'bomb' }); });
    at(66, () => banner('11H30', "« L'imprimante est possédée ! » (bac vide)"));
    at(68, () => stream('urgent', 8, 'T', 0, 0.35, 'kamikaze'));
    at(70, () => line('commercial', 5, 'sine', { vy: 80 }));
    at(74, () => { for (let i = 0; i < 5; i++) spawn('compta', 60 + i * 90, -40 - (i % 2) * 50, 'dive', { ty: 150 + (i % 2) * 40 }); });
    at(78, () => { spawn('manager', W / 2, -50, 'hover', { ty: 190, stay: 6, drop: 'life' }); line('stagiaire', 6, 'down', { vy: 150 }); });
    at(82, () => vform('commercial', 7, 'down', { vy: 90 }));
  },
  warning: ['⚠ ALERTE SÉCURITÉ ⚠', 'Le Directeur a cliqué sur « Vous avez gagné un iPhone »'],
  boss: {
    name: 'LE DIRECTEUR',
    quote: "J'AI CLIQUÉ SUR LE LIEN",
    intro: ['LE DIRECTEUR', '« Vous avez gagné un iPhone » — il a cliqué.'],
    firstSay: "Bonjour, c'est le Directeur. J'ai juste cliqué sur un lien…",
    hp: 420,
    look: { heads: ['😤', '😡', '🤯'], screen: ['🎁 iPHONE GRATUIT !', '🎁 iPHONE GRATUIT !', ':(  ÉCRAN BLEU'] },
    says: ["C'est URGENT, j'ai un COMEX dans 5 minutes !", "J'ai juste cliqué sur « Réclamez votre iPhone » !",
      'Mon mot de passe ? Le prénom de mon chat. Avec 123.', "Pourquoi je n'ai plus accès à RIEN ?",
      "J'ai transféré la pièce jointe à toute l'entreprise.", 'Vous pouvez passer ? Là. Maintenant.',
      "Le Wi-Fi, c'est vous qui l'avez coupé ?!", "Mon fond d'écran a changé tout seul !"],
    phaseLines: [null, ['PHASE 2', '« Je mets TOUT LE MONDE en copie ! »', 'Je mets TOUT LE MONDE en copie !'],
      ['PHASE 3', "« J'APPELLE VOTRE N+3 !!! »", "ÉCRAN BLEU ?! C'EST VOUS ?!"]],
    phases: [
      [{ type: 'fan', em: '📧', n: 7, spread: 1.0, speed: 175, cd: 1.5, sfx: 'mail' },
       { type: 'fan', em: '📧', n: 7, spread: 1.0, speed: 175, cd: 1.5, sfx: 'mail' },
       { type: 'burst', em: '🎫', n: 4, speed: 260, cd: 1.6 }],
      [{ type: 'spiral', em: '📧', dur: 1.6, cd: 2.3 },
       { type: 'fan', em: '📞', n: 9, spread: 1.4, speed: 155, spin: 7, cd: 1.5, sfx: 'ring' },
       { type: 'ring', from: 'turrets', em: '📄', n: 10, speed: 120, spin: 3, cd: 1.7, sfx: 'printer' }],
      [{ type: 'beam', label: 'RÉPONDRE À TOUS', em: '📧', say: 'RÉPONDRE À TOUS !!!', cd: 1 },
       { type: 'ring', em: '🎫', n: 20, speed: 150, cd: 1.2 },
       { type: 'spiral', em: '⚠️', dur: 2, rate: 0.05, cd: 2.4 },
       { type: 'fan', em: '⚠️', n: 11, spread: 1.6, speed: 200, size: 20, cd: 1.3 }],
    ],
    summon: { type: 'stagiaire', from: 2, every: [7, 5], pattern: ['down', 'kamikaze'] },
    deathSay: "Ah… en fait ça remarche. C'était quoi le problème ?",
    clear: ['INCIDENT CLOS ✔', 'Le Directeur a changé son mot de passe. (Directeur1234)'],
  },
  report: {
    headline: "Midi pile : pause déj' méritée 🥪",
    rows: [['Cause racine', 'Interface chaise-clavier'], ['Solution appliquée', 'Éteindre / rallumer'], ['Temps de résolution', '3h01 (record)']],
    stars: 5,
    quote: '« Ah bah ça remarche tout seul en fait ! »',
  },
});
