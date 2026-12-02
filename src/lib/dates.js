// Calcul de la date "réelle" dans le fuseau configuré (Europe/Paris par défaut),
// indépendamment du fuseau de l'appareil.

export const TOTAL_DAYS = 25;

export function getZonedParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second'),
  };
}

/**
 * Nombre de fenêtres débloquées (0 à 25) pour une date donnée.
 * Avant le 1er décembre de l'année configurée : 0. Après le 25 : 25.
 */
export function getUnlockedCount(parts, calendarYear) {
  if (parts.year < calendarYear) return 0;
  if (parts.year > calendarYear) return TOTAL_DAYS;
  if (parts.month < 12) return 0;
  return Math.min(parts.day, TOTAL_DAYS);
}

/** Secondes restantes avant minuit (heure du fuseau configuré). */
export function secondsUntilMidnight(parts) {
  return 24 * 3600 - (parts.hour * 3600 + parts.minute * 60 + parts.second);
}

export function formatCountdown(totalSeconds) {
  const s = Math.max(0, totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((n) => String(n).padStart(2, '0')).join(':');
}
