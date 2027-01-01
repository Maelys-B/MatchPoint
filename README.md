# MatchPoint

> Le tennis, sous tous les angles.

Application déployée : **https://mymatchpoint.vercel.app**

## 1. Présentation

MatchPoint aide un fan de tennis à comprendre un joueur ou un match avant de le regarder : classement, fiche, forme de la saison et forces selon la surface (dur, terre battue, gazon).

- **Public visé** : fans de tennis et joueurs amateurs, qui consultent surtout sur mobile, avant ou pendant un match.
- **Ce qu'on peut faire** : suivre le classement ATP et WTA, lire la fiche d'un joueur, comparer deux joueurs, suivre les scores en direct d'un tournoi, consulter le calendrier et lire l'actualité.
- **Identité** : le site prend les couleurs du court du prochain Grand Chelem (Open d'Australie, Roland-Garros, Wimbledon, US Open). Le menu de thème, derrière l'icône palette, permet d'en choisir un autre.

### Parcours principal

1. J'arrive sur l'**accueil** : titre du jour, joueur du jour, défi du joueur mystère, match ou tournoi à l'affiche, top 3 ATP et WTA.
2. J'ouvre le **classement**, je bascule sur WTA ou je cherche un nom.
3. J'ouvre la **fiche** d'une joueuse : classement, bilan de la saison, forces par surface, prochain tournoi, et l'historique de la saison où chaque match ouvre sa feuille de match.
4. Je clique sur **« Comparer avec… »** et je choisis son adversaire.
5. La page **face-à-face** affiche leurs duels passés et leurs résultats par surface.

## 2. Stack technique

| Outil | Rôle |
| --- | --- |
| **Next.js 16** (App Router) | Pages rendues sur le serveur, routes dynamiques, `loading` / `error` / `not-found`, cache avec `"use cache"` et `cacheLife` (`cacheComponents` activé) |
| **TypeScript** | Réponses des API typées à partir de JSON réels (`lib/types/`) |
| **Tailwind CSS v4** | Mise en page mobile-first |
| **lucide-react** | Icônes |
| **Vercel** | Hébergement |

**Pourquoi Tailwind** : les classes sont mobile-first par nature. On écrit le mobile d'abord, puis on ajoute `md:` ou `lg:` pour les écrans plus larges. En production, seules les classes réellement utilisées sont générées, donc aucun CSS inutile n'est envoyé. Les 4 thèmes reposent sur trois variables CSS (`--brand`, `--brand-deep`, `--brand-soft`) que Tailwind expose comme couleurs (`bg-brand`…).

## 3. Lancement

Prérequis : Node.js 20 ou plus.

```bash
git clone https://github.com/Maelys-B/MatchPoint.git
cd MatchPoint
npm install
cp .env.exemple .env.local
npm run dev
```

Puis ouvrir http://localhost:3000.

### Variables d'environnement (`.env.local`)

| Variable | Rôle |
| --- | --- |
| `ACES_API_KEY` | Clé AcesAPI, utilisée pour le face-à-face et les résultats par surface. Créez un compte gratuit sur [acesapi.com](https://acesapi.com) pour obtenir la vôtre (500 crédits gratuits par mois). La page `/credits` affiche son solde à la demande. Ne la commitez jamais. |
| `USE_MOCKS` | `true` pour lancer **sans compte et sans appel réseau** : toutes les données viennent des fichiers JSON de `data/mocks/`, et aucun crédit AcesAPI n'est consommé. `false` pour utiliser les vraies API. |

Sur Vercel, `ACES_API_KEY` est ajoutée dans **Settings → Environment Variables**.

## 4. Architecture

Toute la logique d'API vit dans `lib/`. Les pages appellent des fonctions typées et restent des composants serveur. Les composants client (`"use client"`) sont réservés à ce qui a besoin du navigateur : la barre de navigation (page active), le menu de thème, la recherche, l'actualisation du direct, le bouton du solde des crédits et le jeu du joueur mystère.

### Routes

| Route | Page |
| --- | --- |
| `/` | Accueil |
| `/classement?circuit=atp` | Classement ATP ou WTA, avec recherche (`q`), filtres et pagination |
| `/joueurs/[id]?circuit=atp` | Fiche d'un joueur |
| `/tournois` | Calendrier de la saison et archives |
| `/tournois/[id]?circuit=atp&tour=…` | Tableau d'un tournoi, tour par tour, qualifications comprises |
| `/tournois/[id]/matchs/[matchId]` | Feuille de match, avec actualisation du direct |
| `/h2h?circuit=atp&joueur1=…&joueur2=…` | Face-à-face entre deux joueurs |
| `/actualites?circuit=…` | Actualités ESPN, filtrables par circuit |
| `/credits` | Crédits AcesAPI : solde de la clé à la demande et coût de chaque appel |
| `/mystere` | Le joueur mystère : un joueur du top 50 ATP ou WTA à deviner chaque jour, en 10 essais et 10 indices, avec l'historique des joueurs trouvés (gardé dans le navigateur) |
| `/api/surface` | Route serveur qui appelle AcesAPI sans exposer la clé au navigateur |
| `/api/credits` | Route serveur qui lit le solde AcesAPI de la clé, sans l'exposer |
| `/api/mystere` | Route serveur du jeu : reçoit les essais, renvoie les indices débloqués et ne donne la réponse qu'en fin de partie |
| `/api/mystere/portrait` | Photo du joueur du jour, servie par le serveur pour que son adresse ne trahisse pas la réponse |

Les pages dynamiques ont leurs fichiers `loading.tsx`, `error.tsx` et `not-found.tsx`.

### Dossiers

```
app/                  routes ; chaque page a ses composants dans _components/ et ses fonctions dans _lib/
components/           composants partagés : Header, TennisNav, ThemeMenu, Footer, Portrait, AutoRefresh…
lib/
  espn.ts             appels ESPN typés et mis en cache
  acesapi.ts          appels AcesAPI et lecture du solde (clé lue côté serveur uniquement)
  mocks.ts            lecture des données simulées (USE_MOCKS)
  slams.ts            dates des Grands Chelems et compte à rebours
  theme.ts            thèmes et choix automatique selon la date
  params.ts           lecture et validation des paramètres d'URL
  types/              types des réponses ESPN et AcesAPI
  data/               données saisies à la main (pays, surfaces des tournois)
data/mocks/           réponses réelles enregistrées, pour le mode USE_MOCKS
```

### Données saisies à la main

ESPN ne donne pas la surface des tournois. `lib/data/tournaments.ts` la retrouve à partir de mots-clés du nom du tournoi (« Roland Garros », « Wimbledon », « Madrid »…). Cette liste a été recoupée avec le calendrier ATP. Les autres tournois s'affichent sans badge de surface.

## 5. API

| API | Endpoint | Utilisé pour |
| --- | --- | --- |
| ESPN (site) | `site.api.espn.com/apis/site/v2/sports/tennis/{atp\|wta}/rankings` | Classements |
| ESPN (core) | `…/leagues/{atp\|wta}/rankings`, puis `…/tennis/athletes/{id}` pour chaque joueur | Classement de secours, quand le classement habituel est vide |
| ESPN (site) | `…/{atp\|wta}/scoreboard` (avec ou sans `?dates=`) | Tournois en cours, calendrier, tableaux, scores en direct |
| ESPN (site) | `…/{atp\|wta}/news` | Actualités |
| ESPN (core) | `sports.core.api.espn.com/v2/sports/tennis/leagues/{atp\|wta}/athletes/{id}` | Fiche joueur |
| ESPN (core) | `…/seasons/{année}/types/2/athletes/{id}/statistics` | Statistiques de la saison |
| ESPN (core) | `…/seasons/{année}/athletes/{id}/eventlog` | Historique des matchs de la saison |
| ESPN (core) | `…/events/{id}` | Détail d'un tournoi |
| ESPN (page web) | `www.espn.com/tennis/bracket/_/year/{année}/tournamentId/{id}/type/{1\|2}` | Place de chaque match dans le tirage |
| ESPN (recherche) | `site.web.api.espn.com/apis/common/v3/search?type=player&sport=tennis` | Recherche de joueurs |
| AcesAPI | `POST mcp.acesapi.com/v1/get_head_to_head` | Face-à-face |
| AcesAPI | `POST mcp.acesapi.com/v1/get_surface_splits` | Résultats par surface |
| AcesAPI | `POST mcp.acesapi.com/v1/get_data_status` | Solde de la clé, lu dans l'en-tête `X-Credits-Remaining` (1 crédit, seulement au clic) |

**Quand ESPN ne suffit pas**
- **Classement vide** : en début d'année, ESPN peut renvoyer un classement sans joueurs. Le site reprend alors le dernier classement publié, reconstitué joueur par joueur, et revérifie environ toutes les heures.
- **Tirage d'un tournoi** : l'API donne les matchs, mais pas quel match mène à quel autre. Leur place est lue dans la page web du tableau, seulement quand des adversaires ne sont pas encore connus. Si cette page est indisponible, change de format ou contredit les matchs, le tour s'affiche en liste, sans traits, plutôt qu'avec des liens devinés.
- **Dates des matchs** : tant qu'un horaire n'est pas fixé, le jour affiché est la date provisoire d'ESPN.

**Documentation**
- ESPN : API publique non officielle, sans clé, utilisée avec l'accord du professeur. Liste des endpoints documentée par la communauté : [Public-ESPN-API](https://github.com/pseudo-r/Public-ESPN-API).
- AcesAPI : [acesapi.com](https://acesapi.com). Chaque appel consomme des crédits. Les réponses sont donc mises en cache une journée, et les appels ne partent que lorsque l'utilisateur ouvre un face-à-face ou un onglet de surface, ou demande son solde sur la page `/credits`.

## 6. Responsive

Le site est conçu **mobile-first**, de 320 à 1920 px, sans défilement horizontal. Il n'utilise que deux points de rupture, choisis en fonction du contenu :

| Seuil | Ce qui change | Pourquoi à cette largeur |
| --- | --- | --- |
| **< 768 px** (mobile) | Une seule colonne. La barre de navigation reste collée en haut de l'écran, sur toute la largeur, avec « H2H » au lieu de « Face-à-face ». Le tableau d'un tournoi affiche un tour à la fois, avec des onglets. | Sous 768 px, les 5 onglets ne tiennent avec leurs libellés complets qu'en réduisant le texte sous 14 px, et deux colonnes de contenu deviennent trop étroites pour les noms longs (« Auger-Aliassime »). |
| **≥ 768 px** (`md:`) | Mise en page en colonnes : face-à-face en 3 colonnes (joueur · statistiques · joueur), fiche joueur avec la photo à côté des infos, accueil et classement sur 2 colonnes, actualités sur 2 colonnes. La barre de navigation n'est plus collante. | À partir de 768 px, le tableau du classement affiche ses colonnes et les noms longs sans être coupés, et chaque colonne garde une largeur de lecture confortable. |
| **≥ 1024 px** (`lg:`) | Tableau d'un tournoi : les tours s'affichent côte à côte, reliés par des traits, et les joueurs exemptés de 1er tour occupent leur place dans l'arbre. Les qualifications restent en liste. Actualités sur 3 colonnes. Photo du joueur agrandie. | Trois tours de cartes de match, avec leurs traits de liaison, ont besoin d'environ 1 000 px pour rester lisibles. En dessous, on garde un tour à la fois. |

**Accessibilité de base** : navigation au clavier avec contour de focus visible, lien « Aller au contenu », cibles d'au moins 44 px, `aria-current` sur la page active, animations coupées si l'utilisateur a activé `prefers-reduced-motion`.

## 7. Maquettes

Maquettes réalisées sur Figma pour toutes les pages, en mobile (390 px) et desktop (1440 px), avec les 4 thèmes.

- Lien Figma (lecture seule) : https://www.figma.com/design/eVENcOQVRtDN1Z9BXPmJHs/Maquette-MatchPoint
- Écrans clés exportés dans [`doc/maquettes/`](doc/maquettes/) :

| Écran | Mobile | Desktop |
| --- | --- | --- |
| Accueil | [accueil-mobile.png](doc/maquettes/accueil-mobile.png) | [accueil-desktop.png](doc/maquettes/accueil-desktop.png) |
| Face-à-face | [face-a-face-mobile.png](doc/maquettes/face-a-face-mobile.png) | [face-a-face-desktop.png](doc/maquettes/face-a-face-desktop.png) |
| Menu de thème | | [menu-theme-desktop.png](doc/maquettes/menu-theme-desktop.png) |
| Système visuel (4 thèmes, typographie, composants) | | [systeme-visuel.png](doc/maquettes/systeme-visuel.png) |

Les prompts utilisés pour générer la maquette sont dans [`doc/prompt-maquette/`](doc/prompt-maquette/) (voir l'entrée 1 de l'[AI_LOG](AI_LOG.md)).

## 8. Captures

| Mobile (390 px) | Tablette (768 px) | Desktop (1440 px) |
| --- | --- | --- |
| ![Accueil sur mobile](doc/captures/accueil-mobile.png) | ![Accueil sur tablette](doc/captures/accueil-tablette.png) | ![Accueil sur desktop](doc/captures/accueil-desktop.png) |
| ![Face-à-face sur mobile](doc/captures/h2h-mobile.png) | ![Face-à-face sur tablette](doc/captures/h2h-tablette.png) | ![Face-à-face sur desktop](doc/captures/h2h-desktop.png) |

## 9. Lien de l'application

- Application : **https://mymatchpoint.vercel.app**
- Dépôt : https://github.com/Maelys-B/MatchPoint
- Journal d'utilisation de l'IA : [AI_LOG.md](AI_LOG.md)
