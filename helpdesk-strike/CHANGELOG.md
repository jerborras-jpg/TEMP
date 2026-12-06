# HELPDESK STRIKE — historique des versions

The number is in the `VERSION` file; `tools/build.py` writes it into the game with the build date
(shown on the home screen and in the score email). Bump `VERSION` for every published release.

- **4.9** (06/12/2026) — Page d'accueil : musique de fond originale façon haut-parleur de PC des années 80 (son carré, arpèges rapides, en la mineur) et cliquetis du clavier pendant que le classement se tape. La musique d'avant reste pour le hangar et la victoire.
- **4.8** (06/12/2026) — Accueil : le PC prend le style des tout premiers PC de bureau (boîtier gris clair, sans marque) : écran avec panneau latéral et deux molettes, posé sur deux pieds ; unité centrale large avec aérations et deux lecteurs de disquettes 5¼ noirs (voyants rouges pendant la frappe) ; gros clavier avec pavé de fonctions et pavé numérique. Le record s'affiche sur l'écran.
- **4.7** (06/12/2026) — Page d'accueil : l'écran est posé sur une unité centrale de bureau des années 90 (deux lecteurs de disquettes, afficheur vert « TURBO 66 MHZ » ou votre record, voyants dont celui du disque dur qui clignote pendant la frappe) avec un clavier devant, dont les touches s'allument pendant que le texte se tape.
- **4.6** (06/12/2026) — Page d'accueil : le classement s'affiche sur l'écran d'un PC beige des années 90 (sans marque), texte vert phosphore sur fond vert, tapé en direct avec curseur clignotant, lignes de balayage et reflet du verre ; votre ligne en vidéo inversée.
- **4.5** (06/12/2026) — Martin et Francisco arrivent à 9h (l'horloge file de 7h46 à 8h59 pendant la tempête d'appels ; Doudou prend le premier appel). Fin de l'intro : Martin appelle El Director, qui entre dans le bureau (photo, costume, poing levé, projecteur, marche héroïque) : « Messieurs… que la Fibre soit avec vous ! » puis « Aujourd'hui, on ferme tous les tickets ! On abat des bugs. Tous au hangar ! ». Doudou répond avec un casque. Francisco a sa brosse à dents dans un gobelet sur son bureau. Badge « GILLIN » pour le stagiaire. Voix resynchronisées : chaque réplique part avec sa bulle (la précédente est coupée au lieu de s'empiler). RogerKool a lui aussi sa photo ; visages de Doudou, du stagiaire et d'El Director recentrés. Correctif : les animations de l'intro (paroles, gorgées, décroché) suivent l'horloge de l'intro.
- **4.4** (06/12/2026) — Intro : les vrais visages de l'équipe (photos, avec leur accord) sur des corps cartoon : Martin, Doudou, Dub's, Francisco et le stagiaire. Les lunettes de protection tombent toujours sur les visages à la fin.
- **4.3** (06/12/2026) — Intro : avatars redessinés d'après les photos de l'équipe (Martin, Doudou, RogerKool, Dub's, le stagiaire) ; nouveau bureau et avatar pour Francisco (boucles blondes, lunettes rondes, costume).
- **4.2** (06/12/2026) — Classement en ligne activé : les scores sont envoyés à la feuille Google « HELPDESK STRIKE - Scores » (script Apps Script déployé). Plus aucun score n'est gardé sur l'appareil.
- **4.1.2** (06/12/2026) — Le classement reste sur la feuille Google (server/scores.gs) : l'option Cloudflare et sa page d'administration sont retirées. Dès que l'adresse du script Google est branchée, aucun score n'est gardé sur l'appareil.
- **4.1.1** (05/12/2026) — Intro : le chef s'appelle Martin (« MARTIN — chef d'équipe · café XXL », sous-titre « Martin, le chef, et le stagiaire. ») ; le stagiaire reste « STAGIAIRE ».
- **4.1** (05/12/2026) — Dub's devient une mobylette volante (bleue, « 103 », phare rond, guidon, selle, pot qui fume). Nouveau serveur de classement sans Google (Cloudflare Workers + D1, même anti-triche) avec page d'administration ; avec un serveur en ligne, aucun score n'est plus gardé sur l'appareil.
- **4.0** (05/12/2026) — 10 nouveaux niveaux, de plus en plus difficiles (21 au total) : salle serveur, reprographie, baie de brassage, salle de visio, atelier de déploiement, cloud, serveur de messagerie, cellule de crise, clôture de la paie et, en final, le data center central face au Bug Originel. Classement en ligne étendu aux 21 niveaux.
- **3.4.3** (05/12/2026) — Intro : « La Cheffe » devient « Le Chef » (cheveux courts, cravate, voix plus grave).
- **3.4.2** (05/12/2026) — Intro : à 7h43 Doudou est seul au poste, puis arrivent RogerKool (avec un café), Dub's (en coup de vent), la cheffe et le stagiaire.
- **3.4.1** (05/12/2026) — Intro : les appels commencent dès 7h45 (ouverture à 7h43, panique générale à 7h48).
- **3.4** (05/12/2026) — Intro animée « Lundi, 7h43 » avant le hangar : 5 informaticiens débordés par les téléphones, voix, sonneries, musique, compteur de tickets jusqu'à 999+, bug géant, puis départ au combat (bouton « ⏭ Passer l'intro »).
- **3.3.1** (05/12/2026) — El Director escorté par 4 satellites qui tournoient autour de lui et interceptent les tirs ennemis.
- **3.3** (05/12/2026) — Nouvel avion « RogerKool » (multirôle de soutien 2024, serviable : attire les bonus vers lui).
- **3.2** (05/12/2026) — 7 avions au choix dans le hangar (El Director, Martino, Dub's, Doudou, Francisco, Wi-Fly, Rooky), arme défensive GLPI (« Ouvrez un ticket, s'il vous plaît »), défilement qui accélère et son qui monte à l'approche du boss.
- **3.1** (05/12/2026) — Panique avant le boss : téléphones qui sonnent, usagers qui crient (voix de synthèse), répliques par niveau. Numéro de version affiché sur l'écran d'accueil.
- **3.0** (05/12/2026) — Classement mensuel en ligne contrôlé par le serveur (Google Sheets), anti-triche, noms réservés.
- **2.1** (05/12/2026) — Tableau des scores (10 meilleures parties), jeu fermé pendant les heures de bureau.
- **2.0** (05/12/2026) — 11 niveaux, saisie du nom, envoi du score par e-mail.
- **1.0** (05/12/2026) — Niveau 1 et son boss, bruitages et musique.
