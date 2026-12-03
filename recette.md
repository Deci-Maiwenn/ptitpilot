# Recette du jour 2 — P’titPilot

## Retouches

| Où | Défaut constaté | Correction contrôlée | Gravité | Commit |
|---|---|---|---|---|
| En-tête et haut de page | Le titre affiche le nom du produit et les boutons annoncent des actions différentes. | La promesse passe dans le titre principal. Les quatre liens d’inscription et le bouton du formulaire portent le même libellé. | Majeure | `d622a8d` |
| Formulaire | Le nom accessible annonce une inscription à venir. Le champ n’indique pas son usage pour l’autoremplissage. | La section est nommée « Liste d’attente ». Le champ propose l’autoremplissage de l’adresse et est relié à la mention d’information. | Majeure | `3f070ae` |
| Sources et mention sous le formulaire | Les textes mesurent respectivement 14,4 px et 13,6 px avec les réglages par défaut. | Les deux blocs passent à 16 px. L’adresse de contact peut revenir à la ligne sur petit écran. | Moyenne | `62cc7d7` |

La preuve sur l’expérience en crèche a aussi été harmonisée. Le site et le texte de préparation indiquaient des durées différentes. La page conserve l’expérience de terrain et les liens vers les deux sources publiques.

## Contrôle mobile

Test dans Edge, fenêtre simulée de 375 × 812 px.

| Contrôle | Résultat |
|---|---|
| Largeur | Aucun débordement horizontal dans la fenêtre testée. |
| Texte | Les paragraphes du contenu mesurent au moins 16 px. |
| Titre | La promesse tient sur deux lignes, sans mot coupé. |
| Bouton visible | Le bas du bouton principal se trouve à 467 px du haut de la fenêtre. |
| Cible tactile | Le bouton principal mesure 55 px de haut et occupe toute la largeur de sa colonne. |
| Étapes | Les trois étapes s’affichent en une colonne. |

[Haut de page à 375 px](preuves/b5-accueil/375x812.png) · [Section prix à 375 px](preuves/b5-tarif/375x812.png) · [Identité dans le brief](brief.md#identité)

Le test sur un téléphone en données mobiles reste à effectuer après déploiement.

## C1 — Le formulaire qui ne reçoit rien

| Défaut dans l’exercice | Conséquence | Correction |
|---|---|---|
| Le bouton est de type `button`. | Cliquer ne déclenche pas l’envoi du formulaire. | Utiliser `type="submit"`. |
| Le formulaire ne précise pas sa méthode. | Par défaut, le navigateur utilise GET. Formspree attend un POST pour recevoir l’inscription. | Ajouter `method="POST"`. |
| Le champ e-mail n’a pas de nom. | Le navigateur exclut ce champ des données transmises. | Ajouter `name="email"`. |

```html
<form action="https://formspree.io/f/moewaakw" method="POST">
  <label for="email">Votre e-mail</label>
  <input type="email" id="email" name="email" autocomplete="email" required>
  <button type="submit">Prévenez-moi du lancement</button>
</form>
```

Le champ de type `email` renseigne le clavier mobile et vérifie le format. `required` empêche un envoi vide. Contrôle local effectué avec un champ vide, `abc` et une adresse d’exemple. Les deux premières saisies ont été refusées par le navigateur et la dernière a passé la validation locale.

## D2 — L’information sur les données personnelles

Source : [Informer les personnes — CNIL](https://www.cnil.fr/fr/informer-les-personnes).

| Information attendue | Formulation pour P’titPilot |
|---|---|
| Finalité | Votre adresse e-mail sert uniquement à vous prévenir du lancement de P’titPilot. |
| Caractère obligatoire et conséquence | L’adresse e-mail est nécessaire pour s’inscrire à la liste d’attente. Sans adresse, vous ne recevrez pas le message de lancement. |
| Destinataires | La porteuse du projet consulte la liste. Formspree reçoit et conserve les adresses pour le compte du projet. |
| Exercice des droits | Pour demander l’accès à votre adresse, sa rectification ou sa suppression, écrivez à l’adresse de contact affichée sous le formulaire. |

La page affiche une mention courte sur la finalité et la suppression. Les formulations du tableau documentent le rendu D2.

## Contrôle avant publication

- [x] HTML, CSS et favicon à la racine, avec des chemins relatifs.
- [x] Titre d’onglet et description cohérents avec la page.
- [x] Les boutons de navigation ciblent la liste d’attente. Le bouton principal a été testé dans le navigateur.
- [x] Aucun avis client ni logo de client fictif. Le prix de 45 € HT par mois et par établissement est présenté comme une hypothèse.
- [x] `.env` et `.env.*` sont exclus par `.gitignore`.
- [x] Tester l’inscription depuis le site public. La confirmation Formspree s’est affichée et la notification par e-mail a été reçue, d’après le test effectué par la porteuse du projet.
- [ ] Vérifier la ligne dans le tableau de bord Formspree et joindre une capture avec l’adresse masquée.
- [x] Vérifier la page et l’image de partage sur le site public.
- [x] Ouvrir la page publique et utiliser le bouton d’inscription. Le champ e-mail est visible et la console ne signale ni erreur ni avertissement pendant ce contrôle.

## A2 — Mise en ligne et domaine

- Dépôt : [Deci-Maiwenn/ptitpilot](https://github.com/Deci-Maiwenn/ptitpilot).
- Vercel : [ptitpilot.vercel.app](https://ptitpilot.vercel.app/). La page a été vérifiée en HTTPS. Le premier déploiement de production vérifié est celui du commit `82c70e5`. L’envoi de ce commit sur GitHub a déclenché la publication.
- Domaine : `ptitpilot.xyz` est le nom pressenti. Réservation et configuration DNS à effectuer.
- DNS : consigner le type, le sous-domaine et la cible affichée par Vercel pour les entrées A et CNAME. Noter l’heure de modification.
- Preuves à ajouter après vérification : la ligne `FLAG-A2-<domaine>-<commit-sur-7-caractères>`, l’adresse Vercel et la capture de l’inscription Formspree.

## B6 — Contrôle de la page

| Contrôle | Résultat à ce stade |
|---|---|
| Adresse publique HTTPS sans avertissement | Vérifiée dans le navigateur. Essai sur téléphone à faire. |
| Titre identique à la promesse | Vérifié dans le HTML et dans le navigateur. |
| Sections de `contenu.md` | Présentes, avec une liste d’attente en complément. |
| Appels à l’action | Même libellé et liens vers la liste d’attente. |
| Inscription enregistrée dans Formspree | Confirmation affichée et notification reçue. Capture du tableau de bord à joindre. |
| Mention sur l’e-mail | Présente sous le formulaire. |
| Prix | 45 € HT par mois et par établissement. Hypothèse lisible en mode mobile. |
| Preuves | Expérience en crèche et sources publiques. Aucun avis client ajouté. |
| Onglet | Titre et favicon déclarés dans le HTML. |
| Titre, sous-titre et boutons | Relus. |

## Recette croisée

Testeur et modèle de téléphone à noter. Donner l’adresse au testeur sans explication et consigner ses réponses mot pour mot.

1. Après cinq secondes, que propose le site et à qui ?
2. Où as-tu hésité ou cherché quelque chose ?
3. Qu’est-ce qui fonctionne mal ou s’affiche mal ?
4. Qu’est-ce qui te manque pour laisser ton e-mail ?
5. Quel prix as-tu compris et qui le paierait ?

Les deux défauts prioritaires et les commits associés seront ajoutés après l’essai sur le téléphone du testeur.

## Aperçu de partage

[Carte P’titPilot, 1200 × 627 px](https://ptitpilot.vercel.app/partage.png). Image publique vérifiée et référencée par son URL absolue dans `og:image`. Le titre, la description et `og:url` sont aussi renseignés. Le contrôle dans le [Post Inspector de LinkedIn](https://www.linkedin.com/post-inspector/) reste à faire.
