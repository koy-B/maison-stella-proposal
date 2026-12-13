# Maison Stella — proposition de design front-end

Ouvrir `index.html` (ou lancer `python3 -m http.server` dans ce dossier). Le site est en HTML, CSS et JS purs, avec GSAP 3.13 et ScrollTrigger chargés depuis un CDN.

## Médias : 100 % authentiques
Aucune image générée par IA. Photos et vidéos réelles de Maison Stella (iPhone tourné sur place, Google Hôtels, Airbnb, site officiel, TikTok @maisonstellalome). Les vidéos HDR (HLG) sont converties en SDR (tone-mapping) et redressées en portrait. Aucune salle de bain ni toilette n'apparaît nulle part.

## Section Réserver (`#reservation`) : visites façon Street View
Chaque chambre a sa visite intégrée, comme dans les ruelles de Google Maps : on glisse (souris ou doigt) pour regarder autour, on avance avec les flèches posées au sol, la molette (une fois la visite activée par un clic ou en plein écran), les flèches haut/bas du clavier ou les points. Chaque déplacement fait un court « pas en avant » (zoom + fondu). Indicateur « Point n/N », légende, barre de regard, bouton plein écran (Échap pour sortir). Les chambres avec balcon ont deux espaces, **Chambre** et **Balcon**, chacun avec sa propre visite ; la flèche au sol du dernier point de la chambre mène au balcon. Tarifs : Confort 41 000, Supérieure 61 000, Deluxe 75 000, Suite 130 000 FCFA / nuit. « Réserver cette chambre » ouvre le formulaire WhatsApp pré-rempli (chambre, tarif, total estimé).

| Chambre | Chambre (points) | Balcon (points) | Vidéos sources |
|---|---|---|---|
| Confort | 3 | — | 41k/IMG_3929 |
| Supérieure | 3 | 2 | 61k/IMG_3977 (chambre), IMG_3975 (terrasse couverte) |
| Deluxe | 3 | — | 75k/IMG_3937 |
| Suite | 4 | 3 | 130k/IMG_3967 + IMG_3968 (séjour, chambre), IMG_3973 (terrasse à colonnes) |

Chaque point de vue est un panorama cylindrique (`assets/walk/<chambre>/<espace>-NN.webp`, 1000 px de haut) assemblé à partir des images de la vidéo de la pièce : projection cylindrique, recalage SIFT + RANSAC entre images consécutives, fusion multibande OpenCV, recadrage sans bord noir. Les images ne se chargent qu'à l'approche de la visite, puis un point d'avance. Jamais utilisées : 61k/IMG_3980, 75k/IMG_3939, 130k/IMG_3970 (salles de bain) et 41k/IMG_3932 (doublon).

## Séquence au scroll (accueil)
`assets/scrub/d/` (640×1138) et `/m/` (540×960) : 100 images portrait tirées de 360/IMG_3988 uniquement (0–20 s et 22,5–33,9 s ; 20–22,5 s écartées : palmes devant l'objectif). Raccord entre les deux passages (images 64/65) fondu dans `js/scrub.js`. Chargement à l'approche de la section.

## Fichiers
- `assets/logo-*.svg`, `assets/favicon.svg` : logo vectorisé. `assets/images/` : photos optimisées.
- `js/walk.js` : visites Street View des chambres. `js/scrub.js` : séquence d'accueil. `js/main.js` : formulaire de réservation, lightbox.
