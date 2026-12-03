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

Les étapes 1 à 4 passent dans Edge à 375 px : sélection du profil et de la date, accueil avec dernier repas, cinq catégories de transmission, contrôle des heures de sieste, modification d’une note et conservation après rechargement. Les fiches restent distinctes entre enfants et dates. Le lien dans le pied de page ouvre la démo en local. L’étape 5 reste à confirmer sur l’aperçu Vercel.

[Capture de l’application à 375 px](preuves/jour-3-transmissions-375.png)

## Ajustement après le premier essai

La vue de section affiche désormais tous les enfants et les catégories renseignées pour la date sélectionnée. L’accueil, l’ajout d’une note et l’ouverture de la fiche sont accessibles depuis chaque ligne. Les événements facultatifs restent signalés par un tiret quand aucune note n’a été saisie.

Après vérification, l’équipe peut marquer la fiche comme relue. Une nouvelle saisie ou une correction retire ce statut pour qu’elle soit vérifiée de nouveau avant le départ. Testé en local à 375 px : la relecture est conservée après rechargement et reste propre à chaque enfant et chaque date.
