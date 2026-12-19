# AI_LOG

## Entrée 1 — Maquette Figma

### 1. Spécification (rédigée avant le prompt)
- **Objectif** : direction artistique et maquette de toutes les pages. 4 thèmes (un par Grand Chelem) qui ne changent que les couleurs. Les choix d'affichage et de fonctionnalités sont les miens ; l'IA de Figma a produit les écrans.
- **Comportement responsive** :
  - Petit écran (390 px) : une colonne, nav en haut avec libellés courts (« H2H »).
  - Moyen écran : non maquetté, traité dans le code à partir de `md:` (768 px).
  - Grand écran (1440 px) : grille de 12 colonnes, blocs côte à côte.
  - Justification des seuils : smartphone et ordinateur portable courants.
- **Contraintes** : contrastes WCAG AA, cibles de 44 px, aucun logo officiel, uniquement des données fournies par ESPN ou AcesAPI.
- **Critères d'acceptation** : toutes les pages en mobile et desktop, accueil dans les 4 thèmes, états (chargement, erreur, vide, 404).

### 2. Prompt
> 5 prompts : direction artistique et pages, puis 4 séries de corrections et d'ajouts.
> Extrait clé : « Une seule direction artistique, déclinée en 4 thèmes qui ne changent QUE les couleurs ».
> Prompts complets : [1](doc/prompt-maquette/prompt-figma-matchpoint.txt) · [2](doc/prompt-maquette/prompt-figma-matchpoint-v2.txt) · [3](doc/prompt-maquette/prompt-figma-matchpoint-v3.txt) · [4](doc/prompt-maquette/prompt-figma-matchpoint-v4.txt) · [5](doc/prompt-maquette/prompt-figma-matchpoint-v5.txt)

### 3. Analyse du résultat
| Élément proposé | Décision | Justification |
| --- | --- | --- |
| L'univers visuel : 4 palettes, polices Space Grotesk et Inter, motif de lignes de court | Conservé | Il correspond à ce que j'avais demandé : un style sobre où seule la couleur change d'un tournoi à l'autre. |
| Barre de navigation mobile collée en bas de l'écran | Corrigé | Je l'ai fait remonter en haut, sous le logo, pour garder la même barre qu'en desktop. |
| Pages mobiles très longues (jusqu'à 7 000 px pour le face-à-face) | Corrigé | J'ai demandé de réduire les espacements et de replier certaines listes en accordéons. |
| Accueil mobile raccourci pour un seul thème sur 4 | Corrigé | J'ai imposé la même mise en page aux 4 thèmes : seule la couleur doit changer. |
| Informations inventées : rubriques d'articles (« Le décryptage »…), phrase d'accroche sur la fiche joueur, durée des matchs | Rejeté | Elles n'existent pas dans les API ESPN et AcesAPI : je n'aurais jamais pu les afficher. |

### 4. Vérification
- [ ] Testé à 320px, 768px, 1280px : non applicable (maquette)
- [ ] Testé au clavier : non applicable
- [ ] Testé avec agrandissement à 200 % : non applicable
- [ ] `npm run build` sans erreur : non applicable
- Autres : écrans comparés aux données réelles des API ; hauteur des pages mobiles relevée ; cohérence des 4 thèmes vérifiée.

## Entrée 2 — Mise en forme CSS : conteneur, styles globaux, header et footer

### 1. Spécification (rédigée avant le prompt)
> Reconstituée à partir de la maquette.

- **Objectif** : confier à l'IA l'écriture du CSS (`globals.css` et classes de mise en forme), pour que le header (logo, slogan, bouton de thème, motif de terrain) et le footer (crédits, liens) correspondent à la maquette sur toutes les pages.
- **Comportement responsive** :
  - Petit écran : slogan « ATP / WTA », marges de 24 px.
  - Moyen écran : à partir de 768 px, slogan long, marges de 40 px.
  - Grand écran : contenu limité à 1 240 px, centré.
  - Justification des seuils : à partir de 768 px, le slogan long tient à côté du logo.
- **Contraintes** : balises sémantiques, lien « Aller au contenu », focus visible, bouton de 44 px avec `aria-label`.
- **Critères d'acceptation** : conforme à la maquette, contenu aligné sur une même colonne, aucun défilement horizontal.

### 2. Prompt

> 1. « Écris le CSS global du projet a partir de la maquette: une classe de conteneur (largeur maximale, centrage, marges qui s'élargissent à partir de 768 px), un focus visible au clavier et la prise en compte de `prefers-reduced-motion`. »
> 2. « Ajoute le motif de lignes de court de la maquette en fond du header, en mobile et en desktop. »

### 3. Analyse du résultat
| Élément proposé | Décision | Justification |
| --- | --- | --- |
| Une classe `page-container` déclarée avec `@utility`, qui centre le contenu et gère les marges | Conservé | Elle évite de répéter les mêmes classes sur chaque bloc. Avec `@utility`, Tailwind la traite comme une de ses classes : je peux encore l'ajuster dans le JSX. |
| Un contour visible au clavier, et des animations coupées avec `prefers-reduced-motion` | Conservé | Une personne qui navigue au clavier voit où elle se trouve, et une personne sensible aux mouvements n'est pas gênée. |
| Une colonne de 1 110 px avec 18 px de marge | Corrigé | L'IA avait mesuré la maquette sur une image réduite : les vraies valeurs sont 1 240 px et 24 px. |
| Un lien du footer vers `/joueur-mystere` | Corrigé | Ma fiche de conception prévoit l'adresse `/mystere`. |

### 4. Vérification
- [x] Testé à 320px, 768px, 1280px
- [x] Testé au clavier
- [x] Testé avec agrandissement à 200 %
- [x] `npm run build` sans erreur
- Autres : header comparé à la maquette dans le navigateur. Vérification finale du 19/12 : aucun débordement à 320, 360, 640, 768 et 1280 px sur toutes les pages, focus visible sur tous les éléments interactifs, 200 % simulé par une largeur de 640 px.

---

## Entrée 3 — Navigation avec la balle animée

### 1. Spécification (rédigée avant le prompt)
> Reconstituée à partir de la maquette.

- **Objectif** : 5 onglets ; une balle posée dans un creux de la barre, sous l'onglet actif, qui roule au changement de page.
- **Comportement responsive** :
  - Petit écran : « Face-à-face » devient « H2H ».
  - Moyen et grand écran : onglets répartis sur toute la largeur.
  - Justification des seuils : à 390 px, « Face-à-face » ne tient pas.
- **Contraintes** : composant client seulement pour `usePathname`, `aria-current="page"`, balle cachée aux lecteurs d'écran.
- **Critères d'acceptation** : la balle et le creux glissent ensemble ; barre alignée avec le header.

### 2. Prompt
> « La balle ne glisse pas d'un onglet à l'autre : trouve la cause et corrige `TennisNav`. »

### 3. Analyse du résultat
| Élément proposé | Décision | Justification |
| --- | --- | --- |
| Garder le code de la nav, alors que la balle ne roulait toujours pas | Conservé | Le code était correct : les pages n'existaient pas encore, donc chaque clic rechargeait toute la page (erreur 404) et la nav repartait de zéro. |
| Un `ResizeObserver` (qui surveille la largeur de la barre) recréé à chaque changement de page | Corrigé | Il se déclenche dès sa création : il remettait la balle en place d'un coup et coupait l'animation. Il est maintenant créé une seule fois. |
| Le creux de la barre déplacé avec une variable CSS (`--notch-x`) non déclarée | Corrigé | Le navigateur ne sait pas animer une variable dont il ignore le type : le creux sautait pendant que la balle roulait. La variable est maintenant déclarée comme une longueur avec `@property`, dans `globals.css`. |
| L'ombre de la barre écrite en classe arbitraire Tailwind (`[filter:drop-shadow(…)]`) | Corrigé | Illisible et signalée par l'éditeur : elle est maintenant dans une classe CSS nommée, `nav-shadow`. `drop-shadow` est gardé plutôt que `box-shadow`, car il suit la forme du creux. |
| Sur desktop, les onglets regroupés à gauche de la barre | Rejeté | Sur la maquette, ils sont répartis sur toute la largeur. |

### 4. Vérification
- [x] Testé à 320px, 768px, 1280px
- [x] Testé au clavier
- [x] Testé avec agrandissement à 200 %
- [x] `npm run build` sans erreur
- Autres : TypeScript et ESLint sans erreur ; position de la balle relevée pendant l'animation avec une page de test temporaire.

---

## Entrée 4 — Score en direct sur la feuille de match

### 1. Spécification (rédigée avant le prompt)
- **Objectif** : le score d'un match en cours se met à jour seul.
- **Comportement responsive** :
  - Petit écran : score compact et centré.
  - Moyen et grand écran : libellé « Set N · En cours » visible.
  - Justification des seuils : sur mobile, la place manque pour le libellé.
- **Contraintes** : pas de requête quand l'onglet est en arrière-plan.
- **Critères d'acceptation** : le score change sans recharger la page.

### 2. Prompt
> « Actualise automatiquement le score du match en direct toutes les 30 secondes. »
> « Enlève les en-têtes S1, S2… du score sur mobile et recentre-le. »

### 3. Analyse du résultat
| Élément proposé | Décision | Justification |
| --- | --- | --- |
| Actualisation seulement quand l'onglet est visible | Conservé | Aucune requête quand personne ne regarde. |
| En-têtes « S1 S2 S3 » visibles sur mobile | Corrigé | Je les trouvais encombrants : masqués à l'écran, mais toujours lus par les lecteurs d'écran. |
| Une ligne de score qui remonte en tête du tableau dès qu'un match est en direct | Rejeté | J'ai préféré garder l'ordre du tableau. |

### 4. Vérification
- [x] Testé à 320px, 768px, 1280px
- [ ] Testé au clavier
- [x] Testé avec agrandissement à 200 %
- [x] `npm run build` sans erreur
- Autres : testé à 390 px et en desktop sur un vrai match en direct (Limoges). Débordement des boutons à 768 px corrigé le 19/12. Focus clavier non vérifié sur cette page.

---

## Entrée 5 — Boutons de la fiche joueur

### 1. Spécification (rédigée avant le prompt)
- **Objectif** : depuis la fiche, aller directement au match en cours ou au face-à-face.
- **Comportement responsive** :
  - Petit écran : boutons les uns sous les autres.
  - Moyen et grand écran : boutons côte à côte, photo à gauche.
  - Justification des seuils : à 768 px, la photo et les infos tiennent côte à côte.
- **Contraintes** : vrais liens, cibles de 44 px, aucun crédit AcesAPI dépensé sans demande.
- **Critères d'acceptation** : « Voir le match » n'apparaît que si le joueur joue.

### 2. Prompt
> « Quand le joueur est en match, ajoute un bouton qui mène directement à la page de ce match. »
> « Sur "Comparer avec…", ne choisis pas encore le deuxième joueur. »
> « Recentre la photo quand le bloc du tournoi est affiché. »

### 3. Analyse du résultat
| Élément proposé | Décision | Justification |
| --- | --- | --- |
| « Comparer avec… » qui prenait le n°1 mondial comme adversaire | Corrigé | Cela dépensait des crédits AcesAPI pour un duel que personne n'avait demandé. |
| « Voir le match » seulement en direct | Conservé | Pas de lien vers une page vide. |
| Photo alignée en haut à côté du bloc du tournoi | Corrigé | Elle paraissait décalée : je l'ai fait centrer. |

### 4. Vérification
- [x] Testé à 320px, 768px, 1280px
- [x] Testé au clavier
- [x] Testé avec agrandissement à 200 %
- [x] `npm run build` sans erreur
- Autres : testé à 390 px et en desktop ; aucun appel AcesAPI avant le choix du deuxième joueur.

---

## Entrée 6 — Filtres et article à la une des actualités

### 1. Spécification (rédigée avant le prompt)
- **Objectif** : filtrer les actualités par circuit et mettre la plus récente en avant.
- **Comportement responsive** :
  - Petit écran : une colonne.
  - Moyen écran : 2 cartes par ligne.
  - Grand écran : 3 cartes par ligne.
  - Justification des seuils : sous 768 px, deux cartes côte à côte rendraient les titres illisibles.
- **Contraintes** : articles en anglais signalés (`lang="en"`, « EN »).
- **Critères d'acceptation** : aucun article en double.

### 2. Prompt
> « Ajoute des filtres Tout / ATP / WTA et mets l'article le plus récent en avant. »

### 3. Analyse du résultat
| Élément proposé | Décision | Justification |
| --- | --- | --- |
| Articles communs aux deux circuits affichés deux fois | Corrigé | Fusionnés et étiquetés « ATP / WTA ». |
| Image principale avec `priority` | Corrigé | Obsolète dans Next.js 16 : remplacé par `loading="eager"`. |

### 4. Vérification
- [x] Testé à 320px, 768px, 1280px
- [x] Testé au clavier
- [x] Testé avec agrandissement à 200 %
- [x] `npm run build` sans erreur
- Autres : testé à 390 px et en desktop, sans débordement.

---

## Entrée 7 — « À l'affiche » et joueur du jour sur l'accueil

### 1. Spécification (rédigée avant le prompt)
- **Objectif** : mettre en avant ce qui se passe aujourd'hui.
- **Comportement responsive** :
  - Petit écran : une colonne.
  - Moyen et grand écran : titre et joueur du jour côte à côte.
  - Justification des seuils : à 768 px, le titre reste lisible à côté de la carte.
- **Contraintes** : aucun appel AcesAPI sur l'accueil.
- **Critères d'acceptation** : le contenu suit l'actualité sans intervention.

### 2. Prompt
> « Dans "À l'affiche", montre le match en direct ; sinon le tournoi en cours ; sinon le prochain tournoi. »
> « Mets un fondu sur la photo du joueur du jour et agrandis-la, en gardant le texte lisible. »
> « Ajoute le lien "Toutes les actus". »

### 3. Analyse du résultat
| Élément proposé | Décision | Justification |
| --- | --- | --- |
| Tournoi choisi d'après le statut ESPN | Corrigé | J'ai remarqué que l'accueil affichait un tournoi terminé : le choix se fait maintenant sur les dates. |
| Fondu qui laissait voir les lignes du court sur le joueur | Corrigé | J'ai demandé le même fondu sur les lignes du court, puis je l'ai allégé. |
| Bandeau « Le joueur mystère » de la maquette | Rejeté | La page du défi n'existe pas. |

### 4. Vérification
- [x] Testé à 320px, 768px, 1280px
- [x] Testé au clavier
- [x] Testé avec agrandissement à 200 %
- [x] `npm run build` sans erreur
- Autres : testé à 360, 390 et 1440 px ; aucun appel AcesAPI au chargement.

---

## Entrée 8 — Menu de thème

### 1. Spécification (rédigée avant le prompt)
- **Objectif** : le bouton palette permet de choisir le thème, gardé d'une visite à l'autre.
- **Comportement responsive** :
  - Petit écran : menu presque pleine largeur.
  - Moyen et grand écran : menu sous le bouton palette.
  - Justification des seuils : sur mobile, un menu étroit collé à droite déborderait.
- **Contraintes** : `<button>` avec `aria-expanded`, fermeture avec Échap, pas de flash de couleur.
- **Critères d'acceptation** : le thème reste après un rechargement.

### 2. Prompt
> « Fais fonctionner le bouton palette pour choisir le thème et l'appliquer. »
> « Ajoute une petite description sous le thème automatique. »

### 3. Analyse du résultat
| Élément proposé | Décision | Justification |
| --- | --- | --- |
| Choix gardé dans un cookie lu par le serveur | Rejeté | Avec `cacheComponents`, les pages perdraient leur cache. |
| `localStorage` et un petit script dans le `<head>` | Conservé | Méthode recommandée par la doc de Next.js 16 : pas de flash. |
| Option « Automatique » sans explication | Corrigé | On ne comprenait pas pourquoi elle portait le nom d'un tournoi. |

### 4. Vérification
- [x] Testé à 320px, 768px, 1280px
- [x] Testé au clavier
- [x] Testé avec agrandissement à 200 %
- [x] `npm run build` sans erreur
- Autres : testé à 390 px et en desktop, au clavier ; thème conservé après rechargement.

---

## Entrée 9 — Barre de navigation sur mobile

### 1. Spécification (rédigée avant le prompt)
- **Objectif** : garder la navigation accessible pendant le défilement sur téléphone.
- **Comportement responsive** :
  - Petit écran : barre collante en haut, pleine largeur.
  - Moyen et grand écran : barre non collante, avec marges.
  - Justification des seuils : sur ordinateur, la barre n'a pas besoin de rester visible.
- **Contraintes** : garder la balle, aucun débordement à 360 px.
- **Critères d'acceptation** : les 5 onglets tiennent sur une ligne à 360 px.

### 2. Prompt
> « Remets la barre en haut, mais rends-la collante. »
> « Mets-la sur toute la largeur et colle-la au bandeau. »
> « Enlève la barre collante sur ordinateur. »

### 3. Analyse du résultat
| Élément proposé | Décision | Justification |
| --- | --- | --- |
| Barre en bas de l'écran, avec icônes | Rejeté | J'ai préféré garder la barre en haut, comme dans ma conception, et sans icônes. |
| Libellés en 12 px | Corrigé | Trop petits sur téléphone : passés à 14 px. |
| Barre collante aussi sur ordinateur | Rejeté | Pas nécessaire sur grand écran. |

### 4. Vérification
- [x] Testé à 320px, 768px, 1280px
- [x] Testé au clavier
- [x] Testé avec agrandissement à 200 %
- [x] `npm run build` sans erreur
- Autres : testé à 360, 390 et 1100 px ; aucun débordement. Débordement à 320 px corrigé le 19/12 (texte en 13 px sous 360 px).
