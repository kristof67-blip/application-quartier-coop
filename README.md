# Quartier Coop — la webapp des habitants

> Informer, relier et donner la parole à tout un quartier.

**Quartier Coop** est un projet de site web et d'application mobile (webapp) pour les habitants, les commerçants, les lieux culturels et les institutions du quartier Coop. Elle rassemble au même endroit ce qui est aujourd'hui dispersé : événements, plats du jour, actualités, transports, sujets proposés par les habitants, marchés et fêtes à proximité.

**Simulation en ligne :** https://kristof67-blip.github.io/application-quartier-coop/

> ⚠️ **Ce dépôt contient une simulation, pas encore le site définitif.** Tous les contenus affichés (plats, dates, horaires, passages de transport, publications) sont **fictifs**. Rien de ce qui est saisi dans la simulation n'est enregistré : tout disparaît au rechargement de la page.

## Pour qui ?

- **Les habitants** : savoir ce qui se passe près de chez soi, signaler un problème, soutenir les idées des voisins.
- **Les commerçants** : Le Bateau du Rhin, Le Block, Dékalé, la boulangerie… publient leur plat du jour (avec photo), leurs événements et leurs bons plans.
- **Les lieux culturels et de fabrication** : Kaleidoscoop (tiers lieu), galerie Kraemer, Les ateliers éclairés (fab lab, maker space, ateliers d'artistes) annoncent expositions, portes ouvertes et initiations.
- **Les institutions et associations** : la SPL des Deux Rives (réunions d'information, avancement des chantiers), l'élue de quartier (actualités, rendez-vous) et les associations de quartier (événements, réunions, appels à bénévoles).

## Ce que montre la simulation

| Rubrique | Contenu |
|---|---|
| **Accueil** | Alertes, plats du jour en photo, bons plans, prochains événements, élue de quartier, marchés et fêtes à proximité |
| **Agenda** | Événements de tous les acteurs, filtrables par lieu |
| **Transports** | Prochains passages aux arrêts du quartier (données d'exemple) |
| **Paroles** | Sujets proposés par les habitants, bouton « Moi aussi », réponses entre habitants inscrits, modération |
| **Plus** | Ateliers éclairés, galerie Kraemer, avancement des projets, annuaire pratique, abonnements, confort de lecture, règles |
| **Espace annonceur** | Un profil par acteur (restaurateurs, commerces, lieux culturels, institutions, associations de quartier, modérateur) : publier, modifier, supprimer, voir les vues |
| **Écran d'affichage** | Version paysage pour projeter le site sur un écran ou une télévision, avec défilement automatique |
| **Langues** | Français, anglais, allemand (menus et boutons principaux) |

## Feuille de route

1. **Version 1 — démarrer simple** : agenda commun, plats du jour avec photos, actualités de l'élue, annuaire pratique.
2. **Version 2 — faire participer** : parole des habitants, transports en commun, galerie et ateliers éclairés, marchés et fêtes.
3. **Version 3 — faire vivre** : écran d'affichage dans les lieux du quartier, parcours d'art, mémoire du quartier, petites annonces et entraide.

**Prochaines étapes :** valider avec les acteurs pilotes, choisir l'outil de création de la version définitive, réserver le nom de domaine, désigner un modérateur.

## Principes du projet

- **Accessible à tous** : grandes polices, contrastes forts, mots simples ; options « texte agrandi » et « contraste renforcé ».
- **Données personnelles minimales** : aucun compte n'est nécessaire pour lire ; pour répondre aux autres habitants, un compte (e-mail privé, pseudo public) est demandé et peut être supprimé en un clic ; pas de publicité, pas de revente de données. *(Cadre RGPD à faire valider — responsable du traitement : [à désigner].)*
- **Modération** : les sujets proposés par les habitants sont relus par un modérateur désigné par le collectif avant publication *(délai : [à définir])*.
- **Référents par structure** : chaque acteur désigne un référent et un suppléant autorisés à publier, pour que le site reste vivant si une personne part.
- **Charte de contribution** : sont refusés les propos injurieux ou discriminatoires, les propos politiques et le prosélytisme politique, les données personnelles de tiers, la publicité extérieure au quartier et les informations non vérifiées.

## Contenu du dépôt

| Fichier | Rôle |
|---|---|
| `index.html` | La simulation complète (une seule page, sans installation) |
| `README.md` | Ce document |
| `schema.sql` | Structure de la base de données Supabase et règles de sécurité (à exécuter une fois dans Supabase) |
| `config.js` | Adresse du projet Supabase et clé publique (jamais de clé secrète) |
| `forum.sql` | Comptes habitants (pseudo), réponses sous les sujets, signalement d'abus, suppression de compte (à exécuter une fois dans Supabase) |
| `paroles.sql` | Désignation du modérateur et garde-fou contre les envois en masse (à exécuter une fois dans Supabase) |
| `transports.sql` | Liste des arrêts de transport (Starcoop, Capitainerie, Coopérative) pour la future version temps réel |
| `roles.sql` | Rôles (propriétaire, administrateur, modérateur, référent, suppléant), demandes d'accès pro, nomination d'administrateurs en double validation, publication au nom d'une structure, journal (à exécuter une fois dans Supabase) |
| `elue.sql` | Actualités de l'élue, de la SPL et des associations sur l'accueil, réponses officielles aux sujets des habitants (à exécuter après `roles.sql`) |
| `noms.sql` | Intitulés de structures modifiables par les administrateurs (code interne stable), pseudos « élu » réservés (à exécuter après `roles.sql`) |
| `equipes.sql` | Les référents désignent et retirent leurs suppléants depuis « Mon compte » (à exécuter après `roles.sql`) |
| `bonsplans.sql` | Rubrique « Bons plans » réservée aux restaurateurs et commerces : offres limitées dans le temps, indépendantes les unes des autres (à exécuter après `medias.sql`) |
| `medias.sql` | Photos et liens web (https) sur les événements et les actualités (à exécuter après `elue.sql`) |
| `scripts/horaires.py` | Calcule chaque jour les passages prévus aux 3 arrêts à partir des horaires ouverts de la CTS |
| `.github/workflows/horaires.yml` | Lance ce calcul automatiquement tous les jours et enregistre `horaires.json` |
| `horaires.json` | Passages prévus des 3 prochains jours (généré automatiquement) |
| `storage.sql` | Espace de stockage des photos de plats et ses règles (à exécuter une fois dans Supabase) |
| `comptes.sql` | Modèle pour relier chaque compte annonceur à sa structure |
| `test-connexion.html` | Page qui vérifie que le site parle bien à la base de données |

## Avancement technique

| Étape | Contenu | État |
|---|---|---|
| 1 | Base de données et règles de sécurité (`schema.sql`), test de connexion | Fait |
| 2 | Agenda et plats du jour lus dans la base | Fait |
| 3 | Connexion des annonceurs : publier, modifier, supprimer | Fait |
| 4 | Photos de plats (envoi, compression, stockage) | Fait |
| 5 | Paroles des habitants, soutiens, écran du modérateur | Fait |
| 5 bis | Échanges entre habitants : comptes, pseudos, réponses, signalement d'abus | Fait |
| 6a | Transports : passages prévus aux arrêts Starcoop, Capitainerie, Coopérative (horaires théoriques) | Fait |
| 6a bis | Rôles et administration : demandes d'accès pro, double validation des administrateurs, « publier au nom de », journal (`roles.sql`) | Fait (à tester) |
| 6a ter | Actualités et réponses officielles de l'élue, de la SPL et des associations (`elue.sql`) | Fait (à tester) |
| 6a quater | Renommer une structure sans perdre ses droits (`noms.sql`) | Fait (à tester) |
| 6a quinquies | Équipes : le référent désigne ses suppléants ; agenda : filtre « Associations de quartier » pour toute association (`equipes.sql`) | Fait (à tester) |
| 6a sexies | Photos et liens sur événements et actualités ; guide des accès pro dans « Plus » (`medias.sql`) | Fait (à tester) |
| 6a septies | Bons plans réservés aux restaurateurs et commerces, côte à côte sur l'accueil, 2 maximum par structure, 30 jours maximum (`bonsplans.sql`) | Fait (à tester) |
| 6b | Transports en temps réel (token CTS demandé) | En attente |
| 6c | Abonnements, écran d'affichage, langues | À venir |

Tant que `config.js` n'est pas complété, le site fonctionne en simulation avec des contenus fictifs. Une fois la base connectée, l'agenda et les plats du jour viennent de la base ; les autres rubriques restent des exemples jusqu'aux étapes suivantes.

## Tester la simulation

- **En ligne** : ouvrez le lien de la simulation ci-dessus, sur téléphone ou ordinateur.
- **En local** : téléchargez `index.html` et ouvrez-le dans un navigateur (Chrome, Firefox, Safari, Edge).

Pour essayer l'espace annonceur : touchez **« Espace pro »** dans le bandeau orange, choisissez un profil, puis publiez un plat ou un événement et retournez à l'accueil.

## Contribuer

Toutes les bonnes volontés sont bienvenues, avec ou sans compétences techniques.

- **Vous avez une idée, un défaut à signaler, une fonction à demander ?** Ouvrez une [issue](../../issues) en décrivant simplement votre besoin.
- **Vous codez ?** Faites un *fork* du dépôt, proposez vos changements dans une branche, puis ouvrez une *pull request*. Elle sera relue avant d'être intégrée : la branche `main` n'est pas modifiable directement.
- **Vous représentez un commerce, un lieu, une association ou une institution ?** Écrivez-nous pour devenir acteur pilote : hello@quartiercoop.fr.

## Limites connues de la simulation

- Les publications ne sont pas conservées (pas de base de données).
- Les profils annonceurs n'ont ni mot de passe ni validation : ce sera prévu dans la version définitive.
- Les horaires de transports et des marchés sont des données d'exemple ou à confirmer.
- La traduction ne couvre pas les contenus publiés par les acteurs.
- Les polices sont chargées depuis Google Fonts ; la version définitive devra les héberger elle-même pour limiter les échanges avec des tiers.

## Passage en ligne officielle

- Dans `config.js`, ajouter la ligne `LANCEMENT: true,` dans `window.QC_CONFIG` (après `SUPABASE_ANON_KEY`) : le bandeau « Version de test » disparaît de l'accueil.
- Supprimer `test-connexion.html` du dépôt.
- Polices : les fichiers `fraunces-600.woff2`, `dm-sans-400.woff2`, `dm-sans-600.woff2` et `dm-sans-700.woff2` se déposent dans un dossier `fonts/` à côté de `index.html` (aucun appel à Google). Sans ces fichiers, le site utilise des polices de remplacement du système.

## Licence

Le code est visible et chacun peut proposer des améliorations. En revanche, il n'est pas libre de réutilisation : pour créer un autre site à partir de celui-ci, l'accord écrit préalable de l'auteur est nécessaire (voir le fichier `LICENSE`). Le nom « Quartier Coop » et son logo sont réservés. En proposant une contribution, vous acceptez les conditions de l'article 3 de la licence.

## Contact

Christophe Douniau : hello@quartiercoop.fr

## Thèmes saisonniers

L'accueil change tout seul selon la date : Noël, hiver, Pâques (date calculée chaque année), printemps, 14 juillet, été, rentrée, automne et Halloween. Pour tester un thème sans attendre la date, ajouter `?saison=noel` (ou `hiver`, `paques`, `printemps`, `juillet`, `ete`, `rentree`, `automne`, `halloween`) à l'adresse du site. Les animations s'arrêtent avec le bouton « Animations de saison » du menu Plus, et par défaut sur les appareils réglés pour réduire les mouvements.

## Déploiement

À chaque fusion sur la branche `main`, Cloudflare (Worker `patient-bonus-c9d2`) republie automatiquement le site sur quartiercoop.fr. Les fichiers listés dans `.assetsignore` ne sont jamais publiés.
