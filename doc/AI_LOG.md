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
> Prompts complets : [1](prompt-maquette/prompt-figma-matchpoint.txt) · [2](prompt-maquette/prompt-figma-matchpoint-v2.txt) · [3](prompt-maquette/prompt-figma-matchpoint-v3.txt) · [4](prompt-maquette/prompt-figma-matchpoint-v4.txt) · [5](prompt-maquette/prompt-figma-anniversaire-v5.txt)

### 3. Analyse du résultat
**Conservé**
- **L'univers visuel** (4 palettes, polices Space Grotesk et Inter, motif de lignes de court).
  Il correspond à ce que j'avais demandé : un style sobre où seule la couleur change d'un tournoi à l'autre.

**Corrigé**
- **La barre de navigation mobile était collée en bas de l'écran.**
  Je l'ai fait remonter en haut, sous le logo, pour garder la même barre qu'en desktop.
- **Les pages mobiles étaient très longues** (jusqu'à 7 000 px pour le face-à-face).
  J'ai demandé de réduire les espacements et de replier certaines listes en accordéons.
- **L'accueil mobile n'avait été raccourci que pour un thème sur 4.**
  J'ai imposé la même mise en page aux 4 thèmes : seule la couleur doit changer.

**Rejeté**
- **Des informations inventées** : rubriques d'articles (« Le décryptage »…), phrase d'accroche sur la fiche joueur, durée des matchs.
  Elles n'existent pas dans les API ESPN et AcesAPI : je n'aurais jamais pu les afficher.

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
**Conservé**
- **Une classe `page-container`** (déclarée avec `@utility`) qui centre le contenu et gère les marges.
  Elle évite de répéter les mêmes classes sur chaque bloc. Avec `@utility`, Tailwind la traite comme une de ses classes : je peux encore l'ajuster dans le JSX.
- **Un contour visible au clavier, et des animations coupées** si l'utilisateur les a désactivées dans son système.
  Une personne qui navigue au clavier voit où elle se trouve, et une personne sensible aux mouvements n'est pas gênée.

**Corrigé**
- **Une colonne de 1 110 px avec 18 px de marge.**
  L'IA avait mesuré la maquette sur une image réduite : les vraies valeurs sont 1 240 px et 24 px.
- **Un lien du footer vers `/joueur-mystere`.**
  Ma fiche de conception prévoit l'adresse `/mystere`.

### 4. Vérification
- [ ] Testé à 320px, 768px, 1280px
- [ ] Testé au clavier
- [ ] Testé avec agrandissement à 200 %
- [ ] `npm run build` sans erreur
- Autres : header comparé à la maquette dans le navigateur.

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
**Conservé**
- **Le code, alors que la balle ne roulait toujours pas.**
  Le code était correct : les pages n'existaient pas encore, donc chaque clic rechargeait toute la page (erreur 404) et la nav repartait de zéro.

**Corrigé**
- **Un `ResizeObserver` (qui surveille la largeur de la barre) recréé à chaque changement de page.**
  Il se déclenche dès sa création : il remettait la balle en place d'un coup et coupait l'animation. Il est maintenant créé une seule fois.
- **Le creux de la barre déplacé avec une variable CSS (`--notch-x`).**
  Le navigateur ne sait pas animer une variable dont il ignore le type : le creux sautait pendant que la balle roulait. La variable est maintenant déclarée comme une longueur avec `@property`, dans `globals.css`.
- **L'ombre de la barre écrite en classe arbitraire Tailwind** (`[filter:drop-shadow(…)]`).
  Illisible et signalée par l'éditeur : elle est maintenant dans une classe CSS nommée, `nav-shadow`. `drop-shadow` est gardé plutôt que `box-shadow`, car il suit la forme du creux.

**Rejeté**
- **Sur desktop, les onglets regroupés à gauche de la barre.**
  Sur la maquette, ils sont répartis sur toute la largeur.

### 4. Vérification
- [ ] Testé à 320px, 768px, 1280px
- [ ] Testé au clavier
- [ ] Testé avec agrandissement à 200 %
- [ ] `npm run build` sans erreur
- Autres : TypeScript et ESLint sans erreur ; position de la balle relevée pendant l'animation avec une page de test temporaire.
