/* 30_levels.js — G.Levels (5 niveaux × 60 écrans, générés de façon déterministe à partir de segments écrits
   à la main) et G.Dialogs (briefings, gags scriptés, tuyaux de collègues, confrontations client).
   Aucune logique de jeu n'est exécutée au chargement : les niveaux sont construits à la demande (G.Levels.get). */
(function () {
  'use strict';
  var G = window.G = window.G || {};

  var SW = 26, SH = 14, SCREENS = 60, T = 16;
  var GROUND = 12; // rangée du dessus du sol standard (les pieds du héros sont sur y = 12*16)

  /* =====================================================================================
     LÉGENDE DES SEGMENTS (lignes du haut vers le bas, alignées en bas : la dernière = rangée 13)
       tuiles : '.' vide  '#' sol  'B' bloc/mur  '=' plate-forme traversable  '^' danger
                '~' fosse (rangée 13 uniquement)  'w' décor  'T' tremplin  '<' '>' tapis roulants
       entités : 'E' ennemi léger  'H' ennemi costaud  'S' tireur  'F' volant (selon le thème)
                 'b' bug 'p' popup 's' spammer 'c' cloud 'k' cable 'm' manager 'i' intern 'f' firewall 'r' printer
                 'o' objet portable (selon le thème)  '$' billet  'L' liasse  '?' bonus (contrat/café/vie/badge)
                 '!' déclencheur de gag  'N' PNJ  'P' checkpoint  'X' départ
     ===================================================================================== */
  function seg(id, lv, w, rows) { return { id: id, lv: lv, w: w, rows: rows }; }

  var COMMON = [
    seg('c_flat', 0, 3, [
      '..........',
      '..$....$..',
      '....?.....',
      '..........',
      '##########',
      '##########']),
    seg('c_patrol', 0, 4, [
      '............',
      '..$.$..$.$..',
      '............',
      '......E.....',
      '############',
      '############']),
    seg('c_steps', 0, 3, [
      '............',
      '.....$$.....',
      '....BBBB....',
      '..$BBBBBB$..',
      '..BBBBBBBB..',
      '############',
      '############']),
    seg('c_pit2', 0, 3, [
      '...$$...',
      '........',
      '........',
      '........',
      '###..###',
      '###~~###']),
    seg('c_pit_plat', 1, 3, [
      '....$$$....',
      '...........',
      '....===....',
      '...........',
      '...........',
      '###.....###',
      '###~~~~~###']),
    seg('c_pit4', 1, 3, [
      '..........',
      '...$..$...',
      '..........',
      '..........',
      '...$..$...',
      '###....###',
      '###~~~~###']),
    seg('c_plats', 0, 4, [
      '........$$$...',
      '........===...',
      '...$$$........',
      '...===........',
      '..............',
      '..............',
      '##############',
      '##############']),
    seg('c_stack5', 0, 3, [
      '..........$$....',
      '..........BB....',
      '..........BB....',
      '..........BB....',
      '..........BB....',
      '.o...o....BB..L.',
      '################',
      '################']),
    seg('c_stack6', 1, 3, [
      '...........$$.....',
      '...........BB.....',
      '...........BB.....',
      '...........BB.....',
      '...........BB.....',
      '...........BB.....',
      '.o..o..o...BB..LL.',
      '##################',
      '##################']),
    seg('c_stack7', 2, 3, [
      '............$$......',
      '............BB......',
      '............BB......',
      '............BB......',
      '............BB......',
      '............BB......',
      '............BB......',
      '.o..o..o..o.BB..LLL.',
      '####################',
      '####################']),
    seg('c_ledge', 0, 3, [
      '..LLL.........',
      '..BBB.........',
      '..............',
      '..............',
      '..............',
      '......o...o...',
      '##############',
      '##############']),
    seg('c_tramp', 0, 3, [
      '........LL......',
      '........==......',
      '................',
      '................',
      '................',
      '................',
      '................',
      '....T...........',
      '################',
      '################']),
    seg('c_conv_r', 1, 3, [
      '..............',
      '....$..$..$...',
      '..............',
      '..............',
      '##>>>>>>>>>>##',
      '##############']),
    seg('c_conv_l', 1, 3, [
      '..............',
      '...$...$...$..',
      '..............',
      '.......E......',
      '##<<<<<<<<<<##',
      '##############']),
    seg('c_danger', 0, 3, [
      '..........',
      '....$$....',
      '..........',
      '..........',
      '...^^^....',
      '##########',
      '##########']),
    seg('c_danger_plat', 1, 3, [
      '...............',
      '....$......$...',
      '...===....===..',
      '...............',
      '..^^^^^^^^^^^..',
      '###############',
      '###############']),
    seg('c_hill', 0, 3, [
      '..............',
      '......$$......',
      '.....BBBB.....',
      '....BBBBBB....',
      '...BBBBBBBB.E.',
      '##############',
      '##############']),
    seg('c_tunnel', 1, 3, [
      '...$$$$$$.....',
      '..............',
      '..BBBBBBBBBB..',
      '..............',
      '....$..$..$...',
      '......E.......',
      '##############',
      '##############']),
    seg('c_double_pit', 2, 3, [
      '..$....$....',
      '............',
      '............',
      '............',
      '##...##...##',
      '##~~~##~~~##']),
    seg('c_pillars', 1, 3, [
      '......$......$..',
      '......B......B..',
      '..B...B..E...B..',
      '..B...B......B..',
      '################',
      '################']),
    seg('c_heavy', 1, 3, [
      '..............',
      '..$.......$...',
      '.o..o......H..',
      '##############',
      '##############']),
    seg('c_shooter', 1, 3, [
      '.........S....',
      '.........BB...',
      '...?.....BB...',
      '..o......BB...',
      '##############',
      '##############']),
    seg('c_flyers', 1, 3, [
      '.....F........',
      '..............',
      '..$..$..$..$..',
      '..............',
      '..o...........',
      '##############',
      '##############']),
    seg('c_climb', 2, 3, [
      '..........LL....',
      '..........==....',
      '................',
      '......==........',
      '......$.........',
      '..==............',
      '................',
      '..............E.',
      '################',
      '################']),
    seg('c_cache', 0, 2, [
      '....?....',
      '...BBB...',
      '...BBB...',
      '...BBB...',
      '#########',
      '#########']),
    seg('c_conv_pit', 2, 2, [
      '..............',
      '....$.....$...',
      '..............',
      '..............',
      '##>>>>>....###',
      '#######~~~~###']),
    seg('c_plateau', 1, 3, [
      '......$$$.......',
      '.....BBBBBB.....',
      '...BBBBBBBB.....',
      '...BBBBBBBB.....',
      '...BBBBBBBB..E..',
      '################',
      '################']),
    seg('c_coffee', 0, 2, [
      '..........',
      '...?..?...',
      '..........',
      '..........',
      '##########',
      '##########'])
  ];

  var THEMED = {
    openspace: [
      seg('os_desks', 0, 4, [
        '................',
        '...$$......$$...',
        '..BBB..b..BBB.i.',
        '################',
        '################']),
      seg('os_cubicles', 1, 4, [
        '..$....$....$...',
        '..B....B....B...',
        '..B....B....B...',
        '..B..b.B..p.B...',
        '################',
        '################']),
      seg('os_shelves', 0, 4, [
        '........$$$...',
        '........===...',
        '..$$$.........',
        '..===.........',
        '..............',
        '....o....o....',
        '##############',
        '##############']),
      seg('os_printers', 1, 3, [
        '................',
        '..$.....$...$...',
        '.o..o.....r...r.',
        '################',
        '################']),
      seg('os_manager', 1, 3, [
        '..................',
        '..$...........$...',
        '.o..o......m......',
        '##################',
        '##################']),
      seg('os_popups', 1, 3, [
        '......p......p...',
        '.................',
        '...$$$....$$$....',
        '...===....===....',
        '.................',
        '.................',
        '#################',
        '#################']),
      seg('os_archives', 2, 3, [
        '...........$$.......',
        '...........BB.......',
        '...........BB.......',
        '...........BB.......',
        '...........BB.......',
        '...........BB.......',
        '.o..o..o...BB....i..',
        '####################',
        '####################']),
      seg('os_pouf', 1, 3, [
        '........LL........',
        '........==........',
        '..................',
        '..................',
        '..................',
        '..................',
        '..................',
        '....T.......b.....',
        '##################',
        '##################']),
      seg('os_coffee', 0, 2, [
        '............',
        '....?..?....',
        '..o......b..',
        '############',
        '############'])
    ],
    datacenter: [
      seg('dc_racks', 0, 4, [
        '...$$.....$$....',
        '...BB.....BB....',
        '...BB.....BB....',
        '...BB..b..BB....',
        '################',
        '################']),
      seg('dc_floor', 1, 4, [
        '...$$.......$$...',
        '.................',
        '.................',
        '......k..........',
        '###...####...####',
        '###~~~####~~~####']),
      seg('dc_conveyors', 1, 3, [
        '................',
        '...$...$...$....',
        '.o..........s...',
        '##>>>>>>>>>>####',
        '################']),
      seg('dc_trays', 1, 3, [
        '..........$$$...',
        '..........===...',
        '................',
        '...=====........',
        '................',
        '.......k........',
        '################',
        '################']),
      seg('dc_fans', 1, 3, [
        '...........LL.....',
        '...........==.....',
        '..................',
        '..................',
        '..................',
        '..................',
        '..................',
        '....T....T........',
        '##################',
        '##################']),
      seg('dc_wires', 1, 3, [
        '.....$....$.....',
        '.....B....B.....',
        '.....B....B.....',
        '..^^^B^^^^B^^^..',
        '################',
        '################']),
      seg('dc_spammers', 2, 3, [
        '..........s.....',
        '..........BB....',
        '....?.....BB....',
        '.o..o.........s.',
        '################',
        '################']),
      seg('dc_printers', 1, 3, [
        '................',
        '...$......$.....',
        '.o..o.....r.....',
        '################',
        '################']),
      seg('dc_server_wall', 2, 3, [
        '............LL......',
        '............BB......',
        '............BB......',
        '............BB......',
        '............BB......',
        '............BB......',
        '............BB......',
        '.o..o..o..o.BB..k...',
        '####################',
        '####################'])
    ],
    firewall: [
      seg('fw_bricks', 0, 4, [
        '....$$......$$....',
        '....BB......BB....',
        '....BB..k...BB....',
        '....BB......BB....',
        '##################',
        '##################']),
      seg('fw_embers', 1, 4, [
        '....$.....$.....$...',
        '...BBB...BBB...BBB..',
        '....................',
        '..^^^^^^^^^^^^^^^^..',
        '####################',
        '####################']),
      seg('fw_boss', 2, 3, [
        '.....................',
        '..$...$..............',
        '.o..o..o..o.....f....',
        '#####################',
        '#####################']),
      seg('fw_turrets', 1, 3, [
        '......s.........s...',
        '......BB........BB..',
        '......BB........BB..',
        '......BB........BB..',
        '..o.....$...$.......',
        '####################',
        '####################']),
      seg('fw_port', 1, 3, [
        '......BB......',
        '......BB......',
        '......BB......',
        '......BB......',
        '......BB......',
        '......BB......',
        '......BB......',
        '..............',
        '....$.$$.$....',
        '.........k....',
        '##############',
        '##############']),
      seg('fw_popups', 1, 3, [
        '....p....p....p...',
        '..................',
        '..................',
        '...$$$......$$$...',
        '..................',
        '..o...............',
        '##################',
        '##################']),
      seg('fw_cable_pits', 2, 3, [
        '..$....$....$...',
        '................',
        '................',
        '......k.........',
        '##...####...####',
        '##~~~####~~~####']),
      seg('fw_gate', 2, 3, [
        '..............$$....',
        '..............BB....',
        '..............BB....',
        '..............BB....',
        '..............BB....',
        '..............BB....',
        '..o..o..o..f..BB..L.',
        '####################',
        '####################'])
    ],
    cloud: [
      seg('cl_islands', 0, 4, [
        '...$$......$$.....',
        '..................',
        '..................',
        '..................',
        '###....###....####',
        '###~~~~###~~~~####']),
      seg('cl_puffs', 1, 4, [
        '........$$$.......',
        '........===.......',
        '..................',
        '...===......===...',
        '..................',
        '..................',
        '##.....####.....##',
        '##~~~~~####~~~~~##']),
      seg('cl_rain', 1, 3, [
        '....c.......c....',
        '.................',
        '.................',
        '.................',
        '..$..$..$..$..$..',
        '.................',
        '..o..............',
        '#################',
        '#################']),
      seg('cl_bugs', 0, 3, [
        '................',
        '...$..$..$..$...',
        '....b.....b.....',
        '################',
        '################']),
      seg('cl_wind', 1, 3, [
        '.................',
        '...$...$...$.....',
        '.................',
        '.................',
        '##>>>>>...>>>>>##',
        '#######~~~#######']),
      seg('cl_spam', 2, 3, [
        '.........s.......',
        '........BBB......',
        '..?.....BBB......',
        '.o..o...BBB...s..',
        '###...###########',
        '###~~~###########']),
      seg('cl_highroad', 2, 3, [
        '...........$$$....',
        '..........====....',
        '......===.........',
        '..................',
        '..===.............',
        '..................',
        '................c.',
        '..................',
        '##################',
        '##################']),
      seg('cl_pouf', 1, 3, [
        '.......LL........',
        '.......==........',
        '.................',
        '.................',
        '.................',
        '.................',
        '.................',
        '...T.......p.....',
        '#################',
        '#################'])
    ],
    board: [
      seg('bd_table', 0, 4, [
        '....$$$$$$$$....',
        '....========....',
        '................',
        '.o.......m......',
        '################',
        '################']),
      seg('bd_interns', 1, 3, [
        '.....i..........',
        '....=====.......',
        '................',
        '.o..........i...',
        '################',
        '################']),
      seg('bd_firewall', 2, 3, [
        '.....................',
        '..$..$...............',
        '.o..o..o..o.....f....',
        '#####################',
        '#####################']),
      seg('bd_clouds', 1, 3, [
        '.....c.......c....',
        '..................',
        '..................',
        '..$$..$$..$$..$$..',
        '..................',
        '..o...............',
        '##################',
        '##################']),
      seg('bd_popups', 1, 3, [
        '.....p.....p.....',
        '.................',
        '...$$$.....$$$...',
        '...===.....===...',
        '.................',
        '.................',
        '#################',
        '#################']),
      seg('bd_podium', 1, 3, [
        '........LL......',
        '.......BBBB.....',
        '.....BBBBBBBB...',
        '...BBBBBBBBBB...',
        '...BBBBBBBBBB.m.',
        '.o..............',
        '################',
        '################']),
      seg('bd_chairs', 2, 3, [
        '............$$......',
        '............BB......',
        '............BB......',
        '............BB......',
        '............BB......',
        '............BB......',
        '............BB......',
        '.o..o..o..o.BB...i..',
        '####################',
        '####################'])
    ]
  };

  /* segments spéciaux */
  var SEG_START = seg('start', 0, 0, [
    '..........',
    '..........',
    '...X......',
    '##########',
    '##########']);
  var SEG_CHECK = seg('checkpoint', 0, 0, [
    '........',
    '..$..$..',
    '....P...',
    '########',
    '########']);
  var SEG_GAG = seg('gag', 0, 0, [
    '..............',
    '...$....$.....',
    '..............',
    '...!.....N....',
    '##############',
    '##############']);
  var SEG_TIP = seg('tip', 0, 0, [
    '..........',
    '..$....$..',
    '..........',
    '.....N....',
    '##########',
    '##########']);

  var POOLS = {
    openspace: { E: ['bug', 'popup', 'bug'], H: ['manager', 'printer'], S: ['intern'], F: ['popup'],
      items: ['crate', 'chair', 'binder', 'printer_box', 'coffee_machine'] },
    datacenter: { E: ['bug', 'cable'], H: ['printer', 'spammer'], S: ['spammer'], F: ['cable'],
      items: ['server', 'tower', 'crate'] },
    firewall: { E: ['cable', 'popup'], H: ['firewall'], S: ['spammer'], F: ['popup'],
      items: ['server', 'crate', 'tower'] },
    cloud: { E: ['bug', 'popup'], H: ['spammer', 'cloud'], S: ['spammer'], F: ['cloud'],
      items: ['crate', 'binder', 'tower', 'chair'] },
    board: { E: ['intern', 'popup'], H: ['manager', 'firewall'], S: ['intern'], F: ['cloud', 'popup'],
      items: ['chair', 'binder', 'coffee_machine', 'crate'] }
  };
  var FLYERS = { popup: 1, cloud: 1 };
  var HEAVY = { manager: 1, firewall: 1, printer: 1 };
  var EXPLICIT = { b: 'bug', p: 'popup', s: 'spammer', c: 'cloud', k: 'cable', m: 'manager', i: 'intern', f: 'firewall', r: 'printer' };
  var TILE = { '.': 0, '#': 1, 'B': 2, '=': 3, '^': 4, '~': 5, 'w': 6, 'T': 7, '<': 8, '>': 9 };

  function parseSeg(s) {
    var rows = s.rows.slice();
    while (rows.length < SH) rows.unshift(new Array(rows[0].length + 1).join('.'));
    return { id: s.id, lv: s.lv, w: rows[0].length, rows: rows, wt: s.w };
  }

  /* ---------------------- définitions des cinq niveaux ---------------------- */
  var DEFS = [
    { theme: 'openspace', name: 'Q1 — L\'Open Space', subtitle: 'Vendre de la messagerie à un transporteur',
      product: 'Messagerie', quota: 300000, password: 'TROTTI', seed: 1991,
      client: { name: 'M. Roger Camionneau', company: 'Camionneau & Fils Transports', portrait: 'client1', npc: 'client1' },
      sfxSet: ['phone', 'keyboard', 'printer', 'phone'],
      gags: [
        { fx: 'door', dialog: 'q1_door' },
        { fx: 'tickets', dialog: 'q1_jira', npc: 'intern_drowning', npcDialog: 'after_intern' },
        { fx: 'meeting', dialog: 'q1_meeting1' },
        { fx: 'explode', dialog: 'q1_slide', npc: 'manager_slide', npcDialog: 'after_manager' },
        { fx: 'popupwall', dialog: 'q1_popups' },
        { fx: 'brawl', dialog: 'q1_brawl', npc: 'brawlers', npcDialog: 'after_brawl' },
        { fx: 'spamstorm', dialog: 'q1_spam' },
        { fx: 'meeting', dialog: 'q1_meeting2' },
        { fx: 'door', dialog: 'q1_door2' },
        { fx: 'meeting', dialog: 'q1_meeting3' }
      ],
      tips: [{ dialog: 'q1_tip1' }, { dialog: 'q1_tip2' }, { dialog: 'q1_tip3' }] },
    { theme: 'datacenter', name: 'Q2 — Le Data Center', subtitle: 'Héberger les serveurs d\'un DSI parano',
      product: 'Hébergement', quota: 500000, password: 'MINITL', seed: 2002,
      client: { name: 'M. Jean-Pierre Méfiant', company: 'Saucisseries Réunies de Montbéliard', portrait: 'client2', npc: 'client2' },
      sfxSet: ['fan', 'zap', 'keyboard', 'fan'],
      gags: [
        { fx: 'door', dialog: 'q2_door' },
        { fx: 'rain', dialog: 'q2_clim' },
        { fx: 'tickets', dialog: 'q2_jira', npc: 'intern_drowning', npcDialog: 'after_intern' },
        { fx: 'meeting', dialog: 'q2_meeting1' },
        { fx: 'spamstorm', dialog: 'q2_relay' },
        { fx: 'explode', dialog: 'q2_slide', npc: 'manager_slide', npcDialog: 'after_manager' },
        { fx: 'brawl', dialog: 'q2_brawl', npc: 'brawlers', npcDialog: 'after_brawl' },
        { fx: 'popupwall', dialog: 'q2_alerts' },
        { fx: 'meeting', dialog: 'q2_meeting2' },
        { fx: 'door', dialog: 'q2_door2' }
      ],
      tips: [{ dialog: 'q2_tip1' }, { dialog: 'q2_tip2' }, { dialog: 'q2_tip3' }] },
    { theme: 'firewall', name: 'Q3 — Le Pare-feu', subtitle: 'Des prestations serveur pour une acheteuse glaciale',
      product: 'Prestations serveur', quota: 750000, password: 'BIBOP', seed: 3003,
      client: { name: 'Mme Solange Frigo', company: 'Surgelés Banquise SA', portrait: 'client3', npc: 'client3' },
      sfxSet: ['zap', 'spam', 'explosion', 'zap'],
      gags: [
        { fx: 'door', dialog: 'q3_door' },
        { fx: 'spamstorm', dialog: 'q3_spam' },
        { fx: 'meeting', dialog: 'q3_meeting1' },
        { fx: 'tickets', dialog: 'q3_jira', npc: 'intern_drowning', npcDialog: 'after_intern' },
        { fx: 'popupwall', dialog: 'q3_popups' },
        { fx: 'explode', dialog: 'q3_slide', npc: 'manager_slide', npcDialog: 'after_manager' },
        { fx: 'brawl', dialog: 'q3_brawl', npc: 'brawlers', npcDialog: 'after_brawl' },
        { fx: 'meeting', dialog: 'q3_meeting2' },
        { fx: 'door', dialog: 'q3_door2' },
        { fx: 'spamstorm', dialog: 'q3_spam2' }
      ],
      tips: [{ dialog: 'q3_tip1' }, { dialog: 'q3_tip2' }, { dialog: 'q3_tip3' }] },
    { theme: 'cloud', name: 'Q4 — Le Cloud qui pleut', subtitle: 'Du SaaS pour un start-uppeur en casquette',
      product: 'SaaS', quota: 1000000, password: 'TATOO', seed: 4004,
      client: { name: 'Jordan Pivot', company: 'Croquett.io', portrait: 'client4', npc: 'client4' },
      sfxSet: ['rain', 'popup', 'whoosh', 'rain'],
      gags: [
        { fx: 'rain', dialog: 'q4_rain1' },
        { fx: 'popupwall', dialog: 'q4_cookies' },
        { fx: 'door', dialog: 'q4_door' },
        { fx: 'meeting', dialog: 'q4_meeting1' },
        { fx: 'tickets', dialog: 'q4_jira', npc: 'intern_drowning', npcDialog: 'after_intern' },
        { fx: 'brawl', dialog: 'q4_brawl', npc: 'brawlers', npcDialog: 'after_brawl' },
        { fx: 'spamstorm', dialog: 'q4_spam' },
        { fx: 'explode', dialog: 'q4_slide', npc: 'manager_slide', npcDialog: 'after_manager' },
        { fx: 'rain', dialog: 'q4_rain2' },
        { fx: 'meeting', dialog: 'q4_meeting2' }
      ],
      tips: [{ dialog: 'q4_tip1' }, { dialog: 'q4_tip2' }, { dialog: 'q4_tip3' }] },
    { theme: 'board', name: 'Q5 — Le Conseil d\'administration', subtitle: 'Le contrat du siècle : tout le catalogue',
      product: 'Tout le catalogue', quota: 1500000, password: 'FRANCS', seed: 5005,
      client: { name: 'M. Hubert de La Thune-Grasse', company: 'Groupe Thune-Grasse Industries', portrait: 'client5', npc: 'client5' },
      sfxSet: ['crowd_laugh', 'phone', 'stamp', 'keyboard'],
      gags: [
        { fx: 'meeting', dialog: 'q5_meeting1' },
        { fx: 'door', dialog: 'q5_door' },
        { fx: 'tickets', dialog: 'q5_jira', npc: 'intern_drowning', npcDialog: 'after_intern' },
        { fx: 'explode', dialog: 'q5_slide', npc: 'manager_slide', npcDialog: 'after_manager' },
        { fx: 'popupwall', dialog: 'q5_popups' },
        { fx: 'rain', dialog: 'q5_rain' },
        { fx: 'brawl', dialog: 'q5_brawl', npc: 'brawlers', npcDialog: 'after_brawl' },
        { fx: 'spamstorm', dialog: 'q5_spam' },
        { fx: 'meeting', dialog: 'q5_meeting2' },
        { fx: 'door', dialog: 'q5_door2' },
        { fx: 'brawl', dialog: 'q5_brawl2', npc: 'brawlers', npcDialog: 'after_brawl' }
      ],
      tips: [{ dialog: 'q5_tip1' }, { dialog: 'q5_tip2' }, { dialog: 'q5_tip3' }] }
  ];

  /* écrans où placer les choses (gags plus fréquents vers la fin) */
  var GAG_SCREENS = [4, 11, 17, 23, 29, 34, 39, 43, 47, 50, 53, 56];
  var TIP_SCREENS = [2, 14, 32];
  var CHECK_SCREENS = [9, 18, 27, 36, 45, 53];
  var GAG_PROPS = { door: ['door', 2], tickets: ['ticket_pile', 6], explode: ['slide_screen', 8], brawl: ['meeting_table', 6],
    meeting: ['meeting_table', 3], spamstorm: ['plant', 4], popupwall: ['watercooler', 4], rain: ['plant', 4] };
  var SPECIALS = ['contract', 'coffee', 'contract', 'badge', 'coffee', 'contract', 'life', 'coffee', 'contract',
    'badge', 'coffee', 'contract', 'coffee', 'life', 'contract', 'badge', 'coffee', 'contract', 'coffee'];

  var cache = {};

  function build(index) {
    var def = DEFS[index];
    var rnd = G.rng(def.seed);
    var width = SCREENS * SW;
    var tiles = new Uint8Array(width * SH);
    var ents = [];
    var slots = [];   // emplacements de billets {x,y,bundle}
    var specials = []; // emplacements '?'
    var spawn = { x: 3 * T + 8, y: GROUND * T };
    var pool = POOLS[def.theme];
    var segs = COMMON.concat(THEMED[def.theme]).map(parseSeg);
    var themedIds = {};
    THEMED[def.theme].forEach(function (s) { themedIds[s.id] = 1; });
    var col = 0, lastId = '', gi = 0, ti = 0, ci = 0;
    var stats = { segments: 0, used: {} };

    function pick(a) { return a[Math.floor(rnd() * a.length)]; }
    function solidAt(tx, ty) {
      if (tx < 0 || tx >= width || ty < 0 || ty >= SH) return false;
      var t = tiles[ty * width + tx];
      return t === 1 || t === 2 || t === 3 || t === 7 || t === 8 || t === 9;
    }
    function groundBelow(tx, ty) { // première rangée libre posée sur un support, en descendant
      var y = ty;
      while (y < SH - 1 && !solidAt(tx, y + 1)) y++;
      return y;
    }

    function place(sg, opt) {
      opt = opt || {};
      var x0 = col, pend = [];
      for (var r = 0; r < SH; r++) {
        var row = sg.rows[r];
        for (var c = 0; c < sg.w; c++) {
          var ch = row.charAt(c), tx = x0 + c;
          if (TILE.hasOwnProperty(ch)) { tiles[r * width + tx] = TILE[ch]; continue; }
          pend.push({ ch: ch, tx: tx, ty: r });
        }
      }
      var screen = Math.floor(x0 / SW), tier = Math.min(3, Math.floor(screen / 15));
      var keep = Math.min(1, 0.55 + 0.12 * tier + 0.07 * index);
      pend.forEach(function (p) {
        var px = p.tx * T + 8, py = (p.ty + 1) * T, ch = p.ch, kind = null;
        if (ch === '$' || ch === 'L') { slots.push({ x: px, y: py, bundle: ch === 'L', h: p.ty }); return; }
        if (ch === '?') { specials.push({ x: px, y: py, h: p.ty }); return; }
        if (ch === 'X') { spawn = { x: px, y: py }; return; }
        if (ch === 'P') {
          ents.push({ type: 'checkpoint', x: px, y: py });
          ents.push({ type: 'prop', kind: 'plant', x: px + 2 * T, y: py });
          return;
        }
        if (ch === '!') {
          ents.push({ type: 'trigger', x: px, y: py, w: 32, h: 64, fx: opt.gag.fx, dialog: opt.gag.dialog, once: true });
          var pk = GAG_PROPS[opt.gag.fx];
          if (pk) ents.push({ type: 'prop', kind: pk[0], x: px + pk[1] * T, y: py });
          return;
        }
        if (ch === 'N') {
          if (opt.gag && opt.gag.npc) ents.push({ type: 'npc', kind: opt.gag.npc, x: px, y: py, dialog: opt.gag.npcDialog });
          if (opt.tip) {
            ents.push({ type: 'npc', kind: 'colleague', x: px, y: py, dialog: opt.tip.dialog });
            ents.push({ type: 'prop', kind: rnd() < 0.5 ? 'watercooler' : 'coffee_machine', x: px + 2 * T, y: py });
          }
          return;
        }
        if (ch === 'o') {
          ents.push({ type: 'item', kind: pick(pool.items), x: px, y: (groundBelow(p.tx, p.ty) + 1) * T });
          return;
        }
        if (EXPLICIT[ch]) kind = EXPLICIT[ch];
        else if (ch === 'E') kind = pick(pool.E);
        else if (ch === 'H') kind = (tier === 0 && index < 2) ? pick(pool.E) : pick(pool.H);
        else if (ch === 'S') kind = pick(pool.S);
        else if (ch === 'F') kind = pick(pool.F);
        if (!kind) return;
        if (!(ch in EXPLICIT) && rnd() > keep) return; // dosage croissant
        var ey = FLYERS[kind] ? py : (groundBelow(p.tx, p.ty) + 1) * T;
        if (HEAVY[kind]) { // un objet portable doit être disponible avant tout ennemi costaud
          var ok = ents.some(function (e) { return e.type === 'item' && e.x <= px && e.x >= px - 22 * T; });
          if (!ok) {
            var ix = Math.max(x0, p.tx - 4);
            ents.push({ type: 'item', kind: pick(pool.items), x: ix * T + 8, y: (groundBelow(ix, 2) + 1) * T });
          }
        }
        ents.push({ type: 'enemy', kind: kind, x: px, y: ey });
      });
      col += sg.w;
      stats.segments++;
      stats.used[sg.id] = (stats.used[sg.id] || 0) + 1;
    }

    function flat(n, bills) {
      for (var c = 0; c < n; c++) {
        tiles[12 * width + col + c] = 1; tiles[13 * width + col + c] = 1;
        if (bills && c % 3 === 1) slots.push({ x: (col + c) * T + 8, y: 10 * T, bundle: false, h: 9 });
      }
      col += n;
    }

    place(parseSeg(SEG_START));
    var END = (SCREENS - 1) * SW; // début du bureau du client
    var CALM = END - SW + 4;      // l'avant-dernier écran reste calme
    while (col < END) {
      var screen = Math.floor(col / SW);
      if (col >= CALM) { flat(END - col, true); break; }
      if (ci < CHECK_SCREENS.length && screen >= CHECK_SCREENS[ci]) { ci++; place(parseSeg(SEG_CHECK)); continue; }
      if (gi < def.gags.length && gi < GAG_SCREENS.length && screen >= GAG_SCREENS[gi]) {
        place(parseSeg(SEG_GAG), { gag: def.gags[gi] }); gi++; continue;
      }
      if (ti < def.tips.length && screen >= TIP_SCREENS[ti]) {
        place(parseSeg(SEG_TIP), { tip: def.tips[ti] }); ti++; continue;
      }
      var tier = Math.min(3, Math.floor(screen / 15) + (index >= 3 ? 1 : 0));
      var room = CALM - col;
      var cand = segs.filter(function (s) { return s.lv <= tier && s.w <= room && s.id !== lastId; });
      if (!cand.length) { flat(Math.min(room, 6), true); continue; }
      var tot = 0;
      cand.forEach(function (s) { s._wt = s.wt * (themedIds[s.id] ? 1.6 : 1) * (s.lv === tier ? 1.4 : 1); tot += s._wt; });
      var r = rnd() * tot, chosen = cand[0];
      for (var k = 0; k < cand.length; k++) { r -= cand[k]._wt; if (r <= 0) { chosen = cand[k]; break; } }
      lastId = chosen.id;
      place(chosen);
    }
    // gags restants (sécurité : tous les gags doivent exister) — normalement aucun
    // bureau du client : dernier écran
    for (var c2 = 0; c2 < SW; c2++) { tiles[12 * width + END + c2] = 1; tiles[13 * width + END + c2] = 1; }
    [[3, 4], [4, 4], [9, 4], [10, 4], [15, 5], [23, 4], [24, 4], [6, 9], [13, 9]].forEach(function (d) {
      tiles[d[1] * width + END + d[0]] = 6;
    });
    ents.push({ type: 'goal', x: (END + 19) * T + 8, y: GROUND * T });
    [['plant', 2], ['coffee_machine', 7], ['watercooler', 12], ['plant', 16], ['plant', 23]].forEach(function (pp) {
      ents.push({ type: 'prop', kind: pp[0], x: (END + pp[1]) * T + 8, y: GROUND * T });
    });

    // décor de fond clairsemé (fenêtres, affiches, voyants)
    for (var x = 4; x < END; x++) {
      if (rnd() < 0.06) {
        var y = 3 + Math.floor(rnd() * 4);
        for (var dy = 0; dy < 2; dy++) {
          var i = (y + dy) * width + x;
          if (tiles[i] === 0 && tiles[(y + dy + 1) * width + x] !== 3) tiles[i] = 6;
        }
      }
    }

    // bonus '?' : au moins SPECIALS.length emplacements (pris parmi les billets au sol si besoin)
    var low = slots.filter(function (s) { return s.h >= 8; });
    var step = Math.max(1, Math.floor(low.length / Math.max(1, SPECIALS.length - specials.length)));
    for (var li = step >> 1; li < low.length && specials.length < SPECIALS.length; li += step) {
      slots.splice(slots.indexOf(low[li]), 1); specials.push(low[li]);
    }
    specials.sort(function (a, b) { return a.x - b.x; });
    var nSpec = 0;
    specials.forEach(function (s, idx) {
      var kind = SPECIALS[idx];
      if (kind) { ents.push({ type: 'pickup', kind: kind, x: s.x, y: s.y }); nSpec++; }
      else slots.push({ x: s.x, y: s.y, bundle: false, h: s.h });
    });

    // calibrage de l'argent : somme des billets ≈ 85 % du quota
    var target = Math.round(def.quota * 0.85);
    var order = slots.map(function (s, i) { return { s: s, k: (s.bundle ? 0 : 100) + s.h + rnd() * 0.5, i: i }; });
    order.sort(function (a, b) { return a.k - b.k; });
    var n = slots.length, total = 500 * n, need = Math.ceil((target - total) / 4500);
    var dropped = {};
    if (need > 0) {
      for (var u = 0; u < order.length; u++) order[u].s.bundle = u < need;
    } else {
      order.forEach(function (o) { o.s.bundle = false; });
      var excess = Math.floor((total - target) / 500);
      for (var d = order.length - 1; d >= 0 && excess > 0; d -= 2) { dropped[order[d].i] = 1; excess--; }
    }
    var money = 0;
    slots.forEach(function (s, i) {
      if (dropped[i]) return;
      ents.push({ type: 'pickup', kind: s.bundle ? 'franc_bundle' : 'franc', x: s.x, y: s.y });
      money += s.bundle ? 5000 : 500;
    });

    ents.sort(function (a, b) { return a.x - b.x; });
    return {
      index: index, theme: def.theme, name: def.name, subtitle: def.subtitle, product: def.product,
      quota: def.quota, password: def.password, width: width, height: SH, screens: SCREENS,
      tiles: tiles, spawn: spawn, entities: ents,
      music: 'level' + (index + 1), ambience: def.theme,
      clientDialog: 'client_q' + (index + 1), introDialog: 'intro_q' + (index + 1),
      client: def.client, sfxSet: def.sfxSet.slice(),
      totalMoney: money, segments: stats.segments, segmentUse: stats.used,
      gags: def.gags.length
    };
  }

  G.Levels = {
    count: 5,
    get: function (i) {
      i = Math.max(0, Math.min(4, i | 0));
      if (!cache[i]) cache[i] = build(i);
      return cache[i];
    },
    defs: DEFS,
    passwords: DEFS.map(function (d) { return d.password; }),
    byPassword: function (pw) {
      pw = String(pw || '').toUpperCase().replace(/[^A-Z]/g, '');
      for (var i = 0; i < DEFS.length; i++) if (DEFS[i].password === pw) return i;
      return -1;
    },
    catchphrases: ['Ça, c\'est bien.', 'Ça, c\'est plutôt bon.'],
    titles: [
      { min: 0, title: 'Stagiaire éternel' },
      { min: 300000, title: 'Commercial à mobylette' },
      { min: 800000, title: 'Roi du fax' },
      { min: 1500000, title: 'Baron de la messagerie' },
      { min: 2500000, title: 'Duc de l\'hébergement' },
      { min: 3500000, title: 'Prince du pare-feu' },
      { min: 4500000, title: 'Seigneur du Cloud' },
      { min: 5500000, title: 'Empereur du SaaS' },
      { min: 7000000, title: 'Fabrice, légende de la vente' }
    ],
    titleFor: function (total) {
      var t = G.Levels.titles[0].title;
      G.Levels.titles.forEach(function (e) { if (total >= e.min) t = e.title; });
      return t;
    },
    /* collègues fictifs : chiffre de référence réalisé à chaque niveau (en francs) */
    rankNames: [
      { name: 'Jean-Claude Duvent', city: 'Lyon', ref: [420000, 640000, 910000, 1250000, 1900000] },
      { name: 'Martine Chiffrier', city: 'Paris', ref: [390000, 700000, 980000, 1310000, 2050000] },
      { name: 'Gérard Bonimenteur', city: 'Marseille', ref: [350000, 560000, 820000, 1100000, 1600000] },
      { name: 'Sylvie Relance', city: 'Lille', ref: [330000, 520000, 790000, 1040000, 1550000] },
      { name: 'Patrick Tapis-Rouge', city: 'Nice', ref: [300000, 500000, 760000, 990000, 1480000] },
      { name: 'Brigitte Devis', city: 'Nantes', ref: [280000, 470000, 700000, 930000, 1390000] },
      { name: 'Didier Fax', city: 'Rennes', ref: [250000, 430000, 640000, 880000, 1300000] },
      { name: 'Nathalie Minitel', city: 'Toulouse', ref: [230000, 400000, 600000, 820000, 1200000] },
      { name: 'Bernard Disquette', city: 'Bordeaux', ref: [200000, 350000, 540000, 730000, 1080000] },
      { name: 'Corinne Bi-Bop', city: 'Strasbourg', ref: [180000, 310000, 480000, 650000, 950000] },
      { name: 'Thierry Tatoo', city: 'Limoges', ref: [150000, 260000, 400000, 560000, 800000] },
      { name: 'Kévin Stagiaire', city: 'Montluçon', ref: [40000, 60000, 90000, 120000, 160000] }
    ]
  };

  /* =====================================================================================
     DIALOGUES
     ===================================================================================== */
  var D = G.Dialogs = G.Dialogs || {};
  var BIEN = 'Ça, c\'est bien.', BON = 'Ça, c\'est plutôt bon.';
  function say(sp, pt, text, next) { return { speaker: sp, portrait: pt, text: text, next: next || null }; }
  function ask(sp, pt, text, choices) { return { speaker: sp, portrait: pt, text: text, next: null, choices: choices }; }
  function ch(key, text, next, effects, cond) {
    var o = { key: key, text: text, next: next || null };
    if (effects) o.effects = effects;
    if (cond) o.cond = cond;
    return o;
  }
  function dlg(id, nodes, start) { D[id] = { start: start || 'n1', nodes: nodes }; }

  var FAB = 'Fabrice', VO = 'Voix off', MGR = 'Thierry, le manager', DIR = 'La Direction', INT = 'Kévin, stagiaire';

  /* ---- répliques génériques des PNJ de gag (sans effets, rejouables) ---- */
  dlg('after_intern', { n1: say(INT, 'intern', 'Glou... Ticket 492... glou... Statut : « En cours de noyade ».') });
  dlg('after_manager', { n1: say(MGR, 'manager', 'Je vais bien. Je suis juste un peu... dispersé. Quelqu\'un a vu ma cravate ?') });
  dlg('after_brawl', { n1: say(VO, 'narrator', 'Le pugilat continue. Un participant brandit un rétroprojecteur. Mieux vaut circuler.') });

  /* ============================== Q1 — L'OPEN SPACE ============================== */
  dlg('intro_q1', {
    n1: say(VO, 'narrator', 'Lundi, 8 h 02. Le Tam-Tam de Fabrice vibre. C\'est la Direction.', 'n2'),
    n2: say(DIR, 'director', 'Fabrice ? Trimestre 1 : la messagerie. Quota : 300 000 F. Doublez le chiffre, ou videz votre bureau.', 'n3'),
    n3: ask(FAB, 'fabrice', 'Le client, Camionneau Transports, est au fond de l\'open space. Soixante écrans de moquette.', [
      ch('A', '« Comptez sur moi. Ça, c\'est bien. »', 'a', { cred: 2 }),
      ch('B', '« J\'ai droit à une voiture de fonction ? »', 'b'),
      ch('C', '« Allô ? Allô ? Ça coupe, c\'est le tunnel... »', 'c', { cred: -1 })
    ]),
    a: say(DIR, 'director', 'Parfait. Et rangez ce sourire, il fait peur aux stagiaires.'),
    b: say(DIR, 'director', 'Vous avez une trottinette. C\'est écologique ET économique. Bip bip bip.'),
    c: say(DIR, 'director', 'Vous êtes à votre bureau, Fabrice. Je vous vois. 300 000 F.')
  });
  dlg('q1_door', {
    n1: say(FAB, 'fabrice_tired', '« ...donc vous ne voulez PAS de messagerie ? Même gratuite ? Bon. » Clic.', 'n2'),
    n2: say(VO, 'narrator', 'BLAM ! La porte de la salle Ouessant s\'ouvre à la volée. Pile dans la figure.', 'n3'),
    n3: ask(FAB, 'fabrice_angry', 'Le call était raté. La porte, elle, était très réussie.', [
      ch('A', 'Se relever avec dignité', null, { cred: 1 }),
      ch('B', 'Engueuler la porte', null, { cred: -1 }),
      ch('C', '« Ça, c\'est plutôt bon : je suis réveillé. »', null, { cred: 2 })
    ])
  });
  dlg('q1_jira', {
    n1: say(INT, 'intern', 'Au secours ! Je suis sous 491 tickets Jira ! Le 492e m\'a assommé !', 'n2'),
    n2: ask(FAB, 'fabrice', 'Kévin le stagiaire se noie dans une marée de tickets. Il ne reste que sa main et son badge.', [
      ch('A', 'Le sauver (ça prend du temps)', 'a', { cred: 5, health: -1, flag: 'kevin_saved' }),
      ch('B', 'Lui lancer une disquette en guise de bouée', 'b', { cred: 1 }),
      ch('C', 'Lui assigner un ticket de plus', 'c', { cred: -3, money: 500 })
    ]),
    a: say(INT, 'intern', 'Merci m\'sieur Fabrice ! Je vous revaudrai ça. Quand je serai grand. Ou payé.'),
    b: say(INT, 'intern', 'Une disquette 1,44 Mo ? Ça flotte pas, m\'sieur ! Glou.'),
    c: say(INT, 'intern', 'Ticket 492 : « Sauver le stagiaire ». Assigné à... moi ?!')
  });
  dlg('q1_meeting1', {
    n1: say(VO, 'narrator', 'Invitation Outlook : « Point sur le point d\'avant le point ». Durée : 3 heures. Salle sans fenêtre.', 'n2'),
    n2: ask(FAB, 'fabrice', 'Le curseur hésite au-dessus du bouton « Accepter ».', [
      ch('A', '« Désolé, je suis en clientèle ! »', 'a', { meetings: 1 }),
      ch('B', 'Accepter et dormir au fond', 'b', { cred: -2, health: 1 }),
      ch('C', 'Répondre « Peut-être » et filer', null, { meetings: 1, cred: -1 })
    ]),
    a: say(FAB, 'fabrice_happy', 'Réunion évitée. Le point fera le point sans moi. Ça, c\'est bien.'),
    b: say(VO, 'narrator', 'Fabrice ronfle en Dolby Surround. Batterie rechargée, réputation déchargée.')
  });
  dlg('q1_slide', {
    n1: say(MGR, 'manager', 'Et là, slide 47 : la croissance ! Elle monte, elle monte, elle...', 'n2'),
    n2: say(VO, 'narrator', 'Le graphique plonge dans le rouge. Le manager vire au violet. PFOUM ! Pluie de confettis et de cravate.', 'n3'),
    n3: ask(FAB, 'fabrice', 'Il reste des miettes de PowerPoint partout sur la moquette.', [
      ch('A', 'Applaudir poliment', null, { cred: 2 }),
      ch('B', 'Revendre le rétroprojecteur', null, { money: 1500, cred: -1 }),
      ch('C', '« Ça, c\'est plutôt bon pour le slide 48. »', null, { cred: 1 })
    ])
  });
  dlg('q1_popups', {
    n1: say(VO, 'narrator', 'Le PC de l\'accueil a cliqué sur « Vous avez gagné un Tatoo ! ». Un mur de pop-ups se dresse.', 'n2'),
    n2: ask(FAB, 'fabrice_angry', 'Il en sort de partout. Même de la machine à café.', [
      ch('A', 'Fermer les 400 fenêtres une à une', null, { health: -1, cred: 2 }),
      ch('B', 'Débrancher la prise, tout simplement', null, { cred: 3 }),
      ch('C', 'Réclamer le Tatoo', null, { money: 500, cred: -2 })
    ])
  });
  dlg('q1_brawl', {
    n1: say(VO, 'narrator', 'Salle Belle-Île : débat sur la couleur du nouveau logo. Ça chauffe.', 'n2'),
    n2: say('Les collègues', 'colleague', 'Bleu ciel ! — Bleu roi ! — Bleu Minitel ! — Retire ça tout de suite !', 'n3'),
    n3: ask(VO, 'narrator', 'Les chaises volent. Un trombone ricoche. La réunion tourne au pugilat.', [
      ch('A', 'Arbitrer avec un sifflet', null, { cred: 3, health: -1 }),
      ch('B', 'Passer en douce, en trottinette', null, { meetings: 1 }),
      ch('C', 'Vendre la messagerie aux combattants', 'c', { money: 2500 })
    ]),
    c: say(FAB, 'fabrice_happy', '« Avec nous, vous pourrez vous disputer par mail. » Ils achètent. Ça, c\'est bien.')
  });
  dlg('q1_spam', {
    n1: say(VO, 'narrator', 'Le service com\' envoie la newsletter « Tous en polo jaune ! » à 40 000 personnes. Il pleut du courrier.', 'n2'),
    n2: ask(FAB, 'fabrice', 'Les enveloppes tombent comme des grêlons.', [
      ch('A', 'Mallette au-dessus de la tête', null, { cred: 1 }),
      ch('B', 'Répondre à tous : « Merci ! »', null, { cred: -4 }),
      ch('C', 'Vendre un antispam au service com\'', null, { money: 2000, cred: 1 })
    ])
  });
  dlg('q1_meeting2', {
    n1: say(MGR, 'manager', 'Fabrice ! Séminaire « Synergie et trottinette » demain, 7 h. Présence obligatoire.', 'n2'),
    n2: ask(FAB, 'fabrice_tired', 'Une matinée de post-it et de croissants rassis.', [
      ch('A', '« J\'ai rendez-vous chez Camionneau. »', 'a', { meetings: 1, cred: 1 }),
      ch('B', '« Ça, c\'est bien. J\'adore les post-it. »', null, { cred: -1 }),
      ch('C', 'Faire semblant d\'avoir le hoquet', null, { meetings: 1, cred: -2 })
    ]),
    a: say(MGR, 'manager', 'Un client ? Ah... Alors vas-y. Mais ramène des croissants.')
  });
  dlg('q1_door2', {
    n1: say(FAB, 'fabrice', '« Allô, Monsieur Bidule ? Vous connaissez la blague du fax ? ...Allô ? »', 'n2'),
    n2: say(VO, 'narrator', 'Il a raccroché. Au même instant, la porte de la reprographie s\'ouvre. SBLAM !', 'n3'),
    n3: ask(FAB, 'fabrice_angry', 'Deuxième porte de la journée. Le nez commence à avoir un abonnement.', [
      ch('A', 'Compter ses dents (toutes là)', null, { cred: 1 }),
      ch('B', 'Rappeler Bidule pour la chute', null, { cred: -2, money: 500 }),
      ch('C', 'Poser un panneau « Attention Fabrice »', null, { cred: 2 })
    ])
  });
  dlg('q1_meeting3', {
    n1: say(VO, 'narrator', 'Dernière invitation : « Réunion de préparation de la réunion client ». Organisateur : la Direction.', 'n2'),
    n2: ask(FAB, 'fabrice', 'Le bureau de Camionneau est à deux pas...', [
      ch('A', '« Je prépare en vrai : j\'y vais. »', null, { meetings: 1, cred: 2 }),
      ch('B', 'Y aller et vendre à la Direction', null, { cred: -1, money: 1000 }),
      ch('C', 'Accepter, puis rater le réveil', null, { meetings: 1, cred: -1 })
    ])
  });
  dlg('q1_tip1', {
    n1: ask('Josiane, compta', 'colleague', 'Fabrice ! Les cartons, ça s\'empile. Pose-en un avec LANCER, vers le bas, et grimpe dessus. Comme ma carrière.', [
      ch('A', '« Merci Josiane ! »', null, { cred: 1 }),
      ch('B', '« Et ta carrière, elle en est où ? »', 'b'),
      ch('C', '« Ça, c\'est bien. Ça, c\'est plutôt bon. »', null, { cred: 1 })
    ]),
    b: say('Josiane, compta', 'colleague', 'Au troisième carton. Depuis 1983.')
  });
  dlg('q1_tip2', {
    n1: ask('Gégé, support', 'colleague', 'Un bug te barre la route ? Prends un objet et LANCE-le dessus. Ça règle 90 % des tickets.', [
      ch('A', '« Et les 10 % restants ? »', 'a'),
      ch('B', '« Noté, chef. »', null, { cred: 1 }),
      ch('C', '« Tu as essayé de l\'éteindre et de le rallumer ? »', 'c')
    ]),
    a: say('Gégé, support', 'colleague', 'On les met en priorité basse. Ils meurent de vieillesse.'),
    c: say('Gégé, support', 'colleague', 'Le bug, oui. Il est revenu plus fort.')
  });
  dlg('q1_tip3', {
    n1: ask('Momo, avant-vente', 'colleague', 'Camionneau ? Il ne jure que par le golf. Handicap 36, comme ses camions.', [
      ch('A', 'Noter « golf » dans le Tam-Tam', null, { flag: 'golf_q1' }),
      ch('B', '« Le golf, c\'est pour les mous. »', null, { cred: -1 }),
      ch('C', '« Ça, c\'est plutôt bon. Merci Momo. »', null, { flag: 'golf_q1', cred: 1 })
    ])
  });

  /* ============================== Q2 — LE DATA CENTER ============================== */
  dlg('intro_q2', {
    n1: say(MGR, 'manager', 'Fabrice, bravo pour Camionneau. Trimestre 2 : l\'hébergement. Quota : 500 000 F.', 'n2'),
    n2: say(MGR, 'manager', 'Le DSI des Saucisseries de Montbéliard t\'attend au fond du data center. Il fait 16 °C, prends ta veste.', 'n3'),
    n3: ask(FAB, 'fabrice', 'Des kilomètres de baies, de câbles et de ventilateurs.', [
      ch('A', '« Des serveurs à héberger ? Ça, c\'est bien. »', 'a', { cred: 2 }),
      ch('B', '« J\'ai le costard blanc, ça va se voir. »', 'b'),
      ch('C', '« Et si je me perds ? »', 'c')
    ]),
    a: say(MGR, 'manager', 'Voilà l\'esprit ! Et ne touche à aucun câble rouge.'),
    b: say(MGR, 'manager', 'C\'est le principe d\'un data center : tout se voit. Surtout les erreurs.'),
    c: say(MGR, 'manager', 'Suis le bruit des ventilateurs. Ou les cris des admins.')
  });
  dlg('q2_door', {
    n1: say(FAB, 'fabrice_tired', '« Vous préférez rester sur votre serveur sous le bureau ? Celui qui fume ? Bon. » Clic.', 'n2'),
    n2: say(VO, 'narrator', 'La porte blindée du local serveur s\'ouvre d\'un coup. BONG ! Badge refusé, nez accepté.', 'n3'),
    n3: ask(FAB, 'fabrice_angry', 'Ça résonne comme une baie vide.', [
      ch('A', '« Ça, c\'est plutôt bon : j\'ai vu des étoiles. »', null, { cred: 1 }),
      ch('B', 'Demander un badge à l\'accueil', null, { cred: 2 }),
      ch('C', 'Insulter le lecteur de badge', null, { cred: -2 })
    ])
  });
  dlg('q2_clim', {
    n1: say(VO, 'narrator', 'Alerte : la climatisation de la salle blanche fuit. Il pleut entre les baies.', 'n2'),
    n2: ask(FAB, 'fabrice', 'Un admin passe en ciré jaune, l\'air résigné.', [
      ch('A', 'Ouvrir le parapluie de la mallette', null, { cred: 1 }),
      ch('B', '« Une fuite ? Vous avez besoin d\'un hébergeur ! »', null, { money: 2500, cred: 1 }),
      ch('C', 'Danser sous la pluie', null, { cred: -2, health: 1 })
    ])
  });
  dlg('q2_jira', {
    n1: say(INT, 'intern', 'Les tickets d\'incident ! Ils sortent de l\'imprimante ! Je coule, m\'sieur !', 'n2'),
    n2: ask(FAB, 'fabrice', 'Le stagiaire disparaît sous une marée de « Priorité : URGENTISSIME ».', [
      ch('A', 'Le tirer de là par la cravate', 'a', { cred: 5, health: -1 }),
      ch('B', 'Fermer tous les tickets en « Résolu »', 'b', { cred: -1, money: 500 }),
      ch('C', 'Lui conseiller de nager le crawl', null, { cred: -2 })
    ]),
    a: say(INT, 'intern', 'J\'ai vu ma vie défiler. Elle était surtout en Comic Sans.'),
    b: say(VO, 'narrator', '491 tickets résolus en 3 secondes. Record de l\'agence. Personne ne saura.')
  });
  dlg('q2_meeting1', {
    n1: say(VO, 'narrator', 'Comité de crise : « Le serveur 12 fait un drôle de bruit ». 14 participants. 0 serveur.', 'n2'),
    n2: ask(FAB, 'fabrice', 'Quelqu\'un imite le bruit du serveur depuis 20 minutes.', [
      ch('A', '« Il ronronne, c\'est qu\'il est content. » Et partir.', null, { meetings: 1, cred: 1 }),
      ch('B', 'Imiter le bruit à son tour', null, { cred: -1 }),
      ch('C', 'Simuler un appel urgent sur le Bi-Bop', null, { meetings: 1 })
    ])
  });
  dlg('q2_relay', {
    n1: say(VO, 'narrator', 'Un vieux serveur de mails sert de relais ouvert. Il crache du spam à 300 messages par seconde.', 'n2'),
    n2: ask(FAB, 'fabrice_angry', '« Viagra », « Héritage nigérian », « Faxez gratuit »... Ça pique les yeux.', [
      ch('A', 'Débrancher le câble du relais', null, { cred: 3 }),
      ch('B', 'Lire celui sur l\'héritage, par curiosité', null, { cred: -2, money: 500 }),
      ch('C', '« Ça, c\'est bien : un client pour l\'antispam ! »', null, { money: 2000 })
    ])
  });
  dlg('q2_slide', {
    n1: say(MGR, 'manager', 'Le Plan de Reprise d\'Activité, slide 1 : si tout brûle, on... on...', 'n2'),
    n2: say(VO, 'narrator', 'Il réalise qu\'il n\'y a pas de slide 2. Il gonfle. Il rougit. BADABOUM ! Les feuilles volent.', 'n3'),
    n3: ask(FAB, 'fabrice', 'Il reste un trou en forme de manager dans le tableau blanc.', [
      ch('A', 'Écrire « slide 2 : appeler Fabrice »', null, { cred: 2 }),
      ch('B', 'Ramasser la monnaie tombée de ses poches', null, { money: 1000, cred: -1 }),
      ch('C', '« Ça, c\'est plutôt bon : une démo de PRA en vrai. »', null, { cred: 1 })
    ])
  });
  dlg('q2_brawl', {
    n1: say(VO, 'narrator', 'Réunion « post-mortem » entre les admins et les développeurs.', 'n2'),
    n2: say('Les collègues', 'colleague', 'C\'est le réseau ! — Non, c\'est ton code ! — C\'est DNS ! — C\'est TOUJOURS DNS !', 'n3'),
    n3: ask(VO, 'narrator', 'Un clavier vole, puis une souris à boule. C\'est la mêlée.', [
      ch('A', 'Crier « C\'est le stagiaire ! » pour les réconcilier', null, { cred: -1, meetings: 1 }),
      ch('B', 'Se glisser derrière la baie 7', null, { meetings: 1 }),
      ch('C', 'Leur vendre de l\'hébergement managé', null, { money: 3000, cred: 1 })
    ])
  });
  dlg('q2_alerts', {
    n1: say(VO, 'narrator', 'La console de supervision s\'emballe. Des centaines d\'alertes rouges jaillissent de l\'écran.', 'n2'),
    n2: ask(FAB, 'fabrice', '« Disque plein », « CPU à 400 % », « Le café est froid »...', [
      ch('A', 'Cliquer sur « Tout acquitter »', null, { cred: 1 }),
      ch('B', 'Tourner l\'écran vers le mur', null, { cred: -1 }),
      ch('C', 'Réparer le café en priorité', null, { health: 1 })
    ])
  });
  dlg('q2_meeting2', {
    n1: say(MGR, 'manager', 'Fabrice ! Réunion « Comment vendre plus en réunion », dans la salle des onduleurs.', 'n2'),
    n2: ask(FAB, 'fabrice', 'Ironie : la réunion empêche de vendre.', [
      ch('A', '« Je mets ça en pratique : je file vendre. »', null, { meetings: 1, cred: 2 }),
      ch('B', 'Y aller, prendre des notes en morse', null, { cred: 1 }),
      ch('C', 'Se cacher dans une baie vide', null, { meetings: 1, cred: -1 })
    ])
  });
  dlg('q2_door2', {
    n1: say(FAB, 'fabrice', '« Allô, M. Méfiant ? C\'est Fabrice. — Prouvez-le. — Euh... — CLIC. »', 'n2'),
    n2: say(VO, 'narrator', 'La porte de la salle des onduleurs s\'ouvre. BLAM. Même joue que la dernière fois.', 'n3'),
    n3: ask(FAB, 'fabrice_angry', 'Au moins, la symétrie est respectée.', [
      ch('A', 'Tendre l\'autre joue (par principe)', null, { cred: 2, health: -1 }),
      ch('B', 'Mettre la porte en ticket Jira', null, { cred: 1 }),
      ch('C', '« Ça, c\'est bien. Ça forge le caractère. »', null, { cred: 1 })
    ])
  });
  dlg('q2_tip1', {
    n1: ask('Gégé, support', 'colleague', 'Les lames de serveur, c\'est lourd : lancées, elles volent bas. Parfait pour les câbles-serpents.', [
      ch('A', '« Et pour les imprimantes ? »', 'a'),
      ch('B', '« Merci Gégé. »', null, { cred: 1 }),
      ch('C', '« Ça, c\'est plutôt bon. »', null, { cred: 1 })
    ]),
    a: say('Gégé, support', 'colleague', 'Les imprimantes, il faut viser haut. Elles sautent. Elles ont toujours sauté.')
  });
  dlg('q2_tip2', {
    n1: ask('Dédé, logistique', 'colleague', 'Les tapis roulants, ça t\'aide dans un sens et ça te freine dans l\'autre. Comme la Direction.', [
      ch('A', '« Et les ventilateurs ? »', 'a'),
      ch('B', '« Bien vu, Dédé. »', null, { cred: 1 }),
      ch('C', '« Tu peux me porter, Dédé ? »', 'c')
    ]),
    a: say('Dédé, logistique', 'colleague', 'Saute dessus : tu montes très haut. Les liasses aiment les hauteurs.'),
    c: say('Dédé, logistique', 'colleague', 'J\'ai le dos en RAID 0. Un seul disque lâche et tout lâche.')
  });
  dlg('q2_tip3', {
    n1: ask('Momo, avant-vente', 'colleague', 'Méfiant, le DSI ? Il collectionne les cadenas. Offre-lui un cadenas, il te mange dans la main.', [
      ch('A', 'Acheter un cadenas au distributeur (500 F)', null, { money: -500, flag: 'cadenas_q2' }),
      ch('B', '« Ça, c\'est bien. Tu en as un ? »', 'b', { flag: 'cadenas_q2' }),
      ch('C', '« Un cadenas ? Ridicule. »', null, { cred: -1 })
    ]),
    b: say('Momo, avant-vente', 'colleague', 'Tiens, celui de mon vestiaire. Je n\'ai jamais retrouvé la clé.')
  });

  /* ============================== Q3 — LE PARE-FEU ============================== */
  dlg('intro_q3', {
    n1: say(DIR, 'director', 'Fabrice. Trimestre 3 : les prestations serveur. Quota : 750 000 F.', 'n2'),
    n2: say(DIR, 'director', 'La cliente, Mme Frigo, des Surgelés Banquise, est derrière le grand pare-feu. Personne n\'en est revenu.', 'n3'),
    n3: ask(FAB, 'fabrice', 'Au loin, un mur de briques en flammes ricane.', [
      ch('A', '« Un pare-feu ? Ça, c\'est plutôt bon. J\'adore les défis. »', 'a', { cred: 2 }),
      ch('B', '« Personne ? Même pas Jean-Claude ? »', 'b'),
      ch('C', '« Je peux prendre un extincteur ? »', 'c')
    ]),
    a: say(DIR, 'director', 'Excellent. Votre crédibilité vous précède. Votre odeur de brûlé aussi, bientôt.'),
    b: say(DIR, 'director', 'Jean-Claude est revenu. Il vend des crêpes à Quimper, maintenant.'),
    c: say(DIR, 'director', 'Prenez votre mallette. C\'est un extincteur à devis.')
  });
  dlg('q3_door', {
    n1: say(FAB, 'fabrice_tired', '« Port 443 fermé ? Même pour une offre spéciale ? ...Bon. » Clic.', 'n2'),
    n2: say(VO, 'narrator', 'La porte coupe-feu se referme... puis se rouvre d\'un coup. VLAN ! En pleine poire.', 'n3'),
    n3: ask(FAB, 'fabrice_angry', 'Même les portes ont une politique de sécurité.', [
      ch('A', '« Ça, c\'est bien : la porte fonctionne. »', null, { cred: 2 }),
      ch('B', 'Bouder trente secondes', null, { health: 1, cred: -1 }),
      ch('C', 'Ouvrir un ticket « Porte trop zélée »', null, { cred: 1 })
    ])
  });
  dlg('q3_spam', {
    n1: say(VO, 'narrator', 'Le pare-feu recrache tout le spam qu\'il a bloqué depuis 1997. Averse d\'enveloppes !', 'n2'),
    n2: ask(FAB, 'fabrice', 'Une lettre de chaîne frappe Fabrice : « Envoyez à 10 amis ou vos serveurs tomberont ».', [
      ch('A', 'La jeter, sans trembler', null, { cred: 2 }),
      ch('B', 'L\'envoyer à 10 concurrents', null, { cred: -1, money: 1000 }),
      ch('C', 'S\'abriter sous la mallette', null, { health: 1 })
    ])
  });
  dlg('q3_meeting1', {
    n1: say(VO, 'narrator', 'Invitation : « Atelier de sensibilisation aux invitations piégées ». Pièce jointe : invitation.exe.', 'n2'),
    n2: ask(FAB, 'fabrice', 'Le piège est presque trop gros.', [
      ch('A', 'Refuser et signaler', null, { meetings: 1, cred: 2 }),
      ch('B', 'Double-cliquer, pour voir', 'b', { health: -1, cred: -2 }),
      ch('C', 'Transférer au manager', null, { meetings: 1, cred: -1 })
    ]),
    b: say(VO, 'narrator', 'Un hamster dansant envahit l\'écran. Puis la salle. Puis la vie de Fabrice.')
  });
  dlg('q3_jira', {
    n1: say(INT, 'intern', 'M\'sieur ! On m\'a demandé d\'ouvrir un port. J\'ai ouvert tous les ports. Et les tickets sont arrivés !', 'n2'),
    n2: ask(FAB, 'fabrice', 'Une avalanche de tickets d\'audit de sécurité ensevelit le stagiaire.', [
      ch('A', 'Creuser avec la mallette', 'a', { cred: 5, health: -1 }),
      ch('B', 'Refermer les ports un par un', null, { cred: 3 }),
      ch('C', '« Ça, c\'est plutôt bon pour l\'audit. »', null, { cred: -2, money: 1000 })
    ]),
    a: say(INT, 'intern', 'Vous m\'avez sauvé ! Encore ! Un jour je serai DSI et je m\'en souviendrai !')
  });
  dlg('q3_popups', {
    n1: say(VO, 'narrator', '« ALERTE VIRUS ! Votre Minitel est infecté ! Cliquez ici ! » Un mur de pop-ups barre le couloir.', 'n2'),
    n2: ask(FAB, 'fabrice_angry', 'Elles clignotent en rose fluo et jouent du MIDI.', [
      ch('A', 'Les fermer à coups de mallette', null, { cred: 2, health: -1 }),
      ch('B', 'Cliquer sur « Non merci » 300 fois', null, { cred: 1 }),
      ch('C', 'Acheter l\'antivirus miracle (2 000 F)', null, { money: -2000, cred: -2 })
    ])
  });
  dlg('q3_slide', {
    n1: say(MGR, 'manager', 'Notre stratégie Zéro Confiance, slide 1 : on ne fait confiance à personne. Pas même à ce slide.', 'n2'),
    n2: say(VO, 'narrator', 'Le slide refuse de s\'afficher : accès refusé. Le manager surchauffe. KABOUM ! Plumes et post-it.', 'n3'),
    n3: ask(FAB, 'fabrice', 'Le rétroprojecteur affiche « Session expirée ».', [
      ch('A', 'Se reconnecter pour lui', null, { cred: 2 }),
      ch('B', 'Récupérer ses tickets resto', null, { money: 800, cred: -1 }),
      ch('C', '« Ça, c\'est bien : zéro confiance, zéro slide. »', null, { cred: 1 })
    ])
  });
  dlg('q3_brawl', {
    n1: say(VO, 'narrator', 'Revue de sécurité : le RSSI et le DSI se disputent le mot de passe du Wi-Fi.', 'n2'),
    n2: say('Les collègues', 'colleague', '« motdepasse » ! — Non, « MotDePasse1 » ! — Tu l\'as dit à voix haute, idiot !', 'n3'),
    n3: ask(VO, 'narrator', 'Coups de classeurs, prises de catch, un badge vole. Pugilat !', [
      ch('A', 'Proposer « Trottinette58! »', null, { cred: 2 }),
      ch('B', 'Contourner la mêlée', null, { meetings: 1 }),
      ch('C', 'Vendre un coffre-fort à mots de passe', null, { money: 3000 })
    ])
  });
  dlg('q3_meeting2', {
    n1: say(DIR, 'director', 'Fabrice, réunion de cadrage du cadrage. Visioconférence. Il faut installer 4 logiciels.', 'n2'),
    n2: ask(FAB, 'fabrice_tired', 'Le pare-feu bloque déjà trois des quatre logiciels.', [
      ch('A', '« Le pare-feu refuse, désolé ! » (c\'est vrai)', null, { meetings: 1, cred: 1 }),
      ch('B', 'Se connecter par téléphone, en mode muet', null, { cred: -1 }),
      ch('C', 'Couper sa caméra et partir vendre', null, { meetings: 1 })
    ])
  });
  dlg('q3_door2', {
    n1: say(FAB, 'fabrice', '« Mme Frigo ? Juste deux minutes ? ...Une minute ? ...Bip. »', 'n2'),
    n2: say(VO, 'narrator', 'La porte de la chambre froide des archives s\'ouvre. BLONG ! Front gelé, ego aussi.', 'n3'),
    n3: ask(FAB, 'fabrice_angry', 'Des stalactites pendent du sourcil gauche.', [
      ch('A', 'Les sucer comme des glaçons', null, { health: 1 }),
      ch('B', '« Ça, c\'est plutôt bon : elle sait que j\'arrive. »', null, { cred: 2 }),
      ch('C', 'Maudire toutes les portes de France', null, { cred: -1 })
    ])
  });
  dlg('q3_spam2', {
    n1: say(VO, 'narrator', 'Dernière rafale : le pare-feu éternue. Des milliers de spams s\'abattent sur le couloir.', 'n2'),
    n2: ask(FAB, 'fabrice', 'Certains contiennent des bons de réduction pour des perruques.', [
      ch('A', 'Foncer à trottinette', null, { cred: 1 }),
      ch('B', 'Garder les bons de réduction', null, { money: 500 }),
      ch('C', 'Les trier par ordre alphabétique', null, { cred: -1, health: -1 })
    ])
  });
  dlg('q3_tip1', {
    n1: ask('Sandrine, RH', 'colleague', 'Le pare-feu géant ? Il faut lui lancer quatre objets dans la figure. Ça vaut pour pas mal de managers.', [
      ch('A', '« C\'est noté. »', null, { cred: 1 }),
      ch('B', '« Tu parles en tant que RH ? »', 'b'),
      ch('C', '« Ça, c\'est bien. »', null, { cred: 1 })
    ]),
    b: say('Sandrine, RH', 'colleague', 'Je n\'ai rien dit. Cette conversation n\'a jamais existé.')
  });
  dlg('q3_tip2', {
    n1: ask('Gégé, support', 'colleague', 'Les braises, faut sauter par-dessus. Et les murs de 7 briques, faut empiler trois objets. Trois !', [
      ch('A', '« Trois, comme les vies ? »', 'a'),
      ch('B', '« Merci Gégé. »', null, { cred: 1 }),
      ch('C', '« Et si j\'en empile quatre ? »', 'c')
    ]),
    a: say('Gégé, support', 'colleague', 'Comme les vies. Et comme les cafés que je bois avant 9 h.'),
    c: say('Gégé, support', 'colleague', 'Alors tu touches le plafond. Et la promotion, peut-être.')
  });
  dlg('q3_tip3', {
    n1: ask('Momo, avant-vente', 'colleague', 'Mme Frigo est glaciale. Mais un thermos de chocolat chaud, ça la dégèle. Paraît-il.', [
      ch('A', 'Remplir un thermos à la machine', null, { flag: 'thermos_q3' }),
      ch('B', '« Ça, c\'est plutôt bon. Merci ! »', null, { flag: 'thermos_q3', cred: 1 }),
      ch('C', '« Du chocolat ? Je suis un pro, Momo. »', null, { cred: -1 })
    ])
  });

  /* ============================== Q4 — LE CLOUD QUI PLEUT ============================== */
  dlg('intro_q4', {
    n1: say(MGR, 'manager', 'Fabrice ! Trimestre 4 : le SaaS. On vend du nuage. Quota : 1 000 000 F.', 'n2'),
    n2: say(MGR, 'manager', 'Le client, Jordan Pivot, de Croquett.io, a son bureau... dans le cloud. Littéralement.', 'n3'),
    n3: ask(FAB, 'fabrice', 'Là-haut, les nuages crachent des gouttes de données.', [
      ch('A', '« Du nuage ? Ça, c\'est bien, c\'est léger. »', 'a', { cred: 2 }),
      ch('B', '« J\'ai pas pris de K-Way. »', 'b'),
      ch('C', '« Un million ?! En francs ?! »', 'c')
    ]),
    a: say(MGR, 'manager', 'Léger comme les promesses de disponibilité. File !'),
    b: say(MGR, 'manager', 'Le costard est imperméable jusqu\'à 99,9 %. Le reste, c\'est ton problème.'),
    c: say(MGR, 'manager', 'En francs. On n\'est pas des sauvages. Allez !')
  });
  dlg('q4_rain1', {
    n1: say(VO, 'narrator', 'Le cloud public est en panne. Il pleut des données personnelles sur la ville.', 'n2'),
    n2: ask(FAB, 'fabrice', 'Une goutte contient le code de carte bleue de quelqu\'un.', [
      ch('A', 'La rendre aux objets trouvés', null, { cred: 3 }),
      ch('B', 'S\'abriter sous un serveur', null, { health: 1 }),
      ch('C', '« Une panne de cloud ? Ça, c\'est plutôt bon pour nous ! »', null, { money: 2000 })
    ])
  });
  dlg('q4_cookies', {
    n1: say(VO, 'narrator', '« Acceptez-vous nos cookies ? » « Et ceux-là ? » « Et nos partenaires ? » Un mur de bandeaux se dresse.', 'n2'),
    n2: ask(FAB, 'fabrice_angry', 'Il y a 847 partenaires. Dont une boulangerie.', [
      ch('A', 'Tout refuser, case par case', null, { cred: 2, health: -1 }),
      ch('B', 'Tout accepter, par lassitude', null, { cred: -2 }),
      ch('C', 'Manger les cookies de la boulangerie', null, { health: 1 })
    ])
  });
  dlg('q4_door', {
    n1: say(FAB, 'fabrice_tired', '« Vous êtes en réunion debout ? Je rappelle quand vous serez assis ? » Clic.', 'n2'),
    n2: say(VO, 'narrator', 'La porte vitrée de la salle « Disruption » s\'ouvre. CLONC ! Elle était très propre.', 'n3'),
    n3: ask(FAB, 'fabrice_angry', 'L\'empreinte du visage de Fabrice reste sur la vitre. On dirait une œuvre d\'art.', [
      ch('A', 'La vendre comme NFT... euh, comme poster', null, { money: 1000 }),
      ch('B', 'Essuyer la vitre, en gentleman', null, { cred: 2 }),
      ch('C', '« Ça, c\'est bien : du design. »', null, { cred: 1 })
    ])
  });
  dlg('q4_meeting1', {
    n1: say(VO, 'narrator', 'Invitation : « Rétrospective de la rétrospective du sprint 0 ». Format : assis sur des ballons.', 'n2'),
    n2: ask(FAB, 'fabrice', 'Fabrice mesure 1,90 m. Les ballons, 40 cm.', [
      ch('A', '« Mon dos refuse. » Et filer.', null, { meetings: 1 }),
      ch('B', 'Y aller et crever un ballon', null, { cred: -1, money: 500 }),
      ch('C', 'Proposer de faire la rétro par fax', null, { meetings: 1, cred: 1 })
    ])
  });
  dlg('q4_jira', {
    n1: say(INT, 'intern', 'M\'sieur Fabrice ! On est passés en agile : j\'ai 491 tickets dans la colonne « À faire » !', 'n2'),
    n2: ask(FAB, 'fabrice', 'Le tableau de post-it s\'effondre sur le stagiaire. Il ne reste qu\'un post-it « AIDE ».', [
      ch('A', 'Le dégager post-it par post-it', 'a', { cred: 5, health: -1 }),
      ch('B', 'Déplacer tous les post-it en « Fait »', null, { cred: 1 }),
      ch('C', 'Ajouter un post-it « Sauver Kévin »', null, { cred: -1 })
    ]),
    a: say(INT, 'intern', 'Merci ! Je vous dédierai ma première levée de fonds.')
  });
  dlg('q4_brawl', {
    n1: say(VO, 'narrator', 'Stand-up meeting de 8 h 45. Il est 11 h 30. Ils sont toujours debout. Et ils s\'énervent.', 'n2'),
    n2: say('Les collègues', 'colleague', 'Mon post-it était jaune ! — Il était orange ! — C\'est un post-it bloquant !', 'n3'),
    n3: ask(VO, 'narrator', 'Bataille de post-it, puis de ballons de fitness. Pugilat agile.', [
      ch('A', 'Crier « Sprint terminé ! »', null, { cred: 2, meetings: 1 }),
      ch('B', 'Contourner discrètement', null, { meetings: 1 }),
      ch('C', 'Vendre un abonnement de gestion de post-it', null, { money: 3000 })
    ])
  });
  dlg('q4_spam', {
    n1: say(VO, 'narrator', 'Un outil de growth hacking s\'est emballé. Il envoie des newsletters aux nuages.', 'n2'),
    n2: ask(FAB, 'fabrice', '« Découvrez nos croquettes disruptives ! » x 10 000.', [
      ch('A', 'Se désabonner (lien en corps 2)', null, { cred: 1, health: -1 }),
      ch('B', 'Transférer au client : c\'est son outil', null, { flag: 'spam_q4' }),
      ch('C', 'Ouvrir le parapluie-mallette', null, { cred: 1 })
    ])
  });
  dlg('q4_slide', {
    n1: say(MGR, 'manager', 'Roadmap 2025 ! On passe au cloud, au blockchain, au quantique, au...', 'n2'),
    n2: say(VO, 'narrator', 'Trop de buzzwords dans un seul slide. Surcharge. Le manager explose en paillettes et en acronymes.', 'n3'),
    n3: ask(FAB, 'fabrice', 'Il pleut des « KPI » et des « ROI » sur la moquette.', [
      ch('A', 'Balayer les acronymes', null, { cred: 2 }),
      ch('B', 'Recycler les slides pour le client', null, { flag: 'slides_q4', cred: 1 }),
      ch('C', '« Ça, c\'est plutôt bon. Enfin, pour lui, non. »', null, { cred: 1 })
    ])
  });
  dlg('q4_rain2', {
    n1: say(VO, 'narrator', 'Mise à jour forcée du nuage. Il pleut des barres de progression. Elles restent bloquées à 99 %.', 'n2'),
    n2: ask(FAB, 'fabrice_tired', 'Fabrice est trempé de pourcentages.', [
      ch('A', 'Attendre la fin de la mise à jour', null, { health: 1, cred: -1 }),
      ch('B', 'Redémarrer le nuage', null, { cred: 2 }),
      ch('C', 'Foncer sous l\'averse', null, { cred: 1 })
    ])
  });
  dlg('q4_meeting2', {
    n1: say(VO, 'narrator', 'Invitation : « Hackathon du week-end : réinventer la réunion ». Pizza froide offerte.', 'n2'),
    n2: ask(FAB, 'fabrice', 'Le client est juste derrière ce nuage.', [
      ch('A', '« Mon week-end, c\'est sacré : pétanque. »', null, { meetings: 1, cred: 1 }),
      ch('B', 'Y aller pour la pizza', null, { health: 1, cred: -1 }),
      ch('C', 'Réinventer la réunion : la supprimer', null, { meetings: 1, cred: 2 })
    ])
  });
  dlg('q4_tip1', {
    n1: ask('Nadine, standard', 'colleague', 'Les petits nuages te lâchent des gouttes sur la tête. Vise-les en lançant un objet vers le haut... enfin, devant.', [
      ch('A', '« Merci Nadine. »', null, { cred: 1 }),
      ch('B', '« Ça, c\'est bien. »', null, { cred: 1 }),
      ch('C', '« Tu me passes le client ? »', 'c')
    ]),
    c: say('Nadine, standard', 'colleague', 'Ne quittez pas... (Lettre à Élise en MIDI, pour toujours)')
  });
  dlg('q4_tip2', {
    n1: ask('Dédé, logistique', 'colleague', 'Les poufs, c\'est comme des tremplins. Et les fosses font jamais plus de cinq cases. Saute en pleine vitesse.', [
      ch('A', '« Merci Dédé. »', null, { cred: 1 }),
      ch('B', '« Et si je tombe ? »', 'b'),
      ch('C', '« Ça, c\'est plutôt bon. »', null, { cred: 1 })
    ]),
    b: say('Dédé, logistique', 'colleague', 'Alors tu perds une trottinette. Et un peu de dignité.')
  });
  dlg('q4_tip3', {
    n1: ask('Momo, avant-vente', 'colleague', 'Jordan Pivot ? Il ne signe rien sans une partie de baby-foot. Il triche, laisse-le gagner.', [
      ch('A', 'S\'entraîner à perdre au baby-foot', null, { flag: 'babyfoot_q4' }),
      ch('B', '« Ça, c\'est bien. Je suis nul, ça tombe bien. »', null, { flag: 'babyfoot_q4', cred: 1 }),
      ch('C', '« Je ne perds jamais, Momo. »', null, { cred: -1 })
    ])
  });

  /* ============================== Q5 — LE CONSEIL D'ADMINISTRATION ============================== */
  dlg('intro_q5', {
    n1: say(VO, 'narrator', 'Tour Thune-Grasse, La Défense. 48e étage. Ambiance moquette épaisse et cigare froid.', 'n2'),
    n2: say(DIR, 'director', 'Fabrice. Le PDG de Thune-Grasse veut TOUT le catalogue. Quota : 1 500 000 F. C\'est le contrat du siècle.', 'n3'),
    n3: ask(DIR, 'director', 'Si vous signez, vous êtes un héros. Sinon, vous êtes un souvenir.', [
      ch('A', '« Le contrat du siècle ? Ça, c\'est plutôt bon. »', 'a', { cred: 3 }),
      ch('B', '« Je peux prendre le Concorde ? »', 'b'),
      ch('C', '« J\'ai 58 ans, je n\'ai plus peur de rien. »', 'c', { cred: 1 })
    ]),
    a: say(DIR, 'director', 'Plutôt bon, oui. Évitez juste le Conseil d\'administration. Il mord.'),
    b: say(DIR, 'director', 'Vous avez une trottinette, Fabrice. Elle est dorée, maintenant. Profitez.'),
    c: say(DIR, 'director', 'Parfait. Le Conseil, lui, a peur de tout. Servez-vous-en.')
  });
  dlg('q5_meeting1', {
    n1: say(VO, 'narrator', 'Invitation : « Pré-Conseil du pré-Conseil ». Tenue : cravate obligatoire. Fabrice n\'en porte pas.', 'n2'),
    n2: ask(FAB, 'fabrice', 'Un huissier tend une cravate de prêt. Elle sent le cigare.', [
      ch('A', '« Pas de cravate, pas de réunion. Dommage ! »', null, { meetings: 1, cred: 1 }),
      ch('B', 'Mettre la cravate et s\'endormir', null, { cred: -1, health: 1 }),
      ch('C', 'Faire un nœud de cravate à la trottinette', null, { meetings: 1 })
    ])
  });
  dlg('q5_door', {
    n1: say(FAB, 'fabrice_tired', '« ...M. le PDG est en Conseil ? Jusqu\'en 2003 ? Je patiente. » Clic.', 'n2'),
    n2: say(VO, 'narrator', 'La double porte en chêne massif de la salle du Conseil s\'ouvre. BOUM. Double peine.', 'n3'),
    n3: ask(FAB, 'fabrice_angry', 'Du chêne massif. On sent la qualité. Surtout dans les dents.', [
      ch('A', '« Ça, c\'est bien : du chêne, c\'est solide. »', null, { cred: 2 }),
      ch('B', 'Graver « Fabrice était là » dans la porte', null, { cred: -2 }),
      ch('C', 'Chercher un café pour se remettre', null, { health: 1 })
    ])
  });
  dlg('q5_jira', {
    n1: say(INT, 'intern', 'M\'sieur Fabrice ! Le Conseil m\'a demandé de « prioriser tous les sujets ». J\'ai créé un ticket par sujet !', 'n2'),
    n2: ask(FAB, 'fabrice', 'Une montagne de tickets dorés à l\'or fin engloutit le stagiaire.', [
      ch('A', 'Le sortir de là, une dernière fois', 'a', { cred: 5, health: -1 }),
      ch('B', '« Kévin ? C\'est toi ? Tu as grandi ! »', 'b', null, { flag: 'kevin_saved' }),
      ch('C', 'Lui passer le Tam-Tam pour appeler sa mère', null, { cred: 1 })
    ]),
    a: say(INT, 'intern', 'Vous êtes mon héros, m\'sieur. Vraiment. Même avec le nez cassé par les portes.'),
    b: say(INT, 'intern', 'Je suis assistant du PDG, maintenant ! Je lui dirai du bien de vous. Promis !', 'b2'),
    b2: ask(FAB, 'fabrice_happy', 'Kévin, sauvé au premier trimestre, se souvient de tout.', [
      ch('A', '« Ça, c\'est bien, Kévin. Ça, c\'est plutôt bon. »', null, { flag: 'kevin_ally', cred: 5 })
    ])
  });
  dlg('q5_slide', {
    n1: say('Le directeur financier', 'manager', 'Mesdames et messieurs, le budget : il y a un trou. Un petit trou. Un gros... un...', 'n2'),
    n2: say(VO, 'narrator', 'Le camembert du slide fond. Le directeur financier gonfle comme un soufflé. PLAF ! Il pleut des billets de Monopoly.', 'n3'),
    n3: ask(FAB, 'fabrice', 'Le Conseil applaudit, croyant à une animation.', [
      ch('A', 'Applaudir aussi, pour s\'intégrer', null, { cred: 2 }),
      ch('B', 'Ramasser les vrais billets mélangés', null, { money: 5000, cred: -1 }),
      ch('C', '« Un trou ? Ça, c\'est plutôt bon pour le SaaS. »', null, { cred: 2 })
    ])
  });
  dlg('q5_popups', {
    n1: say(VO, 'narrator', 'L\'écran géant du Conseil affiche 1 000 pop-ups « Mise à jour de Windows 95 requise ».', 'n2'),
    n2: ask(FAB, 'fabrice', 'Un administrateur clique sur « Plus tard » depuis 1998.', [
      ch('A', 'Faire la mise à jour (4 disquettes)', null, { cred: 3, health: -1 }),
      ch('B', 'Cliquer sur « Plus tard », par tradition', null, { cred: -1 }),
      ch('C', 'Vendre un parc de PC neufs', null, { money: 4000 })
    ])
  });
  dlg('q5_rain', {
    n1: say(VO, 'narrator', 'Le DSI du groupe a migré la salle du Conseil « dans le cloud ». Il pleut sur la table en acajou.', 'n2'),
    n2: ask(FAB, 'fabrice', 'Les administrateurs ouvrent des parapluies à leurs initiales.', [
      ch('A', 'Proposer un hébergement « au sec »', null, { money: 3000, cred: 1 }),
      ch('B', 'Partager la mallette-parapluie', null, { cred: 2 }),
      ch('C', 'Se rouler dans les flaques', null, { cred: -2, health: 1 })
    ])
  });
  dlg('q5_brawl', {
    n1: say(VO, 'narrator', 'Vote du dividende. Les administrateurs ne sont pas d\'accord. Ils retroussent leurs manches en soie.', 'n2'),
    n2: say('Les administrateurs', 'colleague', 'Dix pour cent ! — Douze ! — Mon yacht a besoin de quinze !', 'n3'),
    n3: ask(VO, 'narrator', 'Coups de stylo Montblanc, jets de dossiers reliés cuir. Le Conseil tourne au pugilat.', [
      ch('A', 'Proposer de couper la poire en deux', null, { cred: 3 }),
      ch('B', 'Ramper sous la table en acajou', null, { meetings: 1 }),
      ch('C', 'Vendre un logiciel de vote en ligne', null, { money: 5000 })
    ])
  });
  dlg('q5_spam', {
    n1: say(VO, 'narrator', 'La messagerie du groupe envoie à tous les actionnaires : « Réponse automatique : je suis au golf ».', 'n2'),
    n2: ask(FAB, 'fabrice', '120 000 actionnaires répondent « Moi aussi ». Averse de courriels.', [
      ch('A', 'Couper la réponse automatique', null, { cred: 3 }),
      ch('B', '« Ça, c\'est bien : ils sont tous joignables. »', null, { cred: 1 }),
      ch('C', 'Se protéger avec un dossier relié cuir', null, { health: 1 })
    ])
  });
  dlg('q5_meeting2', {
    n1: say(VO, 'narrator', 'Le Conseil convoque Fabrice à un « Séminaire stratégique de 4 jours à Deauville ».', 'n2'),
    n2: ask(FAB, 'fabrice', 'Quatre jours de PowerPoint face à la mer.', [
      ch('A', '« Je préfère signer aujourd\'hui. »', null, { meetings: 1, cred: 3 }),
      ch('B', 'Y aller pour le buffet', null, { health: 1, cred: -2 }),
      ch('C', 'Envoyer Kévin à sa place', null, { meetings: 1, cred: -1 })
    ])
  });
  dlg('q5_door2', {
    n1: say(FAB, 'fabrice', '« Madame la secrétaire ? Une dernière chance ? ...Elle a raccroché avec dédain. »', 'n2'),
    n2: say(VO, 'narrator', 'La porte de l\'ascenseur privé du PDG s\'ouvre... et frappe Fabrice. DING ! BOUM !', 'n3'),
    n3: ask(FAB, 'fabrice_angry', 'Même les ascenseurs ont des portes, ici. Et des majordomes.', [
      ch('A', '« Ça, c\'est plutôt bon : je suis presque arrivé. »', null, { cred: 2 }),
      ch('B', 'Prendre l\'escalier, par fierté', null, { health: -1, cred: 1 }),
      ch('C', 'Demander un pansement au majordome', null, { health: 1 })
    ])
  });
  dlg('q5_brawl2', {
    n1: say(VO, 'narrator', 'Juste avant le bureau du PDG : les directeurs se battent pour la place de parking n° 1.', 'n2'),
    n2: say('Les directeurs', 'colleague', 'J\'ai une Safrane ! — J\'ai une XM ! — Moi, une Vel Satis ! — Ça ne compte pas !', 'n3'),
    n3: ask(VO, 'narrator', 'Les clés de voiture volent. On entend des « Vous savez qui je suis ? ».', [
      ch('A', '« Moi, j\'ai une trottinette. » Et passer.', null, { cred: 3, meetings: 1 }),
      ch('B', 'Arbitrer le duel', null, { cred: 1, health: -1 }),
      ch('C', 'Leur vendre une appli de covoiturage', null, { money: 4000 })
    ])
  });
  dlg('q5_tip1', {
    n1: ask('Josiane, compta', 'colleague', 'Fabrice ! Les chaises de bureau, ça roule une fois lancé. Et ça s\'empile, si tu es soigneux.', [
      ch('A', '« Merci Josiane. »', null, { cred: 1 }),
      ch('B', '« Tu es là aussi ? »', 'b'),
      ch('C', '« Ça, c\'est bien. »', null, { cred: 1 })
    ]),
    b: say('Josiane, compta', 'colleague', 'Je suis partout où il y a des notes de frais. Ici, il y en a beaucoup.')
  });
  dlg('q5_tip2', {
    n1: ask('Gégé, support', 'colleague', 'Les managers, faut les toucher deux fois. Les pare-feu, quatre. Les PDG... on verra.', [
      ch('A', '« Merci Gégé. »', null, { cred: 1 }),
      ch('B', '« Ça, c\'est plutôt bon. »', null, { cred: 1 }),
      ch('C', '« Et les stagiaires ? »', 'c')
    ]),
    c: say('Gégé, support', 'colleague', 'Une fois. Mais ils reviennent toujours. Comme les tickets.')
  });
  dlg('q5_tip3', {
    n1: ask('Momo, avant-vente', 'colleague', 'Le PDG ? Il adore les cigares, mais il est au régime. Offre-lui un cigare en chocolat.', [
      ch('A', 'Acheter un cigare en chocolat (1 000 F)', null, { money: -1000, flag: 'cigare_q5' }),
      ch('B', '« Ça, c\'est bien. Tu en as un ? »', 'b', { flag: 'cigare_q5' }),
      ch('C', '« Je ne corromps personne, moi. »', null, { cred: 1 })
    ]),
    b: say('Momo, avant-vente', 'colleague', 'Mon dernier. Je le gardais pour ma retraite. Ne le croque pas.')
  });

  /* ============================== CONFRONTATIONS CLIENT ============================== */
  function k(q, r) { return Math.round(q * r / 1000) * 1000; }
  function clientDialog(id, q, p) {
    var C = p.name, CP = p.portrait;
    var nodes = {
      n1: say(C, CP, p.intro, 'n2'),
      n2: ask(C, CP, p.obj1, [
        ch('A', p.o1[0], 'n3', { cred: 3 }),
        ch('B', p.o1[1], 'n3', { cred: 1 }),
        ch('C', p.o1[2], 'n3', { cred: -3 })
      ]),
      n3: ask(C, CP, p.obj2, [
        ch('A', p.o2[0], 'hub', { cred: 3 }),
        ch('B', p.o2[1], 'hub', { cred: 1 }),
        ch('C', p.o2[2], 'hub', { cred: -3 })
      ]),
      hub: ask(FAB, 'fabrice', p.hub, [
        ch('A', 'Présenter l\'offre honnête (prospection : 50 % du quota)', 'honest', null, { minLevelMoneyRatio: 0.5 }),
        ch('B', 'Tenter une ruse...', 'ruse'),
        ch('C', 'Jeter l\'éponge', 'ko')
      ]),
      honest: ask(C, CP, p.honest, [
        ch('A', p.signHonest, null, { sale: k(q, 0.5), sfx: 'cash', cred: 5, clients: 1 }),
        ch('B', 'Le pack premium (quota déjà atteint)', null, { sale: 'levelMoney*1.2', sfx: 'cash', cred: 8, clients: 1 }, { minLevelMoneyRatio: 1.0 }),
        ch('C', 'Offrir 20 % pour faire bonne mesure', null, { sale: k(q, 0.4), sfx: 'cash', cred: 3, clients: 1 })
      ]),
      ruse: ask(FAB, 'fabrice_tired', p.ruse, [
        ch('A', p.bluffChoice, 'bluff'),
        ch('B', 'Remise « exceptionnelle » de 40 %', null, { sale: k(q, 0.3), sfx: 'cash', cred: -3, clients: 1 }),
        ch('C', 'Démo PowerPoint animée (ruse)', 'ppt', null, { upgrade: 'ruse' })
      ]),
      bluff: ask(C, CP, p.bluff, [
        ch('A', 'Aplomb total, regard bleu acier', null, { sale: 'quota', sfx: 'cash', cred: 2, clients: 1 }, { minCred: 60 }),
        ch('B', p.bluffFail, 'ko', { cred: -3 }),
        ch('C', 'Changer de ruse', 'ruse2')
      ]),
      ppt: ask(C, CP, p.ppt, [
        ch('A', 'Signer pendant qu\'il est ébloui', null, { sale: 'quota', sfx: 'cash', cred: 3, clients: 1 }),
        ch('B', '« ' + BON + ' » Et ajouter la musique', null, { sale: k(q, 0.8), sfx: 'cash', cred: 5, clients: 1 })
      ]),
      ruse2: ask(FAB, 'fabrice_angry', 'Dernières cartouches. ' + BIEN + ' Enfin, presque.', [
        ch('A', p.flagChoice, 'gift', null, { flag: p.flag }),
        ch('B', 'Menacer d\'aller chez son concurrent', 'threat'),
        ch('C', 'Abandonner', 'ko')
      ]),
      gift: ask(C, CP, p.gift, [
        ch('A', 'Signer, la main sur le cœur', null, { sale: k(q, 0.6), sfx: 'cash', cred: 2, clients: 1 })
      ]),
      threat: ask(C, CP, p.threat, [
        ch('A', 'Ne pas ciller (il faut du crédit)', null, { sale: k(q, 0.45), sfx: 'cash', clients: 1 }, { minCred: 40 }),
        ch('B', 'Ciller', 'ko', { cred: -2 })
      ]),
      ko: ask(C, CP, p.ko, [
        ch('A', 'Partir dignement', null, { refuse: true, cred: -5, sfx: 'refuse' }),
        ch('B', 'Claquer la porte... sur sa propre figure', null, { refuse: true, cred: -8, fx: 'door', sfx: 'door_slam' })
      ])
    };
    D[id] = { start: 'n1', nodes: nodes };
  }

  clientDialog('client_q1', 300000, {
    name: 'M. Camionneau', portrait: 'client1',
    intro: 'Ah, le commercial à trottinette ! Asseyez-vous. Pas sur le fax, il est neuf. Enfin, de 1987.',
    obj1: 'Ma messagerie, c\'est le fax et ma secrétaire, Monique. Pourquoi changer ?',
    o1: ['« Monique pourra enfin partir en vacances. Ça, c\'est bien. »',
      '« Avec nous, vos camions reçoivent des mails ! »',
      '« Le fax, c\'est ringard, monsieur. »'],
    obj2: 'Et si un virus mange mes bons de livraison ? Hein ? Ça mange quoi, un virus ?',
    o2: ['« Antivirus inclus. Ça, c\'est plutôt bon. »',
      '« Des disquettes. Plus de disquettes ? Ça, c\'est bien. »',
      '« Un virus ? Vous avez du sirop ? »'],
    hub: 'Moment de vérité. La moustache frémit. Ça, c\'est plutôt bon signe. Comment conclure ?',
    honest: 'Vos chiffres tiennent la route, mon gars. Comme mes camions. Où je signe ?',
    signHonest: '« Ici. Ça, c\'est bien. » Signer la messagerie',
    ruse: 'Le compte n\'y est pas. Il va falloir ruser, Fabrice.',
    bluffChoice: 'Bluff : « Les Transports Bidochon ont signé hier »',
    bluff: 'Bidochon ? Ils n\'ont même pas le téléphone ! Comment ils auraient signé ?',
    bluffFail: '« Euh... par pigeon voyageur ? »',
    ppt: 'Les transitions en damier ! Le logo qui tourne ! Le bruit de klaxon ! Je... je suis bouleversé !',
    flag: 'golf_q1', flagChoice: 'Invitation au golf de Rungis',
    gift: 'Du golf ? Entre les entrepôts frigorifiques de Rungis ? Mon gars, vous me parlez. Je signe !',
    threat: 'Vous oseriez aller chez Bidochon ? Vous bluffez, hein ? Regardez-moi dans les yeux.',
    ko: 'Non. Revenez quand vous aurez un fax couleur. Bonne route, Fabrice.'
  });
  clientDialog('client_q2', 500000, {
    name: 'M. Méfiant', portrait: 'client2',
    intro: 'Fermez la porte. Vérifiez qu\'on n\'est pas suivis. Vous êtes vraiment Fabrice ? Montrez vos dents.',
    obj1: 'Héberger mes serveurs chez vous ? Et si vous lisez mes recettes de saucisse ?',
    o1: ['« Chiffré 128 bits. Ça, c\'est bien. »',
      '« Promis, juré, craché... sur la baie. »',
      '« On ne lit que la rubrique andouillette. »'],
    obj2: 'Et si une météorite tombe sur votre data center ? Hein ? Vous y avez pensé ?',
    o2: ['« Site de secours à Clermont-Ferrand. Ça, c\'est plutôt bon. »',
      '« Une météorite ? Ça, c\'est bien : on a l\'assurance. »',
      '« Alors on aura d\'autres soucis que vos saucisses. »'],
    hub: 'Il vérifie sous la table s\'il y a des micros. Ça, c\'est plutôt bon : il s\'intéresse.',
    honest: 'Vos chiffres sont solides. Trop solides ? Non. Je vérifie... C\'est bon. Je signe.',
    signHonest: '« Ça, c\'est plutôt bon. » Signer l\'hébergement',
    ruse: 'Il ne reste plus qu\'une chose : la ruse. Fabrice ajuste sa cravate.',
    bluffChoice: 'Bluff : « Vos concurrents de Morteau ont signé »',
    bluff: 'Morteau ?! Ces traîtres ! Mais... vous avez une preuve ? Un fax ? Un témoin ?',
    bluffFail: '« Euh... je l\'ai lu dans Télé 7 Jours. »',
    ppt: 'Une démo avec un cadenas animé qui se ferme ? Et un bruit de coffre-fort ? Je suis rassuré !',
    flag: 'cadenas_q2', flagChoice: 'Offrir le cadenas collector',
    gift: 'Un cadenas à molette en laiton ?! Sans la clé ?! Le plus sûr du monde ! Je signe, je signe !',
    threat: 'Vous iriez chez Morteau ? Avec mes secrets ? Vous êtes plus parano que moi... Prouvez-le.',
    ko: 'Non. Je ne vous fais pas confiance. Je ne me fais pas confiance non plus. Au revoir.'
  });
  clientDialog('client_q3', 750000, {
    name: 'Mme Frigo', portrait: 'client3',
    intro: 'Vous avez trois minutes. Deux, maintenant. Le thermostat est à 4 °C. Je préfère.',
    obj1: 'Vos prestations serveur coûtent plus cher que celles de vos concurrents. Justifiez.',
    o1: ['« Techniciens en trottinette, zéro frais. Ça, c\'est bien. »',
      '« Nous, on répond au téléphone. Parfois. »',
      '« Parce que je suis plus grand qu\'eux ? »'],
    obj2: 'Mon serveur principal a pris feu hier. Vous trouvez ça drôle ?',
    o2: ['« Il a pris feu ? Ça, c\'est plutôt bon : il vous faut nous. »',
      '« Nous avons des extincteurs certifiés. Ça, c\'est bien. »',
      '« Ça tombe bien, vous êtes dans le surgelé. »'],
    hub: 'Elle ne cligne pas des yeux. Ça, c\'est bien... ou très mauvais. Comment conclure ?',
    honest: 'Vos chiffres sont... acceptables. C\'est le plus grand compliment que j\'aie fait depuis 1989.',
    signHonest: '« Ça, c\'est plutôt bon. » Signer les prestations',
    ruse: 'Le compte n\'y est pas. Contre une acheteuse pareille, il faut ruser fin.',
    bluffChoice: 'Bluff : « Les Glaces Pingouin ont signé »',
    bluff: 'Pingouin ? Mon concurrent ? Intéressant. Vous avez le bon de commande, je suppose ?',
    bluffFail: '« Je... je l\'ai oublié dans le congélateur. »',
    ppt: 'Un PowerPoint avec des flocons qui tombent et une banquise qui fond... Je... C\'est beau.',
    flag: 'thermos_q3', flagChoice: 'Offrir le thermos de chocolat chaud',
    gift: 'Du chocolat chaud ? Pour moi ? ...Personne ne m\'avait jamais... Je signe. Ne le dites à personne.',
    threat: 'Vous iriez chez Pingouin ? Je connais leurs prix. Et vous savez quoi ? Je connais les vôtres.',
    ko: 'Non. Sortez. Et refermez bien la porte, vous faites entrer la chaleur.'
  });
  clientDialog('client_q4', 1000000, {
    name: 'Jordan Pivot', portrait: 'client4',
    intro: 'Yo Fabrice ! Check ! Bienvenue chez Croquett.io, les croquettes pour chats en abonnement. On est une licorne.',
    obj1: 'Ton SaaS, il est disruptif ? Parce que nous, on disrupte même la pause café.',
    o1: ['« Tellement disruptif qu\'il marche. Ça, c\'est bien. »',
      '« Il est dans le cloud. Le vrai. Celui qui pleut. »',
      '« Disruptif ? C\'est remboursé par la Sécu ? »'],
    obj2: 'Et c\'est compatible avec mon frigo connecté ? Et ma trottinette électrique ?',
    o2: ['« Votre frigo commandera tout seul. Ça, c\'est plutôt bon. »',
      '« Votre trottinette ? Ça, c\'est bien. La mienne est manuelle. »',
      '« Compatible avec le Minitel, en tout cas. »'],
    hub: 'Il fait tourner sa casquette à l\'envers. Ça, c\'est plutôt bon signe, paraît-il.',
    honest: 'Tes chiffres sont trop stylés, Fabrice. Genre, vintage. Allez, on signe, on scale.',
    signHonest: '« Ça, c\'est bien. » Signer l\'abonnement SaaS',
    ruse: 'Le compte n\'y est pas. Face à un start-uppeur, il faut du bagout.',
    bluffChoice: 'Bluff : « Ronron.net a déjà signé »',
    bluff: 'Ronron.net ? Mon pire concurrent ? Ils ont levé combien ? Tu as leur pitch deck ?',
    bluffFail: '« Euh... ils l\'ont envoyé par fax. »',
    ppt: 'Une démo avec des chats qui dansent et des licornes en 3D ?! C\'est du génie ! On pivote vers toi !',
    flag: 'babyfoot_q4', flagChoice: 'Proposer une partie de baby-foot',
    gift: 'Un baby-foot ? Grave ! ...J\'ai gagné 10-0 ! T\'es nul, j\'adore. Allez, on signe, bro !',
    threat: 'Tu irais chez Ronron.net ? Attends... T\'es sérieux, là ? Genre, pas pour de faux ?',
    ko: 'Désolé, Fabrice, ça match pas. On reste en contact sur ICQ. Bisous.'
  });

  /* Q5 — le contrat du siècle : même structure, textes dramatiques */
  clientDialog('client_q5', 1500000, {
    name: 'M. de La Thune-Grasse', portrait: 'client5',
    intro: 'Entrez, jeune homme. Pardon : vieux jeune homme. Cigare ? Non, je suis au régime. Asseyez-vous.',
    obj1: 'Vous voulez me vendre TOUT votre catalogue. Messagerie, hébergement, serveurs, SaaS. Pourquoi tout ?',
    o1: ['« Parce que vous méritez tout, monsieur. Ça, c\'est bien. »',
      '« C\'est moins cher à la douzaine. »',
      '« Parce que je ne sais pas faire les additions séparées. »'],
    obj2: 'Mon Conseil d\'administration vient de se battre à coups de stylos. Pourquoi vous ferais-je confiance ?',
    o2: ['« Il se bat ? Ça, c\'est plutôt bon : il est vivant. »',
      '« J\'ai traversé 300 écrans pour vous voir. Ça, c\'est bien. »',
      '« Je ne sais pas. Moi-même, j\'hésite. »'],
    hub: 'Le PDG fait claquer ses bretelles. Le contrat du siècle est sur la table. Comment conclure ?',
    honest: 'Vos chiffres... sont superbes. Fabrice, vous me rappelez moi, en 1968. Le contrat du siècle est à vous.',
    signHonest: '« Ça, c\'est bien. » Signer le contrat du siècle',
    ruse: 'Le compte n\'y est pas. Pour le contrat du siècle, il faut la ruse du siècle.',
    bluffChoice: 'Bluff : « Le groupe Gros-Magot a déjà tout signé »',
    bluff: 'Gros-Magot ?! Mon beau-frère ? Il a signé AVANT moi ? Vous en êtes sûr, Fabrice ?',
    bluffFail: '« Euh... c\'est sa femme qui me l\'a dit. Au golf. »',
    ppt: 'Une démo avec des feux d\'artifice, l\'hymne national et mon portrait en pixels ? ...Je pleure. Je signe.',
    flag: 'cigare_q5', flagChoice: 'Offrir le cigare en chocolat',
    gift: 'Un cigare en chocolat ?! Le régime est sauf, l\'honneur aussi ! Fabrice, vous êtes un génie !',
    threat: 'Vous iriez chez Gros-Magot ? Mon beau-frère ? Vous avez du cran... ou de l\'inconscience.',
    ko: 'Non. Le contrat du siècle attendra le siècle prochain. Adieu, Fabrice.'
  });
  /* Q5 : Kévin, sauvé au Q1 et devenu assistant du PDG, offre un chemin supplémentaire */
  D.client_q5.nodes.ruse2.choices[2] = ch('C', 'Appeler Kévin, l\'assistant du PDG', 'kevin', null, { flag: 'kevin_ally' });
  // (l'abandon reste possible via B « Menacer » → « Ciller »)
  D.client_q5.nodes.kevin = ask('Kévin, assistant du PDG', 'intern', 'Monsieur le Président, ce monsieur m\'a sauvé de 491 tickets Jira. Trois fois. Il est honnête.', [
    ch('A', '« Ça, c\'est bien, Kévin. » Signer le contrat du siècle', null, { sale: k(1500000, 0.75), sfx: 'cash', cred: 10, clients: 1 })
  ]);
})();
