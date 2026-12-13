# Maison Stella — proposition de design front-end

Ouvrir `index.html` (ou lancer `python3 -m http.server` dans ce dossier). Le site est en HTML, CSS et JS purs, avec GSAP 3.13 et ScrollTrigger chargés depuis un CDN. Il est compatible avec la stack Express actuelle.

## Médias : 100 % authentiques
Tous les visuels sont des photos et vidéos réelles de Maison Stella, sans aucune image générée par IA :
- **Vidéos iPhone tournées sur place** : visite de chaque catégorie de chambre et parcours du jardin (séquence au scroll de l'accueil). Les vidéos HDR (HLG) sont converties en SDR (tone-mapping), redressées en portrait et exportées en WebP. Aucune salle de bain ni toilette n'apparaît.
- **Google Hôtels**, **Airbnb**, **site officiel** et **TikTok @maisonstellalome** : photos de la galerie, du hero et des sections.

## Chambres et visites vidéo
| Catégorie | Tarif / nuit | Vidéos utilisées | Images (desktop / mobile) |
|---|---|---|---|
| Chambre Confort | 41 000 FCFA | 41k/IMG_3929 | 91 |
| Chambre Supérieure | 61 000 FCFA | 61k/IMG_3977 + IMG_3975 (terrasse) | 97 |
| Chambre Deluxe | 75 000 FCFA | 75k/IMG_3937 | 79 |
| Suite | 130 000 FCFA | 130k/IMG_3967 + IMG_3968 + IMG_3973 (terrasse) | 134 |

Écartées car elles montrent la salle de bain / les toilettes : 61k/IMG_3980, 75k/IMG_3939, 130k/IMG_3970 (41k/IMG_3932 est un doublon de IMG_3929).

- `assets/visits/<chambre>/d/` (720×1280) et `/m/` (540×960) : images de chaque visite, chargées seulement à l'ouverture (quelques images clés sont préchargées quand la carte approche).
- `js/visit.js` : visionneuse plein écran (molette, glisser, clavier, curseur, lecture auto), étapes, prix et bouton « Réserver cette chambre » qui ouvre le formulaire WhatsApp pré-rempli (chambre, tarif, total estimé).

## Séquence au scroll (accueil)
- `assets/scrub/d/` (640×1138) et `/m/` (540×960) : 96 images portrait tirées de 360/IMG_3987 (0–20 s) et IMG_3988 (22–33,8 s), voir `assets/scrub/manifest.json`. Le raccord entre les deux vidéos (images 60/61) est fondu enchaîné dans `js/scrub.js`. Les images ne se chargent qu'à l'approche de la section.

## Fichiers
- `assets/logo-*.svg`, `assets/favicon.svg` : nouveau logo vectorisé.
- `assets/images/` : photos optimisées. `assets/og-cover.jpg` : image de partage 1200×630.

À confirmer avec le client : l'adresse exacte, le numéro officiel, la politique pour les animaux et le petit-déjeuner, et l'équivalent en euros affiché à titre indicatif.
