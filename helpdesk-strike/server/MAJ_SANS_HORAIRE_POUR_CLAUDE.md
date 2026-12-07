# Mission pour Claude (avec Claude in Chrome) : retirer la limitation horaire du classement HELPDESK STRIKE

Tu pilotes mon navigateur Chrome avec l'extension Claude in Chrome. Je suis connecté à mon compte Google.
Objectif : modifier **une seule ligne** du script Apps Script de ma feuille « HELPDESK STRIKE - Scores »,
puis publier une **nouvelle version du même déploiement** (l'adresse du script ne doit pas changer).

## Règles
- Travaille dans un **nouvel onglet**. Ne touche à rien d'autre dans mon Google Drive.
- Ne modifie **que** la ligne indiquée. Ne supprime rien, ne crée pas de nouveau déploiement.
- Si Google demande une autorisation, **arrête-toi et demande-moi** de cliquer moi-même sur « Autoriser ».
- Si une étape ne ressemble pas à ce qui est décrit, décris-moi ce que tu vois avant de continuer.
  Interface en anglais : Déployer = Deploy, Gérer les déploiements = Manage deployments,
  Nouvelle version = New version, Modifier = Edit (icône crayon).

## Étapes
1. Ouvre **https://sheets.google.com** et ouvre la feuille **« HELPDESK STRIKE - Scores »**.
2. Menu **Extensions › Apps Script**. Un nouvel onglet s'ouvre sur le fichier `Code.gs`.
3. Dans `Code.gs`, trouve cette ligne (vers la ligne 49, Ctrl+F pour chercher `WORK_SLOTS`) :
   ```
   const WORK_SLOTS = [[8 * 60, 12 * 60], [13 * 60 + 30, 17 * 60 + 30]];
   ```
   et remplace-la exactement par :
   ```
   const WORK_SLOTS = [];
   ```
   (Si la ligne est déjà `const WORK_SLOTS = [];`, ne change rien et passe à l'étape 5.)
4. Enregistre (Ctrl+S ou icône disquette). Aucune erreur rouge ne doit apparaître.
5. Clique **Déployer › Gérer les déploiements**. Sélectionne le déploiement « Application Web » existant,
   clique l'icône **crayon (Modifier)**, choisis **Version : Nouvelle version**, puis clique **Déployer**.
   L'URL de l'application Web doit rester :
   `https://script.google.com/macros/s/AKfycbzqfbl1dRD1tcVd5pCm3_T1453O5N4yVJe3IGXZ6BaRSFmk4EuL9Jc3CP0P0fTqt32A3g/exec`
6. Vérification : ouvre cette URL dans un nouvel onglet. La page doit afficher un texte qui commence par
   `{"ok":true,"month":`.

## À la fin, dis-moi
- si la ligne a bien été remplacée ;
- le numéro de la nouvelle version du déploiement ;
- si l'URL est restée la même ;
- le résultat de la vérification de l'étape 6.
