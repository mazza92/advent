import { supabase, BUCKET } from './supabase';
import { TOTAL_DAYS } from './dates';

export const SURPRISE_TYPES = ['video', 'candy', 'physical_gift', 'digital'];
const SIGNED_URL_TTL = 60 * 60 * 12; // 12 h

export const fallbackSurprise = (day) => ({
  day,
  type: 'digital',
  mode: 'direct',
  emoji: '✨',
  title: 'Une surprise se prépare…',
  message: 'Reviens un peu plus tard, la magie est encore en cours de préparation ♡',
  isPlaceholder: true,
});

export const emptyList = () => Array.from({ length: TOTAL_DAYS }, (_, i) => fallbackSurprise(i + 1));

/** Chemins de médias (dans le bucket) utilisés par une ligne. */
export function mediaPaths(row) {
  const paths = [];
  if (row.video) paths.push(row.video);
  if (row.thumbnail) paths.push(row.thumbnail);
  for (const img of row.images || []) if (img?.path) paths.push(img.path);
  return paths;
}

/** Crée des URL signées (temporaires) pour une liste de chemins. */
export async function signPaths(paths) {
  const map = {};
  const unique = [...new Set(paths.filter(Boolean))];
  if (!unique.length) return map;
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(unique, SIGNED_URL_TTL);
  if (error) throw error;
  for (const item of data || []) if (item.signedUrl && !item.error) map[item.path] = item.signedUrl;
  return map;
}

/** Convertit une ligne de la base en objet "surprise" lu par les composants. */
export function rowToSurprise(row, urls = {}) {
  const type = SURPRISE_TYPES.includes(row.type) ? row.type : 'digital';
  const images = (row.images || [])
    .filter((img) => img?.path && urls[img.path])
    .map((img) => ({ src: urls[img.path], caption: img.caption || undefined }));
  const s = {
    day: row.day,
    type,
    mode: row.mode === 'hint' && row.hint ? 'hint' : 'direct',
    title: row.title,
    message: row.message,
    hint: row.hint,
    hintTitle: row.hint_title,
    emoji: row.emoji,
    signature: row.signature,
    letter: row.letter,
    link: row.link,
    linkLabel: row.link_label,
    clue: row.clue,
    video: row.video ? urls[row.video] : undefined,
    thumbnail: row.thumbnail ? urls[row.thumbnail] : undefined,
  };
  // Cadeau physique : la première photo sert d'illustration.
  if (type === 'physical_gift' && images[0]) s.image = images[0].src;
  else if (images.length) s.images = images;
  return s;
}

/** Charge les surprises visibles (les jours futurs ne sont jamais renvoyés par la base). */
export async function fetchSurprises() {
  const { data, error } = await supabase.from('advent_surprises').select('*').order('day');
  if (error) throw error;
  const urls = await signPaths((data || []).flatMap(mediaPaths));
  const list = emptyList();
  for (const row of data || []) {
    if (row.day >= 1 && row.day <= TOTAL_DAYS) list[row.day - 1] = rowToSurprise(row, urls);
  }
  return list;
}
