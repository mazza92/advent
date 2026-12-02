# ❄️ Winter Wonderland — Calendrier de l'Avent

Un calendrier de l'Avent numérique : 25 fenêtres dans un village enneigé, une surprise par jour du 1er au 25 décembre.
Le site est en React + Vite et se publie sur GitHub Pages.

---

## 1. Démarrer en local

Pré-requis : [Node.js](https://nodejs.org) 18 ou plus récent.

```bash
npm install
```

```bash
npm run dev
```

Ouvre ensuite l'adresse affichée (en général http://localhost:5173).

## 2. Préparer les 25 surprises

Tout se passe dans **deux endroits**, sans toucher au code React :

| Quoi | Où |
|---|---|
| Les textes, emojis, liens, types de surprise | `src/data/surprises.json` |
| Les vidéos | `public/surprises/videos/` |
| Les photos / illustrations | `public/surprises/images/` |
| Les miniatures des vidéos (facultatif) | `public/surprises/thumbnails/` |
| L'année, le fuseau horaire, le titre | `src/data/config.json` |

Les fichiers `exemple-*` sont là pour la démonstration : remplace-les par tes propres médias.

### Champs communs à toutes les surprises

| Champ | Obligatoire | Description |
|---|---|---|
| `day` | ✅ | Jour de 1 à 25 |
| `type` | ✅ | `video`, `candy`, `physical_gift` ou `digital` |
| `mode` | | `direct` (par défaut) ou `hint` |
| `hint` | si `mode: "hint"` | Texte de l'indice affiché avant le bouton « Révéler ma surprise » |
| `hintTitle` | | Titre de l'écran d'indice (par défaut « Un petit indice… ») |
| `title` | | Titre de la surprise |
| `message` | | Message (un retour à la ligne = `\n`, un paragraphe = `\n\n`) |
| `signature` | | Petite signature en italique (« — Moi ♡ ») |

Tout champ absent n'est simplement pas affiché.

### 🎬 `video` — Souvenir vidéo

```json
{
  "day": 1,
  "type": "video",
  "mode": "direct",
  "title": "Un joli souvenir ❤️",
  "message": "Un petit moment que j'aime beaucoup.",
  "video": "/surprises/videos/souvenir-01.mp4",
  "thumbnail": "/surprises/thumbnails/souvenir-01.webp"
}
```

### 🍬 `candy` — Bonbons et chocolats

```json
{ "day": 2, "type": "candy", "title": "Petite gourmandise", "emoji": "🍫", "message": "Viens récupérer ton butin ❤️" }
```

### 🎁 `physical_gift` — Petit cadeau physique

```json
{
  "day": 3,
  "type": "physical_gift",
  "mode": "hint",
  "hint": "Quelque chose t'attend…",
  "title": "Un petit cadeau",
  "emoji": "🎁",
  "message": "J'ai un petit cadeau pour toi !",
  "clue": "regarde dans la poche de ton manteau"
}
```

Champs en plus : `emoji`, `image` (illustration à la place de l'emoji), `clue` (indice affiché sous le message).

### 💌 `digital` — Cadeau numérique

Tous les champs sont facultatifs et se combinent librement :

| Champ | Effet |
|---|---|
| `message` | Petit mot en italique |
| `letter` | Lettre sur papier ligné |
| `image` (+ `imageAlt`, `caption`) | Une photo |
| `images` | Galerie : `["/surprises/images/a.webp", { "src": "/surprises/images/b.webp", "caption": "…" }]` |
| `link` (+ `linkLabel`) | Un bouton vers un lien (ouvert dans un nouvel onglet) |
| `links` | Plusieurs boutons : `[{ "url": "https://…", "label": "Notre playlist" }]` |
| `embed` | Lecteur intégré (lien « embed » Spotify, YouTube…) |
| `emoji` | Emoji affiché quand il n'y a ni photo ni lettre (par défaut 💌) |

```json
{
  "day": 4,
  "type": "digital",
  "title": "Juste quelques mots…",
  "message": "Même les journées les plus froides sont belles quand je les passe avec toi. ❤️",
  "link": "https://open.spotify.com/playlist/…",
  "linkLabel": "Écouter notre playlist"
}
```

### Vérifier le fichier

```bash
npm run check
```

Le script signale les erreurs (JSON invalide, jour en double, type inconnu…) et les médias introuvables.
Il est aussi lancé automatiquement avant chaque publication : une erreur bloque le déploiement plutôt que de publier un calendrier cassé.

## 3. Ajouter une vidéo iPhone

1. Exporte la vidéo depuis l'iPhone.
2. Les iPhone enregistrent souvent en **HEVC (.mov)**, que tous les navigateurs ne lisent pas. Convertis-la en MP4 H.264 + AAC, par exemple avec [HandBrake](https://handbrake.fr) (préréglage « Fast 1080p30 ») ou avec ffmpeg :

   ```bash
   ffmpeg -i IMG_1234.MOV -c:v libx264 -crf 23 -preset slow -vf "scale='min(1080,iw)':-2" -c:a aac -b:a 128k -movflags +faststart souvenir-05.mp4
   ```

3. Vise **moins de 20 Mo par vidéo** (GitHub refuse les fichiers de plus de 100 Mo).
4. Dépose le fichier dans `public/surprises/videos/`.
5. Renseigne son chemin dans `surprises.json` : `"video": "/surprises/videos/souvenir-05.mp4"`.
6. Teste en local avec le mode aperçu (ci-dessous).
7. Publie (section 5).

Miniature facultative : une capture en `.webp` dans `public/surprises/thumbnails/`.

**Lecture sur mobile :** le clic sur la fenêtre sert de geste pour lancer la vidéo avec le son puis passer en plein écran.
Si le navigateur refuse (fréquent sur iPhone), la vidéo démarre sans le son avec un bouton « 🔊 Activer le son », ou affiche un bouton « Lancer la vidéo ».
Si le plein écran est refusé, la vidéo occupe déjà tout l'écran du téléphone.

## 4. Mode aperçu (réservé au local)

En local (`npm run dev`), une barre **🛠 Aperçu local** apparaît en bas de l'écran :

- **Toutes les portes (1 → 25)** : ouvre n'importe quelle fenêtre, y compris dans le futur.
- **Jour simulé** : affiche le calendrier tel qu'il sera un jour donné (pour vérifier les états verrouillé/disponible).
- Les ouvertures faites en aperçu **ne sont pas sauvegardées** et ne touchent pas la vraie progression.
- **Réinitialiser ma progression locale** : efface les fenêtres ouvertes dans ce navigateur.

Raccourci : http://localhost:5173/?preview ouvre directement toutes les portes (ou `?preview=12` pour simuler le 12 décembre).

Cette barre et tout le code d'aperçu sont **retirés du site publié** : sur GitHub Pages, les portes futures restent verrouillées.

## 5. Publier sur GitHub Pages

1. Crée un repository sur GitHub (il peut être privé si ton offre GitHub le permet pour Pages, sinon public).
2. Pousse le projet sur la branche `main`.
3. Le workflow publie le site sur la branche `gh-pages`. Si le site n'apparaît pas, va dans **Settings → Pages → Source : Deploy from a branch**, branche `gh-pages`, dossier `/ (root)`.
4. Chaque push sur `main` lance le workflow `.github/workflows/deploy.yml`, qui vérifie `surprises.json`, construit le site et le publie sur la branche `gh-pages`.
5. L'adresse s'affiche dans l'onglet **Actions** (et dans Settings → Pages), du type `https://<pseudo>.github.io/<repo>/`.

Domaine personnalisé : Settings → Pages → Custom domain.

Pour modifier une surprise plus tard : édite `surprises.json` (ou ajoute un média), puis commit et push ; le site se met à jour en une ou deux minutes.

## 6. Fonctionnement du calendrier

- Une fenêtre se débloque chaque jour à **minuit, heure de Paris** (`timeZone` dans `config.json`), quel que soit le fuseau du téléphone.
- L'année se règle dans `src/data/config.json` (`"year": 2026`).
- Avant le 1er décembre, tout est verrouillé ; après le 25, tout reste ouvert.
- Les fenêtres ouvertes sont mémorisées dans le navigateur (localStorage). La progression est perdue si les données du navigateur sont effacées ou sur un autre appareil ; les surprises des jours passés restent quand même accessibles.

## ⚠️ Confidentialité

GitHub Pages est un hébergement **public**. Le contenu de `surprises.json` et les médias sont téléchargeables par quelqu'un qui sait chercher, **même avant leur date d'ouverture**. Le verrouillage des fenêtres sert l'expérience, ce n'est pas une protection. N'y mets rien que tu ne voudrais pas voir public.

## Structure

```
public/surprises/{videos,images,thumbnails}/   médias
src/data/surprises.json                        les 25 surprises
src/data/config.json                           année, fuseau, titres
src/components/                                composants (portes, fenêtre de surprise, neige, village…)
src/hooks/useCalendar.js                       dates, déblocage, progression, aperçu
scripts/check-surprises.mjs                    vérification du JSON
.github/workflows/deploy.yml                   publication automatique
```
