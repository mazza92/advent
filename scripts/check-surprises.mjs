#!/usr/bin/env node
/**
 * Vérifie src/data/surprises.json avant le build (et via `npm run check`).
 * - ERREURS (bloquantes) : JSON invalide, jour manquant/dupliqué, type ou mode inconnu.
 * - AVERTISSEMENTS : média introuvable, format non recommandé, champ manquant.
 */
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'src/data/surprises.json');
const configFile = join(root, 'src/data/config.json');

const errors = [];
const warnings = [];
const TYPES = ['video', 'candy', 'physical_gift', 'digital'];
const MODES = ['direct', 'hint'];

let data;
try {
  data = JSON.parse(readFileSync(file, 'utf8'));
} catch (e) {
  console.error(`\n❌ surprises.json n'est pas un JSON valide :\n   ${e.message}\n`);
  console.error('   Astuce : vérifie les virgules, guillemets et accolades autour de la ligne indiquée.\n');
  process.exit(1);
}

try {
  const config = JSON.parse(readFileSync(configFile, 'utf8'));
  if (!Number.isInteger(config.year)) errors.push('config.json : "year" doit être un nombre (ex. 2026).');
} catch (e) {
  errors.push(`config.json invalide : ${e.message}`);
}

if (!Array.isArray(data)) {
  errors.push('surprises.json doit contenir une liste [ ... ] de surprises.');
  data = [];
}

const seen = new Map();
const checkMedia = (day, field, path, exts) => {
  if (!path) return;
  if (/^(https?:)?\/\//i.test(path)) return;
  const local = join(root, 'public', path.replace(/^\.?\//, ''));
  if (!existsSync(local)) warnings.push(`Jour ${day} : fichier introuvable pour "${field}" → public${path.startsWith('/') ? '' : '/'}${path}`);
  const ext = path.split('.').pop().toLowerCase();
  if (exts && !exts.includes(ext)) warnings.push(`Jour ${day} : format .${ext} non recommandé pour "${field}" (attendu : ${exts.join(', ')})`);
};

for (const [i, s] of data.entries()) {
  const where = `Élément n°${i + 1}`;
  if (!Number.isInteger(s?.day) || s.day < 1 || s.day > 25) {
    errors.push(`${where} : "day" doit être un nombre entre 1 et 25.`);
    continue;
  }
  const d = s.day;
  if (seen.has(d)) errors.push(`Jour ${d} défini deux fois (éléments n°${seen.get(d)} et n°${i + 1}).`);
  seen.set(d, i + 1);
  if (!TYPES.includes(s.type)) errors.push(`Jour ${d} : type "${s.type}" inconnu (${TYPES.join(', ')}).`);
  if (s.mode && !MODES.includes(s.mode)) errors.push(`Jour ${d} : mode "${s.mode}" inconnu (direct, hint).`);
  if (s.mode === 'hint' && !s.hint) warnings.push(`Jour ${d} : mode "hint" sans champ "hint" → affiché en mode direct.`);
  if (!s.title) warnings.push(`Jour ${d} : pas de "title".`);

  if (s.type === 'video') {
    if (!s.video) errors.push(`Jour ${d} : une surprise vidéo doit avoir un champ "video".`);
    checkMedia(d, 'video', s.video, ['mp4', 'm4v', 'webm']);
    checkMedia(d, 'thumbnail', s.thumbnail, ['webp', 'jpg', 'jpeg', 'png', 'avif']);
  }
  const IMG = ['webp', 'jpg', 'jpeg', 'png', 'avif', 'gif'];
  checkMedia(d, 'image', s.image, IMG);
  if (Array.isArray(s.images)) s.images.forEach((img, k) => checkMedia(d, `images[${k}]`, typeof img === 'string' ? img : img?.src, IMG));
  if (s.type === 'digital' && !s.message && !s.letter && !s.image && !s.images && !s.link && !s.links && !s.embed) {
    warnings.push(`Jour ${d} : cadeau numérique vide (ajoute message, letter, image, link…).`);
  }
  for (const l of [s.link, ...(Array.isArray(s.links) ? s.links.map((x) => (typeof x === 'string' ? x : x?.url)) : [])]) {
    if (l && /^https?:\/\//i.test(l) === false) checkMedia(d, 'link', l);
  }
}

for (let d = 1; d <= 25; d++) if (!seen.has(d)) warnings.push(`Jour ${d} : aucune surprise définie (un message par défaut sera affiché).`);

if (warnings.length) {
  console.warn(`\n⚠️  ${warnings.length} avertissement(s) :`);
  warnings.forEach((w) => console.warn(`   • ${w}`));
}
if (errors.length) {
  console.error(`\n❌ ${errors.length} erreur(s) dans surprises.json :`);
  errors.forEach((e) => console.error(`   • ${e}`));
  console.error('');
  process.exit(1);
}
console.log(`\n✅ surprises.json OK — ${seen.size}/25 jours configurés.\n`);
