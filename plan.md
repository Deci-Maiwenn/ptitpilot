# P’titPilot — Version 1 des transmissions

## Découverte

### Ce qu’on construit maintenant

Une professionnelle ouvre la fiche d’un enfant, consigne son accueil puis ajoute les événements de la journée. À la relève ou au départ, elle retrouve ces informations, avec leurs heures, sur la même fiche.

- **Accueil** — Heure d’arrivée, sommeil et dernier repas signalés par la famille, état général avec une réponse rapide « R.A.S. » et un champ de précision. L’heure et la quantité du dernier repas restent facultatives, notamment pour les bébés.
- **Journée** — Activité avec une anecdote, sieste avec heures d’endormissement et de réveil, repas, goûter ou note « Santé / infos supplémentaires ».
- **Consultation** — Résumé de l’accueil et liste des événements dans l’ordre de la journée.

### Ce qu’on garde pour plus tard

La recherche d’activités, la gestion administrative des départs, l’accès des familles, les comptes et les droits des équipes, ainsi que le partage entre appareils.

### Choix validés

- Une fiche correspond à un enfant et à une date. La date du jour est proposée à l’ouverture.
- L’équipe peut relire et corriger une saisie si un horaire ou une information a été noté par erreur.
- Le prototype utilise des profils fictifs. Chaque appareil conserve ses propres saisies de démonstration.

## Écrans

| Écran | Ce qu’on y fait |
|---|---|
| Enfants de la section | Choisir le profil fictif et ouvrir sa fiche pour la date voulue. |
| Fiche de la journée | Renseigner l’accueil, consulter le résumé et retrouver les notes par heure. |
| Saisie d’un événement | Choisir une catégorie, remplir les champs correspondants et enregistrer. L’entrée apparaît dans la fiche. |

## Approche technique

L’application sera une page dédiée dans le même dépôt et sur le même projet Vercel. Elle utilisera HTML, CSS et JavaScript dans le navigateur. Les saisies de démonstration seront conservées dans le stockage local du navigateur pour pouvoir les retrouver après un rechargement. Elles resteront propres à l’appareil et à l’adresse web utilisés. Une mention visible indiquera d’utiliser uniquement des données fictives.

## Difficulté et besoins

**Difficulté moyenne.** La principale difficulté est de proposer des champs adaptés à chaque type de note, puis de retrouver la bonne fiche et les bons horaires sans mélanger les enfants ou les journées.

Pour la démonstration locale, aucun compte ni service supplémentaire n’est nécessaire. GitHub et Vercel seront réutilisés pour la mise en ligne. Le parcours et la conservation des saisies sur l’appareil ont été validés avant la construction.

## Étapes et contrôles

| Étape | Travail | Contrôle |
|---|---|---|
| 1 | Afficher les profils fictifs et ouvrir une fiche à une date donnée. | Ouvrir deux fiches à 375 px de large et vérifier que le nom et la date restent visibles. |
| 2 | Enregistrer l’accueil. | Saisir une arrivée à 8 h 15, choisir « R.A.S. », puis essayer un dernier repas à 7 h 15 de 150 mL. Vérifier que les détails restent facultatifs. |
| 3 | Ajouter les événements de la journée et les relire par heure. | Tester une activité avec anecdote, une sieste de 13 h à 14 h 20, un repas, un goûter et une note complémentaire. Vérifier qu’une heure de réveil antérieure à l’endormissement est refusée. |
| 4 | Conserver les saisies de démonstration et permettre la correction. | Recharger la page, retrouver les notes, modifier un horaire et vérifier que les autres fiches restent distinctes. |
| 5 | Relier la page d’accueil à l’application et contrôler le parcours complet. | Depuis la page d’accueil, ouvrir l’application sur une largeur de 375 px, enregistrer l’accueil et deux notes, puis les retrouver pour préparer le départ. Refaire le contrôle sur l’aperçu Vercel avant toute mise en ligne publique. |

## Vérification du chapitre 7

FLAG-A1-4-42230d2

Les étapes 1 à 4 passaient dans Edge à 375 px à ce stade : sélection du profil et de la date, accueil avec dernier repas, cinq catégories de transmission, contrôle des heures de sieste, modification d’une note et conservation après rechargement. Les fiches restent distinctes entre enfants et dates. L’étape 5 a depuis été vérifiée sur l’aperçu Vercel (chapitre 10).

[Capture de l’application à 375 px](preuves/jour-3-transmissions-375.png)

## Ajustement après le premier essai

La vue de section affiche désormais tous les enfants et les catégories renseignées pour la date sélectionnée. L’accueil, l’ajout d’une note et l’ouverture de la fiche sont accessibles depuis chaque ligne. Les événements facultatifs restent signalés par un tiret quand aucune note n’a été saisie.

Après vérification, l’équipe peut marquer la fiche comme relue. Une nouvelle saisie ou une correction retire ce statut pour qu’elle soit vérifiée de nouveau avant le départ. Testé en local à 375 px : la relecture est conservée après rechargement et reste propre à chaque enfant et chaque date.

### Essais de la porteuse du projet

| Situation | Résultat observé |
|---|---|
| Passer d’un enfant à l’autre après une saisie | Chaque note reste sur la bonne fiche. |
| Corriger une note sur une fiche relue | La fiche concernée repasse au statut « À relire ». |
| Changer de fiche avec une note non enregistrée | La démo demande de confirmer la sortie sans enregistrer ou d’annuler le changement de fiche. |

## E1 — Test à plusieurs agents

| Relecture indépendante | Signalements |
|---|---:|
| Stockage et fiabilité des saisies | 3 |
| Parcours de l’équipe | 4 |
| Accessibilité et usage mobile | 4 |

Six comportements distincts ont été reproduits dans Edge. Deux signalements sur la perte entre onglets et deux sur l’absence de contexte dans l’action rapide décrivaient les mêmes défauts. La capture du chapitre 7 documente volontairement la version de ce chapitre.

Le défaut qui avait échappé au premier essai était la perte de données entre onglets : chaque onglet écrivait sa propre copie des fiches, même si une autre saisie avait été enregistrée depuis l’ouverture de la page.

| Défaut corrigé | Vérification après correction | Commit |
|---|---|---|
| Une saisie pouvait effacer le contenu enregistré par un autre onglet. | Dans Edge, deux onglets ajoutent une note simultanément sur la même fiche. Les deux notes restent présentes, ainsi qu’une saisie sur une autre fiche. | `2d49cd4` |
| Cliquer sur « Ajouter une note » pendant une modification pouvait remplacer la note ouverte. | Ouvrir la modification d’une note puis choisir « Ajouter une note » pour le même enfant. Enregistrer et vérifier que la note initiale et la nouvelle sont présentes. | `d67ff05` |

### Plus tard

- Conserver le statut « Relue » lors d’un enregistrement à l’identique.
- Demander un détail lorsque l’accueil est marqué « À préciser ».
- Aligner le contrôle de la durée d’une sieste et le message affiché quand les deux heures sont identiques.
- Rappeler l’enfant et la date dans le formulaire ouvert par une action rapide.
- Vérifier la protection du brouillon lors d’un retour à l’accueil ou d’un rechargement, puis la visibilité et l’annonce du résultat de l’enregistrement sur téléphone.

## Chapitre 9 — Finitions

1. Le nom de l’enfant et la date sont visibles dans chacun des deux formulaires.
2. Les confirmations et les erreurs apparaissent près de la saisie concernée, dans une zone annoncée par les lecteurs d’écran.
3. Un état général « À préciser » demande un détail. Une sieste demande une heure de réveil strictement postérieure à l’heure d’endormissement.
4. Enregistrer une fiche à l’identique conserve son statut « Relue ». Une modification réelle la remet « À relire ».
5. Le navigateur protège le brouillon en cas de rechargement ou de départ de la page. La protection est retirée après l’enregistrement.

Vérifié en local avec Edge à 375 px : contextes visibles, validations, confirmation près de la saisie, maintien de la relecture et protection d’un brouillon. Les deux scénarios de perte de données du chapitre 8 passent encore. L’annonce réelle par un lecteur d’écran reste à vérifier.

## Chapitre 10 — Aperçu Vercel

La branche `codex/apercu-transmissions` a déclenché un déploiement **Preview** sur Vercel. Le commit `4385950` est marqué **Ready**. [Voir la démo de test](https://ptitpilot-git-codex-apercu-transmissions-ptit-pilot.vercel.app/transmissions.html).

Vérification en ligne à 375 px : ouvrir la démo depuis le pied de la page d’accueil, enregistrer l’arrivée d’Alma à 8 h 15, une anecdote à 10 h 05 et une sieste de 13 h à 14 h 20. Marquer la fiche comme relue, recharger et retrouver les saisies ainsi que le statut. Aucun débordement horizontal ni erreur console pendant ce parcours. L’adresse de production affiche encore la page d’accueil précédente.

### C1 — Deux journaux à diagnostiquer

| Journal | La construction a-t-elle réussi ? | Cause de l’échec | Réglage à corriger |
|---|---|---|---|
| A | Oui. Vite a terminé la construction. Le déploiement échoue ensuite. | Vercel cherche le résultat dans `public`, mais cette application Vite produit normalement ses fichiers dans `dist`. | Dans **Output Directory**, utiliser `dist`, ou le répertoire de sortie réellement configuré dans Vite. |
| B | Non. La commande s’arrête avant de construire des fichiers. | Le projet ne définit pas de script `build`, alors que Vercel lance `npm run build`. | Pour un site statique comme P’titPilot, conserver le préréglage **Other** et retirer la commande de construction forcée. Si une construction est nécessaire, utiliser la commande qui existe réellement dans le projet. |
