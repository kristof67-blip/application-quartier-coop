# Quartier Coop — la webapp des habitants

> Informer, relier et donner la parole à tout un quartier.

## 👉 Le site : [quartiercoop.fr](https://quartiercoop.fr)

**Quartier Coop** est le site d'information du quartier Coop, à Strasbourg. Il rassemble au même endroit ce qui était dispersé : événements, plats du jour, actualités, transports, démarches, sujets proposés par les habitants, marchés et fêtes à proximité.

Il est en ligne depuis le 3 décembre 2026. Il est gratuit, sans publicité et sans but lucratif. Aucun compte n'est nécessaire pour le lire, et il s'installe sur l'écran d'accueil d'un téléphone.

Ce dépôt contient le code du site.

## Pour qui ?

- **Les habitants** : savoir ce qui se passe près de chez soi, signaler un problème, soutenir les idées des voisins.
- **Les commerçants** : Le Bateau du Rhin, Le Block, Dékalé, la boulangerie… peuvent publier leur plat du jour (avec photo), leurs événements et leurs bons plans.
- **Les lieux culturels et de fabrication** : Kaleidoscoop (tiers lieu), galerie Kraemer, Les ateliers éclairés (fab lab, maker space, ateliers d'artistes) peuvent annoncer expositions, portes ouvertes et initiations.
- **Les institutions et associations** : la SPL des Deux Rives (réunions d'information, avancement des chantiers), l'élue de quartier (actualités, rendez-vous) et les associations de quartier (événements, réunions, appels à bénévoles) peuvent informer les habitants.

## Ce que propose le site

| Rubrique | Contenu |
|---|---|
| **Accueil** | Plats du jour, bons plans, prochains événements, élue de quartier, marchés et fêtes à proximité |
| **Agenda** | Événements des acteurs du quartier, filtrables par lieu |
| **Transports** | Passages prévus et en temps réel aux arrêts Starcoop, Capitainerie et Coopérative |
| **Paroles** | Sujets proposés par les habitants, bouton « Moi aussi », réponses entre habitants inscrits, relecture avant publication |
| **Plus** | Annuaire pratique, santé, démarches, déchets, actualités de la SPL des Deux Rives, confort de lecture, règles et mentions légales |
| **Espace pro** | Accès gratuit pour les acteurs du quartier : publier, modifier et supprimer ses plats, événements, actualités et bons plans |
| **Écran d'affichage** | Version paysage pour une télévision ou une vitrine, avec défilement automatique |
| **Langues** | Menus et boutons en français, anglais et allemand ; les publications restent dans la langue de leur auteur |

## Principes du projet

- **Accessible à tous** : grandes polices, contrastes forts, mots simples ; options « texte agrandi » et « contraste renforcé ».
- **Données personnelles minimales** : aucun compte n'est nécessaire pour lire ; pour répondre aux autres habitants, un compte (e-mail privé, pseudo public) est demandé et peut être supprimé en un clic ; pas de publicité, pas de revente de données. Responsable du traitement : Christophe Douniau.
- **Modération** : les sujets proposés par les habitants sont relus avant publication, en général sous 48 heures.
- **Référents par structure** : chaque acteur désigne un référent et un suppléant autorisés à publier, pour que le site reste vivant si une personne part.
- **Charte de contribution** : sont refusés les propos injurieux ou discriminatoires, les propos politiques et le prosélytisme politique, les données personnelles de tiers, la publicité extérieure au quartier et les informations non vérifiées.

## Contenu du dépôt

| Fichier ou dossier | Rôle |
|---|---|
| `index.html` | Le site complet, en une seule page |
| `worker.js` | Adresses directes `/transports` et `/agenda`, lues par Google (le contenu vient de `index.html`) |
| `config.js` | Adresse du projet Supabase et clé publique (jamais de clé secrète) |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Installation du site sur l'écran d'accueil |
| `fonts/` | Polices hébergées avec le site, sans appel à un tiers |
| `guides/` | Guides destinés aux acteurs du quartier et à l'administration |
| `horaires.json`, `scripts/horaires.py` | Passages prévus aux 3 arrêts, recalculés automatiquement toutes les 3 heures |
| `spl-actus.json`, `scripts/spl_actus.py` | Actualités de la SPL des Deux Rives, relevées chaque jour |
| `.github/workflows/` | Lancement automatique de ces deux mises à jour |
| `01-schema.sql` à `10-paroles-et-demandes.sql` | Structure de la base de données et règles de sécurité (voir `LISEZMOI.md`) |
| `supabase/` | Compléments de la base de données et fonctions automatiques |
| `wrangler.jsonc`, `.assetsignore` | Publication sur Cloudflare et liste des fichiers jamais publiés |

## Technique

- Site statique publié par Cloudflare : chaque modification de la branche `main` met le site à jour.
- Comptes et publications stockés chez Supabase, dans l'Union européenne (Francfort).
- Horaires issus des données ouvertes de la CTS.

## Contribuer

Toutes les bonnes volontés sont bienvenues, avec ou sans compétences techniques.

- **Vous avez une idée, un défaut à signaler, une fonction à demander ?** Ouvrez une [issue](../../issues) en décrivant simplement votre besoin.
- **Vous codez ?** Faites un *fork* du dépôt, proposez vos changements dans une branche, puis ouvrez une *pull request*. Elle sera relue avant d'être intégrée : la branche `main` n'est pas modifiable directement.
- **Vous représentez un commerce, un lieu, une association ou une institution ?** L'accès pour publier est gratuit : écrivez à hello@quartiercoop.fr.

## Licence

Le code est visible et chacun peut proposer des améliorations. En revanche, il n'est pas libre de réutilisation : pour créer un autre site à partir de celui-ci, l'accord écrit préalable de l'auteur est nécessaire (voir le fichier `LICENSE`). Le nom « Quartier Coop » et son logo sont réservés. En proposant une contribution, vous acceptez les conditions de l'article 3 de la licence.

## Contact

Christophe Douniau : hello@quartiercoop.fr

## Thèmes saisonniers

L'accueil change tout seul selon la date : Noël, hiver, Pâques (date calculée chaque année), printemps, 14 juillet, été, rentrée, automne et Halloween. Pour tester un thème sans attendre la date, ajouter `?saison=noel` (ou `hiver`, `paques`, `printemps`, `juillet`, `ete`, `rentree`, `automne`, `halloween`) à l'adresse du site. Les animations s'arrêtent avec le bouton « Animations de saison » du menu Plus, et par défaut sur les appareils réglés pour réduire les mouvements.
