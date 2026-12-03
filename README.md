# P’titPilot — démo des transmissions

P’titPilot présente les transmissions d’une journée en crèche, avec trois profils fictifs. L’équipe peut renseigner l’accueil, puis ajouter une activité, une sieste, un repas, un goûter ou une information complémentaire. Avant le départ, elle retrouve les notes dans l’ordre et indique quelles fiches ont été relues.

## Ouvrir la démo

Depuis la [page d’accueil](https://ptitpilot.vercel.app/), clique sur « Essayer la démo des transmissions » en bas de page.

Pour l’ouvrir sur ton poste Windows, ouvre PowerShell dans le dossier du projet et lance :

```powershell
Invoke-Item .\index.html
```

Le navigateur ouvre la page d’accueil. Clique sur le même lien pour accéder à la vue de section. Tu peux aussi ouvrir directement la démo avec `Invoke-Item .\transmissions.html`.

## Mise en ligne

Le dépôt GitHub `Deci-Maiwenn/ptitpilot` est relié au projet `ptitpilot` sur Vercel. Un envoi sur la branche `main` met à jour le site public. Une branche de travail déclenche un aperçu pour les essais.

Dans Vercel, le **Framework Preset** est **Other** et la racine est celle du dépôt. Le projet utilise directement ses fichiers HTML, CSS et JavaScript. Il ne demande ni commande de construction personnalisée, ni dossier de sortie personnalisé, ni variable d’environnement.

## Où sont les données ?

Les notes de démo sont conservées dans le navigateur qui les a saisies. Elles restent après un rechargement sur la même adresse, et chaque fiche correspond à un profil et à une date. L’aperçu Vercel, le site public et l’ouverture depuis un fichier local ont chacun leur propre espace de stockage. Utilise uniquement des profils et des informations fictifs.

Le formulaire de liste d’attente de la page d’accueil est distinct : il envoie l’adresse e-mail au formulaire Formspree configuré pour le projet.

## Demander une modification

| Si tu veux modifier… | Fichier à donner à l’agent |
|---|---|
| Le texte, l’ordre ou les champs d’un formulaire | `transmissions.html`. Pour changer la validation ou les données conservées avec le champ, donner également `transmissions.js`. |
| La présentation sur téléphone, les couleurs des états ou l’espacement | `transmissions.css`. Les couleurs partagées avec la page d’accueil sont définies dans `style.css`. |
| Le tri des notes, l’enregistrement ou le statut de relecture | `transmissions.js`. |

## Suite possible

1. Partager les transmissions entre les appareils de la section via un accès réservé aux équipes autorisées. Définir les droits, la protection des données et la durée de conservation avant toute utilisation avec des données réelles.
2. Ajouter un récapitulatif clair pour la relève et la transmission du soir.
3. Ajouter la recherche d’activités par âge, état du groupe et matériel disponible.
