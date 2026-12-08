# HELPDESK QUEST — historique des versions

Le numéro est dans `VERSION` ; `tools/build.py` l'écrit dans le jeu avec la date (écran d'accueil).

- **1.3** (08/12/2026) — Jetpack de dépannage et niveaux plus vivants.
  - **Jetpack de dépannage** : une bonbonne de fontaine à eau sous pression et deux ventilateurs de serveur. Posé à coup sûr
    dans plusieurs niveaux (zones hautes, raccourcis, secrets) et caché dans quelques tickets « ? ». En l'air, **garder SAUT
    appuyé** pour monter ou planer (poussée progressive). Jauge de 9 s sur la bonbonne, qui se recharge lentement au sol
    (1 s de poussée toutes les 3 s) : on peut l'utiliser souvent, mais pas voler sans arrêt. Plafond doux sous le bandeau.
    Il encaisse un coup à la place du technicien (comme une arme) puis tombe ; il disparaît à la fin du niveau et se coupe
    dans les arènes de boss. Vapeur sous les ventilateurs, souffle qui suit la poussée, « glouglou » quand la bonbonne est vide.
    Nouveau trophée **Vol de reconnaissance** : 5 s de poussée d'affilée sans toucher le sol.
  - **Nouveaux détails dans les 8 niveaux** (décor de fond, la difficulté ne change pas) : affiches et post-its d'humour
    de bureau, collègues en fond avec leurs bulles, écrans et néons qui clignotent, imprimante, voiture qui se gare,
    cartons qui tremblent, vapeur des cafés, affichage d'étage, slides, pigeons et antennes, LED et câbles en salle serveur.
    Éléments interactifs inoffensifs : distributeurs qu'on cogne (bonbon-bonus), lampe, radio, bouton d'appel, etc.
  - Tests : jetpack (montée réelle en gardant SAUT, jauge, recharge, bonbonne vide, perte au coup, coupé en arène, trophée)
    et un élément interactif par niveau.
- **1.2** (06/12/2026) — La tournée s'agrandit : 8 niveaux, mini-boss, carte, secrets, trophées, modes et générique.
  - **3 nouveaux niveaux** (8 au total, la salle serveur reste le dernier), chacun avec son décor et sa musique originale :
    4. **La cafétéria** : machines à café qui débordent (flaques qui glissent au sol), sol mouillé et plateaux glissants.
    5. **L'ascenseur de service** : premier niveau à **défilement vertical** (on grimpe la cage, cabines mobiles,
       la caméra ne fait que monter : tomber sous l'écran coûte une vie), « musique d'ascenseur » avec son « ding ».
    6. **La salle de réunion** : vidéoprojecteurs qui éblouissent (écran blanc, on ralentit), chaises à roulettes qui
       foncent, tableau « ordre du jour ».
  - **2 mini-boss** en arène fermée, barre de vie et dégâts d'armes plafonnés par le même pare-feu que le Bug Originel :
    l'**Imprimante Géante** (fin de l'entrepôt : rames en cloche, feuilles à deux hauteurs, « bourrage papier » qui la
    bloque) et le **Spam-o-Tron** (fin de la salle de réunion : rafales d'enveloppes, bonds avec onde de choc, renfort
    de spam). Thème musical « mini-boss » qui accélère.
  - **Carte de la tournée** entre les niveaux : plan du bâtiment en coupe (sous-sol, RDC, étages, toit, annexe),
    étapes faites / en cours / à venir, trajet animé avec la photo du technicien. **Progression sauvegardée** sur
    l'appareil : « Continuer » sur l'écran titre reprend au dernier niveau atteint (score, mode, technicien).
  - **Zones secrètes** : faux plafonds (dalle mal fixée à traverser d'un saut) et gaines techniques (faux cartons,
    faux murs) avec post-it, tasses +1 vie et armes ; un cache les masque tant qu'on n'y est pas entré.
  - **Nouveaux ennemis** : virus qui se dédouble quand on le touche, pop-up qui surgissent du sol ou des murs, rouleaux
    de câble qui roulent (on rebondit dessus, il faut une arme pour les arrêter).
  - **12 trophées** (« Zéro ticket en retard », « Pas une égratignure », « Fouineur des faux plafonds »…) avec
    notification à l'écran et page **Trophées** depuis l'écran titre (sauvegarde locale).
  - **2 modes de difficulté** au choix du technicien : **Stagiaire** (5 vies, ennemis 25 % plus lents) et **Expert**
    (3 vies) ; le classement et l'écran de fin indiquent le mode.
  - **Générique de fin** après le Bug Originel : l'équipe défile avec photos, surnoms et devises (Martin et El Director
    en tête), les « guest stars » (boss et bugs), puis le score final ; passable.
  - Intro mise à jour (8 sites sur la carte d'alerte et le tableau de la réunion).
  - Test Playwright étendu : nouveaux ennemis, zone secrète atteinte par un vrai saut, trophée notifié, parking
    traversé **sans invincibilité** par un robot qui calcule ses sauts (nacelles mobiles comprises, aucune chute),
    8 niveaux finis par le robot (ascenseur vertical compris), mini-boss battus, carte, générique, modes, classement,
    sauvegarde et « Continuer » après rechargement ; 303 vérifications.

- **1.1** (06/12/2026) — Intro animée, nouvelles armes, une musique par niveau.
  - **Intro animée** (canvas, 19 s) jouée à chaque nouvelle partie après le choix du technicien : le standard du support
    s'affole, la carte des 5 sites s'allume de pannes, le Bug Originel s'affiche sur l'écran géant et file vers la salle
    serveur avec ses bugs 404, réunion flash de l'équipe (Martin répartit les missions), El Director : « Que la Fibre soit
    avec toi ! », puis le technicien choisi part en courant vers l'open space. Bulles courtes, voix de synthèse fr-FR
    facultative (si le son est activé, coupée dès qu'on passe), musique originale. Bouton « ⏭ Passer », toucher l'écran,
    Entrée ou Espace pour passer.
  - **5 armes en plus du câble RJ45** (bouton ACTION ; icône et munitions dans le HUD ; ⇄ ou touche C pour changer
    quand on en a plusieurs ; on perd l'arme en main quand on prend un coup) :
    agrafeuse (rafales, courte portée, 60 agrafes), souris boomerang (part, revient, traverse les ennemis, 15 lancers),
    clé USB antivirus (rebondit au sol et nettoie jusqu'à 4 bugs, 8 clés), extincteur à mousse (jet continu de 7 s qui
    gèle et repousse les ennemis, efface les feuilles des imprimantes), et l'arme ultime rare « Mise à jour générale »
    (flash, tous les ennemis à l'écran disparaissent, usage unique). Tickets d'armes dans les niveaux 1 à 5,
    « Mise à jour générale » cachée sur le toit et dans l'arène du boss.
  - Équilibrage du boss : « pare-feu » qui plafonne les dégâts des armes (1 PV d'un coup puis 0,5 PV/s), mise à jour
    générale limitée à 1 PV ; la mousse le ralentit. Atouts conservés : fibre d'El Director qui traverse, café XXL de
    Martin qui donne le câble.
  - **Musique originale par niveau** (WebAudio) : open space entraînant, parking grave avec écho, entrepôt mécanique,
    toit aérien avec souffle du vent, salle serveur tendue (tic-tac des serveurs), thème du boss qui accélère quand il
    faiblit, thème de l'intro, du badge admin, jingles de fin de niveau et de mort. Ordonnanceur sur l'horloge audio
    (jingles compris), musique plus basse que les bruitages, coupée en pause et onglet caché, bouton son qui coupe tout.
  - Test Playwright enrichi : intro jouée et passée (tap, bouton, Entrée) puis jouée jusqu'au bout, chaque arme
    efficace, changement d'arme, perte au coup, thème musical de chaque niveau (hook `theme()`), 159 vérifications.

- **1.0** (06/12/2026) — Premier jeu de plateformes à défilement horizontal dans l'univers de HELPDESK STRIKE.
  - 5 niveaux de difficulté croissante, chacun avec sa musique originale (WebAudio) :
    1. **L'open space** : bugs 404, bureaux, cartons, premiers tickets.
    2. **Le parking** : souris sans fil qui sautent, câbles dénudés, nacelles mobiles au-dessus des trous.
    3. **L'entrepôt** : imprimantes qui crachent des feuilles, étagères, bugs qui ne tombent plus des bords.
    4. **Le toit** : enveloppes de spam volantes, trous plus larges, nacelles horizontales et verticales.
    5. **La salle serveur** : arène verrouillée et combat contre le **Bug Originel** (sauts avec onde de choc,
       paquets « 0x0 » lancés, appel de bugs 404 en renfort ; 6 coups sur la tête ou 18 câbles).
  - Tickets « ? » à cogner par en dessous : post-it, café (on grandit et on encaisse un coup), câble RJ45 (on peut lancer
    des connecteurs avec ACTION), badge admin (invincible 9 s), tasse « +1 vie », ticket à post-it multiples ; cartons
    cassables quand on est grand. 100 post-it = 1 vie.
  - Borne Wi-Fi à atteindre en fin de niveau (bonus temps), disquette de sauvegarde à mi-parcours, chrono par niveau.
  - 7 techniciens jouables avec leur photo et un atout chacun.
  - iPhone portrait et paysage (boutons ◀ ▶ SAUT ACTION, zones de sécurité), ordinateur (flèches/ZQSD, Espace, X/Maj, P).
  - Classement des 10 meilleures parties sur l'appareil, saisie du nom.
  - Test Playwright : iPhone 13 portrait et paysage, ordinateur ; un robot finit chaque niveau et bat le boss.
