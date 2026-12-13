# Skills appliqués — proposition Maison Stella

SKILL.md lus en brut sur GitHub (raw.githubusercontent.com), sans cloner les dépôts.

## anthropics/skills — frontend-design
- Hero ancré dans le sujet : la façade face à l'océan en plein cadre, une promesse courte en serif éditorial. Pas de « gros chiffre + dégradé ».
- Deux familles bien distinctes : Cormorant Garamond (assortie au « Stella » du logo) et Plus Jakarta Sans (police déjà utilisée sur le site actuel).
- Pas de sur-titres en capitales ni de numérotation 01/02/03. Les seuls repères numérotés sont les chapitres horaires du scrub, qui forment une vraie séquence.
- L'audace est concentrée sur un seul moment, la séquence au scroll. Le reste reste sobre, avec un seul chargement orchestré dans le hero.
- Textes rédigés du point de vue du client, avec des actions explicites (« Demander cette chambre », « Continuer sur WhatsApp »). Les messages d'erreur disent quoi corriger.
- Le brief imposait la palette crème / terracotta et la serif, et le brief l'emporte sur la mise en garde du skill. Pour éviter le rendu générique, on a ajouté l'or palmier, un charbon côtier et uniquement de vraies photos de la maison.

## nextlevelbuilder/ui-ux-pro-max-skill — règles Hôtel/Hospitality (products.csv, ui-reasoning.csv)
- Structure « Hero-Centric + preuve sociale » : neutres chauds, accent or, typographie élégante et accueillante.
- Éléments indispensables : réservation de chambre, mise en valeur des équipements, carte et accès, avis clients, visuels haut de gamme.
- Anti-patterns évités : photos pauvres (uniquement des photos HD réelles, jamais agrandies ; images TikTok verticales placées dans des cartes portrait ou carrées) et réservation compliquée (modale en 3 champs, puis WhatsApp pré-rempli).

## emilkowalski/skills — emil-design-eng
- Courbes d'easing `--ease-out: cubic-bezier(.23,1,.32,1)`, `--ease-drawer` ; jamais de ease-in sur l'interface.
- Interactions de 160 à 300 ms, modale à 320 ms, retour `scale(.97)` à l'appui sur les boutons.
- On n'anime que transform et opacity, jamais `transition: all`. Les effets de survol sont limités à `(hover:hover) and (pointer:fine)`.
- `prefers-reduced-motion` : scrub remplacé par une image fixe, galerie en défilement natif, transitions coupées.
- Zéro décalage de mise en page : width et height sur toutes les `<img>`, aspect-ratio fixes, et l'espace d'épinglage géré par ScrollTrigger.

## greensock/gsap-skills — gsap-core, gsap-scrolltrigger, gsap-performance
- `gsap.registerPlugin(ScrollTrigger)` est appelé une seule fois. Une seule timeline scrubbée (`scrub: 1`, `pin: true`, `end: "+=300%"`) pilote les images, le changement de lumière, les chapitres et la barre de progression.
- `snap: "frame"` sur l'index d'image. Dessin sur canvas en mode « cover » HiDPI (DPR plafonné à 2). Préchargement par priorité : une image sur six d'abord, puis le reste, avec 6 requêtes en parallèle.
- `gsap.matchMedia()` gère la conformité reduced-motion et le bureau / mobile (galerie horizontale épinglée uniquement à partir de 900 px).
- `refreshPriority`, `ScrollTrigger.sort()` et `refresh()` sont appelés après le chargement du manifest, des polices et de la page. `invalidateOnRefresh` est activé pour les distances dynamiques.

## vercel-labs/agent-skills — web-design-guidelines (references/command.md)
- Lien d'évitement, titres hiérarchisés, `scroll-margin` via `scroll-padding-top`, `aria-label` sur les boutons-icônes, icônes décoratives en `aria-hidden`.
- Formulaires : `label`, `autocomplete`, types `email`/`tel`, `inputmode`, `spellcheck=false` sur l'e-mail, placeholders terminés par « … ». Erreurs affichées sous le champ, focus sur la première erreur, `aria-live`.
- Focus visible partout, `touch-action: manipulation`, `overscroll-behavior` sur la modale, `env(safe-area-inset-*)`.
- Typographie : guillemets typographiques, espaces insécables (« 10 km », « 51 000 FCFA »), `text-wrap: balance` et `pretty`, chiffres tabulaires.
- `fetchpriority="high"` sur l'image du hero, `loading="lazy"` sous la ligne de flottaison, `preconnect` vers les CDN. L'état de la langue est reflété dans l'URL (`?lang=en`).

## Séquence au scroll avec les vraies images
- Les vidéos iPhone sont verticales (9:16). Sur ordinateur, la séquence d'accueil s'affiche dans un cadre portrait à côté du texte ; sur téléphone, elle occupe tout l'écran avec le texte en surimpression. Les visites de chambres utilisent le même moteur de séquence d'images, en plein écran.
- Une seule timeline scrubbée synchronise les images, les trois chapitres et le rail de progression. Plus de filtre coloré ni de zoom, pour garder la vidéo nette.

## Passe « élévation » : taste-skill, hallmark, unslop, Emil Kowalski
- **taste-skill (lieu / maison d'hôtes)** : la photo mène. 25 photos réelles sur la page. Zoom de 1.03 dans le cadre au survol, et une seule séquence par écran.
- **hallmark** : `overflow-x: clip` sur html et body. Pistes de grille en `minmax(0, 1fr)`. Pas de sur-titres en capitales, pas de carte dans une carte, `:focus-visible` partout. Toutes les animations ont une variante reduced-motion.
- **unslop** : les cartes blanches encadrées sont remplacées par une mise en page éditoriale (filets fins, prix Deluxe en grand Cormorant). Interface discrète : une seule couleur d'accent, avec l'or palmier réservé aux détails.
- **Emil Kowalski** : easing `cubic-bezier(.23,1,.32,1)`, fondus enchaînés entre les chapitres, lightbox qui apparaît en 320 ms, accordéon FAQ animé, `scale(.97)` à l'appui, effets de survol réservés aux pointeurs fins.


## Section Réserver (décembre 2026)
- Les visites vidéo plein écran ont été remplacées par une galerie par chambre : défilement natif avec accroche (scroll-snap), flèches de 48 px, clavier, points et compteur.
- Chargement différé : seules les deux premières images d'une galerie sont demandées à son approche, puis l'image suivante à chaque avancée.
- Accessibilité : région « carousel » focalisable, légendes en direct (aria-live), textes FR/EN, tarifs en liste de liens.

## v6 — visites des chambres au scroll (même système que l'accueil)
- Une section épinglée par chambre (`pin: true`, `scrub`), `refreshPriority` décroissant dans l'ordre de la page pour que les épinglages successifs se mesurent dans le bon ordre. Un seul tween pilote une fonction pure de la progression : le retour arrière est exactement l'inverse.
- Seuls transform, opacity et scaleX sont animés. Reduced-motion : visite remplacée par des panoramas défilables à la main.
- Correctif de fond : `html { scroll-behavior: smooth }` rendait le « retour en haut » du refresh asynchrone, donc les épinglages étaient mal mesurés après un redimensionnement ou un changement de langue en bas de page ; le smooth est désactivé pendant la mesure (`refreshInit` / `refresh`).
- Cibles tactiles ≥ 44 px (segments de progression, onglets) ; la barre mobile « Réserver un séjour » se masque pendant les visites puisqu'elles ont leur propre bouton.
