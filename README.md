# Maison Stella — proposition de design front-end

Ouvrir `index.html` (ou lancer `python3 -m http.server` dans ce dossier). Le site est en HTML, CSS et JS purs, avec GSAP 3.13 et ScrollTrigger chargés depuis un CDN. Il est compatible avec la stack Express actuelle.

## Médias : 100 % authentiques
Tous les visuels sont des photos et vidéos réelles de Maison Stella :
- **Google Hôtels** (fiche Maison Stella Lome) : chambres et vues plongeantes sur la piscine.
- **Airbnb** (annonce « Maison Stella — Le Refuge ») : piscine, façade, patio, balcon, chambre Le Refuge.
- **Site officiel** maisonstellalome.com.
- **TikTok @maisonstellalome** : séquence au scroll (plan-séquence de 37 s, 60 images carrées 576×576) et images fixes (vue drone, paillotes, façade à colonnes).

Les photos HD sont redimensionnées en WebP (1920 px pour le hero, 1200 à 1600 px pour les cartes), sans aucun agrandissement.

## Fichiers
- `assets/logo-*.svg`, `assets/favicon.svg` : nouveau logo vectorisé.
- `assets/images/` : photos optimisées. `assets/og-cover.jpg` : image de partage 1200×630, tirée de la photo Airbnb de la piscine.
- `assets/scrub/` : 60 images + `manifest.json`. Pour remplacer la séquence, il suffit de déposer de nouvelles images et de mettre à jour le manifest ou les attributs `data-frames` / `data-frame-count` de `.story`.

À confirmer avec le client : le nombre de chambres (5 ou 7), les tarifs des catégories Standard et Balcon, l'adresse exacte, le numéro officiel, la politique pour les animaux et le petit-déjeuner. Il faut aussi vérifier que chaque photo de chambre correspond bien à la bonne catégorie.
