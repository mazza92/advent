// Sauvegarde de la progression dans localStorage (protégé : navigation privée,
// stockage désactivé, etc. ne doivent jamais casser le calendrier).

const keyFor = (year) => `winter-wonderland:${year}:opened`;

export function loadOpenedDays(year) {
  try {
    const raw = window.localStorage.getItem(keyFor(year));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((d) => Number.isInteger(d)) : [];
  } catch {
    return [];
  }
}

export function saveOpenedDays(year, days) {
  try {
    window.localStorage.setItem(keyFor(year), JSON.stringify(days));
  } catch {
    /* stockage indisponible : la progression ne sera simplement pas conservée */
  }
}

export function clearOpenedDays(year) {
  try {
    window.localStorage.removeItem(keyFor(year));
  } catch {
    /* rien */
  }
}
