# Maison Stella — proposition de design front-end

Ouvrir `index.html` (ou lancer `python3 -m http.server` dans ce dossier). Le site est en HTML, CSS et JS purs, avec GSAP 3.13 et ScrollTrigger chargés depuis un CDN.

## Médias : 100 % authentiques
Aucune image générée par IA. Photos et vidéos réelles de Maison Stella (iPhone tourné sur place, Google Hôtels, Airbnb, site officiel, TikTok @maisonstellalome). Les vidéos HDR (HLG) sont converties en SDR (tone-mapping) et redressées en portrait. Aucune salle de bain ni toilette n'apparaît nulle part.

## Section Réserver (`#reservation`)
Quatre chambres, chacune avec sa galerie de photos (intérieur + alentours : terrasse, vue, entrée) : flèches gauche/droite, balayage au doigt, flèches du clavier, points et compteur. Tarifs : Confort 41 000, Supérieure 61 000, Deluxe 75 000, Suite 130 000 FCFA / nuit. « Réserver cette chambre » ouvre le formulaire WhatsApp pré-rempli (chambre, tarif, total estimé).

| Chambre | Photos | Vidéos sources |
|---|---|---|
| Confort | 7 | 41k/IMG_3929 |
| Supérieure | 7 | 61k/IMG_3977, IMG_3975 |
| Deluxe | 6 | 75k/IMG_3937 |
| Suite | 8 | 130k/IMG_3967, IMG_3973 |

Les photos (`assets/rooms/<chambre>/NN-540.webp` et `NN-900.webp`) sont des images fixes nettes extraites de ces vidéos ; elles ne se chargent qu'à l'approche de la galerie, une de plus à chaque avancée. Jamais utilisées : 61k/IMG_3980, 75k/IMG_3939, 130k/IMG_3970 (salles de bain) et 41k/IMG_3932 (doublon).

## Séquence au scroll (accueil)
`assets/scrub/d/` (640×1138) et `/m/` (540×960) : 100 images portrait tirées de 360/IMG_3988 uniquement (0–20 s et 22,5–33,9 s ; 20–22,5 s écartées : palmes devant l'objectif). Raccord entre les deux passages (images 64/65) fondu dans `js/scrub.js`. Chargement à l'approche de la section.

## Fichiers
- `assets/logo-*.svg`, `assets/favicon.svg` : logo vectorisé. `assets/images/` : photos optimisées.
- `js/booking.js` : galeries des chambres. `js/scrub.js` : séquence d'accueil. `js/main.js` : formulaire de réservation, lightbox.
