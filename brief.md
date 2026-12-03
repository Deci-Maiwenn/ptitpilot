# Brief — page d'accueil de P’tit’Pilot

## Contexte
P’tit’Pilot est un logiciel professionnel en ligne, accessible par abonnement, destiné aux établissements d'accueil du jeune enfant (EAJE), notamment aux crèches et micro-crèches.

Il centralise les transmissions et le suivi quotidien des enfants, facilite l'enregistrement des arrivées et des départs et aide les professionnelles à trouver des activités adaptées à leur groupe et au matériel disponible.

Le produit n'existe pas encore : cette page présente le concept et permet de récolter des adresses e-mail de personnes intéressées par son lancement.

## Cible
Des professionnelles de la petite enfance et des directions de crèches et micro-crèches.

Les professionnelles utiliseront principalement le logiciel directement dans leur section, sur une tablette ou un smartphone, au cours de leur journée de travail.

Elles ont peu de temps à consacrer à l'informatique. L'interface doit donc être simple, intuitive, rapide à comprendre et à utiliser. Les informations doivent être faciles à retrouver et les fonctionnalités évidentes.

Les directions doivent également comprendre rapidement l'intérêt du logiciel pour leur établissement et leurs équipes.

## Objectif
Une seule action : cliquer sur « Être informé du lancement ».

Tous les boutons de la page mènent à la section d'id "liste-attente", placée en bas de page. Pour l'instant, cette section contient seulement la phrase « Inscription bientôt disponible ».

## Contenu
Utilise le texte de contenu.md, à la lettre, dans l'ordre des sections.

Ne réécris rien, ne reformule rien et n'ajoute aucune phrase.

La page doit présenter les deux dimensions principales de P’tit’Pilot :
- Les transmissions et le suivi quotidien des enfants.
- La recherche et la préparation d'activités adaptées aux envies, à l'état des enfants et au matériel disponible.

## Technique
- Deux fichiers seulement : index.html et style.css, à la racine.
- HTML et CSS simples.
- Aucun framework, aucune dépendance, aucun fichier package.json, aucune étape de construction.
- Pensé d'abord pour un écran de téléphone (375 px de large), puis adapté aux écrans larges.
- Balises sémantiques : header, main, section, footer.
- Police du système, pas de police téléchargée.
- Navigation fluide vers la section d'inscription avec les boutons de la page.
- Code propre, structuré, lisible et facile à modifier pour une débutante.

## Style
Un univers visuel doux, moderne et professionnel, qui inspire confiance aux directions et aux équipes de crèche.

- Fond ivoire ou blanc cassé.
- Vert sauge comme couleur principale, accompagné de nuances de beige et de gris chaud.
- Texte foncé avec un contraste suffisant pour garantir une excellente lisibilité.
- Boutons avec une couleur d'accent bien visible, suffisamment grands pour être facilement utilisés sur smartphone et tablette.
- Typographie simple, moderne et confortable à lire, sans police téléchargée.
- Coins légèrement arrondis et formes discrètes pour apporter de la douceur, sans multiplier les effets décoratifs.
- Sections aérées, avec une hiérarchie visuelle claire et une navigation intuitive.
- Apparence d'un véritable logiciel SaaS professionnel, avec une identité chaleureuse et humaine.
- Design responsive, pensé d'abord pour les smartphones, puis adapté aux écrans plus larges.
- Éviter les codes visuels trop enfantins : pas de couleurs criardes, de dessins de bébés, de jouets ou de personnages cartoon.
- Ne pas surcharger la page : chaque élément doit faciliter la compréhension du projet et donner envie de découvrir P’tit’Pilot.

Les couleurs définitives et l'identité visuelle pourront être ajustées ultérieurement.

Interdits

- Aucun texte inventé : ni avis client, ni chiffre, ni témoignage fictif, ni fonctionnalité non prévue.
- Aucune image ou ressource chargée depuis un autre site.
- Aucun « Lorem ipsum ».
- Aucun mot de passe ni clé API dans les fichiers.
- Ne pas présenter P’tit’Pilot comme un logiciel déjà commercialisé ou utilisé par des établissements.
- Ne pas ajouter de formulaire fonctionnel : la section d'inscription reste provisoirement limitée à la phrase « Inscription bientôt disponible ».
## Identité
- Univers visuel : doux, moderne et professionnel. L'identité doit inspirer confiance aux directions et aux équipes de crèche, tout en conservant une touche chaleureuse et accessible.
- Couleurs principales :
  - Vert sauge profond : #526D5B.
  - Vert sauge clair : #A9B9A5.
  - Ivoire : #F4F0E7.
  - Beige doux : #C9B69C.
  - Texte foncé : #303A33.
- Ces couleurs sont définies une seule fois sous forme de variables CSS dans `:root`, puis réutilisées partout. Les nuances peuvent être utilisées pour créer une hiérarchie visuelle harmonieuse. Éviter d'introduire des couleurs criardes ou trop saturées.
- Fond principal : ivoire ou blanc cassé. Les textes doivent rester foncés et parfaitement lisibles.
- Police : `system-ui`, pour l'ensemble du site. Privilégier une typographie moderne, simple et confortable à lire.
- Logo : le nom « P’titPilot », accompagné d'un petit avion en papier stylisé. Le symbole doit être minimaliste, doux et facilement reconnaissable. Il évoque l'idée de guider, d'accompagner et d'aider les professionnelles à garder le cap dans leur quotidien.
- Le logo doit rester lisible sur fond clair et pouvoir être utilisé seul comme icône d'application.
- Icône d'onglet : `favicon.svg`, reprenant le petit avion en papier du logo dans une version simplifiée, sur un fond vert sauge.
- Style graphique : formes légèrement arrondies, espacements généreux et éléments discrets. L'ensemble doit évoquer un logiciel SaaS fiable et intuitif, sans perdre sa dimension humaine.
- Éviter les codes visuels trop enfantins : pas de dessins de bébés, de jouets, de personnages cartoon ou de couleurs criardes.