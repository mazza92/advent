import rawSurprises from '../data/surprises.json';
import { TOTAL_DAYS } from './dates';

export const SURPRISE_TYPES = ['video', 'candy', 'physical_gift', 'digital'];

const fallback = (day) => ({
  day,
  type: 'digital',
  mode: 'direct',
  title: 'Une surprise se prépare…',
  message: 'Reviens un peu plus tard, la magie est encore en cours de préparation ♡',
});

/** Retourne un tableau de 25 surprises, indexé par jour (1 → 25). */
export function buildSurpriseMap() {
  const map = new Map();
  const list = Array.isArray(rawSurprises) ? rawSurprises : [];
  for (const item of list) {
    if (!item || !Number.isInteger(item.day) || item.day < 1 || item.day > TOTAL_DAYS) continue;
    if (map.has(item.day) && import.meta.env.DEV) {
      console.warn(`[surprises.json] Le jour ${item.day} est défini plusieurs fois.`);
    }
    const type = SURPRISE_TYPES.includes(item.type) ? item.type : 'digital';
    const mode = item.mode === 'hint' && item.hint ? 'hint' : 'direct';
    map.set(item.day, { ...item, type, mode });
  }
  return Array.from({ length: TOTAL_DAYS }, (_, i) => map.get(i + 1) ?? fallback(i + 1));
}
