# ❄️ Winter Wonderland — Calendrier de l'Avent

Un calendrier de l'Avent numérique : 25 fenêtres dans un village enneigé, une surprise par jour du 1er au 25 décembre.
Le site est en React + Vite, publié sur GitHub Pages ; les surprises sont gérées depuis une page d'admin (Supabase).

---

## 1. Gérer les surprises depuis l'iPhone

Tout se gère depuis la page d'admin : **https://mazza92.github.io/advent/#/admin**
(astuce : dans Safari, Partager → « Sur l'écran d'accueil » pour l'avoir comme une app).

- La liste montre les 25 jours : « Visible » (elle peut déjà l'ouvrir) ou « Programmé ».
- Touche un jour pour le créer ou le modifier :
  - **Type** : 🎬 Vidéo, 🍬 Gourmandise, 🎁 Cadeau, 💌 Numérique ;
  - **Ouverture** : directe, ou avec un indice puis un bouton « Révéler ma surprise » ;
  - **Contenu** : titre, message, emoji, signature, photos (depuis la pellicule), lettre, lien…
- **👀 Aperçu** montre la surprise exactement comme elle la verra (indice, vidéo, animations).
- **Enregistrer** : c'est en ligne immédiatement, sans republier le site.

### Vidéos et photos

- Les vidéos se choisissent directement dans la pellicule. Safari les convertit tout seul dans un format lisible partout (pas besoin de HandBrake).
- Limite : **50 Mo par fichier** (environ 1 à 2 minutes). Pour une vidéo plus longue, coupe-la dans Photos (Modifier), ou augmente la limite dans Supabase : *Storage → Settings → Upload file size limit*.
- Une miniature est créée automatiquement à partir de la vidéo.
- Les photos sont redimensionnées automatiquement avant l'envoi (plus rapide à charger pour elle).

### Confidentialité

Les surprises et les médias sont stockés dans Supabase (projet `affiliates`, table `advent_surprises`, stockage `advent`).
La base **refuse de renvoyer une surprise ou un média avant son jour** (heure de Paris) : même en fouillant le code du site, rien ne fuite à l'avance. Seul ton compte admin voit tout.

### Le compte admin

Première fois : sur la page d'admin, « Créer mon compte » (email + mot de passe), puis le compte doit être activé une fois (par Claude, ou en SQL dans Supabase :
`insert into advent_admins (user_id) select id from auth.users where email = 'ton@email';` et confirmer l'email dans *Authentication → Users*).

## 2. Développement local

```bash
npm install
```

```bash
npm run dev
```

En local, une barre **🛠 Aperçu local** permet de simuler n'importe quel jour (ou `?preview` pour ouvrir toutes les portes). Les surprises des jours futurs n'apparaissent que si tu es connecté avec ton compte admin dans ce navigateur (ouvre `#/admin` une fois). Cette barre est retirée du site publié.

## 3. Publier sur GitHub Pages

1. Crée un repository sur GitHub (il peut être privé si ton offre GitHub le permet pour Pages, sinon public).
2. Pousse le projet sur la branche `main`.
3. Le workflow publie le site sur la branche `gh-pages`. Si le site n'apparaît pas, va dans **Settings → Pages → Source : Deploy from a branch**, branche `gh-pages`, dossier `/ (root)`.
4. Chaque push sur `main` lance le workflow `.github/workflows/deploy.yml`, qui construit le site et le publie sur la branche `gh-pages`. (Inutile pour modifier les surprises : seulement pour changer le code du site.)
5. L'adresse s'affiche dans l'onglet **Actions** (et dans Settings → Pages), du type `https://<pseudo>.github.io/<repo>/`.

Domaine personnalisé : Settings → Pages → Custom domain.

## 4. Fonctionnement du calendrier

- Une fenêtre se débloque chaque jour à **minuit, heure de Paris** (`timeZone` dans `config.json`), quel que soit le fuseau du téléphone.
- L'année se règle dans `src/data/config.json` (`"year": 2026`) **et** dans la table `advent_settings` de Supabase (les deux doivent correspondre).
- Avant le 1er décembre, tout est verrouillé ; après le 25, tout reste ouvert.
- Les fenêtres ouvertes sont mémorisées dans le navigateur (localStorage). La progression est perdue si les données du navigateur sont effacées ou sur un autre appareil ; les surprises des jours passés restent quand même accessibles.

## Structure

```
src/data/config.json            année, fuseau, titres, connexion Supabase
src/admin/                      page d'admin (#/admin)
src/components/                 portes, fenêtre de surprise, neige, village…
src/hooks/useCalendar.js        dates, déblocage, progression, aperçu
src/hooks/useSurprises.js       chargement des surprises depuis Supabase
.github/workflows/deploy.yml    publication automatique
```
